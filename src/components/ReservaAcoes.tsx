import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Ban, Flag, Pencil } from 'lucide-react';
import { mensagemErro, type DadosReserva } from '../lib/backend';
import { useAgora } from '../lib/agora';
import { useData } from '../lib/DataContext';
import { bonito, fmtHorario, fmtPeriodo, nomeVeiculo } from '../lib/format';
import { useToast } from '../lib/toast';
import type { Reserva } from '../lib/types';
import { ConcluirForm } from './ConcluirForm';
import { useConfirmar } from './Confirmar';
import { Modal } from './Modal';
import { ReservaConfirmada } from './ReservaConfirmada';
import { ReservaForm, type PrefillReserva } from './ReservaForm';
import { Carro } from './Carro';
import { Placa } from './Placa';
import { StatusBadge } from './StatusBadge';

type Estado =
  | { tipo: 'nova'; prefill?: PrefillReserva }
  | { tipo: 'editar'; reserva: Reserva }
  | { tipo: 'concluir'; reserva: Reserva }
  | { tipo: 'confirmada'; dados: DadosReserva }
  | { tipo: 'detalhe'; reserva: Reserva; podeConcluir: boolean }
  | null;

interface Acoes {
  novaReserva: (prefill?: PrefillReserva) => void;
  editar: (r: Reserva) => void;
  concluir: (r: Reserva) => void;
  /** `podeConcluir`: a conclusão só é oferecida na aba Reservas. */
  detalhar: (r: Reserva, podeConcluir?: boolean) => void;
  cancelar: (r: Reserva) => Promise<void>;
}

const dataLonga = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

const Ctx = createContext<Acoes | null>(null);

