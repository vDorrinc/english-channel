/**
 * Video 06 cast. Nora (19): Max's classmate. Built with the shared buildPerson() toy kit
 * (same joints/pose/face system as everyone else). MAX is untouched.
 */
import * as THREE from "three";
import { buildPerson, type Rig } from "../v04/people";

export const NORA_COLORS = { coat: 0xf2c230, shirt: 0x2d3a5c, hair: 0x1e1a1c, skin: 0xe8b48a, pants: 0x2c3448, shoes: 0xf3efe6, book: 0x4aa39a };

export const buildNora = (): Rig => buildPerson({
  skin: NORA_COLORS.skin, hair: NORA_COLORS.hair, hairStyle: "bob", lashes: true,
  top: NORA_COLORS.coat, top2: NORA_COLORS.shirt, topStyle: "raincoat",
  pants: NORA_COLORS.pants, shoes: NORA_COLORS.shoes, height: 0.95,
});

/** her teal sketchbook, held in the left hand */
export const sketchbookProp = (rig: Rig) => {
  const g = new THREE.Group();
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.21, 0.024), new THREE.MeshStandardMaterial({ color: NORA_COLORS.book, roughness: 0.7 }));
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.016), new THREE.MeshStandardMaterial({ color: 0xf6f1e7, roughness: 0.9 }));
  pages.position.x = 0.006; g.add(pages, cover); cover.position.x = -0.003;
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.212, 0.03), new THREE.MeshStandardMaterial({ color: 0xd8322a, roughness: 0.6 }));
  band.position.x = 0.05; g.add(band);
  g.position.set(-0.02, -0.12, 0.06); rig.armL.wr.add(g);
};
