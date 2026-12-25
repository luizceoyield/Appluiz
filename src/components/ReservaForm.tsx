import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarCheck, Check, Loader2 } from 'lucide-react';
import { ConflitoReservaError, mensagemErro, sobrepoe, type DadosReserva } from '../lib/backend';
import { useData } from '../lib/DataContext';
import { bonito, isoDiaLocal, isoHoraLocal, juntarDataHora, nomeVeiculo } from '../lib/format';
import { useToast } from '../lib/toast';
import type { Reserva } from '../lib/types';
import { ConflitoAlerta } from './ConflitoAlerta';
import { Carro } from './Carro';
import { Placa } from './Placa';

export interface PrefillReserva {
  data?: Date;
  veiculoId?: string;
}

interface Props {
  reserva?: Reserva; // edição
  prefill?: PrefillReserva;
  /** A pessoa mexeu em algum campo. */
  onAlterar: () => void;
  onSalvo: (dados: DadosReserva) => void;
  onCancelar: () => void;
}

const ULTIMO_MOTORISTA = 'frota-ultimo-motorista';

const ATALHOS = [
  { nome: 'Manhã', de: '08:00', ate: '12:00' },
  { nome: 'Tarde', de: '13:00', ate: '18:00' },
  { nome: 'Dia todo', de: '08:00', ate: '18:00' },
];

/** Sugere o próximo horário útil: a próxima meia hora de hoje, ou 08:00 de amanhã se já for tarde. */
function sugerirPeriodo(dia?: Date) {
  const agora = new Date();
  const noDia = (d: Date, h: number, m = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
  if (dia && isoDiaLocal(dia) !== isoDiaLocal(agora)) return { ini: noDia(dia, 8), fim: noDia(dia, 12) };
  const meia = 30 * 60_000;
  const ini = new Date(Math.max(Math.ceil(agora.getTime() / meia) * meia, noDia(agora, 7).getTime()));
  if (ini >= noDia(agora, 17) && !dia) {
    const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);
    return { ini: noDia(amanha, 8), fim: noDia(amanha, 12) };
  }
  const expediente = noDia(agora, 18);
  const quatroHoras = new Date(ini.getTime() + 8 * meia);
  return { ini, fim: ini < noDia(agora, 17) && quatroHoras > expediente ? expediente : quatroHoras };
}