export function ReservaAcoesProvider({ children }: { children: ReactNode }) {
  const { backend, recarregar, veiculoPorId, motoristaPorId, corDe, somenteLeitura } = useData();
  const confirmar = useConfirmar();
  const toast = useToast();
  const [estado, setEstado] = useState<Estado>(null);
  const fechar = useCallback(() => setEstado(null), []);
  const aposGravar = useCallback(() => {
    setEstado(null);
    recarregar();
  }, [recarregar]);

  const agora = useAgora();

  // Fechar o formulário com algo preenchido pede confirmação, para ninguém perder o que digitou.
  const preenchido = useRef(false);
  const fecharForm = useCallback(async () => {
    if (preenchido.current) {
      const descartar = await confirmar({
        titulo: 'Descartar o que você preencheu?',
        mensagem: 'A reserva ainda não foi gravada.',
        confirmar: 'Descartar',
        voltar: 'Continuar preenchendo',
        perigo: true,
      });
      if (!descartar) return;
    }
    preenchido.current = false;
    setEstado(null);
  }, [confirmar]);
  const abrirForm = (e: Estado) => {
    preenchido.current = false;
    setEstado(e);
  };

  const cancelar = useCallback(
    async (r: Reserva) => {
      const v = veiculoPorId.get(r.veiculo_id);
      const ok = await confirmar({
        titulo: 'Cancelar reserva',
        mensagem: `Cancelar a reserva de ${nomeVeiculo(v)} (${v?.placa ?? '—'}) em ${fmtPeriodo(r.inicio, r.fim)}?\n\nO horário fica livre e o registro continua guardado no histórico.`,
        confirmar: 'Cancelar reserva',
        perigo: true,
      });
      if (!ok) return;
      try {
        await backend.cancelarReserva(r.id);
        toast('sucesso', 'Reserva cancelada. O horário foi liberado.');
        aposGravar();
      } catch (e) {
        toast('erro', `Não foi possível cancelar: ${mensagemErro(e)}`);
      }
    },
    [veiculoPorId, toast, aposGravar, confirmar, backend],
  );

  const acoes: Acoes = {
    novaReserva: (prefill) => (somenteLeitura ? toast('erro', 'Você tem acesso apenas para visualizar.') : abrirForm({ tipo: 'nova', prefill })),
    editar: (reserva) => abrirForm({ tipo: 'editar', reserva }),
    concluir: (reserva) => setEstado({ tipo: 'concluir', reserva }),
    detalhar: (reserva, podeConcluir = false) => setEstado({ tipo: 'detalhe', reserva, podeConcluir }),
    cancelar,
  };

  const r = estado && 'reserva' in estado ? estado.reserva : null;

  return (
    <Ctx.Provider value={acoes}>
      {children}

      <Modal aberto={estado?.tipo === 'nova' || estado?.tipo === 'editar'} titulo={estado?.tipo === 'editar' ? 'Editar reserva' : 'Nova reserva'} onFechar={fecharForm} largura="max-w-2xl">
        {(estado?.tipo === 'nova' || estado?.tipo === 'editar') && (
          <ReservaForm
            key={estado.tipo === 'editar' ? estado.reserva.id : 'nova'}
            reserva={estado.tipo === 'editar' ? estado.reserva : undefined}
            prefill={estado.tipo === 'nova' ? estado.prefill : undefined}
            onAlterar={() => (preenchido.current = true)}
            onSalvo={(dados) => {
              preenchido.current = false;
              if (estado.tipo === 'nova') setEstado({ tipo: 'confirmada', dados });
              else setEstado(null);
              recarregar();
            }}
            onCancelar={fecharForm}
          />
        )}
      </Modal>

      <Modal aberto={estado?.tipo === 'confirmada'} titulo="Nova reserva" onFechar={fechar} largura="max-w-md">
        {estado?.tipo === 'confirmada' && <ReservaConfirmada dados={estado.dados} onFechar={fechar} />}
      </Modal>

      <Modal aberto={estado?.tipo === 'concluir'} titulo="Concluir reserva" onFechar={fechar}>
        {estado?.tipo === 'concluir' && <ConcluirForm reserva={estado.reserva} onConcluido={aposGravar} onCancelar={fechar} />}
      </Modal>

      <Modal aberto={estado?.tipo === 'detalhe'} titulo="Detalhes da reserva" onFechar={fechar}>
        {estado?.tipo === 'detalhe' && r && (
          <div className="space-y-4">
            <div className="flex items-end justify-between gap-3 rounded-2xl bg-nevoa-50 px-4 pt-4">
              <div className="min-w-0 pb-4">
                <p className="font-display text-lg font-semibold text-sicoob-escuro">{nomeVeiculo(veiculoPorId.get(r.veiculo_id))}</p>
                <div className="mt-1.5"><Placa placa={veiculoPorId.get(r.veiculo_id)?.placa} /></div>
              </div>
              <Carro modelo={veiculoPorId.get(r.veiculo_id)?.modelo} cor={corDe(r.veiculo_id)} className="w-36 shrink-0" />
            </div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="num font-display text-2xl font-bold text-sicoob-escuro">{fmtHorario(r.inicio, r.fim)}</p>
                <p className="text-sm text-nevoa-600 first-letter:uppercase">{dataLonga.format(new Date(r.inicio))}</p>
              </div>
              <StatusBadge reserva={r} />
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Item rotulo="Motorista" valor={motoristaPorId.get(r.motorista_id)?.nome ?? '—'} />
              <Item rotulo="Cargo" valor={motoristaPorId.get(r.motorista_id)?.cargo ?? '—'} />
              <Item rotulo="Destino" valor={bonito(r.destino) || 'Não informado'} span />
              {r.finalidade && <Item rotulo="Finalidade" valor={bonito(r.finalidade)} span />}
            </dl>
            {r.status === 'agendada' && !somenteLeitura && (
              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <button className="btn-secundario" onClick={() => cancelar(r)}><Ban className="h-4 w-4" /> Cancelar reserva</button>
                <button className="btn-secundario" onClick={() => abrirForm({ tipo: 'editar', reserva: r })}><Pencil className="h-4 w-4" /> Editar</button>
                {estado.podeConcluir && new Date(r.inicio) <= agora && (
                  <button className="btn-destaque" onClick={() => setEstado({ tipo: 'concluir', reserva: r })}><Flag className="h-4 w-4" /> Concluir</button>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </Ctx.Provider>
  );
}

function Item({ rotulo, valor, span }: { rotulo: string; valor: string; span?: boolean }) {
  return (
    <div className={span ? 'col-span-2' : ''}>
      <dt className="text-nevoa-600">{rotulo}</dt>
      <dd className="whitespace-pre-line font-semibold text-nevoa-900 [overflow-wrap:anywhere]">{valor}</dd>
    </div>
  );
}

export function useReservaAcoes() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useReservaAcoes precisa estar dentro de <ReservaAcoesProvider>');
  return ctx;
}
