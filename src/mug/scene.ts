// The one 3D moment: a low-poly, flat-shaded GM mug. Dynamically imported by
// contact.ts, never in the initial bundle. One directional light + ambient, no
// shadows, no postprocessing, DPR capped at 1.75. Renders only while on screen
// and the tab is visible.
import {
  AmbientLight,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  RingGeometry,
  Scene,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  WebGLRenderer,
} from 'three';

const GM = '#ECBD35';
const INK = '#181616';
const SPIN = 0.15; // rad/s
const MAX_TILT = (8 * Math.PI) / 180;
const SEGMENTS = 14; // low-poly on purpose

function labelTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = GM;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // the page's own display face if it's loaded, a heavy fallback if not
  (ctx as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = 'condensed';
  ctx.font = '900 168px Archivo, "Arial Black", Arial, sans-serif';
  // u = 0.75 faces the camera at rotation 0 on a three.js cylinder
  ctx.fillText('GM', c.width * 0.75, c.height * 0.54);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function steamTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.filter = 'blur(5px)';
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(32, 236);
  ctx.bezierCurveTo(4, 180, 60, 120, 30, 70);
  ctx.bezierCurveTo(14, 44, 36, 26, 34, 18);
  ctx.stroke();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function mountMug(host: HTMLElement): { destroy(): void } {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'contact__mug-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 1.4, 8.2);
  camera.lookAt(0, 0.35, 0);

  scene.add(new AmbientLight(0xffffff, 1.25));
  const sun = new DirectionalLight(0xfff3de, 2.2);
  sun.position.set(3, 5, 4);
  scene.add(sun);

  const mug = new Group();
  const tilt = new Group(); // pointer tilt lives on a parent so it doesn't fight the spin
  tilt.add(mug);
  scene.add(tilt);

  const yellow = new MeshLambertMaterial({ color: new Color(GM), flatShading: true });
  const inner = new MeshLambertMaterial({ color: new Color('#c99a22'), flatShading: true, side: DoubleSide });
  const label = new MeshLambertMaterial({ map: labelTexture(), flatShading: true });

  // outer wall carries the label; tapered slightly like the avatar's mug
  const wall = new Mesh(new CylinderGeometry(1, 0.9, 2.2, SEGMENTS, 1, true), label);
  mug.add(wall);
  const wallIn = new Mesh(new CylinderGeometry(0.88, 0.8, 2.12, SEGMENTS, 1, true), inner);
  wallIn.position.y = 0.04;
  mug.add(wallIn);
  const rim = new Mesh(new RingGeometry(0.88, 1, SEGMENTS), yellow);
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 1.1;
  mug.add(rim);
  const base = new Mesh(new CircleGeometry(0.9, SEGMENTS), yellow);
  base.rotation.x = Math.PI / 2;
  base.position.y = -1.1;
  mug.add(base);
  const coffee = new Mesh(
    new CircleGeometry(0.87, SEGMENTS),
    new MeshLambertMaterial({ color: new Color('#3a2418'), flatShading: true }),
  );
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.78;
  mug.add(coffee);

  const handle = new Mesh(new TorusGeometry(0.52, 0.15, 6, 10, Math.PI), yellow);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.96, 0.02, 0);
  mug.add(handle);
  mug.rotation.y = -0.5;

  // steam: three soft wisps that rise and fade on staggered loops
  const steamTex = steamTexture();
  const wisps = [-0.32, 0.05, 0.36].map((x, i) => {
    const s = new Sprite(new SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0 }));
    s.scale.set(0.42, 1.5, 1);
    s.position.set(x, 1.8, 0);
    s.userData = { x, phase: i / 3 };
    scene.add(s);
    return s;
  });

  host.appendChild(canvas);

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  // pointer tilt (lerped); device orientation only where it needs no permission prompt
  let tx = 0;
  let ty = 0;
  const onPointer = (e: PointerEvent) => {
    tx = (e.clientY / innerHeight - 0.5) * 2;
    ty = (e.clientX / innerWidth - 0.5) * 2;
  };
  addEventListener('pointermove', onPointer, { passive: true });

  type DOE = typeof DeviceOrientationEvent & { requestPermission?: unknown };
  const canOrient =
    typeof DeviceOrientationEvent !== 'undefined' &&
    typeof (DeviceOrientationEvent as DOE).requestPermission !== 'function' &&
    matchMedia('(pointer: coarse)').matches;
  const onOrient = (e: DeviceOrientationEvent) => {
    if (e.beta == null || e.gamma == null) return;
    tx = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    ty = Math.max(-1, Math.min(1, e.gamma / 30));
  };
  if (canOrient) addEventListener('deviceorientation', onOrient, { passive: true });

  let raf = 0;
  let last = 0;
  let t = 0;
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    t += dt;
    mug.rotation.y += SPIN * dt;
    const k = 1 - Math.exp(-dt * 4);
    tilt.rotation.x += (tx * MAX_TILT - tilt.rotation.x) * k;
    tilt.rotation.z += (-ty * MAX_TILT - tilt.rotation.z) * k;
    for (const s of wisps) {
      const p = (t / 3.6 + s.userData.phase) % 1;
      s.position.y = 1.55 + p * 1.25;
      s.position.x = s.userData.x + Math.sin((p + s.userData.phase) * Math.PI * 2) * 0.06;
      (s.material as SpriteMaterial).opacity = Math.sin(p * Math.PI) * 0.55;
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };

  let visible = false;
  const sync = () => {
    const run = visible && !document.hidden;
    if (run && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  });
  io.observe(host);
  document.addEventListener('visibilitychange', sync);

  // first frame, then hand over from the static image
  renderer.render(scene, camera);
  host.classList.add('is-3d');

  return {
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      removeEventListener('pointermove', onPointer);
      removeEventListener('deviceorientation', onOrient);
      document.removeEventListener('visibilitychange', sync);
      renderer.dispose();
      canvas.remove();
      host.classList.remove('is-3d');
    },
  };
}
