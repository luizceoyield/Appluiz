// Música: musica.mp3 ("Jingle Bells", James Pierpont, 1857, domínio público; arranjo 8 bits próprio).
// É um <audio> comum, e não som gerado na hora: assim toca também no iPhone com a chave no silencioso.
export function somNatal() {
  // duas faixas: "Noite Feliz" enquanto a pessoa lê a carta, "Jingle Bells" na festa
  const faixas = { carta: new Audio('noite-feliz.mp3'), festa: new Audio('musica.mp3') };
  for (const a of Object.values(faixas)) { a.loop = true; a.preload = 'auto'; }
  let m = faixas.carta;
  let ligado = false, ac;
  document.addEventListener('visibilitychange', () => { if (ligado) document.hidden ? m.pause() : m.play().catch(() => {}); });
  return {
    /** chamar dentro de um toque: o iPhone só libera cada faixa assim */
    faixa(q) { if (m === faixas[q]) return; m.pause(); m = faixas[q]; m.currentTime = 0; if (ligado) m.play().catch(() => {}); },
    /** devolve true se o navegador deixou tocar */
    async ligar(l) { ligado = l; if (!l) { m.pause(); return true; } try { await m.play(); return true; } catch { ligado = false; return false; } },
    /** sonzinho de cada personagem: [nota midi, início, duração, onda, volume, nota final] */
    efeito(k) {
      if (!ligado) return;
      if (k === 'pagina') { // papel virando
        try {
          ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
          const n = ac.createBufferSource(), f = ac.createBiquadFilter(), b = ac.createBuffer(1, ac.sampleRate * 0.45, ac.sampleRate), d = b.getChannelData(0);
          for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length) ** 2 * 0.22;
          f.type = 'bandpass'; f.frequency.setValueAtTime(1200, ac.currentTime); f.frequency.linearRampToValueAtTime(3800, ac.currentTime + 0.4); n.buffer = b; n.connect(f).connect(ac.destination); n.start();
        } catch { /* silêncio */ }
        return;
      }
      const F = {
        capi: [[72, 0, 0.09, 'square', 0.12, 79], [76, 0.14, 0.12, 'square', 0.12, 84]],
        noel: [[50, 0, 0.18, 'sawtooth', 0.2, 45], [50, 0.26, 0.18, 'sawtooth', 0.2, 45], [48, 0.52, 0.34, 'sawtooth', 0.2, 41]],
        arvore: [72, 76, 79, 84, 88].map((m, i) => [m, i * 0.06, 0.16, 'triangle', 0.25]),
        casa: [67, 72, 76, 79].map((m, i) => [m, i * 0.1, 0.12, 'square', 0.1]),
        igreja: [0, 0.55, 1.1].flatMap((t, i) => [[i % 2 ? 60 : 64, t, 1.1, 'sine', 0.3], [i % 2 ? 79 : 83, t, 0.6, 'sine', 0.1]]),
        peixe: [[60, 0, 0.16, 'sine', 0.3, 84], [84, 1.1, 0.14, 'sine', 0.3, 55]],
        lua: [[88, 0, 0.3, 'triangle', 0.2], [84, 0.25, 0.3, 'triangle', 0.2], [79, 0.5, 0.6, 'triangle', 0.2]],
        final: [60, 64, 67, 72, 76, 79, 84, 88, 91].map((m, i) => [m, i * 0.09, 0.35, 'square', 0.1]),
      }[k];
      try {
        ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
        const hz = (m) => 440 * 2 ** ((m - 69) / 12);
        for (const [m, t, d, onda, v, ate] of F) {
          const o = ac.createOscillator(), a = ac.createGain(), q = ac.currentTime + 0.02 + t;
          o.type = onda; o.frequency.setValueAtTime(hz(m), q); if (ate) o.frequency.exponentialRampToValueAtTime(hz(ate), q + d);
          a.gain.setValueAtTime(v, q); a.gain.exponentialRampToValueAtTime(0.001, q + d); o.connect(a).connect(ac.destination); o.start(q); o.stop(q + d + 0.02);
        }
      } catch { /* sem efeito, a cena segue */ }
    },
    estouro() {
      if (!ligado) return;
      try {
        ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
        const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate), d = b.getChannelData(0); let v = 0;
        for (let k = 0; k < d.length; k++) { if (k % 9 === 0) v = Math.random() * 2 - 1; d[k] = v * (1 - k / d.length) ** 3 * 0.25; }
        n.buffer = b; n.connect(ac.destination); n.start(ac.currentTime + 0.45);
      } catch { /* sem estouro, a cena segue */ }
    },
  };
}
