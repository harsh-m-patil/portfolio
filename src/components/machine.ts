import * as T from "three";
import { disposeScene, housing, lightScene } from "./hardware";

export function workstation(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setSize(960, 840, false);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3.2, 3.2, 2.8, -2.8, 0.1, 60);
  camera.position.set(0, 1.9, 20);
  camera.lookAt(0, 1.9, 0);
  const desk = new T.Group();
  scene.add(desk);
  const { box, bake } = housing(desk);
  const chalk = "#e3dfd3",
    shell = "#ccc8bc",
    shadow = "#827f77",
    black = "#272724",
    orange = "#ff5714";
  function cable(points: number[][]) {
    const curve = new T.CatmullRomCurve3(
      points.map(([x, z]) => new T.Vector3(x, 0.043, z)),
    );
    desk.add(
      new T.Mesh(
        new T.TubeGeometry(curve, 64, 0.037, 8),
        new T.MeshStandardMaterial({ color: "#55534d" }),
      ),
    );
  }
  cable([
    [1, 0],
    [2.05, -0.32],
    [2.32, 0.42],
    [1.87, 1.25],
    [1.93, 2.02],
  ]);
  cable([
    [-1, 0.32],
    [-1.9, 0.42],
    [-2.12, 1.15],
    [-1.66, 1.65],
    [-1.03, 1.98],
  ]);
  // Chassis, seam, monitor surround and smoked glass.
  box(shadow, 0, 0.11, -0.47, 2.54, 0.22, 1.94, 0.09);
  box(shell, 0, 1.86, -0.68, 2.94, 3.36, 2.04, 0.19);
  box(shadow, 0, 1.86, 0.29, 2.89, 3.26, 0.12);
  box(chalk, 0, 1.86, 0.62, 3.02, 3.42, 0.62, 0.16);
  box("#a39f93", 0, 2.18, 0.915, 2.62, 2.12, 0.12, 0.14);
  box("#625f57", 0, 2.18, 0.976, 2.46, 1.98, 0.11, 0.12);
  box("#171a18", 0, 2.18, 1.019, 2.36, 1.88, 0.15, 0.14);
  // Vents, floppy drive and maker's badge.
  for (let i = 0; i < 11; i++) {
    box(black, 1.47, 2.92, -1.29 + i * 0.115, 0.018, 0.63, 0.047, 0.008);
    box(shadow, 0.86, 3.54, -1.29 + i * 0.115, 1.02, 0.012, 0.047, 0.006);
    box(shadow, 1.47, 0.55, -1.29 + i * 0.115, 0.015, 0.35, 0.045, 0.004);
  }
  box(shadow, 0.56, 0.74, 0.932, 1.38, 0.16, 0.04);
  box(black, 0.56, 0.755, 0.955, 1.33, 0.081, 0.025);
  box(orange, 1.07, 0.55, 0.95, 0.23, 0.09, 0.08, 0.018);
  box("#acaa9e", -0.98, 0.696, 0.93, 0.54, 0.42, 0.04);
  box("#393933", -0.98, 0.696, 0.955, 0.48, 0.36, 0.02);
  box(orange, -1.065, 0.7, 0.971, 0.052, 0.21, 0.01);
  box(orange, -0.95, 0.7, 0.971, 0.052, 0.21, 0.01);
  box(orange, -1, 0.7, 0.971, 0.11, 0.05, 0.01);
  box(orange, -0.87, 0.62, 0.971, 0.044, 0.046, 0.01);
  // Keyboard with sculpted key rows.
  box(shell, -0.24, 0.119, 2.15, 3.24, 0.215, 1.23, 0.09);
  box(shadow, -0.24, 0.22, 2.15, 3.04, 0.04, 1.05);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 13; j++) {
      if (i === 3 && j > 2 && j < 9) continue;
      const space = i === 3 && j === 2;
      const color =
        (i === 0 && j === 0) || (i === 2 && j === 12)
          ? orange
          : j === 0 || j === 12 || (i === 3 && !space)
            ? "#98978f"
            : chalk;
      box(
        color,
        -1.62 + j * 0.23 + (space ? 0.69 : 0),
        0.273 + (3 - i) * 0.018,
        1.77 + i * 0.25,
        space ? 1.59 : 0.212,
        0.165,
        0.225,
        0.036,
      );
    }
  }
  box(shadow, 1.92, 0.078, 2.23, 0.59, 0.135, 0.89, 0.09);
  box(chalk, 1.92, 0.162, 2.23, 0.61, 0.204, 0.9, 0.1);
  box(shadow, 1.92, 0.255, 2.09, 0.46, 0.025, 0.035);
  bake();
  const display = document.createElement("canvas");
  display.width = 480;
  display.height = 360;
  const ctx = display.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  const texture = new T.CanvasTexture(display);
  texture.colorSpace = T.SRGBColorSpace;
  const glass = new T.Mesh(
    new T.PlaneGeometry(2.16, 1.62),
    new T.MeshBasicMaterial({ map: texture }),
  );
  glass.position.set(0, 2.18, 1.096);
  desk.add(glass);
  lightScene(scene, desk, [
    [0, -0.3, 5.6, 4.5],
    [-0.24, 2.16, 4.65, 1.94],
    [1.92, 2.26, 1.18, 1.54],
  ]);
  desk.rotation.order = "XYZ";
  desk.scale.setScalar(0.89);
  desk.position.set(0.15, 0.7, -0.5);
  return {
    draw(mode: number, x: number, y: number) {
      desk.rotation.y = -0.49 + x * 0.15;
      desk.rotation.x = 0.32 + y * 0.075;
      ctx.fillStyle = "#171a18";
      ctx.fillRect(0, 0, 480, 360);
      ctx.fillStyle = ctx.strokeStyle = "#ff9e49";
      ctx.shadowColor = "#ff5800";
      ctx.shadowBlur = 20;
      if (mode === 0) {
        ctx.save();
        ctx.translate(Math.round(x * 19), Math.round(y * 14));
        for (const left of [139, 301]) {
          ctx.fillRect(left, 105, 40, 84);
          ctx.fillRect(left - 7, 115, 54, 64);
        }
        ctx.fillRect(185, 224, 110, 15);
        ctx.fillRect(167, 205, 18, 19);
        ctx.fillRect(295, 205, 18, 19);
        ctx.restore();
      } else if (mode === 1) {
        ctx.font = "bold 32px monospace";
        ctx.fillText("$ whoami", 55, 128);
        ctx.fillText("harshmpatil", 55, 181);
        ctx.fillText("$ ▋", 55, 234);
      } else {
        const layers = [
          [112, 180, 248],
          [80, 146, 214, 280],
          [138, 222],
        ];
        layers.forEach((nodes, i) => {
          for (const v of nodes) {
            const u = 88 + i * 152;
            ctx.lineWidth = 2;
            for (const next of layers[i + 1] ?? []) {
              ctx.beginPath();
              ctx.moveTo(u, v);
              ctx.lineTo(u + 152, next);
              ctx.stroke();
            }
            ctx.fillRect(u - 11, v - 11, 22, 22);
          }
        });
      }
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#0003";
      for (let line = 0; line < 360; line += 5) ctx.fillRect(0, line, 480, 2);
      texture.needsUpdate = true;
      renderer.render(scene, camera);
    },
    dispose() {
      disposeScene(desk, renderer);
    },
  };
}
