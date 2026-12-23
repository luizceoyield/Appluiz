import type { DadosReserva } from './backend';
import { nomeVeiculo } from './format';
import type { Veiculo } from './types';

const utc = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const resumo = (v?: Veiculo) => `Reserva: ${nomeVeiculo(v)}${v ? ` (${v.placa})` : ''}`;

export function linkGoogleAgenda(r: DadosReserva, v?: Veiculo) {
  const p = new URLSearchParams({ action: 'TEMPLATE', text: resumo(v), dates: `${utc(r.inicio)}/${utc(r.fim)}`, location: r.destino ?? '', details: r.finalidade ?? '' });
  return `https://calendar.google.com/calendar/render?${p}`;
}

/**
 * Abre o Outlook da conta de trabalho com o compromisso preenchido; a pessoa só salva.
 * O calendário do Teams é o mesmo. Usa %20 porque o Outlook mostra o "+" dos espaços no título.
 */
export function linkOutlook(r: DadosReserva, v?: Veiculo) {
  const data = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, '+00:00');
  const p = new URLSearchParams({
    path: '/calendar/action/compose', rru: 'addevent', subject: resumo(v),
    startdt: data(r.inicio), enddt: data(r.fim), location: r.destino ?? '', body: r.finalidade ?? '',
  });
  return `https://outlook.office.com/calendar/0/deeplink/compose?${p.toString().replace(/\+/g, '%20')}`;
}
