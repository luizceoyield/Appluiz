// Feliz Natal da AVARIS. Tudo é função do tempo T (segundos), desenhado num canvas de baixa resolução.
import { VB, D } from './simbolo.js';
import { somNatal } from './som.js';
import { livro } from './livro.js';

const $ = (i) => document.getElementById(i), cv = $('cena'), g = cv.getContext('2d'), c3 = $('logo');
const teste = new URLSearchParams(location.search).has('teste');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ent = (t, a, b) => lim((t - a) / (b - a));
const suave = (k) => k * k * (3 - 2 * k), rnd = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// ---- roteiro (segundos) ----
const VIRA = 3.6, EXPLODE = 5.7, NOITE = 6.2, LETRAS = 8.3, ARVORE = 7, JANELAS = 8, NOEL = 11, VISITA = 12.5, FIM = 10.4;

// ---- sprites ----
const PAL = { R: '#d8342c', r: '#9c1f24', W: '#f5f4ef', S: '#e2a06e', K: '#1c1412', G: '#8a5a2c', Y: '#ffae1f', M: '#14201d', D: '#1f7a5c', B: '#a8703c', C: '#6e4524', b: '#2f6fd0', y: '#ffd34d', k: '#2a2422', w: '#f5f4ef', P: '#5a3fa0', O: '#e8762b', o: '#d9772f' };
const NOELS = `..............RRR.............
............RRRRRR............
..........WRRRRRRR............
..........WWWWWWWWW...........
....GGG.....SSKSSK............
..GGGGGG....SSSSSRS...........
.GGGGGGGG..WWWWWWWWW..........
.GGYGGGGG.RRWWWWWWWR..........
.GGGYGGGGRRRRWWWWWRRRM........
.GGGGGGGGRRRRRWWWRRRRM......YY
DDGGGGGGGrRRRRRRRRRr........Y.
DDDDDDDDDDDDDDDDDDDDDD.....DD.
YDDDDDDDDDDDDDDDDDDDDDDDDDDDD.
.DDDDDDDDDDDDDDDDDDDDDDDDDDD..
..DDDYDDDDYDDDDYDDDDYDDDDDD...
...DDDDDDDDDDDDDDDDDDDDDDD....
.....Y......Y.......Y.........
YYYYYYYYYYYYYYYYYYYYYYYYYYYY..`;
const ARA = [`......bb..........
......bbb.........
.......ybb........
.......yyrr.......
........rrr..rrr..
rr.....rrrrrrrwkk.
.rrrrrrrrrrrrrr.k.
bbbrrr..rrrr......
..................
..................`, `..................
..................
..................
..................
.............rrr..
rr.....rrrrrrrwkk.
.rrrrrrrrrrrrrr.k.
bbbrrr.yyrrr......
.......ybb........
......bbb.........`];
const CAPI = `.....RR.................
...RRRRR................
..RRRRRRR...............
.WWWWWWWWW..............
..BBBBBBB...............
.BBKBBBBBBBBBBBBBB......
BBBBBBBBBBBBBBBBBBBB....
KBBBBBBBBBBBBBBBBBBBB...
BBBBBBBBBBBBBBBBBBBBB...
.BBBBBBBBBBBBBBBBBBBB...
....CBBBBBBBBBBBBBBBB...
....CCBBBBBBBBBBBBBBC...
.....CCCCCCCCCCCCCCC....
.....CC.CC.....CC.CC....
.....CC.CC.....CC.CC....`;
const GENTE = (a) => `..KKK..
.KKKKK.
.KSSSK.
..SSS..
.${a}${a}${a}${a}${a}.
S${a}${a}${a}${a}${a}S
S${a}${a}${a}${a}${a}S
.${a}${a}${a}${a}${a}.
.MMMMM.
.MM.MM.
.MM.MM.
.KK.KK.`;
const PEIXE = `.....RRW....
....RRR.....
.o.WWWWWo...
oo.ooooooo..
ooooooooKoo.
oo.oyyyyoooo
.o..yyyyyo..
......o.....`;
const GORRO = `...........WW.
.......RRRRWW.
.....RRRRRR...
....RRRRRRRR..
...RRRRRRRRR..
..RRRRRRRRRRR.
.WWWWWWWWWWWWW
.WWWWWWWWWWWWW`;
const PRES = `.YY.YY.
..YYY..
RRRYRRR
RRRYRRR
YYYYYYY
RRRYRRR
RRRYRRR`;
function sprite(txt, troca = {}) {
  const l = txt.split('\n'), c = document.createElement('canvas'); c.width = Math.max(...l.map((x) => x.length)); c.height = l.length;
  const x = c.getContext('2d');
  l.forEach((s, j) => [...s].forEach((ch, i) => { if (ch !== '.') { x.fillStyle = troca[ch] || PAL[ch] || '#f0f'; x.fillRect(i, j, 1, 1); } }));
  return c;
}
const AZUL = { r: '#2b7bd6', b: '#1b4fa0', y: '#ffc62e' }, VERM = { r: '#e0392f' };
const SP = { noel: sprite(NOELS), av: ARA.map((s) => sprite(s, VERM)), aa: ARA.map((s) => sprite(s, AZUL)), capi: sprite(CAPI), v1: sprite(GENTE('P')), v2: sprite(GENTE('O')), pres: sprite(PRES), peixe: sprite(PEIXE), gorro: sprite(GORRO), presV: sprite(PRES, { R: '#1f9a6c', Y: '#f5f4ef' }), presB: sprite(PRES, { R: '#2f6fd0' }) };

const LET = { F: '11111 10000 10000 11110 10000 10000 10000', E: '11111 10000 10000 11110 10000 10000 11111', L: '10000 10000 10000 10000 10000 10000 11111', I: '111 010 010 010 010 010 111', Z: '11111 00001 00010 00100 01000 10000 11111', N: '10001 11001 11001 10101 10011 10011 10001', A: '01110 10001 10001 11111 10001 10001 10001', T: '11111 00100 00100 00100 00100 00100 00100' };
const AZ = ['#c9ecff', '#4aa8f0', '#1b4fa0'];
const CORES = [['#ffd98a', '#ffae1f', '#b36a00'], ['#ff9a8c', '#e8402f', '#8c1a16'], ['#fffdf4', '#ffe9b8', '#c79a4a'], ['#a5f0c4', '#2fbf7f', '#0f6b48']];

// ---- surpresas: cada personagem responde ao toque ----
const TODOS = ['capi', 'noel', 'arvore', 'casa', 'igreja', 'peixe', 'lua'];
let ev = {}, achou = new Set(), filhotes = 0, modoLuz = 0, peixeX = 0, finale = -99;
const desde = (k, t) => (k in ev ? t - ev[k] : 1e9);
let emblema = [], copa = null, W, H, P, B, bulbos = [], partes = [], ceu, cidade, frente, yT, yR, yF, arv, casa, lua, janelas = [], luzes = [], largLogo;

const ret = (x, c, X, Y, w, h) => { x.fillStyle = c; x.fillRect(X | 0, Y | 0, Math.ceil(w), Math.ceil(h)); };
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function degrade(x, cores, y0, y1) {
  for (let y = y0; y < y1; y++) for (let X = 0; X < W; X++) {
    const v = ((y - y0) / (y1 - y0)) * (cores.length - 1);
    x.fillStyle = cores[Math.min(cores.length - 1, Math.floor(v + BAYER[(y & 3) * 4 + (X & 3)] / 16))]; x.fillRect(X, y, 1, 1);
  }
}

