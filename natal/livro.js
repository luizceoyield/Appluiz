// O livro da AVARIS: a logo vira o brasão da capa, o livro abre, a pessoa lê a carta (duas páginas) e ele se fecha.
const el = (i) => document.getElementById(i), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

// presépio em pixel art, 96 × 56
function presepio(g, t) {
  g.setTransform(1, 0, 0, 1, -10, 0); // enquadra mais de perto
  const c = ['#0a1a38', '#10254a', '#17325c', '#21446e'];
  for (let i = 0; i < 4; i++) R(g, c[i], 0, i * 11, 96, 12);
  for (let i = 0; i < 26; i++) if (Math.sin(t * 2 + i * 2.3) > -0.5) R(g, i % 4 ? '#8fb0d0' : '#fff3cf', (i * 37) % 96, (i * 17) % 34, 1, 1);
  // a estrela e o seu raio
  const b = Math.round(Math.sin(t * 2.4));
  for (let y = 12; y < 44; y++) { const l = 1 + (y - 12) * 0.34; g.fillStyle = `rgba(255,226,150,${0.2 - y * 0.0025})`; g.fillRect(Math.round(48 - l), y, Math.round(l * 2), 1); }
  R(g, '#ffd98a', 48 - 6 - b, 7, 13 + 2 * b, 1); R(g, '#ffd98a', 48, 1 - b, 1, 13 + 2 * b); R(g, '#ffe9b8', 46, 5, 5, 5); R(g, '#fff', 47, 6, 3, 3);
  // colinas e chão
  for (let x = 0; x < 96; x++) { const h = 5 + Math.sin(x * 0.09) * 3 + Math.sin(x * 0.2 + 1); R(g, '#122a3c', x, 41 - h, 1, 20); }
  R(g, '#5a4630', 0, 44, 96, 12); R(g, '#6e573a', 0, 44, 96, 1); for (let i = 0; i < 20; i++) R(g, i % 2 ? '#7d6440' : '#4a3926', (i * 29) % 96, 46 + (i * 7) % 9, 3, 1);
  // estábulo
  R(g, '#2a1c12', 24, 24, 49, 20); g.fillStyle = 'rgba(255,190,90,.28)'; g.fillRect(28, 26, 41, 18); g.fillStyle = 'rgba(255,215,130,.3)'; g.fillRect(36, 28, 25, 16);
  R(g, '#7a5230', 24, 23, 3, 21); R(g, '#7a5230', 70, 23, 3, 21); R(g, '#5b3b20', 26, 23, 1, 21); R(g, '#5b3b20', 72, 23, 1, 21);
  for (let i = 0; i < 9; i++) { R(g, i % 2 ? '#a87a3f' : '#8d6430', 20 + i * 3, 23 - i, 57 - i * 6, 1); }
  // Maria
  R(g, '#3f73c4', 34, 30, 6, 4); R(g, '#e2a981', 36, 31, 3, 3); R(g, '#3f73c4', 33, 34, 8, 10); R(g, '#2f589c', 33, 40, 8, 4); R(g, '#f0f4ff', 35, 35, 3, 8); R(g, '#e2a981', 40, 37, 2, 2);
  // José
  R(g, '#7b4a2a', 56, 28, 6, 4); R(g, '#d99e74', 57, 29, 3, 3); R(g, '#4a2d1a', 57, 32, 4, 2); R(g, '#8a5a34', 55, 33, 8, 11); R(g, '#6d4526', 55, 40, 8, 4); R(g, '#c8a060', 58, 34, 2, 10); R(g, '#c89a5a', 64, 26, 1, 18); R(g, '#c89a5a', 65, 25, 2, 1); R(g, '#d99e74', 54, 37, 2, 2);
  // Jesus na manjedoura
  g.fillStyle = `rgba(255,232,160,${0.4 + 0.12 * Math.sin(t * 2)})`; g.fillRect(41, 33, 14, 9); g.fillRect(43, 31, 10, 12);
  R(g, '#e8c25a', 43, 37, 10, 2); R(g, '#f7dc86', 44, 36, 8, 1); R(g, '#fffaf0', 46, 35, 6, 3); R(g, '#e9b490', 44, 34, 3, 3); R(g, '#ffe9a8', 43, 33, 1, 3); R(g, '#ffe9a8', 44, 32, 3, 1);
  R(g, '#8a5a30', 42, 39, 12, 2); R(g, '#6b4322', 43, 41, 2, 3); R(g, '#6b4322', 51, 41, 2, 3);
  // ovelhas
  for (const [x, y] of [[13, 43], [75, 44]]) { R(g, '#f1ece0', x, y, 9, 5); R(g, '#d8d0bf', x, y + 4, 9, 1); R(g, '#3a2c24', x === 13 ? x + 8 : x - 2, y, 3, 3); R(g, '#3a2c24', x + 1, y + 5, 1, 2); R(g, '#3a2c24', x + 6, y + 5, 1, 2); }
}
// página da esquerda (só em tela larga): a luz na janela
function vela(g, t) {
  R(g, '#f4ead2', 0, 0, 96, 56);
  const f = Math.round(Math.sin(t * 7) * 0.8); g.fillStyle = 'rgba(255,190,80,.22)'; g.fillRect(34, 6, 28, 26); g.fillRect(38, 2, 20, 34);
  R(g, '#e8762b', 46, 13 + f, 4, 8 - f); R(g, '#ffd34d', 47, 15 + f, 2, 6 - f); R(g, '#5a3a22', 47, 21, 1, 2);
  R(g, '#fffaf0', 44, 23, 8, 20); R(g, '#ddd2ba', 50, 23, 2, 20); R(g, '#c98a2b', 38, 43, 20, 3); R(g, '#a56a1c', 41, 46, 14, 2);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = 48 + s * (14 + i * 6); R(g, '#1f7a4f', x - 3, 44 - (i % 2) * 2, 7, 3); R(g, '#145c3d', x - 2, 47 - (i % 2) * 2, 5, 1); if (i % 2) R(g, '#d8342c', x, 41, 3, 3); }
}

