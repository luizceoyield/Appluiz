import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Ban, CalendarPlus, Flag, Pencil, Plus, Search } from 'lucide-react';
import { ReservasPorDia } from '../components/CartaoReserva';
import { useReservaAcoes } from '../components/ReservaAcoes';
import { aguardandoConclusao } from '../components/StatusBadge';
import { useAgora } from '../lib/agora';
import { useData } from '../lib/DataContext';
import { nomeVeiculo } from '../lib/format';
import type { Reserva } from '../lib/types';

type Aba = 'proximas' | 'concluir' | 'historico';
const POR_VEZ = 20;
const semAcento = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export default function Reservas() {
  const { reservas, veiculos, veiculoPorId, motoristaPorId, somenteLeitura, carregando } = useData();
  const { novaReserva, detalhar, concluir, editar, cancelar } = useReservaAcoes();
  const agora = useAgora();
  const [params, setParams] = useSearchParams();
  const pedida = params.get('ver');
  const aba: Aba = pedida === 'concluir' || pedida === 'historico' ? pedida : 'proximas';
  const [veiculoId, setVeiculoId] = useState('');
  const [busca, setBusca] = useState('');
  const [limite, setLimite] = useState(POR_VEZ);

  const abas = useMemo(() => {
    const termo = semAcento(busca.trim());
    const passa = (r: Reserva) => {
      if (veiculoId && r.veiculo_id !== veiculoId) return false;
      if (!termo) return true;
      const v = veiculoPorId.get(r.veiculo_id);
      return semAcento([nomeVeiculo(v), v?.placa, motoristaPorId.get(r.motorista_id)?.nome, r.destino, r.finalidade].join(' ')).includes(termo);
    };
    const lista = reservas.filter(passa);
    const crescente = (a: Reserva, b: Reserva) => a.inicio.localeCompare(b.inicio);
    return {
      proximas: lista.filter((r) => r.status === 'agendada' && !aguardandoConclusao(r, agora)).sort(crescente),
      concluir: lista.filter((r) => aguardandoConclusao(r, agora)).sort(crescente),
      historico: lista.filter((r) => r.status !== 'agendada').sort((a, b) => crescente(b, a)),
    };
  }, [reservas, veiculoId, busca, veiculoPorId, motoristaPorId, agora]);

  const lista = abas[aba];
  const filtrando = Boolean(busca.trim() || veiculoId);

  const acoes = (r: Reserva) =>
    r.status === 'agendada' && !somenteLeitura ? (
      <>
        {new Date(r.inicio) <= agora && <button className="btn-primario" onClick={() => concluir(r)}><Flag className="h-4 w-4" /> Concluir</button>}
        <button className="btn-secundario" onClick={() => editar(r)}><Pencil className="h-4 w-4" /> Editar</button>
        <button className="btn-secundario text-red-700" onClick={() => cancelar(r)}><Ban className="h-4 w-4" /> Cancelar</button>
      </>
    ) : undefined;

  const rotulos: Record<Aba, string> = { proximas: 'Próximas', concluir: 'A concluir', historico: 'Histórico' };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="titulo-pagina">Reservas</h1>
        {/* No computador, "Nova reserva" já fica no menu lateral. */}
        {!somenteLeitura && <button className="btn-primario md:hidden" onClick={() => novaReserva()}><Plus className="h-4 w-4" /> Reservar</button>}
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] rounded-2xl bg-nevoa-100 p-1" role="group" aria-label="Quais reservas mostrar">
        {(Object.keys(rotulos) as Aba[]).map((a) => (
          <button
            key={a}
            aria-pressed={aba === a}
            onClick={() => {
              setLimite(POR_VEZ);
              setParams(a === 'proximas' ? {} : { ver: a }, { replace: true });
            }}
            className={`min-h-11 whitespace-nowrap rounded-xl px-2 text-sm sm:px-6 font-semibold transition ${aba === a ? 'bg-white text-sicoob-escuro shadow-sm' : 'text-nevoa-600 hover:text-nevoa-900'}`}
          >
            {rotulos[a]}
            {a === 'concluir' && abas.concluir.length > 0 && <span className="num ml-1.5 rounded-full bg-amber-200 px-1.5 py-0.5 text-xs text-amber-900">{abas.concluir.length}</span>}
          </button>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-nevoa-500" />
          <input type="search" className="campo pl-10" aria-label="Buscar nesta lista" placeholder="Motorista ou destino" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
        <select className="campo" aria-label="Carro" value={veiculoId} onChange={(e) => setVeiculoId(e.target.value)}>
          <option value="">Todos os carros</option>
          {veiculos.map((v) => <option key={v.id} value={v.id}>{nomeVeiculo(v)} · {v.placa}{v.excluido_em ? ' (excluído)' : ''}</option>)}
        </select>
      </div>

      {lista.length > 0 ? (
        <>
          <ReservasPorDia key={aba} lista={lista.slice(0, limite)} onAbrir={(r) => detalhar(r, true)} acoes={acoes} />
          {lista.length > limite && (
            <button className="btn-secundario w-full" onClick={() => setLimite(limite + POR_VEZ)}>Mostrar mais {Math.min(POR_VEZ, lista.length - limite)}</button>
          )}
        </>
      ) : (
        <div className="py-12 text-center">
          <p className="font-semibold text-sicoob-escuro">
            {carregando ? 'Carregando…' : filtrando ? 'Nada encontrado nesta lista' : aba === 'proximas' ? 'Nenhuma reserva marcada' : aba === 'concluir' ? 'Tudo em dia' : 'O histórico ainda está vazio'}
          </p>
          {!carregando && filtrando ? (
            <button className="btn-secundario mt-4" onClick={() => { setBusca(''); setVeiculoId(''); }}>Limpar busca</button>
          ) : (
            !carregando && aba === 'proximas' && !somenteLeitura && (
              <button className="btn-primario mt-4" onClick={() => novaReserva()}><CalendarPlus className="h-4 w-4" /> Reservar um carro</button>
            )
          )}
        </div>
      )}
    </div>
  );
}
