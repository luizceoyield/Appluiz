import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import ptBrLocale from '@fullcalendar/core/locales/pt-br';
import type { EventContentArg } from '@fullcalendar/core';
import { CalendarPlus, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Carro } from '../components/Carro';
import { CartaoReserva } from '../components/CartaoReserva';
import { Modal } from '../components/Modal';
import { Placa } from '../components/Placa';
import { useReservaAcoes } from '../components/ReservaAcoes';
import { chaveMes, useAgora } from '../lib/agora';
import { useData } from '../lib/DataContext';
import { bonito, fmtHora, isoDiaLocal, nomeCurto, nomeVeiculo, partesDia } from '../lib/format';
import { useMidia } from '../lib/midia';
import type { Reserva, Veiculo } from '../lib/types';

type Visao = 'mes' | 'semana';

const dataLonga = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const nomeMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const maisDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const domingo = (d: Date) => maisDias(d, -d.getDay());
const ocupaDia = (r: Reserva, dia: Date) => new Date(r.inicio) < maisDias(dia, 1) && new Date(r.fim) > maisDias(dia, 0);

export default function Calendario() {
  const { reservas, veiculos, somenteLeitura } = useData();
  const { novaReserva, detalhar } = useReservaAcoes();
  const agora = useAgora();
  // Abaixo disso, sete colunas com texto cortariam o nome do carro.
  const larga = useMidia('(min-width: 1100px)');
  const [params, setParams] = useSearchParams();
  const visao: Visao = params.get('visao') === 'semana' ? 'semana' : 'mes';
  const [filtro, setFiltro] = useState('');
  const [mostrarCanceladas, setMostrarCanceladas] = useState(false);
  /** Dia de referência: define o mês ou a semana na tela e, no celular, o dia listado. */
  const [dia, setDia] = useState(() => maisDias(new Date(), 0));
  const [sentido, setSentido] = useState<'frente' | 'tras' | null>(null);
  const [diaAberto, setDiaAberto] = useState<Date | null>(null);

  // Na virada do dia, se a tela estava em "hoje", acompanha sozinha.
  const hoje = isoDiaLocal(agora);
  const hojeAnterior = useRef(hoje);
  useEffect(() => {
    const antes = hojeAnterior.current;
    if (antes !== hoje) setDia((d) => (isoDiaLocal(d) === antes ? maisDias(new Date(), 0) : d));
    hojeAnterior.current = hoje;
  }, [hoje]);

  const irPara = (novo: Date) => {
    const chave = (d: Date) => (visao === 'mes' ? new Date(d.getFullYear(), d.getMonth(), 1) : domingo(d)).getTime();
    if (chave(novo) !== chave(dia)) setSentido(novo > dia ? 'frente' : 'tras');
    setDia(novo);
  };
  const passo = (n: number) => {
    if (visao === 'semana') return irPara(maisDias(dia, 7 * n));
    const primeiro = new Date(dia.getFullYear(), dia.getMonth() + n, 1);
    irPara(chaveMes(primeiro) === chaveMes(agora) ? maisDias(agora, 0) : primeiro);
  };

  const visiveis = useMemo(
    () => reservas.filter((r) => (mostrarCanceladas || r.status !== 'cancelada') && (!filtro || r.veiculo_id === filtro)).sort((a, b) => a.inicio.localeCompare(b.inicio)),
    [reservas, filtro, mostrarCanceladas],
  );

  const semana = Array.from({ length: 7 }, (_, i) => maisDias(domingo(dia), i));
  const carros = veiculos.filter((v) => (!filtro || v.id === filtro) && (v.ativo || visiveis.some((r) => r.veiculo_id === v.id && semana.some((d) => ocupaDia(r, d)))));

  const a = partesDia(semana[0]);
  const b = partesDia(semana[6]);
  const titulo = visao === 'mes' ? maiuscula(nomeMes.format(dia)) : `${a.dia}${a.mes === b.mes ? '' : ` ${a.mes}`} a ${b.dia} ${b.mes}`;
  const chaveTela = visao === 'mes' ? chaveMes(dia) : isoDiaLocal(semana[0]);
  const reservar = somenteLeitura ? undefined : (d: Date, veiculoId?: string) => novaReserva({ data: d, veiculoId: veiculoId ?? (filtro || undefined) });
  const unidade = visao === 'mes' ? { ant: 'Mês anterior', prox: 'Próximo mês' } : { ant: 'Semana anterior', prox: 'Próxima semana' };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="titulo-pagina">Calendário</h1>
        <div className="grid w-full grid-cols-2 rounded-2xl bg-nevoa-100 p-1 sm:w-60" role="group" aria-label="Visão do calendário">
          {(['mes', 'semana'] as Visao[]).map((v) => (
            <button
              key={v}
              aria-pressed={visao === v}
              onClick={() => {
                setSentido(null);
                setParams(v === 'mes' ? {} : { visao: v }, { replace: true });
              }}
              className={`min-h-11 rounded-xl text-sm font-semibold transition ${visao === v ? 'bg-white text-sicoob-escuro shadow-sm' : 'text-nevoa-600 hover:text-nevoa-900'}`}
            >
              {v === 'mes' ? 'Mês' : 'Semana'}
            </button>
          ))}
        </div>
      </div>

      <FiltroCarros valor={filtro} onMudar={setFiltro} />

      <div className="flex items-center justify-between gap-2">
        <h2 className="titulo-secao" aria-live="polite">{titulo}</h2>
        <div className="flex items-center">
          <button className="btn-icone" onClick={() => passo(-1)} aria-label={unidade.ant}><ChevronLeft className="h-5 w-5" /></button>
          <button className="btn-secundario px-3" onClick={() => irPara(maisDias(agora, 0))}>Hoje</button>
          <button className="btn-icone" onClick={() => passo(1)} aria-label={unidade.prox}><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>

      <div className="!mt-2 overflow-x-clip">
        <div key={`${visao}-${chaveTela}`} className={sentido === 'frente' ? 'animate-avancar' : sentido === 'tras' ? 'animate-recuar' : ''}>
          {visao === 'semana' ? (
            <Semana dias={semana} carros={carros} reservas={visiveis} hoje={hoje} larga={larga} onAbrir={(r) => detalhar(r)} onReservar={reservar} />
          ) : larga ? (
            <MesGrande dia={dia} reservas={visiveis} onDia={setDiaAberto} onAbrir={(r) => detalhar(r)} />
          ) : (
            <MesCompacto dia={dia} reservas={visiveis} hoje={hoje} onDia={irPara} />
          )}
        </div>
      </div>

      {visao === 'mes' && !larga && (
        <section>
          <h2 className="titulo-secao mb-3">{maiuscula(dataLonga.format(dia))}</h2>
          <DoDia dia={dia} reservas={visiveis} filtro={filtro} onAbrir={(r) => detalhar(r)} onReservar={reservar} />
        </section>
      )}

      <label className="flex min-h-11 w-fit items-center gap-2.5 text-sm text-nevoa-700">
        <input type="checkbox" className="h-5 w-5 accent-sicoob-acao" checked={mostrarCanceladas} onChange={(e) => setMostrarCanceladas(e.target.checked)} /> Mostrar canceladas
      </label>

      <Modal aberto={diaAberto !== null} titulo={diaAberto ? maiuscula(dataLonga.format(diaAberto)) : ''} onFechar={() => setDiaAberto(null)}>
        {diaAberto && (
          <DoDia
            dia={diaAberto}
            reservas={visiveis}
            filtro={filtro}
            onAbrir={(r) => { setDiaAberto(null); detalhar(r); }}
            onReservar={reservar && ((d) => { setDiaAberto(null); reservar(d); })}
          />
        )}
      </Modal>
    </div>
  );
}

