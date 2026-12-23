import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import type { Motorista, Reserva, Veiculo } from '../types';
import { ConflitoReservaError, PlacaDuplicadaError, type Backend, type Conta, type DadosReserva, type Ouvintes } from './types';

const PG_SOBREPOSICAO = '23P01'; // constraint EXCLUDE
const PG_DUPLICADO = '23505';
const HISTORICO_MAX = 40;

type Tabela = 'veiculos' | 'motoristas' | 'reservas';
type Linha = Record<string, unknown>;

const agora = () => new Date().toISOString();
const codigo = (e: unknown) => (e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : '');

export const criarCliente = (url: string, chave: string) => createClient(url, chave);

function erroAmigavel(e: unknown): Error {
  const c = codigo(e);
  if (c === 'PGRST301' || c === 'PGRST303') return new Error('Sua sessão expirou. Recarregue a página e entre de novo.');
  if (c === '42501') return new Error('Sua conta não tem permissão para isto. Recarregue a página e tente de novo.');
  if (e instanceof Error) return e;
  const msg = e && typeof e === 'object' && 'message' in e ? String((e as { message: unknown }).message) : '';
  return new Error(msg || 'Erro inesperado. Nenhum dado foi alterado.');
}

/** Endereços de prévia da Vercel: o tutorial aparece, mas não conta como visto na conta. */
const ehPrevia = () => /-avaris-team\.vercel\.app$/.test(location.hostname);

function criarConta(sb: SupabaseClient, sessao: Session): Conta {
  const { user } = sessao;
  const chaveLocal = (v: string) => `frota-novidades:${v}:${user.id}`;
  const armazem = () => (ehPrevia() ? sessionStorage : localStorage);
  return {
    email: user.email ?? '',
    async sair() {
      // Só neste aparelho: não derruba quem usa a mesma conta em outro lugar.
      const { error } = await sb.auth.signOut({ scope: 'local' });
      if (error) throw erroAmigavel(error);
      location.reload();
    },
    viuNovidades: (v) => (!ehPrevia() && user.user_metadata?.novidades_vistas === v) || armazem().getItem(chaveLocal(v)) !== null,
    async marcarNovidades(v) {
      armazem().setItem(chaveLocal(v), agora());
      // Na conta também, para não repetir em outro aparelho.
      if (!ehPrevia()) await sb.auth.updateUser({ data: { novidades_vistas: v } });
    },
  };
}

/**
 * Dados no Supabase. Motoristas são desativados, reservas são canceladas e cada linha
 * guarda as versões anteriores em `historico`. A única ação que apaga registros é
 * `excluirVeiculoEReservas`, por uma função do banco que confere a quantidade confirmada.
 * As colunas de KM continuam no banco (e no backup), mas o app não mexe nelas.
 */
