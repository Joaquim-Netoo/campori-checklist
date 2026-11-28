// Cena 3D da mala fechando. Chunk carregado só quando o checklist chega a 100%.
import {
  BoxGeometry, CanvasTexture, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, TorusGeometry, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { gsap } from 'gsap';

export interface Cena {
  tocar(): Promise<void>;
  destruir(): void;
}

function sombraDeContato(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(23,35,58,0.35)');
  r.addColorStop(1, 'rgba(23,35,58,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export function criarCena(host: HTMLElement, opts: { celular: boolean }): Cena {
  const w = host.clientWidth || 320;
  const h = host.clientHeight || 240;
  const renderer = new WebGLRenderer({ alpha: true, antialias: !opts.celular, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.celular ? 1.5 : 2));
  renderer.setSize(w, h);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.domElement.style.opacity = '0';
  host.appendChild(renderer.domElement);

  const cena = new Scene();
  const camera = new PerspectiveCamera(32, w / h, 0.1, 50);
  // perto o bastante para a mala dominar o palco, com folga para a tampa aberta (topo ≈ 1,5)
  camera.position.set(0, 1.9, 3.9);
  camera.lookAt(0, 0.6, 0);
  cena.add(new HemisphereLight(0xffffff, 0x8a96a8, 1.7));
  const sol = new DirectionalLight(0xffffff, 1.5);
  sol.position.set(2.5, 4, 3);
  cena.add(sol);

  const seg = opts.celular ? 2 : 4;
  const azul = new MeshStandardMaterial({ color: 0x3b5b8a, roughness: 0.55 });
  const amarelo = new MeshStandardMaterial({ color: 0xf2b33d, roughness: 0.45 });
  const escuro = new MeshStandardMaterial({ color: 0x17233a, roughness: 0.6 });
  const tecidos = [0xa9c1e3, 0xf2b33d, 0xf4f6f9].map((c) => new MeshStandardMaterial({ color: c, roughness: 0.9 }));

  const L = 1.8, A = 0.34, P = 1.2; // largura, altura de cada metade, profundidade
  const mala = new Group();
  cena.add(mala);

  // base
  const base = new Mesh(new RoundedBoxGeometry(L, A, P, seg, 0.06), azul);
  base.position.y = A / 2;
  mala.add(base);

  // roupas dobradas
  [-0.55, 0, 0.55].forEach((x, n) => {
    const roupa = new Mesh(new RoundedBoxGeometry(0.5, 0.08 + n * 0.02, 0.85, seg, 0.03), tecidos[n]);
    roupa.position.set(x, A + 0.04 + n * 0.01, 0);
    mala.add(roupa);
  });

  // cantoneiras da base
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const c = new Mesh(new BoxGeometry(0.13, 0.13, 0.13), escuro);
      c.position.set(sx * (L / 2 - 0.05), 0.05, sz * (P / 2 - 0.05));
      mala.add(c);
    }
  }

  // alça de mão na frente
  const alca = new Mesh(new TorusGeometry(0.16, 0.035, 8, opts.celular ? 12 : 20, Math.PI), escuro);
  alca.rotation.x = Math.PI / 2;
  alca.position.set(0, A / 2, P / 2);
  mala.add(alca);

  // tampa com dobradiça na aresta de trás
  const dobradica = new Group();
  dobradica.position.set(0, A, -P / 2);
  mala.add(dobradica);
  const tampa = new Mesh(new RoundedBoxGeometry(L, A, P, seg, 0.06), azul);
  tampa.position.set(0, A / 2, P / 2);
  dobradica.add(tampa);
  for (const sx of [-1, 1]) {
    const cintaTopo = new Mesh(new BoxGeometry(0.14, 0.012, P + 0.012), amarelo);
    cintaTopo.position.set(sx * 0.45, A / 2 + 0.006, 0);
    const cintaFrente = new Mesh(new BoxGeometry(0.14, A, 0.012), amarelo);
    cintaFrente.position.set(sx * 0.45, 0, P / 2 + 0.006);
    tampa.add(cintaTopo, cintaFrente);
    for (const sz of [-1, 1]) {
      const c = new Mesh(new BoxGeometry(0.13, 0.13, 0.13), escuro);
      c.position.set(sx * (L / 2 - 0.05), A / 2 - 0.05, sz * (P / 2 - 0.05));
      tampa.add(c);
    }
  }

  // travas (presas na base, sobem para encontrar as cintas)
  const travaY = A - 0.05;
  const travas = [-1, 1].map((sx) => {
    const t = new Mesh(new BoxGeometry(0.2, 0.12, 0.03), amarelo);
    t.position.set(sx * 0.45, travaY - 0.07, P / 2 + 0.015);
    mala.add(t);
    return t;
  });

  // sombra de contato
  const texturaSombra = sombraDeContato();
  const chao = new Mesh(
    new PlaneGeometry(2.8, 2.1),
    new MeshBasicMaterial({ map: texturaSombra, transparent: true, depthWrite: false }),
  );
  chao.rotation.x = -Math.PI / 2;
  chao.position.y = 0.001;
  cena.add(chao);

  // pose inicial: aberta
  dobradica.rotation.x = -1.9;
  mala.rotation.y = -0.2;

  const render = () => renderer.render(cena, camera);
  let tl: ReturnType<typeof gsap.timeline> | null = null;

  return {
    tocar() {
      return new Promise<void>((resolve) => {
        tl = gsap.timeline({ onUpdate: render, onComplete: () => { render(); resolve(); } });
        tl.to(renderer.domElement, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 0)
          .from(mala.position, { y: -0.25, duration: 0.35, ease: 'power2.out' }, 0)
          .to(dobradica.rotation, { x: 0, duration: 0.5, ease: 'power2.in' }, 0.35)
          .to(mala.scale, { x: 1.01, y: 0.96, z: 1.01, duration: 0.1, ease: 'power1.out' }, 0.85)
          .to(mala.scale, { x: 1, y: 1, z: 1, duration: 0.15, ease: 'power2.out' }, 0.95)
          .to(travas.map((t) => t.position), { y: travaY, duration: 0.2, ease: 'power2.out' }, 1.1)
          .to(mala.rotation, { y: -0.2 + 0.436, duration: 0.5, ease: 'power1.inOut' }, 1.1);
        render();
      });
    },
    destruir() {
      tl?.kill();
      tl = null;
      cena.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
        }
      });
      texturaSombra.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
