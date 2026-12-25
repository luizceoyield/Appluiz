import type { Veiculo } from './types';

/** Cores para identificar os carros: distintas entre si e com contraste ≥ 4,5:1 com texto branco. */
export const CORES_VEICULO = ['#0E7C86', '#49479D', '#A8325E', '#1D5FA8', '#3F7212', '#7A4A1E', '#003641', '#55616A'];

type Rgb = [number, number, number];
const rgb = (h: string): Rgb => {
  const s = /^#[0-9a-f]{6}$/i.test(h) ? h : '#003641';
  return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as Rgb;
};
const linear = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const luminancia = (c: Rgb) => 0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);

/** Escurece a cor até o texto branco ficar legível sobre ela. */
function legivel(h: string) {
  let c = rgb(h);
  while (1.05 / (luminancia(c) + 0.05) < 4.5) c = c.map((v) => Math.floor(v * 0.94)) as Rgb;
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function lab(h: string) {
  const [r, g, b] = rgb(h).map(linear);
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const parecidas = (a: string, b: string) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i])) < 35;

/**
 * Cor de cada carro na tela. Usa a cor do cadastro; se ela for fácil de confundir com a de
 * outro carro mais antigo, mostra outra da paleta. O cadastro não é alterado.
 */
export function coresDaFrota(veiculos: Veiculo[]) {
  const cores = new Map<string, string>();
  const ordem = [...veiculos].sort((a, b) => Number(b.ativo) - Number(a.ativo) || a.criado_em.localeCompare(b.criado_em) || a.id.localeCompare(b.id));
  for (const v of ordem) {
    const usadas = [...cores.values()];
    const propria = legivel(v.cor);
    const livre = (c: string) => usadas.every((u) => !parecidas(u, c));
    cores.set(v.id, livre(propria) ? propria : CORES_VEICULO.find(livre) ?? propria);
  }
  return cores;
}