export function criarBackendSupabase(sb: SupabaseClient, sessao: Session): Backend {
  let ouvintes: Ouvintes | null = null;

  async function buscarTudo<T>(tabela: Tabela): Promise<T[]> {
    const todos: T[] = [];
    for (let de = 0; ; de += 1000) {
      const { data, error } = await sb.from(tabela).select('*').order('id').range(de, de + 999);
      if (error) throw erroAmigavel(error);
      todos.push(...((data ?? []) as T[]));
      if (!data || data.length < 1000) return todos;
    }
  }

  async function recarregar() {
    try {
      const [veiculos, motoristas, reservas] = await Promise.all([
        buscarTudo<Veiculo>('veiculos'),
        buscarTudo<Motorista>('motoristas'),
        buscarTudo<Reserva>('reservas'),
      ]);
      veiculos.sort((a, b) => a.modelo.localeCompare(b.modelo) || a.placa.localeCompare(b.placa));
      motoristas.sort((a, b) => a.nome.localeCompare(b.nome));
      reservas.sort((a, b) => a.inicio.localeCompare(b.inicio));
      ouvintes?.dados({ veiculos, motoristas, reservas });
      ouvintes?.erro(null);
    } catch (e) {
      ouvintes?.erro(erroAmigavel(e).message);
    }
  }

  async function buscarConflitos(d: DadosReserva, ignorarId?: string) {
    let q = sb
      .from('reservas')
      .select('*')
      .eq('veiculo_id', d.veiculo_id)
      .neq('status', 'cancelada')
      .lt('inicio', d.fim.toISOString())
      .gt('fim', d.inicio.toISOString())
      .order('inicio');
    if (ignorarId) q = q.neq('id', ignorarId);
    const { data, error } = await q;
    if (error) throw erroAmigavel(error);
    return (data ?? []) as Reserva[];
  }

  /** Atualiza só os campos informados e guarda a versão anterior no histórico. */
  async function atualizar(tabela: Tabela, id: string, acao: string, campos: Linha) {
    const { data: atual, error: erroLeitura } = await sb.from(tabela).select('*').eq('id', id).maybeSingle();
    if (erroLeitura) throw erroLeitura;
    if (!atual) throw new Error('Registro não encontrado. Recarregue a página e tente de novo.');
    const { historico, ...antes } = atual as Linha;
    const { data, error } = await sb
      .from(tabela)
      .update({
        ...campos,
        atualizado_em: agora(),
        historico: [...(Array.isArray(historico) ? historico : []), { em: agora(), acao, antes }].slice(-HISTORICO_MAX),
      })
      .eq('id', id)
      .select('id');
    if (error) throw error;
    if (!data?.length) throw new Error('A alteração não foi gravada. Recarregue a página e tente de novo.');
  }

  async function inserir(tabela: Tabela, campos: Linha) {
    const { error } = await sb.from(tabela).insert({ ...campos, historico: [{ em: agora(), acao: 'criado' }] });
    if (error) throw error;
  }

  const amigavel = <T,>(p: Promise<T>) =>
    p.catch((e) => {
      throw erroAmigavel(e);
    });

  return {
    conta: criarConta(sb, sessao),

    assinar(o) {
      ouvintes = o;
      recarregar();
      let timer: ReturnType<typeof setTimeout> | undefined;
      const agendar = () => {
        clearTimeout(timer);
        timer = setTimeout(recarregar, 250);
      };
      const canal = sb.channel('frota');
      for (const table of ['reservas', 'veiculos', 'motoristas']) {
        canal.on('postgres_changes', { event: '*', schema: 'public', table }, agendar);
      }
      canal.subscribe((status) => {
        o.online(status === 'SUBSCRIBED');
        if (status === 'SUBSCRIBED') agendar(); // sincroniza ao reconectar
      });
      // Rede de segurança: ressincroniza ao voltar para a aba e a cada minuto.
      const aoFocar = () => document.visibilityState === 'visible' && agendar();
      document.addEventListener('visibilitychange', aoFocar);
      const intervalo = setInterval(recarregar, 60_000);
      return () => {
        ouvintes = null;
        clearTimeout(timer);
        clearInterval(intervalo);
        document.removeEventListener('visibilitychange', aoFocar);
        sb.removeChannel(canal);
      };
    },

    recarregar,

    /** Confere o conflito antes; se duas pessoas salvarem juntas, o banco recusa a segunda. */
    async salvarReserva(dados, id) {
      const conflitos = await buscarConflitos(dados, id);
      if (conflitos.length) throw new ConflitoReservaError(conflitos);
      const linha = { ...dados, inicio: dados.inicio.toISOString(), fim: dados.fim.toISOString() };
      try {
        if (id) await atualizar('reservas', id, 'editado', linha);
        else await inserir('reservas', { ...linha, status: 'agendada' });
      } catch (e) {
        if (codigo(e) === PG_SOBREPOSICAO) throw new ConflitoReservaError(await buscarConflitos(dados, id));
        throw erroAmigavel(e);
      }
    },

    async concluirReserva(id) {
      try {
        await atualizar('reservas', id, 'concluido', { status: 'concluida', concluida_em: agora() });
      } catch (e) {
        throw erroAmigavel(e);
      }
    },

    cancelarReserva: (id) => amigavel(atualizar('reservas', id, 'cancelado', { status: 'cancelada', cancelada_em: agora() })),

    async salvarVeiculo(dados, id) {
      try {
        if (id) await atualizar('veiculos', id, 'editado', { ...dados });
        else await inserir('veiculos', { ...dados, km_atual: 0, ativo: true }); // a coluna de KM é obrigatória no banco
      } catch (e) {
        if (codigo(e) === PG_DUPLICADO) throw new PlacaDuplicadaError();
        throw erroAmigavel(e);
      }
    },

    excluirVeiculo: (id) => amigavel(atualizar('veiculos', id, 'excluido', { ativo: false, excluido_em: agora() })),

    async excluirVeiculoEReservas(id, quantas) {
      const { error } = await sb.rpc('excluir_veiculo_e_reservas', { p_veiculo: id, p_reservas: quantas });
      if (error) throw erroAmigavel(error);
    },

    salvarMotorista: (dados, id) =>
      amigavel(id ? atualizar('motoristas', id, 'editado', { ...dados }) : inserir('motoristas', { ...dados, ativo: true })),

    definirAtivo: (tabela, id, ativo) => amigavel(atualizar(tabela, id, ativo ? 'reativado' : 'desativado', { ativo })),

    /** Cópia completa das tabelas, inclusive histórico e os KM antigos. */
    async exportarBackup() {
      const corpo: Linha = { gerado_em: agora() };
      for (const t of ['veiculos', 'motoristas', 'reservas'] as const) corpo[t] = await buscarTudo(t);
      const url = URL.createObjectURL(new Blob([JSON.stringify(corpo, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-frota-${agora().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
  };
}
