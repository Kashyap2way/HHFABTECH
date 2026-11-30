/**
 * Quote-builder 3D scene host (ported from the static site's quote-3d.js).
 * Orbit / zoom / pan, renders on demand (no idle render loop), pauses when offscreen.
 * Loaded lazily by <LazyThreeCanvas/>; this is the only quote code that imports three.js.
 */
import {
  ACESFilmicToneMapping,
  CircleGeometry,
  DirectionalLight,
  type Group,
  Mesh,
  MeshBasicMaterial,
  type Material,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { SceneHandle } from "@/components/three/LazyThreeCanvas";
import { buildTank, type QuoteSceneState } from "./quote-model";

export type QuoteSceneHandle = SceneHandle & {
  update: (state: QuoteSceneState | null) => void;
};

function disposeGroup(g: Group) {
  g.traverse((o) => {
    const m = o as Mesh;
    m.geometry?.dispose();
    const mat = m.material as Material | Material[] | undefined;
    if (Array.isArray(mat)) for (const x of mat) x.dispose();
    else mat?.dispose();
  });
}

export function mountQuoteScene(canvas: HTMLCanvasElement): QuoteSceneHandle {
  const stage = canvas.parentElement as HTMLElement;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  canvas.style.touchAction = "none";
  canvas.style.cursor = "grab";

  const scene = new Scene();
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  const sun = new DirectionalLight(0xffffff, 1.4);
  sun.position.set(-6, 10, 8);
  scene.add(sun);
  const floor = new Mesh(
    new CircleGeometry(60, 48),
    new MeshBasicMaterial({ color: 0xece9f3 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.005;
  scene.add(floor);

  const camera = new PerspectiveCamera(35, 1, 0.1, 300);
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI / 2.02;
  controls.screenSpacePanning = true;

  let active = true;
  let queued = false;
  let current: Group | null = null;
  let touched = false;
  let framedFor = 0;
  let last: QuoteSceneState | null = null;

  const render = () => {
    queued = false;
    if (active) renderer.render(scene, camera);
  };
  const draw = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(render);
    }
  };
  controls.addEventListener("change", draw);
  controls.addEventListener("start", () => {
    touched = true;
    canvas.style.cursor = "grabbing";
  });
  controls.addEventListener("end", () => {
    canvas.style.cursor = "grab";
  });

  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();

  function frame(len: number) {
    const r = Math.max(len, 6) * 0.95;
    controls.target.set(0, 1.5, 0);
    camera.position.set(-r * 0.62, 1.6 + r * 0.34, r * 0.78);
    controls.minDistance = 3;
    controls.maxDistance = Math.max(len * 3, 30);
    controls.update();
    framedFor = len;
  }

  function update(state: QuoteSceneState | null) {
    last = state;
    if (current) {
      scene.remove(current);
      disposeGroup(current);
      current = null;
    }
    const built = state ? buildTank(state) : null;
    canvas.style.visibility = built ? "visible" : "hidden";
    if (!built) return draw();
    current = built.group;
    scene.add(current);
    if (!touched || Math.abs(framedFor - built.extent.len) > 0.5 * framedFor)
      frame(built.extent.len);
    draw();
  }

  return {
    update,
    setActive(a) {
      active = a;
      if (a) {
        resize();
        if (last !== undefined) draw();
      }
    },
    dispose() {
      ro.disconnect();
      controls.dispose();
      if (current) disposeGroup(current);
      floor.geometry.dispose();
      (floor.material as Material).dispose();
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
