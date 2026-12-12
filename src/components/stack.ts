import * as T from "three";
import { disposeScene, housing, lightScene } from "./hardware";

const ivory = "#e3dfd3";
const shell = "#ccc8bc";
const seam = "#807b70";
const dark = "#292a27";
const orange = "#ff5714";

function unit(index: number) {
  const body = new T.Group();
  const { box, bake } = housing(body);
  box(seam, 0, 0.065, 0, 3.1, 0.13, 2.2, 0.06);
  box(shell, 0, 0.34, -0.08, 3.32, 0.51, 2.22, 0.085);
  box(seam, 0, 0.34, 1.02, 3.26, 0.46, 0.1);
  box(ivory, 0, 0.34, 1.15, 3.34, 0.54, 0.25, 0.07);
  for (let i = 0; i < 12; i++) {
    box(dark, 1.66, 0.35, -0.9 + i * 0.105, 0.014, 0.28, 0.048, 0.006);
  }
  // Power switches and activity lights.
  box(seam, 1.32, 0.34, 1.275, 0.34, 0.24, 0.03);
  box(index === 2 ? orange : shell, 1.32, 0.34, 1.31, 0.28, 0.18, 0.08);
  box(dark, 0.94, 0.34, 1.28, 0.14, 0.11, 0.03);
  box("#ff9d38", 0.94, 0.34, 1.3, 0.09, 0.06, 0.02);
  if (index === 0) {
    // Network ports.
    for (let i = 0; i < 6; i++) {
      const x = -1.31 + i * 0.35;
      box(seam, x, 0.32, 1.28, 0.3, 0.25, 0.04);
      box(dark, x, 0.32, 1.31, 0.245, 0.19, 0.025);
      box(i % 3 ? "#81b78c" : orange, x - 0.085, 0.49, 1.28, 0.09, 0.04, 0.02);
    }
  } else if (index === 1) {
    // Disk drive.
    box(seam, -0.45, 0.38, 1.28, 2.05, 0.19, 0.04);
    box(dark, -0.45, 0.39, 1.31, 2, 0.095, 0.03);
    box(orange, 0.4, 0.2, 1.31, 0.27, 0.08, 0.08);
  } else {
    // Pixel prompt and cooling slots.
    box(dark, -1.16, 0.34, 1.28, 0.66, 0.35, 0.045);
    for (let i = -2; i <= 2; i++) {
      box(
        orange,
        -1.2 - Math.abs(i) * 0.045,
        0.34 + i * 0.045,
        1.31,
        0.067,
        0.056,
        0.014,
      );
    }
    box(orange, -1.04, 0.25, 1.31, 0.17, 0.05, 0.014);
    for (let i = 0; i < 11; i++) {
      box(seam, -0.61 + i * 0.115, 0.34, 1.28, 0.052, 0.23, 0.012);
      box(seam, 0.91, 0.596, -0.96 + i * 0.1, 0.95, 0.01, 0.044);
    }
    // Maker’s mark from the desktop case.
    box(orange, -1.16, 0.6, 0.34, 0.14, 0.02, 0.62);
    box(orange, -0.78, 0.6, 0.34, 0.14, 0.02, 0.62);
    box(orange, -0.97, 0.6, 0.34, 0.26, 0.02, 0.14);
    box(orange, -0.53, 0.6, 0.58, 0.14, 0.02, 0.14);
  }
  bake();
  return body;
}

export function stack(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setSize(720, 630, false);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2.8, 2.8, 2.45, -2.45, 0.1, 60);
  camera.position.z = 12;
  const rack = new T.Group();
  const units = [0, 1, 2].map(unit);
  rack.add(...units);
  scene.add(rack);
  lightScene(scene, rack, [[0, 0, 5.5, 4.7]]);
  let frame = 0;
  let expanded = 0;
  let gap = 0;
  function render() {
    units.forEach((item, i) => {
      item.position.y = i * (0.61 + gap);
    });
    rack.position.y = -0.61 - gap;
    renderer.render(scene, camera);
  }
  return {
    draw(mode: number, x: number, y: number) {
      rack.rotation.set(0.38 + y * 0.06, -0.55 + x * 0.18, 0);
      if (mode !== expanded) {
        expanded = mode;
        cancelAnimationFrame(frame);
        const start = performance.now();
        const from = gap;
        function move(now: number) {
          const t = Math.min(1, Math.max(0, (now - start) / 260));
          gap = from + (mode * 0.46 - from) * (1 - (1 - t) ** 3);
          render();
          frame = t < 1 ? requestAnimationFrame(move) : 0;
        }
        frame = requestAnimationFrame(move);
      } else if (!frame) {
        render();
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      disposeScene(rack, renderer);
    },
  };
}
