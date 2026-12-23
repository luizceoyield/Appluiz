const dataFmt = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const horaFmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

export const fmtData = (iso: string | Date) => dataFmt.format(new Date(iso));
export const fmtHora = (iso: string | Date) => horaFmt.format(new Date(iso));

export function fmtPeriodo(inicio: string, fim: string) {
  const a = new Date(inicio);
  const b = new Date(fim);
  const mesmoDia = a.toDateString() === b.toDateString();
  return mesmoDia
    ? `${fmtData(a)} · ${fmtHora(a)} – ${fmtHora(b)}`
    : `${fmtData(a)} ${fmtHora(a)} – ${fmtData(b)} ${fmtHora(b)}`;
}

/** "AAAA-MM-DD" no fuso local. */
export function isoDiaLocal(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** "HH:MM" no fuso local. */
export function isoHoraLocal(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Junta data (AAAA-MM-DD) e hora (HH:MM) no fuso local. */
export function juntarDataHora(data: string, hora: string) {
  const [y, m, d] = data.split('-').map(Number);
  const [h, min] = hora.split(':').map(Number);
  return new Date(y, m - 1, d, h, min);
}

const MINUSCULAS = new Set(['da', 'de', 'do', 'das', 'dos', 'e', 'em', 'na', 'no', 'com', 'para', 'a', 'o']);
const SIGLAS = new Set(['BMW', 'BYD', 'GM', 'VW', 'JAC', 'EFA', 'PA', 'RO', 'SUV', 'GWM']);

/** Só para exibir: "RENATA ALVES" → "Renata Alves". Texto que já tem minúsculas fica como está. */
export function bonito(s: string | null | undefined): string {
  if (!s) return '';
  if (s !== s.toUpperCase()) return s;
  let primeira = true;
  return s.replace(/[\p{L}\p{N}]+/gu, (p) => {
    const inicio = primeira;
    primeira = false;
    if (SIGLAS.has(p) || /\d/.test(p)) return p;
    const m = p.toLowerCase();
    return !inicio && MINUSCULAS.has(m) ? m : m.charAt(0).toUpperCase() + m.slice(1);
  });
}

/** "Fernanda Paiva de Souza Neckel" → "Fernanda Paiva". */
export const nomeCurto = (s: string | undefined) => (s ? bonito(s).split(/\s+/).filter((p) => !MINUSCULAS.has(p)).slice(0, 2).join(' ') : '—');

/** Nome do carro para mostrar às pessoas: "Chevrolet Onix" (ou só o modelo). */
export const nomeVeiculo = (v?: { marca: string | null; modelo: string }) =>
  v ? [v.marca, v.modelo].filter(Boolean).map((x) => bonito(x)).join(' ') : 'Veículo';

const diaSemana = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
const mesCurto = new Intl.DateTimeFormat('pt-BR', { month: 'short' });
const semPonto = (s: string) => s.replace('.', '');

/** Partes para o bloco de data: { dia: '17', mes: 'dez', semana: 'qui' }. */
export const partesDia = (d: Date) => ({
  dia: String(d.getDate()).padStart(2, '0'),
  mes: semPonto(mesCurto.format(d)),
  semana: semPonto(diaSemana.format(d)),
});

/** "08:00 → 12:00" ou, em viagem de vários dias, "08:00 → 19 dez, 14:00". */
export function fmtHorario(inicio: string, fim: string) {
  const a = new Date(inicio);
  const b = new Date(fim);
  if (a.toDateString() === b.toDateString()) return `${fmtHora(a)} → ${fmtHora(b)}`;
  const p = partesDia(b);
  return `${fmtHora(a)} → ${p.dia} ${p.mes}, ${fmtHora(b)}`;
}

export function rotuloDia(d: Date, agora: Date) {
  const dia = isoDiaLocal(d);
  if (dia === isoDiaLocal(agora)) return 'Hoje';
  if (dia === isoDiaLocal(new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1))) return 'Amanhã';
  const p = partesDia(d);
  return `${p.semana}, ${p.dia} ${p.mes}`;
}