function montar() {
  const w = innerWidth, h = innerHeight, pe = w < h * 0.8;
  P = Math.max(2, pe ? Math.round(w / 195) : Math.round(h / 290));
  W = Math.ceil(w / P); H = Math.ceil(h / P);
  cv.width = W; cv.height = H; cv.style.width = W * P + 'px'; cv.style.height = H * P + 'px';
  yT = Math.round(H * (pe ? 0.665 : 0.66)); yR = yT + 4; yF = Math.round(H * (pe ? 0.79 : 0.8));
  luzes = []; janelas = [];

  // letreiro: cada bloco da letra é uma lâmpada
  const linhas = pe ? ['FELIZ', 'NATAL'] : ['FELIZ NATAL'];
  const larg = (s) => [...s].reduce((a, c) => a + (c === ' ' ? 3 : LET[c].indexOf(' ') + 1), -1);
  B = Math.max(3, Math.floor(Math.min((W * 0.92) / Math.max(...linhas.map(larg)), (H * (pe ? 0.24 : 0.22)) / (linhas.length * 9))));
  const topo = Math.round(H * (pe ? 0.085 : 0.075)); bulbos = [];
  linhas.forEach((s, l) => {
    let X = Math.round((W - larg(s) * B) / 2);
    for (const c of s) {
      if (c === ' ') { X += 3 * B; continue; }
      const m = LET[c].split(' ');
      m.forEach((r, j) => [...r].forEach((b, i) => b === '1' && bulbos.push({ x: X + i * B, y: topo + (l * 9 + j) * B })));
      X += (m[0].length + 1) * B;
    }
  });
  const base = topo + (linhas.length * 9 - 2) * B;
  $('frase').style.top = (base + (pe ? 9 : 10)) * P + 'px';
  largLogo = Math.round(Math.min(w * (pe ? 0.64 : 0.34), h * 0.5) / (B * P)) * B * P;

  lua = { x: Math.round(W * (pe ? 0.76 : h < 500 ? 0.9 : 0.8)), y: Math.round(H * (pe ? 0.475 : 0.41)), r: pe ? 19 : 23 };

  ceu = tela(W, H, (x) => {
    degrade(x, ['#06120f', '#081c1c', '#0c2a2e', '#133c42', '#235254', '#4a6a5a', '#a8763f'], 0, yT + 2);
    for (let i = 0; i < (W * H) / 900; i++) ret(x, rnd(i) > 0.8 ? '#ffe9b8' : '#6f9a94', rnd(i + 50) * W, rnd(i + 90) ** 1.4 * yT * 0.85, 1, 1);
    for (const [q, c] of [[7, '#16404a'], [3, '#2a5a5c']]) disco(x, lua.x, lua.y, lua.r + q, c);
    disco(x, lua.x, lua.y, lua.r, '#fff3cf'); disco(x, lua.x + 2, lua.y + 2, lua.r - 3, '#fbe6ad');
    [[-8, -6, 4], [6, 4, 5], [-5, 8, 3], [9, -9, 2]].forEach(([a, b, r]) => disco(x, lua.x + a, lua.y + b, r, '#e8cc88'));
    // mata ao longe
    for (let X = 0; X < W; X++) { const a = 9 + Math.sin(X * 0.05) * 4 + Math.sin(X * 0.17 + 2) * 2 + rnd(X >> 1) * 3; ret(x, '#0f3330', X, yT - a, 1, a + 4); }
  });

  cidade = tela(W, H, (x) => {
    let X = -4, i = 0; const cw = ['#1b2f3a', '#243844', '#2c3a3f', '#1d3a3a', '#33343f'];
    const igreja = Math.round(W * 0.5);
    while (X < W) {
      const l = 11 + Math.floor(rnd(i + 3) * 9), a = rnd(i + 7) > 0.72 ? 24 + rnd(i) * 14 : 9 + rnd(i + 1) * 9, y = Math.round(yT - a), alto = a > 22;
      if (X + l < igreja - 13 || X > igreja + 13) {
        ret(x, cw[i % 5], X, y, l, a + 1);
        if (!alto) { for (let k = 0; k < 4; k++) ret(x, '#6a3426', X - 1 + k, y - k, l + 2 - 2 * k, 1); } else ret(x, '#3d5560', X, y, l, 1);
        for (let v = y + 3; v < yT - 3; v += 5) for (let u = X + 2; u < X + l - 2; u += 4) {
          ret(x, '#101d22', u, v, 2, 3); if (rnd(u * 3 + v) > 0.3) janelas.push([u, v, 2, 3, rnd(u + v)]);
        }
      }
      X += l + (rnd(i + 9) > 0.6 ? 3 : 1); i++;
    }
    // igreja
    ret(x, '#d8cfb8', igreja - 11, yT - 14, 22, 15); ret(x, '#b9ae95', igreja + 5, yT - 14, 6, 15);
    for (let k = 0; k < 6; k++) ret(x, '#6a3426', igreja - 12 + k * 2, yT - 15 - k, 24 - 4 * k, 1);
    ret(x, '#e6dec8', igreja - 4, yT - 32, 8, 33); ret(x, '#b9ae95', igreja + 2, yT - 32, 2, 33);
    for (let k = 0; k < 8; k++) ret(x, '#6a3426', igreja - 4 + (k >> 1), yT - 33 - k, 8 - 2 * (k >> 1), 1);
    ret(x, '#ffd98a', igreja, yT - 47, 1, 7); ret(x, '#ffd98a', igreja - 2, yT - 45, 5, 1);
    ret(x, '#4a3020', igreja - 2, yT - 6, 4, 7); janelas.push([igreja - 1, yT - 27, 3, 5, 0.1], [igreja - 9, yT - 9, 3, 5, 0.2], [igreja + 6, yT - 9, 3, 5, 0.3]);
    ret(x, '#0b211f', 0, yT, W, 4);
  });

  // árvore e casa, na margem de cá
  const ch = H - yF;
  arv = { x: Math.round(W * (pe ? 0.29 : 0.24)), b: yF + Math.round(ch * (pe ? 0.3 : 0.45)), h: Math.round(H * (pe ? 0.265 : 0.4)) };
  casa = { x: Math.round(W * (pe ? 0.67 : 0.7)), b: yF + Math.round(ch * (pe ? 0.24 : 0.4)), w: pe ? 54 : 74, h: pe ? 27 : 34 };
  frente = tela(W, H, (x) => {
    for (let X = 0; X < W; X++) {
      const a = yF + Math.sin(X * 0.03 + 1) * 3 + Math.sin(X * 0.11) * 1.2;
      ret(x, '#2c6a45', X, a, 1, 2); ret(x, '#174a38', X, a + 2, 1, H);
      if (rnd(X) > 0.7) ret(x, '#2c6a45', X, a - 1, 1, 2);
    }
    for (let y = yF + 8; y < H; y++) for (let X = 0; X < W; X++) if ((y - yF - 8) / (H - yF - 8) > BAYER[(y & 3) * 4 + (X & 3)] / 16) ret(x, '#0b2b24', X, y, 1, 1);
    for (let i = 0; i < W / 4; i++) { const X = rnd(i + 200) * W, y = yF + 7 + rnd(i + 300) * (H - yF); ret(x, '#2c6a45', X, y, 1, 2); ret(x, '#2c6a45', X + 2, y + 1, 1, 1); }
    // caminho até a porta
    for (let y = casa.b; y < H; y++) { const k = y - casa.b, m = casa.x + casa.w * 0.36 - k * 0.5; ret(x, y % 3 ? '#8a6a48' : '#755637', m - k * 0.12, y, 9 + k * 0.35, 1); }
    // casa
    const { x: a, b, w: l, h: t } = casa;
    ret(x, '#e9dcc0', a, b - t, l, t); ret(x, '#cbbb98', a + l - 8, b - t, 8, t); ret(x, '#7a5636', a, b - 3, l, 3);
    const tel = Math.round(t * 0.62);
    for (let k = 0; k < tel; k++) { const y = b - t - k + 1; ret(x, k % 3 ? '#b14f30' : '#8c3a24', a - 6 + k, y, l + 12 - 2 * k, 1); }
    ret(x, '#7d3420', a + l - 16, b - t - tel - 3, 6, tel - 4); ret(x, '#5c2717', a + l - 17, b - t - tel - 4, 8, 2);
    const p = porta(); ret(x, '#5a3a22', p.x - 2, p.y - 2, p.w + 4, p.h + 2);
    ret(x, '#5a3a22', a + l * 0.6 - 1, b - t + 7, l * 0.24 + 2, t * 0.42 + 2);
    // guirlanda da janela e vasos
    for (let i = 0; i < l * 0.24 + 4; i++) ret(x, i % 4 ? '#1f7a5c' : '#e8402f', a + l * 0.6 - 2 + i, b - t + 7 + t * 0.42 + (i & 1), 1, 3);
    // luzinhas do beiral
    for (let i = 0; i <= (l + 10) / 5; i++) luzes.push({ x: a - 5 + i * 5, y: b - t + 3 + (i & 1), c: i % 4, t: JANELAS + 1 + i * 0.07 });
  });
  // luzes da árvore em zigue-zague
  for (let i = 0; i < 46; i++) {
    const k = 0.1 + (i / 46) * 0.86, m = meia(k) - 2, u = Math.sin(i * 1.15);
    luzes.push({ x: Math.round(arv.x + u * m), y: Math.round(arv.b - 7 - (1 - k) * arv.h + u * 3), c: i % 4, t: ARVORE + 1.6 + i * 0.045, g: 1 });
  }
  partes = []; copa = null;
}
const porta = () => ({ x: Math.round(casa.x + casa.w * 0.24), y: casa.b - Math.round(casa.h * 0.62), w: Math.round(casa.w * 0.17), h: Math.round(casa.h * 0.62) });
const meia = (k) => { const n = 4, f = (k * n) % 1, d = Math.floor(k * n); return Math.max(1, arv.h * 0.36 * ((d + 1) / n) * (0.45 + 0.55 * f) * (0.55 + 0.45 * k) + 1); };
function disco(x, X, Y, r, c) { x.fillStyle = c; for (let j = -r; j <= r; j++) { const m = Math.floor(Math.sqrt(r * r - j * j + r * 0.6)); x.fillRect(X - m, Y + j, 2 * m + 1, 1); } }