export const livro = {
  aberto: false, fim: null,
  medir(emblema, P, cel) { // emblema: blocos da logo em px virtuais; a capa nasce em volta dela, no mesmo lugar
    const w = innerWidth, h = innerHeight, retrato = w < h * 0.8, larg = (Math.max(...emblema.map((o) => o.x)) - Math.min(...emblema.map((o) => o.x)) + cel) * P;
    const bw = Math.round(retrato ? Math.min(w * 0.92, 470) : Math.max(larg * 1.25, Math.min(w * 0.44, h * 0.8))), bh = Math.round(retrato ? Math.min(h * 0.86, bw * 1.66) : Math.min(h * 0.9, bw * 1.32));
    const L = el('livro'); L.classList.toggle('largo', !retrato);
    L.style.cssText = `--bw:${bw}px;--bh:${bh}px;--f:${Math.max(14, Math.min(bw * 0.054, bh * (retrato ? 0.0345 : 0.047), 28)).toFixed(1)}px`;
    if (this.aberto) this.ajustar();
    const c = el('brasao'), g = c.getContext('2d'), W = Math.ceil(bw / P), H = Math.ceil(bh / P), x0 = (w - bw) / 2 / P, y0 = (h - bh) / 2 / P;
    c.width = W; c.height = H; c.style.width = W * P + 'px'; c.style.height = H * P + 'px';
    R(g, '#0d2f2a', 0, 0, W, H); for (let i = 0; i < W * H / 40; i++) R(g, i % 2 ? '#103731' : '#0a2723', (i * 73) % W, (i * 151) % H, 2, 1);
    for (const [m, k] of [[4, '#ffae1f'], [5, '#b36a00'], [8, '#8a5a12']]) { R(g, k, m, m, W - 2 * m, 1); R(g, k, m, H - m - 1, W - 2 * m, 1); R(g, k, m, m, 1, H - 2 * m); R(g, k, W - m - 1, m, 1, H - 2 * m); }
    for (const [x, y] of [[2, 2], [W - 11, 2], [2, H - 11], [W - 11, H - 11]]) { R(g, '#b36a00', x, y, 9, 9); R(g, '#ffae1f', x, y, 8, 8); R(g, '#ffe9a8', x + 2, y + 2, 3, 3); }
    R(g, '#061b18', 0, 0, 3, H);
    for (const o of emblema) { const x = o.x - x0, y = o.y - y0; R(g, '#b36a00', x, y, cel, cel); R(g, '#ffae1f', x, y, cel - 1, cel - 1); R(g, '#ffd98a', x + 1, y + 1, Math.max(1, cel - 4), Math.max(1, cel - 4)); }
  },
  /** a letra diminui até as duas páginas caberem inteiras no papel */
  ajustar() {
    const L = el('livro'); let f = parseFloat(getComputedStyle(L).fontSize);
    const cabe = (q) => { const s = document.querySelector(q), v = [...s.children].filter((c) => c.offsetHeight), u = v[v.length - 1]; return v[0].offsetTop >= 12 && u.offsetTop + u.offsetHeight <= s.clientHeight - 12; };
    while (f > 11.5 && !(cabe('.p1') && cabe('.p2'))) { f -= 0.5; L.style.setProperty('--f', f + 'px'); }
  },
  escrever({ para, de }) {
    el('carta-nome').textContent = para ? para + ',' : 'Oi! Que bom que você abriu.';
    el('carta-de').textContent = de ? de + ' e a AVARIS' : 'AVARIS';
  },
  abrir(fim, som) {
    const L = el('livro'); this.fim = fim; this.som = som; this.aberto = true; L.hidden = false; L.className = L.classList.contains('largo') ? 'largo' : ''; document.body.classList.add('lendo');
    const passo = (c, ms) => setTimeout(() => { if (this.aberto) { L.classList.add(c); if (c === 'virada1') som('pagina'); } }, calmo ? 0 : ms);
    void L.offsetWidth; this.ajustar(); document.fonts.ready.then(() => this.ajustar()); passo('chega', 0); passo('pronta', 700); passo('virada1', 1500); passo('ler1', 2350);
    setTimeout(() => this.aberto && el('virar').focus({ preventScroll: true }), calmo ? 50 : 2500);
  },
  virar() { const L = el('livro'); this.som('pagina'); L.classList.add('virada2'); setTimeout(() => { L.classList.add('ler2'); el('festa').focus({ preventScroll: true }); }, calmo ? 0 : 750); },
  fechar() {
    if (!this.aberto || this.saindo) return; this.saindo = true; const L = el('livro'); this.som('pagina'); L.classList.add('fecha'); L.classList.remove('virada1', 'virada2', 'ler1', 'ler2');
    setTimeout(() => { this.aberto = this.saindo = false; L.hidden = true; document.body.classList.remove('lendo'); this.fim(); }, calmo ? 0 : 1150);
  },
  quadro(t) {
    if (!this.aberto) return;
    for (const c of document.querySelectorAll('#livro .presepio')) presepio(c.getContext('2d'), t);
    vela(el('vela').getContext('2d'), t);
  },
};