export function ReservaForm({ reserva, prefill, onAlterar, onSalvo, onCancelar }: Props) {
  const { backend, veiculos, motoristas, reservas, corDe } = useData();
  const toast = useToast();
  const [periodo] = useState(() => (reserva ? { ini: new Date(reserva.inicio), fim: new Date(reserva.fim) } : sugerirPeriodo(prefill?.data)));

  const [veiculoId, setVeiculoId] = useState(reserva?.veiculo_id ?? prefill?.veiculoId ?? '');
  const [motoristaId, setMotoristaId] = useState(() => {
    if (reserva) return reserva.motorista_id;
    const ultimo = localStorage.getItem(ULTIMO_MOTORISTA);
    return motoristas.some((m) => m.id === ultimo && m.ativo) ? ultimo! : '';
  });
  const [dataIni, setDataIni] = useState(isoDiaLocal(periodo.ini));
  const [horaIni, setHoraIni] = useState(isoHoraLocal(periodo.ini));
  const [dataFim, setDataFim] = useState(isoDiaLocal(periodo.fim));
  const [horaFim, setHoraFim] = useState(isoHoraLocal(periodo.fim));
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
      const dados = {
        veiculo_id: veiculoId,
        motorista_id: motoristaId,
        inicio,
        fim,
        destino: destino.trim() || null,
        finalidade: finalidade.trim() || null,
      };
      await backend.salvarReserva(dados, reserva?.id);
      localStorage.setItem(ULTIMO_MOTORISTA, motoristaId);
      if (reserva) toast('sucesso', 'Reserva atualizada.');
      onSalvo(dados);
    } catch (err) {
      if (err instanceof ConflitoReservaError) setConflitosServidor(err.conflitos);
      else setErro(`Não foi possível salvar: ${mensagemErro(err)}. Seus dados continuam no formulário.`);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={enviar} onChange={onAlterar} className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Horários prontos">
        {ATALHOS.map((a) => {
          const ativo = horaIni === a.de && horaFim === a.ate && dataFim === dataIni;
          return (
            <button
              key={a.nome}
              type="button"
              aria-pressed={ativo}
              className={ativo ? 'chip-ativo' : 'chip-inativo'}
              onClick={() => {
                setHoraIni(a.de);
                setHoraFim(a.ate);
                setDataFim(dataIni);
                onAlterar();
              }}
            >
              {a.nome}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="min-w-0">
          <label className="rotulo" htmlFor="dataIni">Dia da saída *</label>
          <input id="dataIni" type="date" className="campo" required value={dataIni} onChange={(e) => setDataIni(e.target.value)} />
        </div>
        <div className="min-w-0">
          <label className="rotulo" htmlFor="horaIni">Saída às *</label>
          <input id="horaIni" type="time" className="campo" required value={horaIni} onChange={(e) => setHoraIni(e.target.value)} />
        </div>
        <div className="min-w-0">
          <label className="rotulo" htmlFor="dataFim">Dia do retorno *</label>
          <input id="dataFim" type="date" className="campo" required min={dataIni} value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
        </div>
        <div className="min-w-0">
          <label className="rotulo" htmlFor="horaFim">Retorno às *</label>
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
                className={`relative flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3 transition-colors duration-300 focus-within:ring-2 focus-within:ring-sicoob-acao focus-within:ring-offset-2 ${
                  !livre ? 'border-red-200 bg-red-50' : escolhido ? 'border-sicoob-acao bg-sicoob-turquesa-claro' : 'border-nevoa-200 hover:border-nevoa-300'
                }`}
              >
                <input type="radio" name="veiculo" required value={v.id} checked={escolhido} onChange={() => setVeiculoId(v.id)} className="absolute inset-0 cursor-pointer opacity-0" />
                <Carro modelo={v.modelo} cor={corDe(v.id)} className={`w-20 shrink-0 transition-opacity duration-300 ${livre ? '' : 'opacity-40'}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-nevoa-900">{nomeVeiculo(v)}</span>
                  <Placa placa={v.placa} tamanho="sm" />
                  {!intervaloInvalido && (
                    <span className={`mt-1 block text-xs font-semibold transition-colors duration-300 ${livre ? 'text-sicoob-livre' : 'text-red-700'}`}>{livre ? 'Livre' : 'Ocupado'} neste horário</span>
                  )}
                </span>
                {escolhido && <Check className={`h-5 w-5 shrink-0 ${livre ? 'text-sicoob-acao' : 'text-red-700'}`} strokeWidth={3} />}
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
              <option key={m.id} value={m.id}>{bonito(m.nome)}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="rotulo" htmlFor="destino">Destino</label>
          <input id="destino" className="campo" placeholder="Ex.: Agência de Jaru" autoComplete="off" value={destino} onChange={(e) => setDestino(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="rotulo" htmlFor="finalidade">Finalidade</label>
          <textarea id="finalidade" rows={2} className="campo" placeholder="Ex.: Visita a cooperados" value={finalidade} onChange={(e) => setFinalidade(e.target.value)} />
        </div>
      </div>

      {erro && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

      <div className="sticky bottom-[calc(var(--pe)*-1)] z-10 -mx-5 -mb-[var(--pe)] flex gap-2 border-t border-nevoa-200 bg-white px-5 pb-[var(--pe)] pt-3 sm:-mx-6 sm:justify-end sm:px-6">
        <button type="button" className="btn-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="btn-primario flex-1 py-3 sm:flex-none" disabled={salvando || ocupado || intervaloInvalido}>
          {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarCheck className="h-4 w-4" />}
          {reserva ? 'Salvar alterações' : 'Reservar'}
        </button>
      </div>
    </form>
  );
}
