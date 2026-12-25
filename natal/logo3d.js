// A logo 3D da AVARIS: mesmo ouro, mesmas luzes e mesmas faíscas da abertura do site do plano.
import * as THREE from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';
import { POS, NOR, IDX } from './logo-geo.js';

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
const FOV = 20, LARG = 4;

export function criarLogo(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.toneMapping = THREE.ACESFilmicToneMapping;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  cena.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
  const sol = new THREE.DirectionalLight(0xfff2dd, 2.4); sol.position.set(3, 4, 6);
  const recorte = new THREE.PointLight(0xffae1f, 18, 0, 2); recorte.position.set(-2.6, 1.6, -2.2);
  const brilho = new THREE.DirectionalLight(0xffffff, 0);
  cena.add(sol, recorte, brilho, new THREE.AmbientLight(0xffffff, 0.35));

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(bytes(POS)), (v) => v / 32767), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(NOR)), 3, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(IDX)), 1));
  g.center(); g.scale(LARG / 2, LARG / 2, LARG / 2);
  const logo = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0xffae1f, metalness: 1, roughness: 0.22, clearcoat: 0.4, clearcoatRoughness: 0.2 }));
  cena.add(logo);

  // faíscas subindo
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, '#fff'); gr.addColorStop(0.22, 'rgba(255,210,120,.95)'); gr.addColorStop(1, 'rgba(255,140,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const N = 130, sem = Array.from({ length: N }, () => [Math.random() * 10 - 5, Math.random() * 7.4, Math.random() * 4 - 2.6, 0.3 + Math.random() * 1.1, Math.random() * 6.28]);
  const fp = new Float32Array(N * 3), fc = new Float32Array(N * 4), gf = new THREE.BufferGeometry();
  gf.setAttribute('position', new THREE.BufferAttribute(fp, 3)); gf.setAttribute('color', new THREE.BufferAttribute(fc, 4));
  const fa = new THREE.Points(gf, new THREE.PointsMaterial({ size: 0.55, map: new THREE.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  fa.frustumCulled = false; cena.add(fa);

  let chave = '';
  return {
    /** cel = tamanho do pixel em px de tela; frente 0→1 vira o símbolo de frente; f = força das faíscas */
    quadro(t, w, h, larguraPx, cel, frente, f) {
      const k = [w, h, larguraPx, cel].join();
      if (k !== chave) {
        chave = k;
        r.setPixelRatio(1); r.setSize(Math.round(w / cel), Math.round(h / cel), false);
        cam.aspect = w / h; cam.position.z = (h * LARG) / (2 * Math.tan((FOV * Math.PI) / 360) * larguraPx);
        cam.updateProjectionMatrix();
      }
      const e = 1 - (1 - Math.min(1, t / 2.4)) ** 3, s = 0.55 + 0.45 * e, q = 1 - frente;
      logo.rotation.set((0.12 + Math.sin(t * 0.3) * 0.04) * q, (Math.sin(t * 0.9) * 0.42 + (1 - e) * Math.PI * 1.6) * q, 0);
      logo.scale.setScalar(s); logo.position.y = Math.sin(t * 0.8) * 0.06 * q;
      r.toneMappingExposure = 0.2 + 0.8 * e;
      const fase = Math.min(1, Math.max(0, (t - 1.6) / 2)); // uma passada de brilho no ouro
      brilho.position.set(-9 + 18 * fase, 2.5, 5); brilho.intensity = 5 * Math.sin(Math.PI * fase) ** 6;
      fa.visible = f > 0;
      sem.forEach(([X, y0, z, v, a], i) => {
        const y = (y0 + v * t) % 7.4;
        fp.set([X + Math.sin(t * 1.3 + a) * 0.15, y - 3.6, z], i * 3);
        fc.set([1, 0.72, 0.28, f * (1 - y / 7.4) * (0.45 + 0.55 * Math.abs(Math.sin(t * 7 + a * 3)))], i * 4);
      });
      gf.attributes.position.needsUpdate = gf.attributes.color.needsUpdate = true;
      r.render(cena, cam);
    },
  };
}
