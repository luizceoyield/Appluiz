import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Ban, Flag, Pencil, Plus } from 'lucide-react';
import { useReservaAcoes } from '../components/ReservaAcoes';
import { Placa } from '../components/Placa';
import { aguardandoConclusao, StatusBadge } from '../components/StatusBadge';
import { useAgora } from '../lib/agora';
import { useData } from '../lib/DataContext';
import { fmtPeriodo, nomeVeiculo } from '../lib/format';
import type { Reserva } from '../lib/types';

const filtros = {
  todas: 'Todas',
  futuras: 'Agendadas',
  pendentes: 'Aguardando conclusão',
  concluida: 'Concluídas',
  cancelada: 'Canceladas',
} as const;
type Filtro = keyof typeof filtros;

export default function Reservas() {
  const { reservas, veiculos, veiculoPorId, motoristaPorId, somenteLeitura } = useData();
  const { novaReserva, detalhar, concluir, editar, cancelar } = useReservaAcoes();
  const agora = useAgora();
  const { search } = useLocation();
  const [filtro, setFiltro] = useState<Filtro>(() => (new URLSearchParams(search).get('filtro') === 'pendentes' ? 'pendentes' : 'todas'));
  const [veiculoId, setVeiculoId] = useState('');
  const [busca, setBusca] = useState('');

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return reservas
      .filter((r) => {
        if (veiculoId && r.veiculo_id !== veiculoId) return false;
        if (filtro === 'futuras' && !(r.status === 'agendada' && !aguardandoConclusao(r, agora))) return false;
        if (filtro === 'pendentes' && !aguardandoConclusao(r, agora)) return false;
        if ((filtro === 'concluida' || filtro === 'cancelada') && r.status !== filtro) return false;
        if (!termo) return true;
        const texto = [nomeVeiculo(veiculoPorId.get(r.veiculo_id)), veiculoPorId.get(r.veiculo_id)?.placa, motoristaPorId.get(r.motorista_id)?.nome, r.destino, r.finalidade]
          .join(' ')
          .toLowerCase();
        return texto.includes(termo);
      })
      .sort((a, b) => b.inicio.localeCompare(a.inicio));
  }, [reservas, filtro, veiculoId, busca, veiculoPorId, motoristaPorId, agora]);

  const acoes = (r: Reserva) =>
    r.status === 'agendada' && !somenteLeitura && (
      <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
        <button className="btn-destaque px-2.5 py-1.5 text-xs" onClick={() => concluir(r)}><Flag className="h-3.5 w-3.5" /> Concluir</button>
        <button className="btn-secundario px-2.5 py-1.5 text-xs" onClick={() => editar(r)} aria-label="Editar"><Pencil className="h-3.5 w-3.5" /></button>
        <button className="btn-secundario px-2.5 py-1.5 text-xs text-red-600" onClick={() => cancelar(r)} aria-label="Cancelar"><Ban className="h-3.5 w-3.5" /></button>
      </div>
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="eyebrow">Agenda</p>
          <h1 className="titulo-pagina">Reservas</h1>
          <p className="text-sm text-nevoa-500">Agendadas, em andamento e histórico completo</p>
        </div>
        {!somenteLeitura && <button className="btn-primario shrink-0 self-start whitespace-nowrap" onClick={() => novaReserva()}><Plus className="h-4 w-4" /> Nova reserva</button>}
      </div>

      <div className="card space-y-3 p-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(Object.keys(filtros) as Filtro[]).map((f) => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`whitespace-nowrap ${filtro === f ? 'chip-ativo' : 'chip-inativo'}`}
            >
              {filtros[f]}
            </button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <input className="campo" id="busca" placeholder="Buscar carro, motorista ou destino" value={busca} onChange={(e) => setBusca(e.target.value)} />
          <select className="campo" value={veiculoId} onChange={(e) => setVeiculoId(e.target.value)}>
            <option value="">Todos os veículos</option>
            {veiculos.map((v) => <option key={v.id} value={v.id}>{nomeVeiculo(v)} — {v.placa}</option>)}
          </select>
        </div>
      </div>

      {lista.length === 0 ? (
        <p className="card p-10 text-center text-sm text-nevoa-400">Nenhuma reserva encontrada.</p>
      ) : (
        <>
          {/* Celular e tablet: cartões */}
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:hidden">
            {lista.map((r) => (
              <li key={r.id} className="card-interativo cursor-pointer p-4" onClick={() => detalhar(r, true)}>
                <div className="flex items-start justify-between gap-2">
                  <Placa placa={veiculoPorId.get(r.veiculo_id)?.placa} />
                  <StatusBadge reserva={r} />
                </div>
                <p className="mt-2 truncate font-semibold text-sicoob-escuro">{nomeVeiculo(veiculoPorId.get(r.veiculo_id))}</p>
                <p className="text-sm text-nevoa-700">{motoristaPorId.get(r.motorista_id)?.nome}</p>
                <p className="break-words text-xs text-nevoa-500">{fmtPeriodo(r.inicio, r.fim)}{r.destino ? ` · ${r.destino}` : ''}</p>
                {r.status === 'agendada' && !somenteLeitura && <div className="mt-3">{acoes(r)}</div>}
              </li>
            ))}
          </ul>

          {/* Telas largas: tabela */}
          <div className="card hidden overflow-x-auto 2xl:block">
            <table className="w-full whitespace-nowrap text-sm">
              <thead className="bg-nevoa-50 text-left text-[11px] uppercase tracking-[0.1em] text-nevoa-500">
                <tr>
                  <th className="px-3 py-3">Veículo</th>
                  <th className="px-3 py-3">Motorista</th>
                  <th className="px-3 py-3">Período</th>
                  <th className="px-3 py-3">Destino</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nevoa-100">
                {lista.map((r) => (
                  <tr key={r.id} className="cursor-pointer transition hover:bg-sicoob-turquesa-claro/40" onClick={() => detalhar(r, true)}>
                    <td className="px-3 py-3">
                      <span className="flex flex-col items-start gap-1">
                        <Placa placa={veiculoPorId.get(r.veiculo_id)?.placa} tamanho="sm" />
                        <span className="font-semibold text-sicoob-escuro">{nomeVeiculo(veiculoPorId.get(r.veiculo_id))}</span>
                      </span>
                    </td>
                    <td className="max-w-[170px] truncate px-3 py-3">{motoristaPorId.get(r.motorista_id)?.nome}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-nevoa-600">{fmtPeriodo(r.inicio, r.fim)}</td>
                    <td className="max-w-[120px] truncate px-3 py-3 text-nevoa-600" title={r.destino ?? undefined}>{r.destino ?? '—'}</td>
                    <td className="px-3 py-3"><StatusBadge reserva={r} /></td>
                    <td className="px-3 py-3">{acoes(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