function FiltroCarros({ valor, onMudar }: { valor: string; onMudar: (id: string) => void }) {
  const { veiculos, corDe } = useData();
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por carro">
      <button onClick={() => onMudar('')} aria-pressed={!valor} className={!valor ? 'chip-ativo' : 'chip-inativo'}>Todos</button>
      {veiculos.filter((v) => v.ativo).map((v) => (
        <button key={v.id} onClick={() => onMudar(valor === v.id ? '' : v.id)} aria-pressed={valor === v.id} aria-label={`${nomeVeiculo(v)}, placa ${v.placa}`} className={valor === v.id ? 'chip-ativo' : 'chip-inativo'}>
          <span className="h-3 w-3 rounded-full ring-1 ring-white" style={{ background: corDe(v.id) }} /> {bonito(v.modelo)}
        </button>
      ))}
    </div>
  );
}

/** Reservas de um dia e quais carros estão livres nele. */
function DoDia({ dia, reservas, filtro, onAbrir, onReservar }: { dia: Date; reservas: Reserva[]; filtro: string; onAbrir: (r: Reserva) => void; onReservar?: (d: Date) => void }) {
  const { veiculos } = useData();
  const lista = reservas.filter((r) => ocupaDia(r, dia));
  const ocupados = new Set(lista.filter((r) => r.status !== 'cancelada').map((r) => r.veiculo_id));
  const ativos = veiculos.filter((v) => v.ativo && (!filtro || v.id === filtro));
  const livres = ativos.filter((v) => !ocupados.has(v.id));
  return (
    <div className="space-y-4">
      {lista.length > 0 && <ul className="space-y-3">{lista.map((r) => <li key={r.id}><CartaoReserva r={r} onAbrir={() => onAbrir(r)} /></li>)}</ul>}
      {ativos.length > 0 && (
        <p className="text-sm text-nevoa-700">
          {livres.length === 0
            ? 'Todos os carros têm reserva neste dia, mas pode haver horários livres.'
            : <><span className="font-semibold text-sicoob-livre">{livres.length === 1 ? 'Livre' : 'Livres'} o dia todo:</span> {livres.map((v) => nomeVeiculo(v)).join(', ')}</>}
        </p>
      )}
      {onReservar && <button className="btn-primario w-full sm:w-auto" onClick={() => onReservar(dia)}><CalendarPlus className="h-4 w-4" /> Reservar neste dia</button>}
    </div>
  );
}

