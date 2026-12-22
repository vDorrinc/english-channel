/**
 * Video 09 cast ("Reborn as Your Own Grandchild").
 *   - buildGrandpa(): MAX v3 aged to 79. Same geometry, same face; ONLY recolours
 *     (white hair, faded bomber, worn patch) + a few wrinkle lines + a cane. Approved 4 Dec ("show face").
 *   - buildBaby(): newborn "Baby Max" in a navy swaddle with a small yellow "?" stitched on.
 *     Uses the shared toy head/face system; body hidden under the swaddle. Pose it with "lie".
 *   - buildGhostMax(): the "inside view": the real MAX v3, semi-transparent with an amber glow.
 *   - June (33), Sam (34), Nurse Patel: the shared buildPerson() kit.
 */
import * as THREE from "three";
import { MAX_COLORS } from "../../lib/max/buildMax";
import { buildMaxV4, buildPerson, type Rig } from "../v04/people";
import * as T from "../v04/tex";

export const recolour = (root: THREE.Object3D, map: Record<number, number>) => {
  const done = new Map<THREE.Material, THREE.Material>();
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const mat = m.material as THREE.MeshStandardMaterial; if (!mat || !mat.color) return;
    const hex = mat.color.getHex(); if (!(hex in map)) return;
    if (!done.has(mat)) { const c = mat.clone(); c.color.setHex(map[hex]); done.set(mat, c); }
    m.material = done.get(mat)!;
  });
};

export const GRANDPA_COLORS = { hair: 0xeeece6, hairH: 0xfbfaf6, hairS: 0xd2d0ca, jak: 0x56627e, jakS: 0x49546e, patch: 0xc9a868, hood: 0xb4bcc6, jean: 0x6c707a, skin: 0xe4a988 };

export function buildGrandpa(withCane = true): Rig {
  const rig = buildMaxV4();
  const C = MAX_COLORS, G = GRANDPA_COLORS;
  recolour(rig.root, { [C.hair]: G.hair, [C.hairH]: G.hairH, [C.hairS]: G.hairS, [C.jak]: G.jak, [C.jakS]: G.jakS, [C.patch]: G.patch, [C.hood]: G.hood, [C.jean]: G.jean, [C.skin]: G.skin });
  // wrinkles: three soft forehead lines + crow's feet + smile lines (thin darker capsules on the head shell)
  const wm = new THREE.MeshStandardMaterial({ color: 0xb8785a, roughness: 0.9 });
  const line = (len: number, p: [number, number, number], rz: number, ry = 0) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, len, 4, 8), wm); m.position.set(...p); m.rotation.set(0, ry, rz); rig.head.add(m);
  };
  [0.175, 0.195, 0.215].forEach((y, i) => line(0.07 - i * 0.012, [0, y, 0.228 - i * 0.012], Math.PI / 2));
  [-1, 1].forEach((s) => {
    line(0.022, [0.172 * s, 0.045, 0.2], Math.PI / 2 + 0.5 * s, 0.6 * s); line(0.022, [0.175 * s, 0.02, 0.2], Math.PI / 2 - 0.3 * s, 0.6 * s);
    line(0.05, [0.075 * s, -0.1, 0.245], 0.35 * s, 0.3 * s);
  });
  if (withCane) {
    const cane = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x5a3a26, roughness: 0.6 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.86, 12), wood); shaft.position.y = -0.47; cane.add(shaft);
    const crook = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 16, Math.PI), wood); crook.position.set(0.045, -0.04, 0); cane.add(crook);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 10), new THREE.MeshStandardMaterial({ color: 0x1a1a1a })); tip.position.y = -0.9; cane.add(tip);
    cane.position.set(0, -0.09, 0.02); rig.armR.wr.add(cane);
    rig.extras = { ...(rig.extras ?? {}), cane };
  }
  return rig;
}
export const buildGrandpaNoCane = () => buildGrandpa(false);

// ------------------------------------------------------------------ baby
const swaddleTex = () => T.canvasTex("swaddleQ", 128, 128, (g, w, h) => {
  g.fillStyle = "#2a3a6e"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#E8B04A"; g.beginPath(); g.arc(w / 2, h / 2, 40, 0, 7); g.fill();
  g.fillStyle = "#1F2F5E"; g.font = "900 64px Nunito, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", w / 2, h / 2 + 4);
});

/** newborn in a swaddle. Root origin at the bottom of the swaddle; with pose "lie" it lies on its back, head toward -z of the mover. */
export function buildBaby(): Rig {
  const rig = buildPerson({ skin: 0xf2bc9a, hairStyle: "bald", top: 0x2a3a6e, pants: 0x2a3a6e, height: 0.36 });
  // hide the toy body: everything on root except the head group
  rig.root.children.forEach((c) => { if (c !== rig.head) c.visible = false; });
  recolour(rig.head, { 0x9a9a9a: 0xc8986a });
  // a slightly bigger, rounder baby head; tiny nose stays
  rig.head.scale.setScalar(1.12); rig.head.position.y = 1.22;
  const blue = new THREE.MeshStandardMaterial({ color: 0x2a3a6e, roughness: 0.85 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.62, 10, 24), blue); body.position.y = 0.6; body.scale.set(1, 1, 0.85); body.castShadow = true; rig.root.add(body);
  // hood shell behind the head
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), blue); hood.position.set(0, 1.2, -0.06); hood.rotation.x = -1.2; rig.root.add(hood);
  // the stitched "?" patch
  const patch = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshStandardMaterial({ map: swaddleTex(), roughness: 0.8 }));
  patch.position.set(0, 0.7, 0.232); rig.root.add(patch);
  // fold line
  const fold = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 28, Math.PI), new THREE.MeshStandardMaterial({ color: 0x22305c, roughness: 0.9 }));
  fold.position.set(0, 0.95, 0.03); fold.rotation.set(0.2, 0, Math.PI); rig.root.add(fold);
  return rig;
}

// ------------------------------------------------------------------ the inside view (ghost MAX)
export function buildGhostMax(): Rig {
  const rig = buildMaxV4();
  const done = new Map<THREE.Material, THREE.Material>();
  rig.root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const mat = m.material as THREE.MeshStandardMaterial;
    if (!done.has(mat)) {
      const c = mat.clone() as THREE.MeshStandardMaterial;
      c.transparent = true; c.opacity = Math.min(c.opacity ?? 1, 0.62); c.depthWrite = true;
      if ((c as THREE.MeshStandardMaterial).emissive) { c.emissive = new THREE.Color(0xe8b04a); c.emissiveIntensity = 0.22; }
      done.set(mat, c);
    }
    m.material = done.get(mat)!; m.castShadow = false; m.renderOrder = 2;
  });
  return rig;
}

// ------------------------------------------------------------------ supporting cast
export const buildJune = () => buildPerson({ skin: 0xe6ab84, hair: 0x3a281c, hairStyle: "bun", lashes: true, top: 0xd89a3a, top2: 0xf2ece0, topStyle: "cardigan", pants: 0x3a4258, shoes: 0xf3efe6, height: 0.97 });
export const buildSam = () => buildPerson({ skin: 0xc88a64, hair: 0x1e1612, hairStyle: "curly", top: 0x4f7a5a, topStyle: "tee", pants: 0x4a4a52, shoes: 0x2a2a2a, height: 1.12 });
export const buildNurse = () => buildPerson({ skin: 0xb07a58, hair: 0x1a1210, hairStyle: "bun", lashes: true, top: 0x7a86c8, topStyle: "scrubs", pants: 0x7a86c8, shoes: 0xf3efe6, badge: true, height: 0.96 });
