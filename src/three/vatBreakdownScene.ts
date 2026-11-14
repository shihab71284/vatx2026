// Interactive 3D VAT breakdown chart for the vatx.bd VAT calculator.
//
// Loaded only via dynamic import() when the VAT tab renders (see
// components/VatBreakdown3D.tsx). three.js stays in its own chunk.
//
// Four bars — Net Amount, VAT, Other Charges, Total — whose heights animate
// towards the live calculator inputs through update(). Bars are unit boxes
// scaled on Y so height changes are cheap and smooth.
import * as THREE from 'three';

export interface VatBreakdownValues {
  net: number;
  vat: number;
  other: number;
  total: number;
}

const BAR_COLORS = [0x10b981, 0xf59e0b, 0x0ea5e9, 0xe4e4e7];
const MAX_HEIGHT = 3.1;

export class VatBreakdownScene {
  private host: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private group: THREE.Group;
  private bars: THREE.Mesh[] = [];
  private targetHeights: number[] = [0, 0, 0, 0];
  private rafId = 0;
  private running = false;
  private visible = true;
  private clock = new THREE.Clock();
  private mouse = { x: 0, y: 0 };
  private resizeObs: ResizeObserver | null = null;
  private io: IntersectionObserver | null = null;
  private onPointerMove: (e: PointerEvent) => void;
  private onVisibility: () => void;
  private disposed = false;

  constructor(host: HTMLElement, initial: VatBreakdownValues) {
    this.host = host;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    host.appendChild(renderer.domElement);
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      40,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.1,
      100,
    );
    this.camera.position.set(0, 3.6, 8.6);
    this.camera.lookAt(0, 1.35, 0);

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(4, 7, 5);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight(0xbae6fd, 0.5);
    fill.position.set(-5, 3, -2);
    this.scene.add(fill);

    this.group = new THREE.Group();
    this.scene.add(this.group);

    const grid = new THREE.GridHelper(9, 9, 0x52525b, 0x3f3f46);
    grid.position.y = 0.001;
    const gridMat = grid.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.55;
    this.group.add(grid);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.08, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 }),
    );
    base.position.y = -0.05;
    this.group.add(base);

    const xs = [-2.7, -0.9, 0.9, 2.7];
    const geo = new THREE.BoxGeometry(0.95, 1, 0.95);
    // Move the pivot to the bottom so scaling Y grows the bar upwards.
    geo.translate(0, 0.5, 0);
    xs.forEach((x, i) => {
      const bar = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
          color: BAR_COLORS[i],
          metalness: 0.15,
          roughness: 0.4,
          emissive: BAR_COLORS[i],
          emissiveIntensity: 0.12,
        }),
      );
      bar.position.set(x, 0, 0);
      bar.scale.y = 0.001;
      this.group.add(bar);
      this.bars.push(bar);
    });

    this.update(initial);

    this.onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      this.mouse.x = THREE.MathUtils.clamp(
        ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        -1,
        1,
      );
      this.mouse.y = THREE.MathUtils.clamp(
        ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1,
        -1,
        1,
      );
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

    this.setRunning(true);
  }

  /** Re-aim the bar heights at new values (animated towards them). */
  update(values: VatBreakdownValues) {
    const nums = [values.net, values.vat, values.other, values.total];
    const max = Math.max(1, ...nums);
    this.targetHeights = nums.map((v) =>
      v > 0 ? Math.max(0.08, (v / max) * MAX_HEIGHT) : 0,
    );
  }

  private resize() {
    const w = this.host.clientWidth;
    const h = Math.max(1, this.host.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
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

  private loop = () => {
    if (!this.running || this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);
    const t = this.clock.getElapsedTime();
    for (let i = 0; i < this.bars.length; i++) {
      const bar = this.bars[i];
      const target = this.targetHeights[i];
      bar.scale.y += (target - bar.scale.y) * 0.12;
      if (Math.abs(target - bar.scale.y) < 0.002) bar.scale.y = target;
    }
    const sway = Math.sin(t * 0.3) * 0.14;
    this.group.rotation.y += (sway + this.mouse.x * 0.35 - this.group.rotation.y) * 0.05;
    this.group.rotation.x += (this.mouse.y * 0.08 - this.group.rotation.x) * 0.05;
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
