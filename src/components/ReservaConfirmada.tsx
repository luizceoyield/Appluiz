import { CalendarPlus, Check } from 'lucide-react';
import { linkGoogleAgenda, linkOutlook } from '../lib/agenda';
import type { DadosReserva } from '../lib/backend';
import { useData } from '../lib/DataContext';
import { bonito, fmtHorario, nomeVeiculo } from '../lib/format';
import { Carro } from './Carro';
import { Placa } from './Placa';

const dataLonga = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

export function ReservaConfirmada({ dados, onFechar }: { dados: DadosReserva; onFechar: () => void }) {
  const { veiculoPorId, motoristaPorId, corDe } = useData();
  const v = veiculoPorId.get(dados.veiculo_id);
  return (
    <div className="text-center" role="status">
      {/* O carro chega pela faixa de estrada e para. */}
      <div className="relative -mx-5 overflow-hidden bg-sicoob-turquesa-claro pt-8 sm:-mx-6">
        <Carro modelo={v?.modelo} cor={corDe(dados.veiculo_id)} andando className="relative z-10 mx-auto w-56 animate-chegar" />
        <div className="relative -mt-3 h-6 bg-sicoob-noite">
          <div className="faixa-estrada absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 animate-frear" />
        </div>
      </div>
      <p className="mt-6 inline-flex items-center gap-2 font-display text-2xl font-bold text-sicoob-escuro">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-sicoob-acao text-white"><Check className="h-5 w-5" strokeWidth={3} /></span>
        Carro reservado
      </p>
      <p className="mt-4 first-letter:uppercase text-nevoa-700">{dataLonga.format(dados.inicio)}</p>
      <p className="num font-display text-2xl font-bold text-sicoob-escuro">{fmtHorario(dados.inicio.toISOString(), dados.fim.toISOString())}</p>
      <p className="mt-3 flex items-center justify-center gap-2 font-semibold text-nevoa-900">{nomeVeiculo(v)} <Placa placa={v?.placa} tamanho="sm" /></p>
      <p className="mt-1 text-sm text-nevoa-600 [overflow-wrap:anywhere]">
        {motoristaPorId.get(dados.motorista_id)?.nome}
        {dados.destino ? ` · ${bonito(dados.destino)}` : ''}
      </p>

      <p className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-nevoa-700"><CalendarPlus className="h-4 w-4" /> Adicionar à agenda</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <a className="btn-secundario" href={linkGoogleAgenda(dados, v)} target="_blank" rel="noreferrer">Google</a>
        <a className="btn-secundario" href={linkOutlook(dados, v)} target="_blank" rel="noreferrer">Outlook / Teams</a>
      </div>
      <button className="btn-primario mt-3 w-full py-3" onClick={onFechar}>Pronto</button>
    </div>
  );
}
