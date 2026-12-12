import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function housing(desk: T.Group) {
  const parts = new Map<string, T.BufferGeometry[]>();
  // Bake the parts into a single mesh per material.
  function box(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.03,
  ) {
    const shape = new RoundedBoxGeometry(w, h, d, 2, r);
    shape.translate(x, y, z);
    if (!parts.has(color)) parts.set(color, []);
    parts.get(color)?.push(shape);
  }

  function bake() {
    for (const [color, geometries] of parts) {
      const merged = mergeGeometries(geometries);
      desk.add(
        new T.Mesh(
          merged,
          new T.MeshStandardMaterial({ color, roughness: 0.78 }),
        ),
      );
      for (const geometry of geometries) geometry.dispose();
    }
  }
  return { box, bake };
}

export function lightScene(scene: T.Scene, desk: T.Group, shadows: number[][]) {
  // Soft contact shadows follow each object on the desk.
  const shade = document.createElement("canvas");
  shade.width = shade.height = 128;
  const pen = shade.getContext("2d");
  if (pen) {
    const gradient = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "#160e05a8");
    gradient.addColorStop(0.55, "#160e054f");
    gradient.addColorStop(1, "#160e0500");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, 128, 128);
  }
  const floor = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shade),
    transparent: true,
    depthWrite: false,
  });
  for (const [x, z, w, d] of shadows) {
    const plane = new T.Mesh(new T.PlaneGeometry(w, d), floor);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, 0, z);
    desk.add(plane);
  }
  scene.add(new T.HemisphereLight(0xfffcf4, 0xdfd8d1, 1.46));
  const sun = new T.DirectionalLight(0xfffafa, 2.12);
  sun.position.set(-4, 7, 4);
  scene.add(sun);
  const rim = new T.DirectionalLight(0xfff8ef, 0.65);
  rim.position.set(2, 3, -4);
  scene.add(rim);
}

export function disposeScene(desk: T.Group, renderer: T.WebGLRenderer) {
  desk.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      obj.geometry.dispose();
      obj.material.map?.dispose();
      obj.material.dispose();
    }
  });
  renderer.dispose();
}
