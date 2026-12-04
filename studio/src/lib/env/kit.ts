/**
 * Low-poly environment kit. Every builder returns a THREE.Group (or mesh) and
 * uses the shared MaterialLibrary, so kits can be combined in any scene.
 * Repeated objects (trees, rocks) use InstancedMesh for speed.
 *
 * Coordinate convention: metres, +Y up, ground at y = 0.
 */
import * as THREE from "three";
import { MaterialLibrary, PAL } from "../materials/palette";
import { rng } from "../util/random";

/** Gently rolling ground disc; flat inside `flatRadius` so characters stand on y=0. */
export function ground(M: MaterialLibrary, o: { radius?: number; color?: number; flatRadius?: number; hills?: number; seed?: number } = {}) {
  const R = o.radius ?? 120, flat = o.flatRadius ?? 18, hills = o.hills ?? 1.2;
  const geo = new THREE.CircleGeometry(R, 96, 0, Math.PI * 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), d = Math.hypot(x, y);
    const k = Math.max(0, Math.min(1, (d - flat) / 30));
    pos.setZ(i, (Math.sin(x * 0.08) * Math.cos(y * 0.07) + 0.5 * Math.sin(x * 0.21 + y * 0.13)) * hills * k);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, M.matte(o.color ?? PAL.snow, 0.95));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.name = "ground";
  return m;
}

/** Instanced pine forest. Keeps a clear path (|x| < clearX) around the action line z-axis. */
export function pineForest(M: MaterialLibrary, o: { count?: number; radius?: number; clear?: (x: number, z: number) => boolean; seed?: number; snowCaps?: boolean } = {}) {
  const r = rng(o.seed ?? 7), count = o.count ?? 160, R = o.radius ?? 70;
  const g = new THREE.Group(); g.name = "pineForest";
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 1.6, 7);
  const layerGeo = [new THREE.ConeGeometry(1.5, 1.9, 7), new THREE.ConeGeometry(1.15, 1.6, 7), new THREE.ConeGeometry(0.8, 1.3, 7)];
  const capGeo = new THREE.ConeGeometry(0.45, 0.55, 7);
  const trunks = new THREE.InstancedMesh(trunkGeo, M.faceted(PAL.bark), count);
  const layers = layerGeo.map((lg, i) => new THREE.InstancedMesh(lg, M.faceted(i % 2 ? PAL.pineLight : PAL.pineDark), count));
  const caps = new THREE.InstancedMesh(capGeo, M.faceted(PAL.snow), count);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let n = 0;
  for (let tries = 0; n < count && tries < count * 20; tries++) {
    const a = r() * Math.PI * 2, d = 4 + Math.sqrt(r()) * R, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (o.clear && o.clear(x, z)) continue;
    const sc = 0.8 + r() * 1.1, rot = r() * Math.PI;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot); s.setScalar(sc);
    p.set(x, 0.8 * sc, z); trunks.setMatrixAt(n, mtx.compose(p, q, s));
    [1.9, 3.0, 3.95].forEach((h, i) => { p.set(x, h * sc, z); layers[i].setMatrixAt(n, mtx.compose(p, q, s)); });
    p.set(x, 4.55 * sc, z); caps.setMatrixAt(n, mtx.compose(p, q, s));
    n++;
  }
  [trunks, ...layers, caps].forEach((im) => { im.count = n; im.castShadow = true; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; g.add(im); });
  if (o.snowCaps === false) caps.visible = false;
  return g;
}

/** Single hero pine with inked outline (for close shots). */
export function heroPine(M: MaterialLibrary, scale = 1.3) {
  const g = new THREE.Group(); g.name = "heroPine";
  const add = (geo: THREE.BufferGeometry, c: number, y: number) => { const m = M.outline(new THREE.Mesh(geo, M.faceted(c)), 1.03); m.position.y = y; m.castShadow = true; g.add(m); };
  add(new THREE.CylinderGeometry(0.16, 0.24, 1.6, 7), PAL.bark, 0.8);
  add(new THREE.ConeGeometry(1.5, 1.9, 7), PAL.pineDark, 1.9);
  add(new THREE.ConeGeometry(1.15, 1.6, 7), PAL.pineLight, 3.0);
  add(new THREE.ConeGeometry(0.8, 1.3, 7), PAL.pineDark, 3.95);
  add(new THREE.ConeGeometry(0.45, 0.55, 7), PAL.snow, 4.55);
  g.scale.setScalar(scale);
  return g;
}

