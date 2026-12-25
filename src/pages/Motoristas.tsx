import { useMemo, useState, type FormEvent } from 'react';
import { Loader2, LogOut, Pencil, Plus, Power, RotateCcw, Sparkles } from 'lucide-react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Modal } from '../components/Modal';
import { useConfirmar } from '../components/Confirmar';
import { useNovidades } from '../components/Novidades';
import { mensagemErro } from '../lib/backend';
import { useData } from '../lib/DataContext';
import { bonito } from '../lib/format';
import { useToast } from '../lib/toast';
import type { Motorista } from '../lib/types';

export default function Motoristas() {
  const { backend, motoristas, reservas, recarregar, somenteLeitura } = useData();
  const [listaRef] = useAutoAnimate<HTMLUListElement>({ duration: 220 });
  const reservasPorMotorista = useMemo(() => {
    const m = new Map<string, number>();
    reservas.filter((r) => r.status !== 'cancelada').forEach((r) => m.set(r.motorista_id, (m.get(r.motorista_id) ?? 0) + 1));
    return m;
  }, [reservas]);
  const toast = useToast();
  const confirmar = useConfirmar();
  const [editando, setEditando] = useState<Motorista | 'novo' | null>(null);
  const [mostrarInativos, setMostrarInativos] = useState(false);

  const lista = motoristas.filter((m) => mostrarInativos || m.ativo);

  async function alternarAtivo(m: Motorista) {
    if (
      m.ativo &&
      !(await confirmar({
        titulo: 'Desativar motorista',
        mensagem: `Desativar ${bonito(m.nome)}? O histórico de reservas é mantido e é possível reativar depois.`,
        confirmar: 'Desativar',
        perigo: true,
      }))
    )
      return;
    try {
      await backend.definirAtivo('motoristas', m.id, !m.ativo);
    } catch (e) {
      return toast('erro', mensagemErro(e));
    }
    toast('sucesso', m.ativo ? 'Motorista desativado.' : 'Motorista reativado.');
    recarregar();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="titulo-pagina">Motoristas</h1>
        {!somenteLeitura && lista.length > 0 && <button className="btn-secundario" onClick={() => setEditando('novo')}><Plus className="h-4 w-4" /> Novo motorista</button>}
      </div>

      {lista.length === 0 ? (
        <div className="py-12 text-center">
          <p className="font-semibold text-sicoob-escuro">Nenhum motorista cadastrado</p>
          {!somenteLeitura && <button className="btn-primario mt-4" onClick={() => setEditando('novo')}><Plus className="h-4 w-4" /> Cadastrar motorista</button>}
        </div>
      ) : (
        <ul ref={listaRef} className="divide-y divide-nevoa-200">
          {lista.map((m) => {
            const total = reservasPorMotorista.get(m.id) ?? 0;
            const nome = bonito(m.nome);
            return (
              <li key={m.id} className={`flex items-center gap-3 py-4 ${m.ativo ? '' : 'opacity-70'}`}>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sicoob-escuro font-display text-sm font-bold text-white" aria-hidden="true">
                  {nome.split(' ').filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold text-nevoa-900">{nome}</h2>
                  <p className="text-sm text-nevoa-600">{bonito(m.cargo)}</p>
                  <p className="num flex flex-wrap items-center gap-x-3 text-sm text-nevoa-600">
                    {m.telefone && <a className="py-1 font-medium text-sicoob-acao hover:underline" href={`tel:${m.telefone.replace(/[^\d+]/g, '')}`}>{m.telefone}</a>}
                    <span>{m.ativo ? `${total} ${total === 1 ? 'reserva' : 'reservas'}` : 'Inativo'}</span>
                  </p>
                </div>
                {!somenteLeitura && (
                  <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                    <button className="btn-secundario px-3" onClick={() => setEditando(m)}><Pencil className="h-4 w-4" /> Editar</button>
                    <button className="btn px-3 text-nevoa-600 hover:bg-nevoa-100" onClick={() => alternarAtivo(m)}>
                      {m.ativo ? <Power className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />} {m.ativo ? 'Desativar' : 'Reativar'}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {motoristas.some((m) => !m.ativo) && (
        <label className="flex min-h-11 w-fit items-center gap-2.5 text-sm text-nevoa-700">
          <input type="checkbox" className="h-5 w-5 accent-sicoob-acao" checked={mostrarInativos} onChange={(e) => setMostrarInativos(e.target.checked)} /> Mostrar inativos
        </label>
      )}

      <MinhaConta />

      <Modal aberto={editando !== null} titulo={editando === 'novo' ? 'Novo motorista' : 'Editar motorista'} onFechar={() => setEditando(null)}>
        {editando !== null && (
          <FormMotorista
            motorista={editando === 'novo' ? undefined : editando}
            onSalvo={() => {
              setEditando(null);
              recarregar();
            }}
            onCancelar={() => setEditando(null)}
          />
        )}
      </Modal>
    </div>
  );
}

/** Único lugar do app para sair da conta. */
function MinhaConta() {
  const { conta } = useData().backend;
  const confirmar = useConfirmar();
  const verNovidades = useNovidades();
  const toast = useToast();
  if (!conta) return null;

  async function sair() {
    const ok = await confirmar({
      titulo: 'Sair da conta',
      mensagem: 'Quer mesmo sair da conta? Para usar o app de novo, será preciso informar e-mail e senha.',
      confirmar: 'Sair da conta',
      perigo: true,
    });
    if (!ok) return;
    try {
      await conta!.sair();
    } catch (e) {
      toast('erro', `Não foi possível sair: ${mensagemErro(e)}`);
    }
  }

  return (
    <section className="card !mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h2 className="font-semibold text-sicoob-escuro">Sua conta</h2>
        <p className="truncate text-sm text-nevoa-600">{conta.email}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className="btn-secundario" onClick={verNovidades}><Sparkles className="h-4 w-4" /> Rever novidades</button>
        <button className="btn-secundario text-red-700" onClick={sair}><LogOut className="h-4 w-4" /> Sair da conta</button>
      </div>
    </section>
  );
}

function FormMotorista({ motorista, onSalvo, onCancelar }: { motorista?: Motorista; onSalvo: () => void; onCancelar: () => void }) {
  const toast = useToast();
  const { backend } = useData();
  const [nome, setNome] = useState(motorista?.nome ?? '');
  const [cargo, setCargo] = useState(motorista?.cargo ?? '');
  const [telefone, setTelefone] = useState(motorista?.telefone ?? '');
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    try {
      await backend.salvarMotorista({ nome: nome.trim(), cargo: cargo.trim(), telefone: telefone.trim() || null }, motorista?.id);
    } catch (err) {
      return setErro(`Não foi possível salvar: ${mensagemErro(err)}`);
    } finally {
      setSalvando(false);
    }
    toast('sucesso', motorista ? 'Motorista atualizado.' : 'Motorista cadastrado.');
    onSalvo();
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      <div>
        <label className="rotulo" htmlFor="nome">Nome completo *</label>
        <input id="nome" className="campo" required value={nome} onChange={(e) => setNome(e.target.value)} />
      </div>
      <div>
        <label className="rotulo" htmlFor="cargo">Cargo *</label>
        <input id="cargo" className="campo" required placeholder="Ex.: Gerente de Relacionamento" value={cargo} onChange={(e) => setCargo(e.target.value)} />
      </div>
      <div>
        <label className="rotulo" htmlFor="telefone">Telefone</label>
        <input id="telefone" type="tel" className="campo" placeholder="(69) 90000-0000" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
      </div>
      {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="btn-primario" disabled={salvando}>{salvando && <Loader2 className="h-4 w-4 animate-spin" />} Salvar</button>
      </div>
    </form>
  );
}