// ---- a logo vira partículas ----
function capturar() {
  const cel = B, l = Math.round(largLogo / P / cel), a = Math.round((l * VB[3]) / VB[2]);
  const c = tela(l * 8, a * 8, (x) => { x.scale((l * 8) / VB[2], (a * 8) / VB[3]); x.translate(-VB[0], -VB[1]); x.fill(new Path2D(D)); });
  const d = c.getContext('2d').getImageData(0, 0, l * 8, a * 8).data, cel0 = [];
  for (let j = 0; j < a; j++) for (let i = 0; i < l; i++) {
    let s = 0; for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) s += d[((j * 8 + v) * l * 8 + i * 8 + u) * 4 + 3] > 127;
    if (s > 25) cel0.push({ x: Math.round(W / 2 - (l * cel) / 2 + i * cel), y: Math.round(H / 2 - (a * cel) / 2 + j * cel), n: (i + j) / (l + a) });
  }
  emblema = cel0.map((o) => ({ ...o })); livro.medir(emblema, P, cel);
  cel0.sort((p, q) => p.x - q.x || p.y - q.y);
  const al = luzes.filter((z) => z.g), alvo = [...bulbos.map((b, i) => ({ ...b, i }))].sort((p, q) => p.x - q.x || p.y - q.y), n = Math.max(alvo.length, cel0.length);
  partes = Array.from({ length: n + al.length }, (_, i) => {
    const o = i < n ? cel0[Math.floor((i / n) * cel0.length)] : cel0[Math.floor(rnd(i) * cel0.length)];
    const z = i < alvo.length ? alvo[i] : null, r = rnd(i + 400), l2 = al[Math.max(0, i - alvo.length) % al.length];
    return { o, z, d: z || l2, at: EXPLODE + 0.95 + r * 1.3 + (z ? (z.x / W) * 0.5 : 0), ang: Math.atan2(o.y - H / 2, o.x - W / 2) + (r - 0.5) * 0.9, f: (0.25 + rnd(i + 700) * 0.55) * Math.min(W, H) * 0.62 };
  });
}

function lampada(X, Y, t, i, aceso, b = B) {
  const c = CORES[(i + Math.floor(t * 1.4)) % 4], c0 = CORES[0], k = aceso ? (Math.floor(t / 7) % 2 && t > FIM + 3 ? c : c0) : c0;
  ret(g, k[2], X, Y, b, b); ret(g, k[1], X, Y, b - 1, b - 1);
  if (b > 3) ret(g, k[0], X + 1, Y + 1, Math.max(1, b - 4), Math.max(1, b - 4)); else ret(g, k[0], X, Y, 1, 1);
}

