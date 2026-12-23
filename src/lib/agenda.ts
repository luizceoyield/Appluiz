import type { DadosReserva } from './backend';
import { nomeVeiculo } from './format';
import type { Veiculo } from './types';

const utc = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
const texto = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const resumo = (v?: Veiculo) => `Reserva: ${nomeVeiculo(v)}${v ? ` (${v.placa})` : ''}`;

export function linkGoogleAgenda(r: DadosReserva, v?: Veiculo) {
  const p = new URLSearchParams({ action: 'TEMPLATE', text: resumo(v), dates: `${utc(r.inicio)}/${utc(r.fim)}`, location: r.destino ?? '', details: r.finalidade ?? '' });
  return `https://calendar.google.com/calendar/render?${p}`;
}

/** Arquivo .ics, aceito por Outlook, iPhone e outros. */
export function baixarAgenda(r: DadosReserva, v?: Veiculo) {
  const linhas = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Frota Sicoob Centro//PT-BR', 'BEGIN:VEVENT',
    `UID:${r.veiculo_id}-${utc(r.inicio)}@frota-sicoob`, `DTSTAMP:${utc(new Date())}`,
    `DTSTART:${utc(r.inicio)}`, `DTEND:${utc(r.fim)}`, `SUMMARY:${texto(resumo(v))}`,
    ...(r.destino ? [`LOCATION:${texto(r.destino)}`] : []),
    ...(r.finalidade ? [`DESCRIPTION:${texto(r.finalidade)}`] : []),
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([linhas.join('\r\n')], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'reserva.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
