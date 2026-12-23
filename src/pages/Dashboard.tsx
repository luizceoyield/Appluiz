import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from 'recharts';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarPlus, Car, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Carro } from '../components/Carro';
import { ReservasPorDia } from '../components/CartaoReserva';
import { Placa } from '../components/Placa';
import { useReservaAcoes } from '../components/ReservaAcoes';
import { aguardandoConclusao, emUso, StatusBadge } from '../components/StatusBadge';
import { chaveMes, useAgora } from '../lib/agora';
import { useData } from '../lib/DataContext';
import { bonito, fmtHora, fmtPeriodo, nomeVeiculo, rotuloDia } from '../lib/format';
import type { Reserva, Veiculo } from '../lib/types';

const nomeMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const inicioDoMes = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export default function Dashboard() {
  const { reservas, veiculos, motoristas, veiculoPorId, motoristaPorId, carregando, somenteLeitura } = useData();
  const { concluir, detalhar, novaReserva } = useReservaAcoes();
  const agora = useAgora();
  const [listaPendentes] = useAutoAnimate<HTMLUListElement>({ duration: 220 });

  const frota = useMemo(
    () =>
      veiculos
        .filter((v) => v.ativo)
        .map((veiculo) => {
          const dele = reservas.filter((r) => r.veiculo_id === veiculo.id && r.status === 'agendada');
          return {
            veiculo,
            atual: dele.find((r) => emUso(r, agora)),
            proxima: dele.filter((r) => new Date(r.inicio) > agora).sort((a, b) => a.inicio.localeCompare(b.inicio))[0] as Reserva | undefined,
          };
        }),
    [veiculos, reservas, agora],
  );
  const livres = frota.filter((f) => !f.atual).length;

  const proximas = useMemo(
    () => reservas.filter((r) => r.status === 'agendada' && new Date(r.inicio) > agora).sort((a, b) => a.inicio.localeCompare(b.inicio)),
    [reservas, agora],
  );
  const pendentes = useMemo(
    () => reservas.filter((r) => aguardandoConclusao(r, agora)).sort((a, b) => a.fim.localeCompare(b.fim)),
    [reservas, agora],
  );

  const titulo = carregando
    ? 'Carros'
    : frota.length === 0
      ? 'Monte a sua frota'
      : livres === 0
        ? 'Nenhum carro livre agora'
        : livres === frota.length
          ? frota.length === 1 ? 'O carro está livre agora' : `Os ${frota.length} carros estão livres agora`
          : `${plural(livres, 'carro livre', 'carros livres')} agora`;

  return (
    <div className="space-y-10">
      <section>
        <h1 className="titulo-pagina">{titulo}</h1>

        {!carregando && !somenteLeitura && (veiculos.length === 0 || motoristas.length === 0) && (
          <div className="mt-3">
            <p className="text-nevoa-700">Cadastre os veículos e os motoristas. Depois é só reservar.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {veiculos.length === 0 && <Link to="/veiculos" className="btn-primario"><Car className="h-4 w-4" /> Cadastrar veículos</Link>}
              {motoristas.length === 0 && <Link to="/motoristas" className="btn-secundario"><Users className="h-4 w-4" /> Cadastrar motoristas</Link>}
            </div>
          </div>
        )}

        <ul className="mt-5 grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {frota.map((f) => (
            <li key={f.veiculo.id}>
              <CartaoCarro {...f} agora={agora} motorista={f.atual && motoristaPorId.get(f.atual.motorista_id)?.nome} onReservar={somenteLeitura ? undefined : () => novaReserva({ veiculoId: f.veiculo.id })} onAbrir={detalhar} />
            </li>
          ))}
        </ul>
      </section>

      <div className="grid items-start gap-10 xl:grid-cols-[1.3fr_1fr]">
        <section className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="titulo-secao">Próximas reservas</h2>
            <LinkSecao to="/calendario">Ver calendário</LinkSecao>
          </div>
          {proximas.length ? (
            <>
              <ReservasPorDia lista={proximas.slice(0, 5)} onAbrir={(r) => detalhar(r)} />
              {proximas.length > 5 && <div className="mt-4"><LinkSecao to="/reservas">Ver todas as {proximas.length}</LinkSecao></div>}
            </>
          ) : (
            <div className="rounded-2xl bg-nevoa-100 p-6">
              <p className="font-semibold text-sicoob-escuro">{carregando ? 'Carregando…' : 'Nenhuma reserva marcada'}</p>
              {!carregando && !somenteLeitura && frota.length > 0 && (
                <>
                  <p className="mt-1 text-sm text-nevoa-700">Os próximos dias estão livres.</p>
                  <button className="btn-primario mt-4" onClick={() => novaReserva()}><CalendarPlus className="h-4 w-4" /> Reservar um carro</button>
                </>
              )}
            </div>
          )}
        </section>

        {pendentes.length > 0 && (
          <section className="min-w-0">
            <div className="mb-1 flex items-center justify-between gap-3">
              <h2 className="titulo-secao">A concluir <span className="num ml-1 rounded-full bg-amber-200 px-2 py-0.5 text-sm text-amber-900">{pendentes.length}</span></h2>
              {pendentes.length > 3 && <LinkSecao to="/reservas?ver=concluir">Ver todas</LinkSecao>}
            </div>
            <p className="text-sm text-nevoa-600">O horário já terminou. O carro foi devolvido?</p>
            <ul ref={listaPendentes} className="mt-3 divide-y divide-nevoa-200">
              {pendentes.slice(0, 3).map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                  <button className="min-w-0 rounded-lg text-left" onClick={() => detalhar(r)}>
                    <span className="block font-semibold text-nevoa-900">{nomeVeiculo(veiculoPorId.get(r.veiculo_id))}</span>
                    <span className="block text-sm text-nevoa-600">{motoristaPorId.get(r.motorista_id)?.nome}{r.destino ? ` · ${bonito(r.destino)}` : ''}</span>
                    <span className="num block text-sm text-nevoa-600">{fmtPeriodo(r.inicio, r.fim)}</span>
                  </button>
                  {!somenteLeitura && <button className="btn-secundario shrink-0" onClick={() => concluir(r)}>Concluir</button>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <Resumo />
    </div>
  );
}

function LinkSecao({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-sicoob-acao hover:underline">
      {children} <ArrowRight className="h-4 w-4" />
    </Link>
  );
}

function CartaoCarro({ veiculo, atual, proxima, motorista, agora, onReservar, onAbrir }: {
  veiculo: Veiculo;
  atual?: Reserva;
  proxima?: Reserva;
  motorista?: string;
  agora: Date;
  onReservar?: () => void;
  onAbrir: (r: Reserva) => void;
}) {
  const { corDe } = useData();
  const ini = atual ? new Date(atual.inicio).getTime() : 0;
  const fim = atual ? new Date(atual.fim).getTime() : 1;
  const progresso = Math.min(100, Math.max(4, ((agora.getTime() - ini) / (fim - ini)) * 100));
  const quando = (iso: string) => {
    const dia = rotuloDia(new Date(iso), agora);
    return `${dia === 'Hoje' || dia === 'Amanhã' ? dia.toLowerCase() : dia} às ${fmtHora(iso)}`;
  };
  return (
    <article className="card flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-sicoob-escuro">{nomeVeiculo(veiculo)}</h2>
          <div className="mt-1.5"><Placa placa={veiculo.placa} /></div>
        </div>
        {atual ? (
          <StatusBadge reserva={atual} />
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sicoob-verde/15 px-2.5 py-1 text-xs font-semibold text-sicoob-livre"><span className="h-1.5 w-1.5 rounded-full bg-sicoob-verde" /> Livre</span>
        )}
      </div>
      <Carro modelo={veiculo.modelo} cor={corDe(veiculo.id)} className="mx-auto my-4 w-full max-w-[250px]" />
      {atual ? (
        <div className="mt-auto">
        <button className="w-full rounded-xl text-left" onClick={() => onAbrir(atual)}>
          <span className="block font-semibold text-nevoa-900">{motorista}</span>
          <span className="block text-sm text-nevoa-600">Devolve {quando(atual.fim)}</span>
          <span className="relative mt-3 block h-2.5 overflow-hidden rounded-full bg-nevoa-200">
            <span className="faixa-estrada absolute inset-y-0 left-0 animate-encher rounded-full bg-sicoob-acao transition-[width] duration-1000" style={{ width: `${progresso}%` }} />
          </span>
        </button>
        {onReservar && <button className="btn-secundario mt-4 w-full" onClick={onReservar} aria-label={`Reservar ${nomeVeiculo(veiculo)} para outro horário`}>Reservar outro horário</button>}
        </div>
      ) : (
        <div className="mt-auto">
          <p className="text-sm text-nevoa-600">{proxima ? `Próxima reserva: ${quando(proxima.inicio)}` : 'Sem reservas marcadas'}</p>
          {onReservar && <button className="btn-primario mt-3 w-full" onClick={onReservar} aria-label={`Reservar ${nomeVeiculo(veiculo)}`}>Reservar</button>}
        </div>
      )}
    </article>
  );
}

function Resumo() {
  const { reservas, veiculos, corDe } = useData();
  const agora = useAgora();
  // O mês acompanha o calendário sozinho, a menos que a pessoa tenha navegado para outro.
  const [mes, setMes] = useState(() => inicioDoMes(new Date()));
  const [seguindoAtual, setSeguindoAtual] = useState(true);
  const mesAtual = chaveMes(agora);
  useEffect(() => {
    if (seguindoAtual) setMes(inicioDoMes(new Date()));
  }, [mesAtual, seguindoAtual]);
  const mudarMes = (delta: number) => {
    const novo = new Date(mes.getFullYear(), mes.getMonth() + delta, 1);
    setMes(novo);
    setSeguindoAtual(chaveMes(novo) === mesAtual);
  };

  const { total, porHora, porVeiculo, pico } = useMemo(() => {
    const fim = new Date(mes.getFullYear(), mes.getMonth() + 1, 1);
    const doMes = reservas.filter((r) => r.status !== 'cancelada' && new Date(r.inicio) >= mes && new Date(r.inicio) < fim);
    const horas = Array.from({ length: 24 }, (_, h) => ({ h, hora: `${h}h`, total: 0 }));
    doMes.forEach((r) => horas[new Date(r.inicio).getHours()].total++);
    const usadas = horas.filter((x) => x.total).map((x) => x.h);
    return {
      total: doMes.length,
      porHora: horas.slice(Math.min(7, ...usadas), Math.max(18, ...usadas) + 1),
      pico: Math.max(0, ...horas.map((x) => x.total)),
      porVeiculo: veiculos
        .map((v) => ({ v, total: doMes.filter((r) => r.veiculo_id === v.id).length }))
        .filter((x) => x.total > 0)
        .sort((a, b) => b.total - a.total),
    };
  }, [reservas, veiculos, mes]);

  return (
    <section className="border-t border-nevoa-200 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="titulo-secao">Resumo do mês</h2>
        <div className="flex items-center">
          <button className="btn-icone" onClick={() => mudarMes(-1)} aria-label="Mês anterior"><ChevronLeft className="h-5 w-5" /></button>
          <span className="min-w-36 text-center text-sm font-semibold text-sicoob-escuro">{maiuscula(nomeMes.format(mes))}</span>
          <button className="btn-icone" onClick={() => mudarMes(1)} aria-label="Próximo mês"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
      {total === 0 ? (
        <p className="mt-4 text-nevoa-600">Nenhuma reserva neste mês.</p>
      ) : (
        <div className="mt-4 grid gap-8 lg:grid-cols-2 [&>*]:min-w-0">
          <div>
            <h3 className="font-semibold text-nevoa-800">{plural(total, 'reserva', 'reservas')} por carro</h3>
            <ul className="mt-4 space-y-4">
              {porVeiculo.map(({ v, total: n }) => (
                <li key={v.id}>
                  <p className="flex justify-between text-sm"><span className="font-medium text-nevoa-900">{nomeVeiculo(v)}</span><span className="num font-semibold text-nevoa-900">{n}</span></p>
                  <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-nevoa-200"><div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${(n / porVeiculo[0].total) * 100}%`, background: corDe(v.id) }} /></div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-nevoa-800">Horário de saída mais comum</h3>
            <div className="mt-3 h-48">
              <ResponsiveContainer>
                <BarChart data={porHora} margin={{ left: -28, right: 4, top: 4 }}>
                  <CartesianGrid vertical={false} stroke="#e9efef" />
                  <XAxis dataKey="hora" tick={{ fontSize: 12, fill: '#4a5e62', fontFamily: 'inherit' }} tickLine={false} axisLine={{ stroke: '#d7e0e1' }} interval="preserveStartEnd" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#4a5e62', fontFamily: 'inherit' }} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: '#e9efef', radius: 6 }} content={<Dica />} />
                  <Bar dataKey="total" radius={[6, 6, 2, 2]} maxBarSize={28} isAnimationActive={false}>
                    {porHora.map((p) => <Cell key={p.hora} fill={p.total === pico ? '#007A6E' : '#8a9ea1'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Dica({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  return <p className="rounded-xl bg-sicoob-noite px-3 py-2 text-sm font-semibold text-white">{label}: {plural(Number(payload[0].value ?? 0), 'reserva', 'reservas')}</p>;
}
