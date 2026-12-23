import { useState } from 'react';
import { Flag, Loader2 } from 'lucide-react';
import { mensagemErro } from '../lib/backend';
import { useData } from '../lib/DataContext';
import { fmtPeriodo, nomeVeiculo } from '../lib/format';
import { useToast } from '../lib/toast';
import type { Reserva } from '../lib/types';
import { Placa } from './Placa';

interface Props {
  reserva: Reserva;
  onConcluido: () => void;
  onCancelar: () => void;
}

export function ConcluirForm({ reserva, onConcluido, onCancelar }: Props) {
  const { backend, veiculoPorId, motoristaPorId } = useData();
  const toast = useToast();
  const veiculo = veiculoPorId.get(reserva.veiculo_id);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function concluir() {
    setSalvando(true);
    setErro(null);
    try {
      await backend.concluirReserva(reserva.id);
      toast('sucesso', 'Reserva concluída.');
      onConcluido();
    } catch (err) {
      setErro(`Não foi possível concluir: ${mensagemErro(err)}`);
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-nevoa-700">O carro foi devolvido? Ao concluir, a reserva vai para o histórico.</p>
      <div className="flex items-center gap-3 rounded-2xl bg-nevoa-50 p-3 text-sm">
        <Placa placa={veiculo?.placa} />
        <div className="min-w-0">
          <p className="truncate font-semibold text-sicoob-escuro">{nomeVeiculo(veiculo)}</p>
          <p className="truncate text-nevoa-700">{motoristaPorId.get(reserva.motorista_id)?.nome}</p>
          <p className="text-nevoa-600">{fmtPeriodo(reserva.inicio, reserva.fim)}</p>
        </div>
      </div>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn-secundario" onClick={onCancelar}>Voltar</button>
        <button type="button" className="btn-destaque" disabled={salvando} onClick={concluir}>
          {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className="h-4 w-4" />} Concluir reserva
        </button>
      </div>
    </div>
  );
}
