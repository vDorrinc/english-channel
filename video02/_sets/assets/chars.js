// Character builder for Video 02. buildPerson(THREE, scene, opts) -> same shape as buildMax.
// Default opts = Max (19). Variants: kid Max, Dad, Mom, Jordan, Ms. Lopez, classmates.
window.buildPerson = function (THREE, scene, opts = {}) {
  const C = Object.assign({
    skin: 0xE9A77A, hair: 0x5A3D2B, hairH: 0x7A5640, hairS: 0x47301F, eye: 0x4A2E1E, ink: 0x1B1A1F,
    jak: 0x1F2F5E, jakS: 0x16224A, hood: 0xA9C8F0, patch: 0xE8B04A, watch: 0xC9CCD1,
    jean: 0x5C6170, shoe: 0xF3EFE6, mouth: 0x4A1E1E, white: 0xFFFFFF, sleeve: null,
  }, opts.colors || {});
  const o = Object.assign({ glasses: true, patch: true, watch: true, bomber: true, hair: "quiff", strings: true,
    scale: 1, head: 1, beard: null, tag: false, female: false, bandaid: false, necklace: false, brows: 1 }, opts);
  const matCache = {};
  const toon = (c) => matCache[c] || (matCache[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0, side: THREE.DoubleSide }));
  const inkMat = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
  function mk(geo, color, q = {}) {
    const m = new THREE.Mesh(geo, q.basic ? new THREE.MeshBasicMaterial({ color }) : toon(color));
    if (q.p) m.position.set(...q.p); if (q.r) m.rotation.set(...q.r); if (q.s) m.scale.set(...q.s);
    if (q.line !== false) { const h = new THREE.Mesh(geo, inkMat); h.scale.setScalar(q.line || 1.045); m.add(h); }
    return m;
  }
  const sph = (r, ws = 32, hs = 20) => new THREE.SphereGeometry(r, ws, hs);
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20);
  const root = new THREE.Group(); scene.add(root);
  const max = new THREE.Group(); max.scale.setScalar(o.scale); root.add(max);
  const outer = o.bomber ? C.jak : C.hood;
  const sleeve = C.sleeve ?? outer;

  function leg(side) {
    const hip = new THREE.Group(); hip.position.set(0.1 * side, 0.95, 0);
    hip.add(mk(cap(0.086, 0.36), C.jean, { p: [0, -0.22, 0] }));
    const knee = new THREE.Group(); knee.position.set(0, -0.42, 0); hip.add(knee);
    knee.add(mk(cap(0.082, 0.34), C.jean, { p: [0, -0.2, 0] }));
    knee.add(mk(cap(0.062, 0.15), C.shoe, { p: [0, -0.47, 0.045], r: [Math.PI / 2, 0, 0], s: [1.35, 1, 1] }));
    if (o.patch) knee.add(mk(new THREE.BoxGeometry(0.012, 0.03, 0.17), C.jak, { p: [0.083 * side, -0.47, 0.04], line: false }));
    max.add(hip); return { hip, knee };
  }
  const legL = leg(-1), legR = leg(1);
  max.add(mk(cap(0.105, 0.13), C.jean, { p: [0, 0.97, 0], r: [0, 0, Math.PI / 2] }));
  const tw = o.female ? 0.9 : 1;
  max.add(mk(cap(0.17, 0.3), C.hood, { p: [0, 1.18, 0], s: [1.25 * tw, 1, 0.85] }));
  if (o.bomber) {
    const gap = 0.32;
    max.add(mk(new THREE.CylinderGeometry(0.226, 0.236, 0.46, 40, 1, true, gap, Math.PI * 2 - gap * 2), C.jak, { p: [0, 1.17, 0], s: [1.18 * tw, 1, 0.9], line: 1.03 }));
    max.add(mk(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 40, 1, true, gap, Math.PI * 2 - gap * 2), C.jakS, { p: [0, 0.94, 0], s: [1.18 * tw, 1, 0.9], line: 1.03 }));
    max.add(mk(new THREE.SphereGeometry(0.232, 40, 12, 0, Math.PI * 2, 0, 0.55), C.jak, { p: [0, 1.25, 0], s: [1.18 * tw, 1, 0.9], line: 1.03 }));
    const zx = 0.226 * Math.sin(gap) * 1.18 * tw, zz = 0.226 * Math.cos(gap) * 0.9;
    [-1, 1].forEach(s => max.add(mk(new THREE.CylinderGeometry(0.006, 0.006, 0.44, 6), C.watch, { p: [zx * s, 1.17, zz + 0.004], line: false })));
    if (o.tag) max.add(mk(new THREE.BoxGeometry(0.05, 0.07, 0.008), 0xffffff, { p: [-0.2, 1.0, 0.2], r: [0, -0.5, 0.15], line: 1.1 }));
  }
  [-1, 1].forEach(s => max.add(mk(sph(0.1), sleeve, { p: [0.225 * s * tw, 1.36, 0] })));
  if (o.strings) {
    max.add(mk(new THREE.TorusGeometry(0.12, 0.045, 12, 32), C.hood, { p: [0, 1.41, -0.02], r: [Math.PI / 2 + 0.25, 0, 0] }));
    max.add(mk(sph(0.13), C.hood, { p: [0, 1.3, -0.19], s: [1.25, 1.05, 0.3] }));
    [-1, 1].forEach(s => {
      max.add(mk(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 6), C.white, { p: [0.04 * s, 1.31, 0.165], line: false }));
      max.add(mk(sph(0.014, 10, 8), C.white, { p: [0.04 * s, 1.24, 0.168] }));
    });
  } else {
    max.add(mk(new THREE.TorusGeometry(0.075, 0.025, 10, 28), C.hood, { p: [0, 1.42, 0], r: [Math.PI / 2, 0, 0] }));
  }
  if (o.patch) {
    const pc = document.createElement("canvas"); pc.width = pc.height = 128; const pg = pc.getContext("2d");
    pg.fillStyle = "#E8B04A"; pg.beginPath(); pg.arc(64, 64, 62, 0, Math.PI * 2); pg.fill();
    pg.fillStyle = "#1B1A1F"; pg.font = "900 92px Arial Black, Arial, sans-serif"; pg.textAlign = "center"; pg.textBaseline = "middle"; pg.fillText("?", 64, 70);
    const pTex = new THREE.CanvasTexture(pc); pTex.colorSpace = THREE.SRGBColorSpace;
    const z = o.bomber ? 0.176 : 0.15;
    const patch = new THREE.Mesh(new THREE.CircleGeometry(0.042, 32), new THREE.MeshBasicMaterial({ map: pTex }));
    patch.position.set(0.15, 1.29, z); patch.rotation.set(0, 0.62, 0); max.add(patch);
    const rimP = new THREE.Mesh(new THREE.CircleGeometry(0.048, 32), new THREE.MeshBasicMaterial({ color: C.ink }));
    rimP.position.set(0.149, 1.29, z - 0.001); rimP.rotation.set(0, 0.62, 0); max.add(rimP);
  }
  // spiral-stone necklace (Mom)
  let stone = null;
  if (o.necklace) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    g.fillStyle = "#8d9096"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#4a4d55"; g.lineWidth = 6; g.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.05) { const r = 3 + a * 2.8; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    stone = new THREE.Mesh(sph(0.04, 20, 14), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); stone.scale.set(1, 1.2, 0.4);
    stone.position.set(0, 1.27, 0.175); max.add(stone);
    max.add(mk(new THREE.TorusGeometry(0.1, 0.006, 6, 30, Math.PI), 0x6b4a2b, { p: [0, 1.36, 0.1], r: [-0.9, 0, Math.PI], line: false }));
  }
  max.add(mk(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 16), C.skin, { p: [0, 1.46, 0] }));

  function handGeo(side) {
    const h = new THREE.Group();
    h.add(mk(sph(0.05, 20, 14), C.skin, { p: [0, -0.04, 0], s: [0.55, 1, 0.95] }));
    [-0.03, -0.01, 0.01, 0.03].forEach((z, i) => {
      const len = [0.04, 0.048, 0.045, 0.036][i];
      const f = new THREE.Group(); f.position.set(0, -0.085, z); f.rotation.z = 0.12 * side; f.rotation.x = z * 2; h.add(f);
      f.add(mk(cap(0.0105, len), C.skin, { p: [0, -len / 2 - 0.005, 0] }));
    });
    const th = new THREE.Group(); th.position.set(0.01 * side, -0.035, 0.036); th.rotation.set(-0.5, 0, 0.35 * side); h.add(th);
    th.add(mk(cap(0.012, 0.032), C.skin, { p: [0, -0.025, 0] }));
    return h;
  }
  function arm(side) {
    const sh = new THREE.Group(); sh.position.set(0.255 * side * tw, 1.34, 0); sh.rotation.z = 0.13 * side;
    sh.add(mk(cap(0.062, 0.19), sleeve, { p: [0, -0.13, 0] }));
    const el = new THREE.Group(); el.position.set(0, -0.27, 0); sh.add(el);
    el.add(mk(cap(0.057, 0.17), sleeve, { p: [0, -0.11, 0] }));
    el.add(mk(new THREE.TorusGeometry(0.055, 0.02, 10, 24), o.bomber ? C.jakS : sleeve, { p: [0, -0.235, 0], r: [Math.PI / 2, 0, 0] }));
    if (o.bandaid && side < 0) el.add(mk(new THREE.BoxGeometry(0.07, 0.035, 0.02), 0xF4C9A0, { p: [0, 0.0, -0.058], line: 1.08 }));
    if (side > 0 && o.watch) {
      el.add(mk(new THREE.TorusGeometry(0.047, 0.013, 8, 24), C.watch, { p: [0, -0.262, 0], r: [Math.PI / 2, 0, 0] }));
      el.add(mk(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20), C.jak, { p: [0.05, -0.262, 0], r: [0, 0, Math.PI / 2] }));
    }
    const wr = new THREE.Group(); wr.position.set(0, -0.265, 0); el.add(wr);
    const hg = handGeo(side); hg.scale.setScalar(1.45); wr.add(hg);
    max.add(sh); return { sh, el, wr };
  }
  const armL = arm(-1), armR = arm(1);

  const head = new THREE.Group(); head.position.set(0, 1.64 + (o.head - 1) * 0.16, 0); head.scale.setScalar(o.head); max.add(head);
  head.add(mk(sph(0.2, 48, 32), C.skin, { s: [1, 1.08, 0.98] }));
  [-1, 1].forEach(s => head.add(mk(sph(0.045), C.skin, { p: [0.198 * s, -0.01, -0.01], s: [0.55, 1, 0.9] })));
  head.add(mk(sph(0.03), C.skin, { p: [0, -0.035, 0.198], s: [1, 0.9, 0.9] }));
  const eyes = new THREE.Group(); head.add(eyes);
  [-1, 1].forEach(s => {
    const e = new THREE.Group(); e.position.set(0.072 * s, 0.025, 0.17); eyes.add(e);
    e.add(mk(sph(0.045), C.white, { s: [1, 1.05, 0.55], line: 1.08 }));
    e.add(mk(sph(0.026), C.eye, { p: [0.003, -0.003, 0.02], s: [1, 1, 0.5], line: false }));
    e.add(mk(sph(0.008, 8, 6), C.white, { p: [0.012, 0.01, 0.034], basic: true, line: false }));
    if (o.female) e.add(mk(new THREE.BoxGeometry(0.05, 0.008, 0.01), C.ink, { p: [0.02 * s, 0.045, 0.02], r: [0, 0, -0.35 * s], line: false }));
  });
  if (o.glasses) {
    const sh = new THREE.Shape(); const w = 0.058, h = 0.044, r = 0.016;
    sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r);
    sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
    const hole = new THREE.Path(); const iw = 0.045, ih = 0.031, ir = 0.01;
    hole.moveTo(-iw + ir, -ih); hole.lineTo(iw - ir, -ih); hole.quadraticCurveTo(iw, -ih, iw, -ih + ir); hole.lineTo(iw, ih - ir);
    hole.quadraticCurveTo(iw, ih, iw - ir, ih); hole.lineTo(-iw + ir, ih); hole.quadraticCurveTo(-iw, ih, -iw, ih - ir); hole.lineTo(-iw, -ih + ir); hole.quadraticCurveTo(-iw, -ih, -iw + ir, -ih);
    sh.holes.push(hole);
    const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: false, curveSegments: 6 });
    const gs = o.glasses === "big" ? 1.18 : 1;
    [-1, 1].forEach(s => head.add(mk(fg, C.ink, { p: [0.074 * s * gs, 0.028, 0.196], r: [0, 0.16 * s, 0], s: [gs, gs, 1], line: false })));
    head.add(mk(new THREE.BoxGeometry(0.035, 0.01, 0.01), C.ink, { p: [0, 0.04, 0.214], line: false }));
    [-1, 1].forEach(s => head.add(mk(new THREE.BoxGeometry(0.008, 0.012, 0.19), C.ink, { p: [0.133 * s * gs, 0.036, 0.1], r: [0, -0.12 * s, 0], line: false })));
  }
  const brows = [];
  [-1, 1].forEach(s => { const b = mk(cap(0.011 * o.brows, 0.05), C.hairS, { p: [0.072 * s, 0.098, 0.183], r: [0, 0, Math.PI / 2 + 0.08 * s], line: false }); brows.push(b); head.add(b); });
  const mouth = mk(new THREE.TorusGeometry(0.036, 0.0055, 8, 24, Math.PI), C.mouth, { p: [0, -0.098, 0.18], r: [0.2, 0, Math.PI], line: false });
  head.add(mouth);
  const mouthO = mk(new THREE.SphereGeometry(0.03, 16, 12), 0x3a1414, { p: [0, -0.1, 0.185], s: [1, 1.35, 0.5], line: false });
  mouthO.visible = false; head.add(mouthO);
  if (o.beard) head.add(mk(new THREE.SphereGeometry(0.203, 40, 20, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.3), o.beard, { s: [1, 1.08, 0.99], line: false }));

  // hair styles
  const H = o.hair;
  if (H === "quiff" || H === "short") {
    head.add(mk(new THREE.SphereGeometry(0.213, 40, 24, Math.PI, Math.PI, 0, Math.PI * 0.74), C.hairS, { s: [1, 1.08, 0.98], line: 1.03 }));
    head.add(mk(new THREE.SphereGeometry(0.216, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), C.hair, { p: [0, 0.02, -0.012], r: [-0.42, 0, 0], s: [1, 1.08, 0.98], line: 1.03 }));
    [-1, 1].forEach(s => head.add(mk(sph(0.13), C.hairS, { p: [0.16 * s, 0.05, -0.02], s: [0.42, 0.85, 1], line: 1.04 })));
    if (H === "quiff") {
      head.add(mk(sph(0.1), C.hair, { p: [0.02, 0.19, 0.1], r: [-0.55, 0, -0.3], s: [1.45, 0.62, 1], line: 1.05 }));
      head.add(mk(sph(0.09), C.hairH, { p: [0.06, 0.225, 0.07], r: [-0.4, 0, -0.35], s: [1.3, 0.55, 1], line: 1.05 }));
      head.add(mk(sph(0.07), C.hair, { p: [-0.07, 0.19, 0.12], r: [-0.6, 0, -0.1], s: [1.2, 0.6, 1], line: 1.05 }));
      [-1, 1].forEach(s => head.add(mk(new THREE.BoxGeometry(0.022, 0.075, 0.035), C.hairS, { p: [0.188 * s, -0.005, 0.055], r: [0, 0.3 * s, 0], line: false })));
    } else {
      head.add(mk(sph(0.09), C.hair, { p: [0.0, 0.2, 0.08], r: [-0.5, 0, 0], s: [1.6, 0.45, 1], line: 1.05 }));
    }
  } else if (H === "kid") {
    head.add(mk(new THREE.SphereGeometry(0.214, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), C.hair, { p: [0, 0.01, -0.005], r: [-0.3, 0, 0], s: [1.03, 1.1, 1.0], line: 1.03 }));
    head.add(mk(sph(0.08), C.hair, { p: [0.05, 0.16, 0.15], r: [-0.9, 0, -0.4], s: [1.6, 0.5, 0.9], line: 1.05 }));
    head.add(mk(sph(0.06), C.hairH, { p: [-0.06, 0.19, 0.11], r: [-0.7, 0, 0.3], s: [1.3, 0.5, 1], line: 1.05 }));
  } else if (H === "long" || H === "bun" || H === "pony") {
    head.add(mk(new THREE.SphereGeometry(0.222, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), C.hair, { p: [0, 0.01, -0.01], r: [-0.3, 0, 0], s: [1.02, 1.1, 1.0], line: 1.03 }));
    if (H === "long") {
      head.add(mk(cap(0.17, 0.3), C.hair, { p: [0, -0.15, -0.09], s: [1.15, 1, 0.55] }));
      [-1, 1].forEach(s => head.add(mk(cap(0.06, 0.26), C.hairS, { p: [0.18 * s, -0.1, 0.02], s: [0.8, 1, 0.9] })));
    } else if (H === "bun") {
      head.add(mk(sph(0.1), C.hair, { p: [0, 0.18, -0.16] }));
    } else {
      head.add(mk(cap(0.06, 0.22), C.hair, { p: [0, -0.05, -0.24], r: [0.3, 0, 0] }));
    }
  } else if (H === "buzz") {
    head.add(mk(new THREE.SphereGeometry(0.208, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), C.hair, { p: [0, 0.01, -0.01], r: [-0.35, 0, 0], s: [1, 1.08, 0.99], line: 1.02 }));
  }
  return { root, max, head, eyes, mouth, mouthO, brows, armL, armR, legL, legR, C, mk, sph, cap, toon, stone };
};