function cenario(t) {
  g.drawImage(ceu, 0, 0);
  for (let i = 0; i < 26; i++) { const s = Math.sin(t * 2 + i * 1.7); if (s > 0.55) { const X = rnd(i + 31) * W | 0, y = rnd(i + 61) * yT * 0.6 | 0; if (Math.hypot(X - lua.x, y - lua.y) > lua.r + 9) { ret(g, '#fff6da', X, y, 1, 1); if (s > 0.9) { ret(g, '#9fc4b8', X - 1, y, 3, 1); ret(g, '#9fc4b8', X, y - 1, 1, 3); ret(g, '#fff', X, y, 1, 1); } } } }
  const dl = desde('lua', t);
  if (dl < 1e8) {
    const c = '#6b4a22', { x, y } = lua, pisca = dl > 0.7 && dl < 1.5; disco(g, x, y, lua.r - 4, '#fbe6ad');
    ret(g, c, x - 8, y - 4, 3, 4); if (pisca) ret(g, c, x + 5, y - 2, 5, 1); else ret(g, c, x + 6, y - 4, 3, 4);
    ret(g, '#f0a48c', x - 12, y + 2, 4, 2); ret(g, '#f0a48c', x + 9, y + 2, 4, 2);
    ret(g, c, x - 6, y + 4, 1, 2); ret(g, c, x - 5, y + 6, 11, 1); ret(g, c, x - 3, y + 7, 7, 1); ret(g, c, x + 6, y + 4, 1, 2);
    const q = Math.min(1, dl / 0.45); g.drawImage(SP.gorro, x - 16, y - lua.r - 11 - (1 - q * q) * 40 | 0, 34, 19);
  }
  if (t > NOEL) trenó(t);
  g.drawImage(cidade, 0, 0);
  for (const [x, y, w, h, r] of janelas) if (t > JANELAS + (x / W) * 1.6 + r * 0.8) ret(g, Math.sin(t * 0.3 + r * 90) > 0.97 ? '#8c6a3c' : r > 0.7 ? '#ffd98a' : '#ffb84a', x, y, w, h);
  const ds = desde('igreja', t);
  if (ds < 3.2) {
    const X = Math.round(W * 0.5), y = yT - 25;
    for (let i = 0; i < 4; i++) { const q = ds - i * 0.55; if (q > 0 && q < 1.3) for (let a = 0; a < 28; a++) if (rnd(a + i) > q * 0.6) ret(g, q < 0.6 ? '#ffe9a8' : '#c98a2b', X + Math.cos(a * 0.2244) * q * 38, y + Math.sin(a * 0.2244) * q * 38, 2, 2); }
    ret(g, '#fff3cf', X - 2, yT - 28, 5, 7); ret(g, '#c98a2b', X - 1 + Math.round(Math.sin(ds * 11) * 2), yT - 26, 3, 4);
  }
  // varal de luzes ao longo da orla
  for (let i = 0; i * 5 < W; i++) if (t > JANELAS + 1 + i * 0.025) { const c = CORES[(i + Math.floor(t * 2)) % 4]; ret(g, c[1], i * 5, yT + 1 + [0, 1, 2, 1][i % 4], 1, 1); }
  // rio Machado: reflexo ondulado do que está acima
  const n = yF + 5 - yR;
  for (let j = 0; j < n; j++) {
    const d = Math.round(Math.sin(j * 0.7 + t * 2.2) * (0.6 + j * 0.05)), src = Math.max(0, yR - 1 - Math.round(j * 1.35));
    g.drawImage(cv, 0, src, W, 1, d, yR + j, W, 1);
  }
  g.fillStyle = 'rgba(6,34,40,.42)'; g.fillRect(0, yR, W, n);
  for (let i = 0; i < W / 7; i++) { const y = yR + 2 + (rnd(i + 5) * n | 0), X = (rnd(i + 15) * W + Math.sin(t * 0.8 + i) * 4) | 0; if (Math.sin(t * 1.7 + i * 2.1) > 0.2) ret(g, Math.abs(X - lua.x) < lua.r ? '#ffe9b8' : '#5f958c', X, y, 2 + rnd(i) * 5, 1); }
  const dp = desde('peixe', t);
  if (t > FIM - 1 && dp > 2) { // o peixe de gorro espia na água, à vista de todos
    const [X, y] = meio('peixe'), b = Math.round(Math.sin(t * 2.2) * 1.6), e = (t * 0.7) % 1;
    for (const d of [e, (e + 0.5) % 1]) { const l = 10 + d * 12; g.fillStyle = `rgba(190,230,222,${0.65 * (1 - d)})`; g.fillRect(X - l | 0, y + 4 + d * 3 | 0, 2 * l | 0, 1); }
    g.drawImage(SP.peixe, 0, 0, 12, 6, X - 12 | 0, y - 8 + b | 0, 24, 12 - b);
    ret(g, '#8cc5bb', X - 12, y + 4, 24, 1);
  }
  if (dp < 1.9) {
    const y0 = yR + n * 0.6, k = dp / 1.15;
    if (k < 1) { g.save(); g.translate(peixeX + (k - 0.5) * 34 | 0, y0 - Math.sin(k * Math.PI) * 34 | 0); g.rotate(-0.9 + k * 1.8); g.drawImage(SP.peixe, -12, -8, 24, 16); g.restore(); }
    for (const [d, x] of [[dp, -17], [dp - 1.15, 17]]) if (d > 0 && d < 0.7) for (let i = 0; i < 9; i++) ret(g, i % 2 ? '#dff5ee' : '#8cc5bb', peixeX + x + (i - 4) * d * 9, y0 - Math.sin(d / 0.7 * Math.PI) * (5 + rnd(i) * 9), 2, 2);
  }
  g.drawImage(frente, 0, 0);
  casinha(t); arvore(t);
  // capivara: respira, pisca, pula e chama a família
  const { x: cx, y: cy } = capiEm(), dc = desde('capi', t), pulo = (d) => (d > 0 && d < 0.9 ? Math.abs(Math.sin(d / 0.9 * Math.PI * 2)) * 11 : 0), res = Math.sin(t * 2) > 0.6 ? 1 : 0;
  g.drawImage(SP.capi, cx, cy + res - Math.max(pulo(dc), pulo(t - chama.t) * (chama.k === 'capi')) | 0); if (t % 4 < 0.14) ret(g, PAL.B, cx + 3, cy + 5 + res, 1, 1);
  for (let i = 0; i < filhotes; i++) { const [a, b] = [[23, 7], [-13, 9], [7, 16]][i], e = i === filhotes - 1 ? Math.min(1, dc / 0.6) : 1; g.drawImage(SP.capi, cx + a + (1 - e) * 60 | 0, cy + b - pulo(dc - 0.12 * (i + 1)) - (e < 1 ? Math.abs(Math.sin(e * 9)) * 4 : 0) + (Math.sin(t * 2.6 + i * 2) > 0.6 ? 1 : 0) | 0, 14, 9); }
  if (dc < 1.8) for (let i = 0; i < 3; i++) { const d = dc - i * 0.2; if (d > 0 && d < 1.4) coracao(cx + 4 + i * 6 + Math.sin(d * 5 + i) * 2, cy - 8 - d * 16); }
  // vaga-lumes
  for (let i = 0; i < 16; i++) { const k = Math.sin(t * 1.5 + i * 2.4); if (k > 0) { const X = (rnd(i + 500) * W + Math.sin(t * 0.5 + i) * 12) | 0, y = (yF - 14 + rnd(i + 520) * (H - yF) + Math.cos(t * 0.7 + i * 3) * 6) | 0; if (k > 0.6) { g.fillStyle = 'rgba(214,255,120,.22)'; g.fillRect(X - 1, y - 1, 3, 3); } ret(g, k > 0.6 ? '#f3ffb0' : '#a9cf52', X, y, 1, 1); } }
}

const capiEm = () => ({ x: Math.round(W * (W < H ? 0.43 : 0.45)), y: arv.b - 9 + (H - arv.b) * 0.14 | 0 });
const coracao = (x, y) => [' ## ## ', '#######', '#######', ' ##### ', '  ###  ', '   #   '].forEach((l, j) => [...l].forEach((z, i) => z === '#' && ret(g, i + j < 4 ? '#ff8c80' : '#e8402f', x + i, y + j, 1, 1)));
const balanco = (t) => { const d = desde('arvore', t); return d < 0.9 ? Math.round(Math.sin(d * 22) * 3 * (1 - d / 0.9)) : 0; };
function arvore(t) {
  const k = suave(ent(t, ARVORE, ARVORE + 1.6)); if (!k) return;
  const { x, b, h } = arv; ret(g, '#5a3a22', x - 3, b - 8, 6, 9); ret(g, '#3f2716', x + 1, b - 8, 2, 9);
  const n = Math.round(h * k), g0 = g; if (k === 1 && copa) g.drawImage(copa, balanco(t), 0); else {
  let g = g0; if (k === 1) { copa = document.createElement('canvas'); copa.width = W; copa.height = H; g = copa.getContext('2d'); }
  const ret = (_, c, X, Y, w, h) => { g.fillStyle = c; g.fillRect(X, Y, w, h); };
  for (let j = 0; j < n; j++) {
    const y = b - 7 - j, q = 1 - j / h, m = Math.round(meia(Math.min(0.999, q))), borda = (q * 4) % 1 > 0.86;
    ret(g, borda ? '#0f5138' : '#1f7a4f', x - m, y, 2 * m + 1, 1); ret(g, borda ? '#0b3f2d' : '#145c3d', x + (m >> 2), y, m - (m >> 2) + 1, 1);
    for (let i = -m; i <= m; i += 1) { const r = rnd(i * 31 + j * 7); if (r > 0.86) ret(g, i < 0 ? '#38a468' : '#1f7a4f', x + i, y, 1, 1); else if (r < 0.08) ret(g, '#0b3f2d', x + i, y, 1, 1); }
  }
  if (k === 1) g0.drawImage(copa, 0, 0); }
  for (const [s, d, a] of [[SP.presB, -20, 1], [SP.pres, -11, 3], [SP.presV, 6, 2], [SP.pres, 14, 0]]) { const q = ent(t, ARVORE + 2.4 + a * 0.2, ARVORE + 2.8 + a * 0.2); if (q) g.drawImage(s, x + d, b - 5 - Math.round((1 - q * q) * 26)); }
  const da = desde('arvore', t);
  if (da < 1.3) for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.283, d = da * (20 + rnd(i + 9) * 45); if (rnd(i + (t * 12 | 0)) > da / 1.4) ret(g, CORES[i % 4][0], x + Math.cos(a) * d, b - h * 0.5 + Math.sin(a) * d * 1.2, 2, 2); }
  // no topo, no lugar da estrela: o símbolo da AVARIS
  const q = ent(t, ARVORE + 1.6, ARVORE + 2);
  if (q) {
    const y = b - 7 - h - 7, r = 9 + Math.round(Math.sin(t * 3));
    g.fillStyle = 'rgba(255,190,70,.16)'; g.fillRect(x - r, y - 3, 2 * r + 1, 7); g.fillRect(x - 3, y - r, 7, 2 * r + 1); g.fillRect(x - 6, y - 6, 13, 13);
    g.drawImage(estrela, x - 9, y - 8 - Math.round((1 - q) * 14));
  }
}
const estrela = tela(18, 16, (x) => {
  const c = tela(18 * 8, 16 * 8, (z) => { z.scale(144 / VB[2], 128 / VB[3]); z.translate(-VB[0], -VB[1]); z.lineWidth = 22; const p = new Path2D(D); z.fill(p); z.stroke(p); });
  const d = c.getContext('2d').getImageData(0, 0, 144, 128).data;
  for (let j = 0; j < 16; j++) for (let i = 0; i < 18; i++) { let s = 0; for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) s += d[((j * 8 + v) * 144 + i * 8 + u) * 4 + 3] > 127; if (s > 27) ret(x, i + j < 13 ? '#ffe9a8' : '#ffb52e', i, j, 1, 1); }
});