/** Mês no celular e no tablet: um marcador por reserva, sem texto miúdo. Os detalhes ficam na lista abaixo. */
function MesCompacto({ dia, reservas, hoje, onDia }: { dia: Date; reservas: Reserva[]; hoje: string; onDia: (d: Date) => void }) {
  const { corDe } = useData();
  const inicio = domingo(new Date(dia.getFullYear(), dia.getMonth(), 1));
  const ultimo = new Date(dia.getFullYear(), dia.getMonth() + 1, 0);
  const total = Math.ceil((new Date(dia.getFullYear(), dia.getMonth(), 1).getDay() + ultimo.getDate()) / 7) * 7;
  const dias = Array.from({ length: total }, (_, i) => maisDias(inicio, i));
  const escolhido = isoDiaLocal(dia);
  return (
    <div className="card p-2">
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-nevoa-600" aria-hidden="true">
        {dias.slice(0, 7).map((d) => <span key={d.getDay()} className="py-2">{partesDia(d).semana}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {dias.map((d) => {
          const iso = isoDiaLocal(d);
          const doDia = reservas.filter((r) => r.status !== 'cancelada' && ocupaDia(r, d));
          const ativo = iso === escolhido;
          const cor = ativo ? 'bg-sicoob-escuro text-white' : iso === hoje ? 'bg-sicoob-turquesa-claro text-sicoob-escuro' : d.getMonth() === dia.getMonth() ? 'text-nevoa-900' : 'text-nevoa-500';
          return (
            <button
              key={iso}
              onClick={() => onDia(d)}
              aria-pressed={ativo}
              aria-label={`${dataLonga.format(d)}, ${doDia.length === 0 ? 'sem reservas' : doDia.length === 1 ? '1 reserva' : `${doDia.length} reservas`}`}
              className={`num flex h-12 flex-col items-center justify-center gap-1 rounded-xl text-base font-semibold transition-colors ${cor}`}
            >
              {d.getDate()}
              <span className="flex h-2 gap-0.5">
                {doDia.slice(0, 4).map((r) => <span key={r.id} className={`h-2 w-2 rounded-full ${ativo ? 'ring-1 ring-white' : ''}`} style={{ background: corDe(r.veiculo_id) }} />)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MesGrande({ dia, reservas, onDia, onAbrir }: { dia: Date; reservas: Reserva[]; onDia: (d: Date) => void; onAbrir: (r: Reserva) => void }) {
  const { veiculoPorId, motoristaPorId, corDe } = useData();
  const eventos = useMemo(
    () =>
      reservas.map((r) => {
        const v = veiculoPorId.get(r.veiculo_id);
        const motorista = motoristaPorId.get(r.motorista_id)?.nome;
        return {
          id: r.id,
          title: `${nomeVeiculo(v)} · ${v?.placa ?? ''} · ${motorista ?? ''}`,
          start: r.inicio,
          end: r.fim,
          backgroundColor: corDe(r.veiculo_id),
          textColor: '#ffffff',
          display: 'block',
          classNames: r.status === 'cancelada' ? ['fc-event-cancelada'] : [],
          extendedProps: { carro: bonito(v?.modelo), placa: v?.placa, motorista: nomeCurto(motorista) },
        };
      }),
    [reservas, veiculoPorId, motoristaPorId, corDe],
  );
  return (
    <div className="card p-3">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        locale={ptBrLocale}
        initialView="dayGridMonth"
        initialDate={dia}
        headerToolbar={false}
        fixedWeekCount={false}
        height="auto"
        events={eventos}
        dayMaxEvents={3}
        moreLinkClick={(info) => {
          onDia(info.date);
          // Qualquer valor verdadeiro que não seja texto impede o popover padrão.
          return true as never;
        }}
        moreLinkContent={(arg) => `+${arg.num} mais`}
        eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
        dateClick={(info) => onDia(info.date)}
        eventClick={(info) => {
          const r = reservas.find((x) => x.id === info.event.id);
          if (r) onAbrir(r);
        }}
        eventContent={renderEvento}
      />
    </div>
  );
}

function renderEvento(arg: EventContentArg) {
  const { carro, placa, motorista } = arg.event.extendedProps as { carro?: string; placa?: string; motorista?: string };
  return (
    <div className="overflow-hidden leading-snug">
      <p className="truncate font-semibold">{arg.timeText} {carro || 'Veículo'}</p>
      <p className="truncate">{placa}<span className="hidden xl:inline"> · {motorista}</span></p>
    </div>
  );
}

/** Um carro por linha (em telas estreitas, um por coluna). Tocar em um espaço vazio inicia a reserva. */
function Semana({ dias, carros, reservas, hoje, larga, onAbrir, onReservar }: {
  dias: Date[];
  carros: Veiculo[];
  reservas: Reserva[];
  hoje: string;
  larga: boolean;
  onAbrir: (r: Reserva) => void;
  onReservar?: (d: Date, veiculoId: string) => void;
}) {
  const { corDe } = useData();
  if (!carros.length) return <p className="py-8 text-center text-nevoa-600">Nenhum carro para mostrar.</p>;

  const rotuloDia = (d: Date) => {
    const p = partesDia(d);
    const eHoje = isoDiaLocal(d) === hoje;
    return (
      <span className={`inline-flex flex-col items-center rounded-xl px-2 py-1 ${eHoje ? 'bg-sicoob-escuro text-white' : 'text-nevoa-700'}`}>
        <span className="text-xs font-semibold">{p.semana}</span>
        <span className="num font-display text-lg font-bold leading-tight">{p.dia}</span>
      </span>
    );
  };
  const rotuloCarro = (v: Veiculo) => (
    <span className="flex flex-col items-center gap-1 text-sm font-semibold text-nevoa-900">
      <Carro modelo={v.modelo} cor={corDe(v.id)} className="w-16" />
      {bonito(v.modelo)}
      <Placa placa={v.placa} tamanho="sm" />
    </span>
  );
  const celula = (d: Date, v: Veiculo) => (
    <Celula key={`${isoDiaLocal(d)}-${v.id}`} dia={d} veiculo={v} hoje={hoje} reservas={reservas.filter((r) => r.veiculo_id === v.id && ocupaDia(r, d))} onAbrir={onAbrir} onReservar={onReservar} />
  );

  return (
    <div className="card overflow-x-auto p-2">
      <table className="h-px w-full table-fixed border-separate border-spacing-1" style={{ minWidth: larga ? 720 : 56 + carros.length * 120 }}>
        <thead>
          <tr>
            <th className={larga ? 'w-28' : 'w-14'}><span className="sr-only">{larga ? 'Carro' : 'Dia'}</span></th>
            {larga ? dias.map((d) => <th key={+d} scope="col">{rotuloDia(d)}</th>) : carros.map((v) => <th key={v.id} scope="col" className="pb-1">{rotuloCarro(v)}</th>)}
          </tr>
        </thead>
        <tbody>
          {larga
            ? carros.map((v) => <tr key={v.id}><th scope="row">{rotuloCarro(v)}</th>{dias.map((d) => celula(d, v))}</tr>)
            : dias.map((d) => <tr key={+d}><th scope="row">{rotuloDia(d)}</th>{carros.map((v) => celula(d, v))}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

function Celula({ dia, veiculo, hoje, reservas, onAbrir, onReservar }: { dia: Date; veiculo: Veiculo; hoje: string; reservas: Reserva[]; onAbrir: (r: Reserva) => void; onReservar?: (d: Date, veiculoId: string) => void }) {
  const { motoristaPorId, corDe } = useData();
  const passado = isoDiaLocal(dia) < hoje;
  const fimDoDia = maisDias(dia, 1);
  // Em viagem de vários dias, mostra só a parte que cai neste dia.
  const horario = (r: Reserva) => {
    const comecaAntes = new Date(r.inicio) < dia;
    const terminaDepois = new Date(r.fim) > fimDoDia;
    if (comecaAntes && terminaDepois) return 'Dia todo';
    if (comecaAntes) return `até ${fmtHora(r.fim)}`;
    return terminaDepois ? `desde ${fmtHora(r.inicio)}` : `${fmtHora(r.inicio)}–${fmtHora(r.fim)}`;
  };
  return (
    <td className={`h-full rounded-xl p-0 align-top ${passado ? 'bg-nevoa-100/60' : 'bg-nevoa-50'}`}>
      <div className="flex h-full min-h-14 flex-col gap-1 p-1">
        {reservas.map((r) => (
          <button
            key={r.id}
            onClick={() => onAbrir(r)}
            className={`min-h-11 w-full rounded-lg px-2 py-1 text-left text-xs leading-snug text-white transition hover:brightness-110 ${r.status === 'cancelada' ? 'line-through opacity-60' : ''}`}
            style={{ background: corDe(veiculo.id) }}
          >
            <span className="num block font-bold">{horario(r)}</span>
            <span className="block truncate">{nomeCurto(motoristaPorId.get(r.motorista_id)?.nome)}</span>
          </button>
        ))}
        {onReservar && veiculo.ativo && !passado && (
          <button
            onClick={() => onReservar(dia, veiculo.id)}
            aria-label={`Reservar ${nomeVeiculo(veiculo)} em ${dataLonga.format(dia)}`}
            className="flex min-h-11 flex-1 items-center justify-center rounded-lg text-nevoa-500 transition hover:bg-sicoob-turquesa-claro hover:text-sicoob-acao"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>
    </td>
  );
}
