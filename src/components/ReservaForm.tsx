import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarCheck, Check, Loader2 } from 'lucide-react';
import { ConflitoReservaError, mensagemErro, sobrepoe } from '../lib/backend';
import { useData } from '../lib/DataContext';
import { isoDiaLocal, isoHoraLocal, juntarDataHora, nomeVeiculo } from '../lib/format';
import { useToast } from '../lib/toast';
import type { Reserva } from '../lib/types';
import { ConflitoAlerta } from './ConflitoAlerta';
import { Placa } from './Placa';

export interface PrefillReserva {
  data?: Date;
  veiculoId?: string;
}

interface Props {
  reserva?: Reserva; // edição
  prefill?: PrefillReserva;
  onSalvo: () => void;
  onCancelar: () => void;
}

export function ReservaForm({ reserva, prefill, onSalvo, onCancelar }: Props) {
  const { backend, veiculos, motoristas, reservas } = useData();
  const toast = useToast();

  const base = reserva ? new Date(reserva.inicio) : prefill?.data ?? new Date();
  const baseFim = reserva ? new Date(reserva.fim) : null;
  const temHora = reserva || (prefill?.data && (prefill.data.getHours() || prefill.data.getMinutes()));

  const [veiculoId, setVeiculoId] = useState(reserva?.veiculo_id ?? prefill?.veiculoId ?? '');
  const [motoristaId, setMotoristaId] = useState(reserva?.motorista_id ?? '');
  const [dataIni, setDataIni] = useState(isoDiaLocal(base));
  const [horaIni, setHoraIni] = useState(temHora ? isoHoraLocal(base) : '08:00');
  const [dataFim, setDataFim] = useState(isoDiaLocal(baseFim ?? base));
  const [horaFim, setHoraFim] = useState(
    baseFim ? isoHoraLocal(baseFim) : temHora ? isoHoraLocal(new Date(base.getTime() + 3600_000)) : '12:00',
  );
  const [destino, setDestino] = useState(reserva?.destino ?? '');
  const [finalidade, setFinalidade] = useState(reserva?.finalidade ?? '');
  const [salvando, setSalvando] = useState(false);
  const [conflitosServidor, setConflitosServidor] = useState<Reserva[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  // Mantém a data de retorno coerente quando a data de saída muda.
  useEffect(() => {
    setDataFim((f) => (f < dataIni ? dataIni : f));
  }, [dataIni]);

  const inicio = dataIni && horaIni ? juntarDataHora(dataIni, horaIni) : null;
  const fim = dataFim && horaFim ? juntarDataHora(dataFim, horaFim) : null;
  const intervaloInvalido = inicio && fim ? fim <= inicio : false;

  // Conflitos de cada veículo no período escolhido, com os dados em tempo real.
  const conflitosPorVeiculo = useMemo(() => {
    const mapa = new Map<string, Reserva[]>();
    if (!inicio || !fim || intervaloInvalido) return mapa;
    for (const r of reservas) {
      if (r.status === 'cancelada' || r.id === reserva?.id || !sobrepoe(inicio, fim, new Date(r.inicio), new Date(r.fim))) continue;
      mapa.set(r.veiculo_id, [...(mapa.get(r.veiculo_id) ?? []), r]);
    }
    return mapa;
  }, [dataIni, horaIni, dataFim, horaFim, reservas, reserva?.id, intervaloInvalido]);
  const conflitosLocais = conflitosPorVeiculo.get(veiculoId) ?? [];

  useEffect(() => setConflitosServidor(null), [veiculoId, dataIni, horaIni, dataFim, horaFim]);

  const conflitos = conflitosServidor ?? conflitosLocais;
  const ocupado = conflitos.length > 0;

  const veiculosAtivos = veiculos.filter((v) => v.ativo || v.id === reserva?.veiculo_id);
  const motoristasAtivos = motoristas.filter((m) => m.ativo || m.id === reserva?.motorista_id);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!inicio || !fim || intervaloInvalido || ocupado) return;
    setSalvando(true);
    setErro(null);
    try {
      await backend.salvarReserva(
        {
          veiculo_id: veiculoId,
          motorista_id: motoristaId,
          inicio,
          fim,
          destino: destino.trim() || null,
          finalidade: finalidade.trim() || null,
        },
        reserva?.id,
      );
      toast('sucesso', reserva ? 'Reserva atualizada.' : 'Reserva gravada com sucesso.');
      onSalvo();
    } catch (err) {
      if (err instanceof ConflitoReservaError) setConflitosServidor(err.conflitos);
      else setErro(`Não foi possível salvar: ${mensagemErro(err)}. Seus dados continuam no formulário.`);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="min-w-0">
          <label className="rotulo" htmlFor="dataIni">Data de saída *</label>
          <input id="dataIni" type="date" className="campo" required value={dataIni} onChange={(e) => setDataIni(e.target.value)} />
        </div>
        <div className="min-w-0">
          <label className="rotulo" htmlFor="horaIni">Hora início *</label>
          <input id="horaIni" type="time" className="campo" required value={horaIni} onChange={(e) => setHoraIni(e.target.value)} />
        </div>
        <div className="min-w-0">
          <label className="rotulo" htmlFor="dataFim">Data de retorno *</label>
          <input id="dataFim" type="date" className="campo" required min={dataIni} value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
        </div>
        <div className="min-w-0">
          <label className="rotulo" htmlFor="horaFim">Hora fim *</label>
          <input id="horaFim" type="time" className="campo" required value={horaFim} onChange={(e) => setHoraFim(e.target.value)} />
        </div>
      </div>

      {intervaloInvalido && (
        <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
          O horário de fim precisa ser depois do horário de início.
        </p>
      )}
      <fieldset>
        <legend className="rotulo">Veículo *</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {veiculosAtivos.map((v) => {
            const livre = !conflitosPorVeiculo.has(v.id);
            const escolhido = v.id === veiculoId;
            return (
              <label
                key={v.id}
                className={`relative flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition focus-within:ring-2 focus-within:ring-sicoob-turquesa ${
                  escolhido ? 'border-sicoob-turquesa bg-sicoob-turquesa-claro/60' : 'border-nevoa-200 hover:border-nevoa-300'
                }`}
              >
                <input type="radio" name="veiculo" required value={v.id} checked={escolhido} onChange={() => setVeiculoId(v.id)} className="absolute inset-0 cursor-pointer opacity-0" />
                <Placa placa={v.placa} tamanho="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-nevoa-900">{nomeVeiculo(v)}</span>
                  {!intervaloInvalido && (
                    <span className={`text-xs font-semibold ${livre ? 'text-[#4d7a0c]' : 'text-red-700'}`}>{livre ? 'Livre neste horário' : 'Ocupado neste horário'}</span>
                  )}
                </span>
                {escolhido && <Check className="h-5 w-5 shrink-0 text-[#00766b]" />}
              </label>
            );
          })}
        </div>
        {veiculosAtivos.length === 0 && <p className="text-sm text-nevoa-500">Nenhum veículo ativo. Cadastre um na aba Veículos.</p>}
      </fieldset>

      {ocupado && <ConflitoAlerta conflitos={conflitos} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="rotulo" htmlFor="motorista">Motorista *</label>
          <select id="motorista" className="campo" required value={motoristaId} onChange={(e) => setMotoristaId(e.target.value)}>
            <option value="">Selecione…</option>
            {motoristasAtivos.map((m) => (
              <option key={m.id} value={m.id}>{m.nome} — {m.cargo}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="rotulo" htmlFor="destino">Destino</label>
          <input id="destino" className="campo" placeholder="Ex.: Agência de Jaru" value={destino} onChange={(e) => setDestino(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="rotulo" htmlFor="finalidade">Finalidade</label>
          <textarea id="finalidade" rows={2} className="campo" placeholder="Ex.: Visita a cooperados" value={finalidade} onChange={(e) => setFinalidade(e.target.value)} />
        </div>
      </div>

      {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="btn-primario" disabled={salvando || ocupado || intervaloInvalido}>
          {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarCheck className="h-4 w-4" />}
          {reserva ? 'Salvar alterações' : 'Confirmar reserva'}
        </button>
      </div>
    </form>
  );
}