function casinha(t) {
  const p = porta(), { x, b, w, h } = casa, lz = t > JANELAS + 0.6, ab = suave(ent(t, VISITA + 3, VISITA + 3.5));
  ret(g, lz ? '#ffc65c' : '#17231f', x + w * 0.6, b - h + 8, w * 0.24, h * 0.42);
  ret(g, '#5a3a22', x + w * 0.72, b - h + 8, 1, h * 0.42); ret(g, '#5a3a22', x + w * 0.6, b - h + 8 + h * 0.2, w * 0.24, 1);
  const df = desde('casa', t);
  if (df < 9) {
    const X = x + w * 0.6 | 0, y = b - h + 8 | 0, l = Math.ceil(w * 0.24), a = Math.ceil(h * 0.42);
    ret(g, ['#ffd27a', '#ff9a8c', '#a5f0c4', '#9fd4ff'][(t * 3 | 0) % 4], X, y, l, a);
    for (let i = 0; i < 3; i++) { const u = X + 1 + i * (l - 4) / 2 | 0, v = y + a - 6 - (Math.sin(t * 9 + i * 2) > 0 ? 1 : 0); ret(g, '#3a2418', u, v, 3, 3); ret(g, ['#a5342a', '#1f7a5c', '#5a3fa0'][i], u, v + 3, 3, y + a - v - 3); }
    for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i / 5) % 1, u = x + w * 0.35 + i * 7 + Math.sin(q * 7 + i) * 4 | 0, v = b - h - 14 - q * 34 | 0, c = CORES[i % 4][0]; if (q < 0.85) { ret(g, c, u, v + 5, 3, 2); ret(g, c, u + 2, v, 1, 5); ret(g, c, u + 3, v, 2, 1); } }
  }
  // porta: abre quando a visita chega
  ret(g, '#ffd27a', p.x, p.y, p.w, p.h);
  if (ab > 0.5) g.drawImage(SP.v2, p.x + (p.w - 7 >> 1), p.y + p.h - 12);
  const pw = Math.round(p.w * (1 - ab * 0.8)); ret(g, '#a5342a', p.x, p.y, pw, p.h);
  if (ab < 0.3) { ret(g, '#1f7a5c', p.x + (p.w >> 1) - 2, p.y + 4, 5, 5); ret(g, '#a5342a', p.x + (p.w >> 1) - 1, p.y + 5, 3, 3); ret(g, '#ffae1f', p.x + (p.w >> 1), p.y + 8, 1, 2); }
  if (ab) { g.fillStyle = `rgba(255,200,100,${0.26 * ab})`; for (let j = 0; j < 14; j++) g.fillRect(p.x - j * 0.7 - 1 | 0, b + j, p.w + j + 1, 1); }
  // fumaça da chaminé
  if (lz) for (let i = 0; i < 6; i++) { const k = (t * 0.22 + i / 6) % 1, r = 1 + k * 3 | 0; g.fillStyle = `rgba(200,215,210,${0.4 * (1 - k)})`; g.fillRect(x + w - 14 + Math.sin(k * 6 + i) * 3 + k * 9 | 0, b - h * 1.62 - 6 - k * 26 | 0, r + 1, r + 1); }
  // a visita chega com presente
  if (t > VISITA) {
    const k = ent(t, VISITA, VISITA + 3.1), q = b + 7 + (1 - k) * (H - b) * 0.55, X = x + w * 0.36 - (q - b) * 0.445 - 1 - k * 4, an = k < 1 && Math.floor(t * 6) % 2;
    g.drawImage(SP.v1, X | 0, q - 12 - an | 0); g.drawImage(SP.pres, X + 6 | 0, q - 9 - an | 0);
    const c = t - VISITA - 3.6; if (c > 0) { const y = p.y - 12 - (c < 0.5 ? c * 8 : 4 + Math.sin(t * 3)) | 0, X2 = p.x + (p.w >> 1) - 3; [' ## ## ', '#######', '#######', ' ##### ', '  ###  ', '   #   '].forEach((l, j) => [...l].forEach((z, i) => z === '#' && ret(g, i + j < 4 ? '#ff8c80' : '#e8402f', X2 + i, y + j, 1, 1))); }
  }
}

const noelEm = (t) => { const k = (t - NOEL) % 13.6, vel = (W + 66) / 13; return { k, vel, X: -58 + k * vel, f: (x) => lua.y - 6 + Math.sin(x * 0.022 + 1) * 7 }; };
function trenó(t) {
  const { k, X, vel, f } = noelEm(t), ho = desde('noel', t);
  // "ho ho ho": chove presente
  if (ho < 5) for (let i = 0; i < 18; i++) { const q = ho - rnd(i + 60) * 1.8, y = q * q * 26 + q * 22 - 10; if (q > 0 && y < yT - 6) g.drawImage([SP.pres, SP.presV, SP.presB][i % 3], rnd(i + 80) * (W - 8) | 0, y | 0); }
  if (k > 13.5) return;
  // presentes de paraquedas
  for (let i = 0; i < 4; i++) { const x0 = W * (0.16 + i * 0.22), td = (x0 + 60) / vel, q = k - td; if (q > 0) { const y = f(x0) + 14 + q * 11, x = x0 + Math.sin(q * 2.4 + i) * 4 | 0; if (y < yT - 6) { const c = i % 2 ? '#e8402f' : '#f5f4ef'; ret(g, c, x, y - 9, 7, 1); ret(g, c, x - 1, y - 8, 9, 2); ret(g, '#cbd8d0', x - 1, y - 6, 1, 3); ret(g, '#cbd8d0', x + 7, y - 6, 1, 3); g.drawImage([SP.pres, SP.presV, SP.presB][i % 3], x, y - 4 | 0); } } }
  for (let i = 0; i < 26; i++) { const x = X - i * 3 - 3; if (Math.sin(t * 9 + i * 5) > -0.2) ret(g, i % 3 ? '#ffae1f' : '#fff3cf', x, f(x) + 12 + rnd(i) * 7 + i * 0.2, i < 9 ? 2 : 1, i < 9 ? 2 : 1); }
  const y = f(X) - (ho < 1.2 ? Math.abs(Math.sin(ho * 8)) * 5 : 0) | 0; g.fillStyle = '#c98a2b';
  for (let i = 0; i < 62; i++) g.fillRect(X + 29 + i | 0, y + 9 + Math.sin(i * 0.1) * 2 + (f(X + 29 + i) - y) * (i / 62) | 0, 1, 1);
  g.drawImage(SP.noel, X | 0, y);
  for (let i = 0; i < 4; i++) { const x = X + 34 + i * 17, a = Math.floor(t * 7 + i * 0.6) % 2; g.drawImage((i % 2 ? SP.aa : SP.av)[a], x | 0, f(x) + 3 + (i % 2 ? 3 : -2) + (a ? 0 : 1) | 0); }
}