/** Instanced low-poly rocks. */
export function rocks(M: MaterialLibrary, spots: [number, number, number][], seed = 3) {
  const r = rng(seed), geo = new THREE.DodecahedronGeometry(0.5, 0);
  const im = new THREE.InstancedMesh(geo, M.faceted(PAL.rock), spots.length);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  spots.forEach(([x, z, s], i) => {
    e.set(r() * 3, r() * 3, r() * 3); q.setFromEuler(e);
    im.setMatrixAt(i, mtx.compose(new THREE.Vector3(x, s * 0.25, z), q, new THREE.Vector3(s * 1.3, s * 0.8, s)));
  });
  im.castShadow = true; im.receiveShadow = true; im.name = "rocks";
  return im;
}

/** Ring of faceted mountains on the horizon (cheap depth). */
export function mountainRing(M: MaterialLibrary, o: { radius?: number; count?: number; seed?: number; snow?: boolean } = {}) {
  const r = rng(o.seed ?? 11), g = new THREE.Group(); g.name = "mountains";
  const R = o.radius ?? 150, n = o.count ?? 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.2, h = 30 + r() * 30, w = 22 + r() * 16;
    const m = new THREE.Mesh(new THREE.ConeGeometry(w, h, 6), M.faceted(PAL.mountain));
    m.position.set(Math.cos(a) * R, h / 2 - 3, Math.sin(a) * R); g.add(m);
    if (o.snow !== false) { const c = new THREE.Mesh(new THREE.ConeGeometry(w * 0.36, h * 0.36, 6), M.faceted(PAL.snow)); c.position.set(m.position.x, h - 3 - h * 0.18 + 0.4, m.position.z); g.add(c); }
  }
  return g;
}

/** Soft falling snow as points; deterministic: positions are a pure function of time. */
export function snowfall(o: { count?: number; area?: number; height?: number; seed?: number } = {}) {
  const r = rng(o.seed ?? 5), n = o.count ?? 900, A = o.area ?? 30, H = o.height ?? 12;
  const base = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { base[i * 4] = (r() - 0.5) * A; base[i * 4 + 1] = r() * H; base[i * 4 + 2] = (r() - 0.5) * A; base[i * 4 + 3] = 0.4 + r() * 0.6; }
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: 0.85, depthWrite: false }));
  pts.name = "snowfall"; pts.frustumCulled = false;
  const update = (t: number) => {
    for (let i = 0; i < n; i++) {
      const sp = base[i * 4 + 3];
      pos[i * 3] = base[i * 4] + Math.sin(t * 0.7 + i) * 0.25;
      pos[i * 3 + 1] = ((base[i * 4 + 1] - t * sp) % H + H) % H;
      pos[i * 3 + 2] = base[i * 4 + 2] + Math.cos(t * 0.5 + i * 1.3) * 0.25;
    }
    (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  };
  update(0);
  return { points: pts, update };
}

/** Simple footprints decal strip along a path (dark ovals slightly above ground). */
export function footprints(M: MaterialLibrary, pts: [number, number, number][]) {
  const geo = new THREE.CircleGeometry(0.07, 10); geo.scale(1, 1.6, 1);
  const im = new THREE.InstancedMesh(geo, M.matte(PAL.snowShade, 1), pts.length);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion();
  pts.forEach(([x, z, yaw], i) => {
    q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -yaw));
    im.setMatrixAt(i, mtx.compose(new THREE.Vector3(x, 0.012, z), q, new THREE.Vector3(1, 1, 1)));
  });
  im.receiveShadow = true; im.name = "footprints";
  return im;
}

/** A large soft shadow blob (e.g. something huge looming off-screen). */
export function shadowBlob(radius = 3) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, "rgba(10,14,30,0.85)"); gr.addColorStop(0.55, "rgba(10,14,30,0.6)"); gr.addColorStop(1, "rgba(10,14,30,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.02; m.name = "shadowBlob";
  return m;
}
