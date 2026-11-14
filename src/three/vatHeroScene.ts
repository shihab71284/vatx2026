// 3D interactive hero scene for the vatx.bd landing (Dashboard hero).
//
// Loaded only via dynamic import() AFTER first paint, and only on desktop
// with WebGL (see components/VatHero3D.tsx). Nothing in this module is
// statically imported by the main bundle — three.js stays in its own chunk.
//
// Scene: floating gold coins, a 3D calculator and tax-document planes that
// drift gently and tilt towards the pointer (mouse parallax).
import * as THREE from 'three';

export interface VatHeroSceneOptions {
  reducedMotion?: boolean;
}

interface Floater {
  obj: THREE.Object3D;
  baseY: number;
  phase: number;
  bobAmp: number;
  bobSpeed: number;
  spinSpeed: number;
}

export class VatHeroScene {
  private host: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private world: THREE.Group;
  private floaters: Floater[] = [];
  private particles: THREE.Points | null = null;
  private rafId = 0;
  private running = false;
  private visible = true;
  private clock = new THREE.Clock();
  private mouse = { x: 0, y: 0 };
  private targetRot = { x: 0, y: 0 };
  private resizeObs: ResizeObserver | null = null;
  private io: IntersectionObserver | null = null;
  private reducedMotion: boolean;
  private onPointerMove: (e: PointerEvent) => void;
  private onVisibility: () => void;
  private disposed = false;