// ---- fogos (toque no céu, e alguns sozinhos) ----
let fogos = [];
const soltar = (x, y, t) => { fogos.push({ x, y, t, c: Math.random() * 4 | 0, n: 26 + Math.random() * 14 | 0 }); if (fogos.length > 26) fogos.shift(); };
function desenharFogos(t) {
  fogos = fogos.filter((f) => t - f.t < 2.2);
  for (const f of fogos) {
    if (t < f.t) continue;
    const q = t - f.t; if (q < 0.45) { const k = q / 0.45; for (let i = 0; i < 4; i++) ret(g, i ? '#b36a00' : '#fff3cf', f.x, yT - (yT - f.y) * (1 - (1 - k) ** 2) + i * 2, 1, 2); continue; }
    const e = q - 0.45, r = 34 * (1 - Math.exp(-e * 3)), v = 1 - e / 1.75;
    for (let i = 0; i < f.n; i++) { const a = (i / f.n) * 6.283, s = i % 2 ? 1 : 0.58; if (rnd(i + (t * 14 | 0)) < v + 0.25) { const c = CORES[(f.c + (i % 2)) % 4]; ret(g, v > 0.55 ? c[0] : v > 0.25 ? c[1] : c[2], f.x + Math.cos(a) * r * s, f.y + Math.sin(a) * r * s + e * e * 7, v > 0.4 ? 2 : 1, v > 0.4 ? 2 : 1); } }
  }
}

// ---- capa: o presente esperando o toque ----
function capa(t) {
  g.imageSmoothingEnabled = false; ret(g, '#051411', 0, 0, W, H); c3.style.visibility = 'hidden';
  for (let i = 0; i < 40; i++) { const y = (rnd(i) * H + t * (6 + rnd(i + 9) * 12)) % H; ret(g, i % 3 ? '#6f5a2c' : '#ffc35a', rnd(i + 40) * W + Math.sin(t + i) * 5, H - y, 1, 1); }
  const e = 9, pulo = Math.abs(Math.sin(t * 3)) * 7 * (t % 2.1 < 1.05 && !calmo ? 1 : 0), x = (W >> 1) - 31, y = (H >> 1) - 40 - pulo;
  g.fillStyle = 'rgba(255,174,31,.08)'; g.fillRect(x - 12, y - 6, 87, 75); g.fillRect(x - 6, y - 12, 75, 87);
  g.drawImage(SP.pres, x | 0, y | 0, 7 * e, 7 * e);
  for (let j = 2; j < 7; j++) ret(g, 'rgba(60,0,0,.25)', x + 6 * e, y + j * e, e, e);
  ret(g, '#ff8c80', x + 3, (y | 0) + 2 * e + 3, 3, 9); ret(g, '#ffe9a8', x + 3 * e + 2, (y | 0) + 2 * e + 3, 2, 14);
}

// ---- os fogos escrevem o nome de quem recebeu (sem nome, um coração) ----
let pontos = [], escrita = -99, gente = { para: '', de: '' };
function prepararNome() {
  pontos = [];
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), fonte = '500 20px Pixel';
  x.font = fonte; const txt = gente.para, w = txt ? Math.ceil(x.measureText(txt).width) + 2 : 15, h = txt ? 28 : 13;
  c.width = w; c.height = h; x.font = fonte; x.fillStyle = '#fff'; x.textBaseline = 'middle';
  if (txt) x.fillText(txt, 1, 14);
  else ['  ###   ###  ', ' ##### ##### ', '#############', '#############', '#############', ' ########### ', '  #########  ', '   #######   ', '    #####    ', '     ###     ', '      #      '].forEach((l, j) => [...l].forEach((z, i) => z === '#' && x.fillRect(i + 1, j + 1, 1, 1)));
  const d = x.getImageData(0, 0, w, h).data, s = Math.max(1, Math.min(txt ? (H < 230 ? 1 : H < 345 && W < H ? 2 : 3) : 3, Math.floor((W * 0.9) / w)));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 120) pontos.push([(i - w / 2) * s, (j - h / 2) * s, s, rnd(i * 7 + j)]);
}
function escrever(t) {
  const e = t - escrita; if (e < 0 || e > 5.6) return;
  const cx = W >> 1, alt = pontos.length ? pontos[pontos.length - 1][1] - pontos[0][1] : 0, cy = Math.round(Math.max(H * 0.43, $('frase').getBoundingClientRect().bottom / P + alt / 2 + 9)); // sempre abaixo da frase
  if (e < 0.5) { const k = 1 - (1 - e / 0.5) ** 2; for (let i = 0; i < 6; i++) ret(g, i ? '#ffae1f' : '#fff', cx, yT - (yT - cy) * k + i * 3, 2, 3); return; }
  const q = e - 0.5, k = 1 - (1 - Math.min(1, q / 0.7)) ** 3, cai = Math.max(0, q - 3.7), coracao = !gente.para;
  if (k > 0.95 && !cai) { g.fillStyle = '#04110f'; for (const [x, y, s] of pontos) g.fillRect(cx + x - 1 | 0, cy + y - 1 | 0, s + 2, s + 2); }
  for (const [x, y, s, z] of pontos) {
    if (cai && z < cai / 1.4) continue;
    const c = coracao ? CORES[1] : CORES[0], b = Math.sin(t * 6 + z * 40);
    ret(g, k < 0.9 || b > 0.88 ? '#fffdf4' : b > 0.45 ? c[0] : c[1], Math.round(cx + x * k), Math.round(cy + y * k + cai * cai * 14 * (0.5 + z)), s, s);
  }
}

