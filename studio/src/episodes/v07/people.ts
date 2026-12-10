/**
 * Video 07 cast. Max (V04) + red scarf, Mom in a Christmas sweater, Nora (V06) + Santa hat,
 * Tyler, Professor Hart, and new simple characters: Mall Santa, the kid, mall workers, the couple,
 * the mailman, and Dad (gray jacket, glasses; framed so his face is never fully seen).
 */
import * as THREE from "three";
import { buildPerson, buildMaxV4, CAST, type Rig } from "../v04/people";
import { buildNora } from "../v06/people";

const mat = (c: number, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
/** red knit scarf around the neck */
export const scarf = (rig: Rig) => {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.06, 12, 28), mat(0xc0392b, 0.95)); ring.rotation.x = Math.PI / 2; ring.scale.set(1.1, 1, 1); g.add(ring);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.28, 6, 12), mat(0xc0392b, 0.95)); tail.position.set(0.08, -0.2, 0.14); tail.rotation.z = 0.15; g.add(tail);
  g.position.set(0, 1.25, 0); g.traverse((o) => ((o as THREE.Mesh).castShadow = true)); rig.root.add(g);
};
/** Santa hat on the head */
export const santaHat = (rig: Rig, s = 1) => {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24 * s, 0.42 * s, 24), mat(0xc8262a, 0.9)); cone.position.set(0, 0.36 * s, -0.04); cone.rotation.x = -0.35; g.add(cone);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25 * s, 0.05 * s, 10, 28), mat(0xf6f6f6, 0.95)); rim.rotation.x = Math.PI / 2 - 0.15; rim.position.y = 0.17 * s; g.add(rim);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 14, 10), mat(0xf6f6f6, 0.95)); pom.position.set(0, 0.5 * s, -0.22 * s); g.add(pom);
  rig.head.add(g);
};
/** shopping bags in both hands */
export const bags = (rig: Rig) => {
  [rig.armL.wr, rig.armR.wr].forEach((w, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.1), mat([0xc0392b, 0x2e6a9a][i])); b.position.set(0, -0.26, 0); b.castShadow = true; w.add(b); });
};
/** a phone in the right hand */
export const phoneR = (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), mat(0x111111, 0.4)); m.position.set(0, -0.12, 0.03); m.rotation.x = 0.2; rig.armR.wr.add(m); };
/** a coffee cup in the right hand */
export const coffee = (rig: Rig) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.11, 16), mat(0xf2efe8)); m.position.set(0, -0.1, 0.04); rig.armR.wr.add(m); };
/** a stack of envelopes in the left hand */
export const mail = (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.12), mat(0xf6f1e7)); m.position.set(0, -0.12, 0.06); m.rotation.x = 1.2; rig.armL.wr.add(m); };
/** a sweater held up in both hands */
export const sweater = (col: number) => (rig: Rig) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.04), mat(col, 0.95)); m.position.set(-0.2, -0.2, 0.1); rig.armR.wr.add(m); };

export const P7 = {
  max: () => { const r = buildMaxV4(); scarf(r); return r; },
  mom: () => buildPerson({ skin: 0xe2a57c, hair: 0x4a3020, hairStyle: "bun", top: 0xb8262a, topStyle: "tee", pants: 0x3a4258, shoes: 0xf3efe6, height: 0.97 }),
  nora: () => { const r = buildNora(); santaHat(r, 1.05); return r; },
  tyler: () => buildPerson({ skin: 0xf2c49c, hair: 0xd8a84a, hairStyle: "short", top: 0x2e6a9a, top2: 0xf2efe8, topStyle: "jacket", pants: 0x4a5a7a }),
  hart: CAST.hart,
  santa: () => { const r = buildPerson({ skin: 0xf0c0a0, hairStyle: "bald", beard: 0xffffff, top: 0xc8262a, top2: 0xffffff, topStyle: "jacket", pants: 0xc8262a, shoes: 0x1a1a1a, glasses: true, height: 1.08 }); santaHat(r, 1.15); return r; },
  kid: () => buildPerson({ skin: 0xd89a70, hair: 0x2a1e18, hairStyle: "curly", top: 0x3a8a5a, topStyle: "tee", pants: 0x2a3040, height: 0.62 }),
  kidMom: () => buildPerson({ skin: 0xd89a70, hair: 0x2a1e18, hairStyle: "long", top: 0x8a4a8a, topStyle: "jacket", top2: 0xe8e0d0, pants: 0x2a3040, height: 0.97 }),
  kidDad: () => buildPerson({ skin: 0xd89a70, hair: 0x111111, hairStyle: "short", top: 0x5a5a6a, topStyle: "jacket", top2: 0xe8e0d0, pants: 0x3a3a44, height: 1.04 }),
  cop: () => buildPerson({ skin: 0x8a5a3a, hairStyle: "cap", capColor: 0x1e2a44, top: 0x2a3a5a, topStyle: "tee", pants: 0x1e2a44, shoes: 0x111111, badge: true, height: 1.03 }),
  worker: (i: number) => buildPerson({ skin: [0xf0c09a, 0x8a5a3a, 0xd89a70][i % 3], hair: [0x2a1e18, 0xd8b060, 0x5a3020][i % 3], hairStyle: (["bun", "short", "long"] as const)[i % 3], top: 0xc0392b, topStyle: "tee", pants: 0x2a3040, badge: true, height: 0.96 + (i % 2) * 0.05 }),
  her: () => buildPerson({ skin: 0xf2d0b0, hair: 0x8a5a30, hairStyle: "long", lashes: true, top: 0xd0a040, topStyle: "jacket", top2: 0xf2ece0, pants: 0x3a4a6a, height: 0.96 }),
  him: () => buildPerson({ skin: 0xb07850, hair: 0x222222, hairStyle: "short", top: 0x4a7ab0, topStyle: "tee", pants: 0x3a3a44, height: 1.04 }),
  mailman: () => buildPerson({ skin: 0xc88a64, hairStyle: "cap", capColor: 0x2e4a7a, top: 0x6a8ab0, topStyle: "tee", pants: 0x2e4a7a, shoes: 0x1a1a1a, height: 1.02 }),
  oldman: () => buildPerson({ skin: 0xe8b090, hairStyle: "bald", beard: 0xd8d8d8, top: 0x6a5a4a, top2: 0xe8e0d0, topStyle: "cardigan", pants: 0x4a4440, glasses: true, height: 0.98 }),
  teen: () => buildPerson({ skin: 0x7a4a30, hair: 0x111111, hairStyle: "bun", lashes: true, top: 0x5a5a6a, topStyle: "tee", pants: 0x2a2a30, height: 0.95 }),
  tiredDad: () => buildPerson({ skin: 0xf0c09a, hair: 0x8a5a30, hairStyle: "short", beard: 0x8a5a30, top: 0x3a8a8a, topStyle: "jacket", top2: 0xe8e4dc, pants: 0x3a4a6a, height: 1.02 }),
  dad: () => buildPerson({ skin: 0xd8a07a, hair: 0x3a2a20, hairStyle: "short", beard: 0x4a3a2a, top: 0x7a7a80, topStyle: "jacket", top2: 0x3a3a40, pants: 0x3a3e4a, shoes: 0x3a2a20, glasses: true, height: 1.04 }),
};