  constructor(host: HTMLElement, opts: VatHeroSceneOptions = {}) {
    this.host = host;
    this.reducedMotion = !!opts.reducedMotion;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      38,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.1,
      100,
    );
    this.camera.position.set(0, 0.5, 9);

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 6, 5);
    this.scene.add(key);
    const warm = new THREE.PointLight(0xf59e0b, 30, 20, 1.8);
    warm.position.set(-3, 1.5, 3);
    this.scene.add(warm);

    this.world = new THREE.Group();
    this.scene.add(this.world);

    this.buildCalculator();
    this.buildCoins();
    this.buildDocuments();
    this.buildParticles();

    this.onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      this.mouse.x = THREE.MathUtils.clamp(nx, -1, 1);
      this.mouse.y = THREE.MathUtils.clamp(ny, -1, 1);
      this.targetRot.y = this.mouse.x * 0.32;
      this.targetRot.x = -this.mouse.y * 0.18;
    };
    host.addEventListener('pointermove', this.onPointerMove);

    this.onVisibility = () => {
      this.setRunning(!document.hidden && this.visible);
    };
    document.addEventListener('visibilitychange', this.onVisibility);

    this.io = new IntersectionObserver(
      (entries) => {
        this.visible = entries[0]?.isIntersecting ?? true;
        this.setRunning(!document.hidden && this.visible);
      },
      { threshold: 0.05 },
    );
    this.io.observe(host);

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(host);

    if (this.reducedMotion) {
      this.renderOnce();
    } else {
      this.setRunning(true);
    }
  }

  private buildCalculator() {
    const calc = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1c2333,
      metalness: 0.25,
      roughness: 0.45,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.6, 0.3), bodyMat);
    calc.add(body);

    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.65, 0.06),
      new THREE.MeshStandardMaterial({
        color: 0x0b3d2e,
        emissive: 0x10b981,
        emissiveIntensity: 0.9,
        roughness: 0.3,
      }),
    );
    screen.position.set(0, 0.85, 0.17);
    calc.add(screen);

    const btnColors = [0x2e3648, 0x2e3648, 0x2e3648, 0xf59e0b];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const btn = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.3, 0.08),
          new THREE.MeshStandardMaterial({
            color: btnColors[col],
            metalness: 0.2,
            roughness: 0.5,
          }),
        );
        btn.position.set(-0.57 + col * 0.38, 0.22 - row * 0.42, 0.17);
        calc.add(btn);
      }
    }

    calc.position.set(-2.9, 0, 0);
    calc.rotation.set(0.06, -0.22, 0.05);
    this.world.add(calc);
    this.floaters.push({
      obj: calc,
      baseY: 0,
      phase: 0,
      bobAmp: 0.12,
      bobSpeed: 0.7,
      spinSpeed: 0,
    });
  }

  private buildCoins() {
    const gold = new THREE.MeshStandardMaterial({
      color: 0xf5b942,
      metalness: 0.9,
      roughness: 0.28,
      emissive: 0x201404,
      emissiveIntensity: 0.6,
    });
    const rim = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.9,
      roughness: 0.35,
    });
    const spots: Array<[number, number, number, number]> = [
      // x, y, z, radius
      [-0.6, 1.5, 0.6, 0.55],
      [0.4, -1.3, 0.4, 0.62],
      [1.6, 1.2, -0.4, 0.45],
      [3.1, -1.2, 0.8, 0.5],
      [-4.9, -1.1, -0.6, 0.42],
      [-4.6, 1.4, 0.3, 0.36],
      [4.9, 1.3, -0.8, 0.4],
    ];
    spots.forEach(([x, y, z, r], i) => {
      const coin = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.09, 48), gold);
      const edge = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 12, 48), rim);
      edge.rotation.x = Math.PI / 2;
      coin.add(disc);
      coin.add(edge);
      coin.position.set(x, y, z);
      coin.rotation.set(1.25, 0.3 + i * 0.4, 0.1);
      this.world.add(coin);
      this.floaters.push({
        obj: coin,
        baseY: y,
        phase: i * 1.3,
        bobAmp: 0.14,
        bobSpeed: 0.9 + i * 0.07,
        spinSpeed: 0.25 + (i % 3) * 0.12,
      });
    });
  }

  private buildDocuments() {
    const paper = new THREE.MeshStandardMaterial({
      color: 0xe8e6df,
      metalness: 0.05,
      roughness: 0.85,
    });
    const lineMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.9,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.6,
    });
    const docs: Array<[number, number, number, number]> = [
      [3.6, 0.5, -0.9, 0.3],
      [4.4, -0.5, -1.4, -0.22],
      [2.9, 1.4, -1.6, 0.12],
    ];
    docs.forEach(([x, y, z, rz], i) => {
      const doc = new THREE.Group();
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.85, 0.03), paper);
      doc.add(sheet);
      for (let l = 0; l < 4; l++) {
        const line = new THREE.Mesh(
          new THREE.BoxGeometry(1.0, 0.07, 0.02),
          l === 0 ? accentMat : lineMat,
        );
        line.position.set(0, 0.62 - l * 0.22, 0.03);
        doc.add(line);
      }
      doc.position.set(x, y, z);
      doc.rotation.set(0.05, -0.35, rz);
      this.world.add(doc);
      this.floaters.push({
        obj: doc,
        baseY: y,
        phase: 2 + i * 1.7,
        bobAmp: 0.1,
        bobSpeed: 0.6,
        spinSpeed: 0,
      });
    });
  }

  private buildParticles() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 13;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xfbbf24,
      size: 0.055,
      transparent: true,
      opacity: 0.65,
      sizeAttenuation: true,
    });
    this.particles = new THREE.Points(geo, mat);
    this.world.add(this.particles);
  }

  private resize() {
    const w = this.host.clientWidth;
    const h = Math.max(1, this.host.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.reducedMotion) this.renderOnce();
  }

  private setRunning(shouldRun: boolean) {
    if (this.disposed) return;
    if (shouldRun && !this.running) {
      this.running = true;
      this.clock.start();
      this.loop();
    } else if (!shouldRun) {
      this.running = false;
      cancelAnimationFrame(this.rafId);
    }
  }

  private renderOnce() {
    this.animate(0.6);
    this.renderer.render(this.scene, this.camera);
  }

  private animate(t: number) {
    for (const f of this.floaters) {
      f.obj.position.y = f.baseY + Math.sin(t * f.bobSpeed + f.phase) * f.bobAmp;
      if (f.spinSpeed > 0) f.obj.rotation.y += 0.004 * f.spinSpeed * 10;
    }
    if (this.particles) {
      this.particles.rotation.y = t * 0.02;
    }
    this.world.rotation.y += (this.targetRot.y - this.world.rotation.y) * 0.06;
    this.world.rotation.x += (this.targetRot.x - this.world.rotation.x) * 0.06;
  }

  private loop = () => {
    if (!this.running || this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);
    const t = this.clock.getElapsedTime();
    this.animate(t);
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    this.setRunning(false);
    this.host.removeEventListener('pointermove', this.onPointerMove);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.io?.disconnect();
    this.resizeObs?.disconnect();
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = (mesh as THREE.Mesh).material as THREE.Material | THREE.Material[];
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.host) {
      this.host.removeChild(this.renderer.domElement);
    }
  }
}