// ---- quadro ----
const PAUSA = 5.36; let lido = false;
const lerCarta = (depois) => livro.abrir(() => { lido = true; depois(); }, (k) => som.efeito(k));
let T0 = 0, toques = 0, vez = -1;
let T = calmo ? 20 : 0, ant = 0, l3 = null, semL3 = false, auto = 0;
function desenhar(t) {
  g.imageSmoothingEnabled = false;
  if (t < NOITE) ret(g, '#051411', 0, 0, W, H);
  else {
    cenario(t);
    const v = 1 - ent(t, NOITE, NOITE + 2.2); // a noite acende em pixels, de baixo para cima
    if (v) { g.fillStyle = '#051411'; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (v * 1.9 - (y / H) * 0.9 > BAYER[(y / 2 & 3) * 4 + (x / 2 & 3)] / 16) g.fillRect(x, y, 2, 2); }
    if (t > NOITE + 1) { desenharFogos(t); for (const z of luzes) if (t > z.t) { const m = z.g ? modoLuz % 4 : 0, i = z.y >> 3, c = m === 1 ? CORES[0] : m === 2 ? [CORES[2], AZ][(i + (t * 3 | 0)) & 1] : m === 3 ? CORES[(i + (t * 5 | 0)) % 4] : CORES[z.c], a = m ? 1 + (Math.floor(t * 3) + z.c) % 3 : (Math.floor(t * 1.8) + z.c) % 4; if (a) { g.fillStyle = 'rgba(255,200,90,.16)'; g.fillRect(z.x - 1, z.y - 1, 4, 4); } ret(g, a ? c[1] : c[2], z.x, z.y, 2, 2); if (a) ret(g, c[0], z.x, z.y, 1, 1); } }
  }
  if (t > FIM) {
    // quem ainda não foi descoberto dá uma piscadinha, um de cada vez
    const falta = TODOS.filter((k) => !achou.has(k) && k !== 'noel');
    for (let i = 0; i < Math.min(2, falta.length); i++) {
      const u = t + i * 0.7, k = falta[(Math.floor(u / 1.4) + i * 3) % falta.length], q = (u % 1.4) / 1.1, [X, y] = meio(k), lado = k === 'capi' ? 12 : k === 'peixe' ? 0 : 14;
      if (q < 1) { const m = Math.round(Math.sin(q * Math.PI) * 7), a = X + lado | 0, b = y - lado * 0.7 | 0; ret(g, '#ffae1f', a - m, b, 2 * m + 1, 1); ret(g, '#ffae1f', a, b - m, 1, 2 * m + 1); const c = m >> 1; ret(g, '#ffe9a8', a - c, b - 1, 2 * c + 1, 3); ret(g, '#ffe9a8', a - 1, b - c, 3, 2 * c + 1); if (m > 3) ret(g, '#fff', a - 1, b - 1, 3, 3); }
    }
    // quem está chamando ganha uma roda de luz
    const dq = t - chama.t;
    if (dq >= 0 && dq < 1.5 && chama.k) { const [X, y] = meio(chama.k); for (let v = 0; v < 2; v++) { const e = dq - v * 0.4; if (e > 0 && e < 1) for (let i = 0; i < 18; i++) { const a = i * 0.349, d = 8 + e * 26; if (e < 0.6 || i % 2) ret(g, e < 0.5 ? '#fff3cf' : '#ffae1f', X + Math.cos(a) * d, y + Math.sin(a) * d, 2, 2); } } }
    escrever(t);
  }
  // letreiro
  if (t >= EXPLODE) {
    const chegou = t > EXPLODE + 4.2;
    if (chegou) {
      g.fillStyle = 'rgba(5,20,17,.55)'; for (const b of bulbos) g.fillRect(b.x + 1, b.y + 2, B, B);
      bulbos.forEach((b, i) => lampada(b.x, b.y, t, (b.x / B | 0) + (b.y / B | 0), 1));
      const x = ((t - 10) % 5) * W * 0.9; for (const b of bulbos) if (Math.abs(b.x + b.y * 0.6 - x) < B * 1.3) ret(g, '#fffdf4', b.x, b.y, B - 1, B - 1); // passada de brilho
    } else for (const p of partes) {
      const e = t - EXPLODE, k = suave(ent(t, p.at, p.at + 1.15)), r = p.f * (1 - Math.exp(-e * 3.2));
      const ex = p.o.x + Math.cos(p.ang) * r, ey = p.o.y + Math.sin(p.ang) * r + Math.sin(e * 3 + p.f) * 3;
      if (!p.z && k >= 1) continue;
      const b = p.z ? B : Math.max(2, Math.round(B * (1 - k * 0.6)));
      lampada(ex + (p.d.x - ex) * k, ey + (p.d.y - ey) * k - Math.sin(k * Math.PI) * 14, t, 0, 0, b);
    }
    const cl = 1 - ent(t, EXPLODE, EXPLODE + 0.28); if (cl) { g.fillStyle = `rgba(255,226,150,${Math.round(cl * 4) / 5})`; g.fillRect(0, 0, W, H); }
  }
}
function logo(t) {
  const vis = t < EXPLODE; c3.style.visibility = vis && l3 ? 'visible' : 'hidden'; if (!vis) return;
  if (l3) {
    const pf = B * P, et = [1 / Math.min(devicePixelRatio, 2), pf / 6, pf / 3, pf / 2, pf], i = Math.floor(lim((t - VIRA) / 0.36 + 1, 0, 4));
    l3.quadro(t, innerWidth, innerHeight, largLogo * (1 + 0.1 * ent(t, EXPLODE - 0.3, EXPLODE)), t < VIRA ? et[0] : et[i], suave(ent(t, VIRA - 0.7, VIRA + 0.9)), 1 - ent(t, VIRA, VIRA + 0.7));
  } else if (semL3) for (const p of partes) if (rnd(p.o.x * 3 + p.o.y) < t / 2) lampada(p.o.x, p.o.y, t, 0, 0);
}
function passo(t) {
  if (!aberto && !teste) { capa(performance.now() / 1000); return; }
  desenhar(t); logo(t);
  if (livro.aberto && $('livro').classList.contains('pronta')) c3.style.visibility = 'hidden'; // a logo agora é o brasão da capa
  const v = t > FIM ? Math.floor((t - FIM) / 4.2) % 5 : -1;
  if (v !== vez) { const el = $('frase'), novo = v; vez = v; if (v > 0 || el.dataset.v > 0) { el.classList.add('troca'); setTimeout(() => { if (vez === novo) { el.textContent = frases()[Math.max(0, novo)]; el.dataset.v = novo; } el.classList.remove('troca'); }, 260); } }
  document.body.classList.toggle('dar',  (finale > 0 && t > finale + 6));
  document.body.classList.toggle('fim', t > FIM); document.body.classList.toggle('pronto', t > 1);
}
function laco(a) {
  const d = Math.min(0.05, (a - ant) / 1000 || 0); ant = a;
  if (aberto && (l3 || semL3)) {
    T += d;
    if (!lido && T >= PAUSA) { T = PAUSA; if (!livro.aberto) lerCarta(() => { T = EXPLODE; }); } // a cena espera a leitura
  }
  livro.quadro(a / 1000);
  if (T > FIM && T - auto > 6.5) { auto = T; for (let i = 0; i < 2; i++) soltar(W * (0.15 + Math.random() * 0.7) | 0, H * (0.42 + Math.random() * 0.1) | 0, T + i * 0.35); }
  if (T > FIM) convidar(T);
  if (finale > 0 && T > finale && T - finale < 0.1 && !laco.fim) { // achou todo mundo: a cidade inteira comemora
    laco.fim = 1; T0 = 1; escrita = T + 0.6; som.efeito('final'); falar('Você achou todo mundo!', W / 2, H * 0.62, true);
    for (let i = 0; i < 22; i++) soltar(W * (0.06 + rnd(i + 5) * 0.88) | 0, H * (0.3 + rnd(i + 25) * 0.26) | 0, T + i * 0.17);
    for (const k of ['capi', 'casa', 'igreja', 'noel']) ev[k] = T + 0.3;
  }
  if (finale < 0) laco.fim = 0;
  if (!T0 && T > FIM + 9 && T - chama.t > 2.6) { T0 = 1; escrita = T; } // mesmo sem tocar, a pessoa vê o próprio nome
  passo(T); requestAnimationFrame(laco);
}

