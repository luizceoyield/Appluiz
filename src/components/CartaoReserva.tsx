import type { ReactNode } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { useAgora } from '../lib/agora';
import { useData } from '../lib/DataContext';
import { bonito, fmtHorario, isoDiaLocal, nomeVeiculo, partesDia, rotuloDia } from '../lib/format';
import type { Reserva } from '../lib/types';
import { Carro } from './Carro';
import { Placa } from './Placa';
import { StatusBadge } from './StatusBadge';

/** Uma reserva: horário em destaque, depois carro, motorista e destino. */
export function CartaoReserva({ r, onAbrir, acoes }: { r: Reserva; onAbrir: () => void; acoes?: ReactNode }) {
  const { veiculoPorId, motoristaPorId, corDe } = useData();
  const v = veiculoPorId.get(r.veiculo_id);
  return (
    <div className={`card-interativo ${r.status === 'cancelada' ? 'opacity-70' : ''}`}>
      <button onClick={onAbrir} className="block w-full rounded-2xl p-4 text-left">
        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <span className="num font-display text-lg font-bold leading-tight text-sicoob-escuro sm:text-xl">{fmtHorario(r.inicio, r.fim)}</span>
          <StatusBadge reserva={r} />
        </span>
        <span className="mt-3 flex items-center gap-3.5">
          <Carro modelo={v?.modelo} cor={corDe(r.veiculo_id)} className="w-[76px] shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold text-nevoa-900">{nomeVeiculo(v)}</span>
              <Placa placa={v?.placa} tamanho="sm" />
            </span>
            <span className="mt-0.5 block text-sm text-nevoa-600 [overflow-wrap:anywhere]">
              {motoristaPorId.get(r.motorista_id)?.nome ?? '—'}
              {r.destino ? ` · ${bonito(r.destino)}` : ''}
            </span>
          </span>
        </span>
      </button>
      {acoes && <div className="flex flex-wrap gap-2 px-4 pb-4">{acoes}</div>}
    </div>
  );
}

/** Reservas agrupadas por dia, com o bloco de data à esquerda. */
export function ReservasPorDia({ lista, onAbrir, acoes }: { lista: Reserva[]; onAbrir: (r: Reserva) => void; acoes?: (r: Reserva) => ReactNode }) {
  const agora = useAgora();
  const [ref] = useAutoAnimate<HTMLDivElement>({ duration: 220 });
  const grupos = new Map<string, Reserva[]>();
  for (const r of lista) {
    const dia = isoDiaLocal(new Date(r.inicio));
    grupos.set(dia, [...(grupos.get(dia) ?? []), r]);
  }
  return (
    <div ref={ref} className="space-y-6">
      {[...grupos].map(([dia, itens]) => {
        const data = new Date(itens[0].inicio);
        return <GrupoDia key={dia} data={data} rotulo={rotuloDia(data, agora)} itens={itens} onAbrir={onAbrir} acoes={acoes} />;
      })}
    </div>
  );
}

function GrupoDia({ data, rotulo, itens, onAbrir, acoes }: { data: Date; rotulo: string; itens: Reserva[]; onAbrir: (r: Reserva) => void; acoes?: (r: Reserva) => ReactNode }) {
  const [ref] = useAutoAnimate<HTMLUListElement>({ duration: 220 });
  const p = partesDia(data);
  const perto = rotulo === 'Hoje' || rotulo === 'Amanhã';
  return (
    <section className="flex gap-3 sm:gap-5" aria-label={rotulo}>
      <div className="w-12 shrink-0 pt-3 text-center sm:w-16">
        <p className="num font-display text-3xl font-bold leading-none text-sicoob-escuro sm:text-4xl">{p.dia}</p>
        <p className="mt-1 text-sm font-semibold uppercase text-nevoa-600">{p.mes}</p>
        <p className={`text-xs ${perto ? 'font-semibold text-sicoob-acao' : 'text-nevoa-600'}`}>{perto ? rotulo : p.semana}</p>
      </div>
      <ul ref={ref} className="min-w-0 flex-1 space-y-3">
        {itens.map((r) => (
          <li key={r.id}><CartaoReserva r={r} onAbrir={() => onAbrir(r)} acoes={acoes?.(r)} /></li>
        ))}
      </ul>
    </section>
  );
}