const FALAS = {
  capi: () => ['Oi! Chega mais!', 'Trouxe meu filhote!', 'Cabe mais um!', 'Família completa!'][Math.min(3, filhotes)],
  noel: () => 'Ho ho ho!', arvore: () => ['Tcharam!', 'Tá geladinha!', 'Festa!', 'Voltei!'][(modoLuz + 3) % 4], casa: () => 'Entra, tem café!',
  igreja: () => 'Blém, blém!', peixe: () => 'Feliz Natal! Splash!', lua: () => (gente.para ? 'Boa noite, ' + gente.para + '!' : 'Boa noite, você!'),
};
let some;
// ---- convite: quem ainda não foi descoberto chama a pessoa, só quando ela está parada ----
let chama = { k: '', t: -99 }, mexeuEm = 0, convites = 0;
const CHAMADO = { capi: 'Ei, toca em mim!', arvore: 'Me balança!', casa: 'Toc, toc…', igreja: 'Toca o sino!', peixe: 'Glub… aqui!', lua: 'Psiu! Aqui em cima!', noel: 'Me pega!' };
const meio = (k) => { const c = capiEm(), n = noelEm(T); return { capi: [c.x + 11, c.y + 7], arvore: [arv.x, arv.b - arv.h * 0.5], casa: [casa.x + casa.w * 0.5, casa.b - casa.h * 0.8], igreja: [W * 0.5, yT - 20], peixe: [W * 0.56, yR + (yF - yR) * 0.55], lua: [lua.x, lua.y], noel: [n.X + 16, n.f(n.X) + 8] }[k]; };
const NOMES = { capi: 'capivara', noel: 'Noel', arvore: 'árvore', casa: 'casa', igreja: 'sino', peixe: 'peixe', lua: 'lua' };
const placar = () => {
  const n = achou.size, d = $('dica-txt'), falta = TODOS.filter((k) => !achou.has(k));
  if (!n) d.textContent = 'Toque nos personagens!';
  else if (!falta.length) d.textContent = 'Achou todo mundo!';
  else if (falta.length <= 3) d.textContent = (falta.length > 1 ? 'Faltam: ' : 'Falta: ') + falta.map((k) => NOMES[k]).join(', ');
  else d.innerHTML = 'Surpresas <span class="luz">' + TODOS.map((_, i) => '<i' + (i < n ? ' class="on"' : '') + '></i>').join('') + '</span><span class="so">' + n + ' de 7</span>';
  if (n) { $('dica').classList.remove('ganhou'); void $('dica').offsetWidth; $('dica').classList.add('ganhou'); }
};
function convidar(t) {
  if (t < FIM + 1.2 || achou.size === TODOS.length || (t > escrita && t < escrita + 5)) return;
  if (t - Math.max(mexeuEm, chama.t) < (convites ? 4.5 : 0)) return;
  const n = noelEm(t), falta = TODOS.filter((k) => !achou.has(k) && (k !== 'noel' || (n.k < 13.5 && n.X > 2 && n.X < W * 0.66)));
  if (!falta.length) return;
  const k = falta.includes('noel') && convites > 0 && chama.k !== 'noel' ? 'noel' : falta[0] === 'capi' && !convites ? 'capi' : falta[(convites * 2 + 1) % falta.length];
  chama = { k, t }; convites++;
  const [X, y] = meio(k), alto = { capi: 25, arvore: arv.h * 0.5 + 18, casa: casa.h * 0.95, igreja: 30, peixe: 16, lua: -lua.r - 24, noel: 12 }[k];
  falar(CHAMADO[k], X, y - alto, false, 2600);
}
function falar(txt, x, y, grande, dura) {
  const b = $('fala'); b.textContent = txt; b.className = grande ? 'on grande' : 'on';
  const m = b.offsetWidth / 2 + 8; b.style.left = lim(x * P, m, innerWidth - m) + 'px'; b.style.top = Math.max(50, y * P) + 'px';
  clearTimeout(some); some = setTimeout(() => { b.className = ''; }, dura || (grande ? 3600 : 1900));
}
/** quem está debaixo do dedo? (áreas folgadas, pensadas para o celular) */
function quem(x, y) {
  const em = (X, Y, w, h, f = 5) => x > X - f && x < X + w + f && y > Y - f && y < Y + h + f;
  const n = noelEm(T), c = capiEm(), ny = n.f(n.X);
  if (T > NOEL && n.k < 13.5 && em(n.X, ny - 2, 98, 22, 11)) return ['noel', n.X + 18, ny - 4];
  if (em(c.x - (filhotes > 1 ? 12 : 0), c.y, filhotes ? 38 : 24, filhotes > 2 ? 24 : 16, 6)) return ['capi', c.x + 10, c.y - 6];
  if (em(casa.x - 4, casa.b - casa.h * 1.6, casa.w + 8, casa.h * 1.6, 0)) return ['casa', casa.x + casa.w / 2, casa.b - casa.h * 1.7];
  if (y < arv.b + 3 && y > arv.b - arv.h - 18 && Math.abs(x - arv.x) < 9 + (y - arv.b + arv.h) * 0.36) return ['arvore', arv.x, arv.b - arv.h - 18];
  if (em(W * 0.5 - 11, yT - 47, 22, 46, 3)) return ['igreja', W * 0.5, yT - 50];
  if (y > yT + 2 && y < yF) return ['peixe', x, yR - 18];
  if (Math.hypot(x - lua.x, y - lua.y) < lua.r + 6) return ['lua', lua.x, lua.y + lua.r + 24];
  return null;
}
function tocar(x, y) {
  mexeuEm = T;
  const q = T > FIM - 1 ? quem(x, y) : null;
  if (!q) {
    soltar(x | 0, Math.min(y, yT - 25) | 0, T); som.estouro();
    if (T > FIM && toques++ % 5 === 0 && T - escrita > 5.6) { escrita = T; T0 = 1; }
    return;
  }
  const [k, X, Y] = q;
  if (k === 'arvore') modoLuz++; if (k === 'peixe') peixeX = lim(x, 24, W - 24);
  falar(FALAS[k](), X, Y); if (k === 'capi') filhotes = Math.min(3, filhotes + 1);
  ev[k] = T; som.efeito(k); if (!achou.has(k)) { achou.add(k); placar(); }
  if (achou.size === TODOS.length && finale < 0) { finale = T + 1.6; }
}
const frases = () => [
  gente.para ? 'Entra, ' + gente.para + '. A casa é sua.' : 'Entra. A casa é sua.',
  'Tem café quentinho e lugar à mesa.',
  'O ano pesou? Descansa. Você chegou.',
  'Que bom ter você por perto.',
  'Com carinho, ' + (gente.de || 'todo mundo da AVARIS') + '.',
];
const ini = () => { montar(); capturar(); prepararNome(); };
function personalizar() {
  gente = Presente.ler();
  $('para').textContent = gente.para ? gente.para + ', este presente é seu' : 'Este presente é seu';
  $('frase').textContent = frases()[0]; livro.escrever(gente);
  document.fonts.load('500 20px Pixel', 'Áã').then(prepararNome, prepararNome);
}
Presente.cfg.artefato = 'https://claude.ai/artifact/T1bVZQJ6GcafzyJzecUpeQ';
Presente.cfg.texto = (n) => (n ? n + ', d' : 'D') + 'eixei um presente de Natal pra você. Leva 1 minutinho, abre com som 🎄';
ini(); personalizar();
addEventListener('hashchange', personalizar);
$('dar').onclick = () => Presente.abrir();
addEventListener('resize', () => { ini(); passo(T); });
cv.addEventListener('pointerdown', (e) => { if (T > NOITE + 1 && !calmo) { tocar(e.clientX / P, e.clientY / P); document.body.classList.toggle('tocou', T > FIM); } });
const som = somNatal();
const musica = async (l) => {
  const ok = await som.ligar(l), on = l && ok, b = $('som');
  b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Parar música' : 'Tocar música');
};
$('som').onclick = () => musica($('som').getAttribute('aria-pressed') !== 'true');
// o presente: o toque que abre o cartão é o que libera o som no navegador
let aberto = false;
$('abrir').onclick = () => { aberto = true; document.body.classList.add('aberto'); T = 0; musica(true); $('som').focus({ preventScroll: true }); if (calmo) { livro.abrir(() => { T = 20; passo(T); }, () => {}); livro.quadro(1); } };
$('virar').onclick = () => livro.virar();
$('festa').onclick = () => { som.faixa('festa'); livro.fechar(); };
$('rever').onclick = () => { T = calmo ? 20 : 0; lido = calmo; if (!calmo) som.faixa('carta'); fogos = []; auto = 0; escrita = finale = -99; T0 = toques = filhotes = modoLuz = 0; ev = {}; achou.clear(); chama = { k: '', t: -99 }; mexeuEm = convites = 0; placar(); $('fala').className = ''; document.body.classList.remove('tocou'); };

if (calmo) { semL3 = true; fogos = []; passo(T); }
else {
  import('./logo3d.js').then((m) => { l3 = m.criarLogo(c3); }).catch(() => { semL3 = true; }).finally(() => { if (!teste) requestAnimationFrame(laco); });
}
if (teste) window.natal = { ver: (t) => { T = t; passo(t); }, soltar, tocar, quem: (x, y) => quem(x, y), pos: () => ({ capi: capiEm(), arv, casa, lua, yT, yR, yF, noel: noelEm(T), W, H }), achou, laco, convidar, escreve: (t) => { escrita = t; }, ok: () => !!l3 || semL3, info: () => ({ W, H, P, B, bulbos: bulbos.length, partes: partes.length }) };
