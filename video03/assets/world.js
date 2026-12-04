// 3D world for "What If You Woke Up 20,000 Years Ago?" (sets, creatures, props).
// Everything is deterministic: seeded random only.
window.buildWorld = function (THREE, scene, H) {
  const { mk, sph, cap } = H;
  const W = {};
  let seed = 1234567;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.85, metalness: o.m ?? 0, side: THREE.DoubleSide, ...o.extra });
  const mesh = (geo, mat, p, r, s) => { const m = new THREE.Mesh(geo, mat); if (p) m.position.set(...p); if (r) m.rotation.set(...r); if (s) m.scale.set(...s); return m; };
  const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

  // ================= FOREST (Ice Age, origin) =================
  const forest = new THREE.Group(); scene.add(forest); W.forest = forest;
  const snowGeo = new THREE.PlaneGeometry(400, 400, 80, 80);
  const pos = snowGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const d = Math.hypot(x, y);
    pos.setZ(i, d < 30 ? 0 : Math.sin(x * 0.05) * Math.cos(y * 0.04) * 1.4 * Math.min(1, (d - 30) / 40));
  }
  snowGeo.computeVertexNormals();
  const snow = mesh(snowGeo, std(0xf2f6fa, { r: 0.95 }), [0, 0, 0], [-Math.PI / 2, 0, 0]); snow.receiveShadow = true; forest.add(snow);
  // lake + mud shore
  const lake = mesh(new THREE.CircleGeometry(22, 64), std(0x4f97b8, { r: 0.15, m: 0.1 }), [0, 0.03, -46], [-Math.PI / 2, 0, 0]); forest.add(lake);
  const mud = mesh(new THREE.RingGeometry(21.5, 27, 64), std(0x6b5440, { r: 0.7 }), [0, 0.025, -46], [-Math.PI / 2, 0, 0]); mud.receiveShadow = true; forest.add(mud);
  // mountains
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI * 0.95 + (i / 13) * Math.PI * 0.9 + (rnd() - 0.5) * 0.1;
    const R = 140 + rnd() * 40, h = 35 + rnd() * 30, r = 25 + rnd() * 15;
    const mx = Math.cos(a) * R, mz = Math.sin(a) * R;
    forest.add(mesh(new THREE.ConeGeometry(r, h, 7), std(0x9fb3c4), [mx, h / 2 - 2, mz]));
    forest.add(mesh(new THREE.ConeGeometry(r * 0.38, h * 0.38, 7), std(0xffffff), [mx, h - 2 - h * 0.19 + 0.5, mz]));
  }
  // pine trees
  const trunkMat = std(0x5b4030), pineMat = std(0x2f5d50), pineMat2 = std(0x3f7a66), snowMat = std(0xffffff);
  function pine(x, z, s, hero) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
    const m = hero ? (geo, c, o) => mk(geo, c, o) : (geo, c, o) => { const mm = mesh(geo, c === 0x5b4030 ? trunkMat : c === 0xffffff ? snowMat : (rnd() > 0.5 ? pineMat : pineMat2), o.p); mm.castShadow = true; return mm; };
    const lift = hero ? 2.6 : 0;
    g.add(m(new THREE.CylinderGeometry(0.18, 0.28, 2.2 + lift, 8), 0x5b4030, { p: [0, (2.2 + lift) / 2, 0] }));
    [[1.6, 2.4, 2.4 + lift], [1.25, 2.1, 3.6 + lift], [0.85, 1.8, 4.7 + lift]].forEach(([r, h, y]) => {
      g.add(m(new THREE.ConeGeometry(r, h, 9), 0x2f5d50, { p: [0, y, 0] }));
      g.add(m(new THREE.ConeGeometry(r * 0.45, h * 0.32, 9), 0xffffff, { p: [0, y + h * 0.36, 0] }));
    });
    forest.add(g); return g;
  }
  const keepOut = [[0, 0, 7], [8, -6, 7], [20, -14, 7], [0, -46, 30], [4, -10, 4], [3, -20, 5], [11.5, -2.5, 3], [16, -8, 3]];
  let placed = 0, guard = 0;
  while (placed < 170 && guard++ < 3000) {
    const a = rnd() * Math.PI * 2, R = 9 + rnd() * 85;
    const x = Math.cos(a) * R, z = Math.sin(a) * R;
    if (keepOut.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr)) continue;
    pine(x, z, 0.8 + rnd() * 0.9, false); placed++;
  }
  // hero tree (Max climbs it) with a branch
  const heroTree = pine(8, -6, 1.25, true); W.heroTree = heroTree;
  heroTree.add(mk(new THREE.CylinderGeometry(0.07, 0.11, 1.6, 8), 0x5b4030, { p: [0.75, 2.05, 0], r: [0, 0, Math.PI / 2 - 0.15] }));
  W.branchSeat = new THREE.Vector3(8 + 0.9 * 1.25, 2.05 * 1.25, -6); // world pos of branch seat

  // footprints near the shore (big + small, side by side)
  const prints = new THREE.Group(); prints.position.set(3, 0.04, -19); forest.add(prints); W.prints = prints;
  const printMat = std(0x3e2e20, { r: 0.4 }), wetMat = std(0x8fb8cc, { r: 0.05, m: 0.2, extra: { transparent: true, opacity: 0 } });
  W.wetMat = wetMat;
  function foot(x, z, s, left) {
    const f = new THREE.Group(); f.position.set(x, 0, z); f.scale.setScalar(s); f.rotation.y = left ? 0.06 : -0.06;
    f.add(mesh(sph(0.1, 16, 8), printMat, [0, 0, 0], null, [0.95, 0.06, 2.0]));
    f.add(mesh(sph(0.1, 16, 8), wetMat, [0, 0.004, 0], null, [0.75, 0.06, 1.7]));
    [-0.07, -0.035, 0, 0.03, 0.06].forEach((tx, i) => f.add(mesh(sph(0.028 - i * 0.002, 8, 6), printMat, [(left ? -1 : 1) * tx, 0, -0.24 + Math.abs(tx) * 0.5], null, [1, 0.3, 1])));
    prints.add(f);
  }
  for (let i = 0; i < 9; i++) {
    foot(-0.25, -i * 0.75, 1.25, i % 2 === 0);
    foot(-0.25 + (i % 2 ? 0.22 : 0), -i * 0.75 - 0.35, 0, true);
    foot(0.55 + (i % 2 ? 0.14 : 0), -i * 0.55 - 0.2, 0.75, i % 2 === 1);
  }

  // stars (night sky)
  const starGeo = new THREE.BufferGeometry(); const sp = [];
  for (let i = 0; i < 2600; i++) {
    const u = rnd(), v = rnd() * 0.95;
    const th = u * Math.PI * 2, ph = Math.acos(v);
    const band = Math.abs(Math.sin(th * 1 + 0.6)) < 0.25 && rnd() < 0.6 ? 1 : 0;
    const R = 280; sp.push(R * Math.sin(ph) * Math.cos(th), R * Math.cos(ph) * (band ? 0.9 : 1), R * Math.sin(ph) * Math.sin(th));
  }
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }));
  scene.add(stars); W.stars = stars;

  // ================= TENT / DUNES (x = 300) =================
  const desert = new THREE.Group(); desert.position.set(300, 0, 0); scene.add(desert); W.desert = desert;
  const duneGeo = new THREE.PlaneGeometry(260, 260, 90, 90); const dp = duneGeo.attributes.position;
  for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), y = dp.getY(i); const d = Math.hypot(x, y); dp.setZ(i, d < 8 ? 0 : (Math.sin(x * 0.11 + y * 0.03) * 1.8 + Math.sin(y * 0.07) * 1.2) * Math.min(1, (d - 8) / 20)); }
  duneGeo.computeVertexNormals();
  const dunes = mesh(duneGeo, std(0xece6d8, { r: 0.95 }), [0, 0, 0], [-Math.PI / 2, 0, 0]); dunes.receiveShadow = true; desert.add(dunes);
  const tent = new THREE.Group(); tent.position.set(0, 0, -1.2); desert.add(tent);
  tent.add(mk(new THREE.SphereGeometry(1.5, 40, 16, Math.PI * 0.62, Math.PI * 1.76, 0, Math.PI / 2), 0x3f8f5a, { s: [1.35, 1.05, 1.1], line: 1.02 }));
  tent.add(mk(new THREE.CircleGeometry(1.5, 40), 0x24513a, { r: [-Math.PI / 2, 0, 0], p: [0, 0.01, 0], s: [1.35, 1.1, 1], line: false }));
  tent.add(mk(new THREE.TorusGeometry(1.52, 0.03, 6, 40, Math.PI), 0x1d3a2b, { r: [0, Math.PI / 2, 0], s: [1.1, 1.05, 1.35], line: false }));
  const bag = mk(cap(0.24, 1.1), 0x4b6fc4, { p: [0, 0.22, 0.2], r: [Math.PI / 2, 0, 0] }); desert.add(bag); W.bag = bag;
  W.campfire = new THREE.Group(); W.campfire.position.set(2.4, 0, 1.6); desert.add(W.campfire);
  for (let i = 0; i < 6; i++) W.campfire.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), std(0x4a3426), [0, 0.12, 0], [Math.PI / 2 - 0.35, (i / 6) * Math.PI * 2, 0]));
  W.flame = mesh(new THREE.ConeGeometry(0.22, 0.6, 10), new THREE.MeshBasicMaterial({ color: 0xffa133 }), [0, 0.42, 0]); W.campfire.add(W.flame);

  // ================= STUDIO (inserts, x = -300) =================
  const studio = new THREE.Group(); studio.position.set(-300, 0, 0); scene.add(studio); W.studio = studio;
  const spiralTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#8f949c"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#4a4d55"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath();
    for (let a = 0; a < Math.PI * 7; a += 0.05) { const r = 6 + a * 5.2; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); }
    g.stroke();
  });
  function necklace() {
    const n = new THREE.Group();
    const stone = mesh(sph(0.5, 40, 24), new THREE.MeshStandardMaterial({ map: spiralTex, roughness: 0.55 }), [0, 0, 0], null, [1, 1.2, 0.35]);
    n.add(stone); const hull = mesh(sph(0.5, 40, 24), new THREE.MeshBasicMaterial({ color: 0x1b1a1f, side: THREE.BackSide }), [0, 0, 0], null, [1.04, 1.24, 0.39]); n.add(hull);
    n.add(mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 20), std(0x6b4a2b), [0, 0.62, 0]));
    const cord = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.66, 0), new THREE.Vector3(-0.6, 1.4, 0), new THREE.Vector3(0, 2.1, 0), new THREE.Vector3(0.6, 1.4, 0), new THREE.Vector3(0, 0.66, 0)]);
    n.add(mesh(new THREE.TubeGeometry(cord, 60, 0.03, 8, false), std(0x6b4a2b)));
    return n;
  }
  W.necklaceBig = necklace(); W.necklaceBig.position.set(0, 1.2, 0); studio.add(W.necklaceBig);
  W.necklaceSmall = necklace(); W.necklaceSmall.scale.setScalar(0.07);

  // ================= CREATURES =================
  // Mammoth
  function mammoth() {
    const g = new THREE.Group(); const fur = 0x6e4a30, furD = 0x573a25;
    const legs = [];
    [[-0.8, 1.2], [0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]].forEach(([x, z]) => {
      const l = new THREE.Group(); l.position.set(x, 2.1, z); g.add(l);
      l.add(mk(cap(0.42, 1.6), furD, { p: [0, -1.05, 0] })); legs.push(l);
    });
    g.add(mk(sph(1), fur, { p: [0, 2.75, 0], s: [1.55, 1.35, 2.15] }));
    g.add(mk(sph(0.85), fur, { p: [0, 3.85, 0.55], s: [1.1, 1, 1.2] }));
    const head = new THREE.Group(); head.position.set(0, 3.45, 2.0); g.add(head);
    head.add(mk(sph(0.9), fur, { s: [1, 1.15, 1] }));
    head.add(mk(sph(0.55), furD, { p: [0, 0.75, -0.15], s: [1, 0.7, 1] }));
    [-1, 1].forEach(s => head.add(mk(sph(0.38), furD, { p: [0.85 * s, 0.15, -0.25], s: [0.35, 1, 0.9] })));
    [-1, 1].forEach(s => {
      head.add(mk(sph(0.07, 12, 8), 0x1b1a1f, { p: [0.5 * s, 0.25, 0.68], line: false }));
      head.add(mesh(sph(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0.52 * s, 0.28, 0.73]));
    });
    const lids = new THREE.Group(); head.add(lids);
    [-1, 1].forEach(s => lids.add(mk(sph(0.11, 12, 8), fur, { p: [0.5 * s, 0.25, 0.66], s: [1, 0.2, 1], line: false })));
    lids.visible = false;
    // tusks
    [-1, 1].forEach(s => {
      const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0.35 * s, -0.35, 0.55), new THREE.Vector3(0.6 * s, -1.1, 1.1), new THREE.Vector3(0.55 * s, -1.25, 1.9), new THREE.Vector3(0.2 * s, -0.65, 2.45)]);
      head.add(mk(new THREE.TubeGeometry(c, 30, 0.12, 10, false), 0xf1e6c8, { line: 1.06 }));
    });
    // trunk: chain of segments
    const trunk = []; let parent = head; const base = new THREE.Group(); base.position.set(0, -0.35, 0.75); head.add(base); parent = base;
    for (let i = 0; i < 7; i++) {
      const r = 0.27 - i * 0.025;
      const seg = new THREE.Group(); if (i > 0) seg.position.set(0, -0.42, 0); parent.add(seg);
      seg.add(mk(cap(r, 0.28), fur, { p: [0, -0.21, 0] })); trunk.push(seg); parent = seg;
    }
    const tail = mk(cap(0.08, 0.6), furD, { p: [0, 2.7, -2.15], r: [0.5, 0, 0] }); g.add(tail);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { g, head, trunk, legs, lids };
  }
  W.mammoth = mammoth(); forest.add(W.mammoth.g);

  // Dire wolves (6)
  function wolf() {
    const g = new THREE.Group(); const c = 0x6b6f78, cd = 0x4d5058;
    const legs = [];
    [[-0.2, 0.42], [0.2, 0.42], [-0.2, -0.42], [0.2, -0.42]].forEach(([x, z]) => { const l = new THREE.Group(); l.position.set(x, 0.75, z); g.add(l); l.add(mk(cap(0.075, 0.55), cd, { p: [0, -0.37, 0] })); legs.push(l); });
    g.add(mk(sph(0.5), c, { p: [0, 0.92, 0], s: [0.62, 0.62, 1.3] }));
    const head = new THREE.Group(); head.position.set(0, 1.18, 0.72); g.add(head);
    head.add(mk(sph(0.27), c));
    head.add(mk(cap(0.12, 0.22), cd, { p: [0, -0.06, 0.27], r: [Math.PI / 2, 0, 0] }));
    head.add(mk(sph(0.04, 8, 6), 0x1b1a1f, { p: [0, -0.03, 0.47], line: false }));
    [-1, 1].forEach(s => head.add(mk(new THREE.ConeGeometry(0.08, 0.2, 6), cd, { p: [0.14 * s, 0.25, -0.05] })));
    const eyes = new THREE.Group(); head.add(eyes);
    [-1, 1].forEach(s => eyes.add(mesh(sph(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd23f, fog: false }), [0.11 * s, 0.07, 0.22])));
    g.add(mk(cap(0.07, 0.45), cd, { p: [0, 0.95, -0.75], r: [-0.9, 0, 0] }));
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { g, head, eyes, legs };
  }
  W.wolves = []; for (let i = 0; i < 6; i++) { const w = wolf(); forest.add(w.g); W.wolves.push(w); }

  // Giant ground sloth (sitting)
  function sloth() {
    const g = new THREE.Group(); const c = 0x7a6248, cl = 0xa58c6c;
    g.add(mk(sph(1), c, { p: [0, 1.35, 0], s: [1.1, 1.35, 0.95] }));
    g.add(mk(sph(0.7), cl, { p: [0, 1.25, 0.45], s: [0.9, 1.2, 0.6], line: false }));
    const head = new THREE.Group(); head.position.set(0, 2.75, 0.35); g.add(head);
    head.add(mk(sph(0.48), c, { s: [1, 0.95, 1.1] }));
    head.add(mk(sph(0.28), cl, { p: [0, -0.1, 0.38], s: [1, 0.8, 0.8] }));
    head.add(mk(sph(0.07, 10, 8), 0x2a1d14, { p: [0, 0, 0.62], line: false }));
    [-1, 1].forEach(s => { head.add(mk(sph(0.055, 10, 8), 0x1b1a1f, { p: [0.2 * s, 0.12, 0.4], line: false })); });
    const jaw = mk(sph(0.2), cl, { p: [0, -0.3, 0.3], s: [1, 0.5, 0.9] }); head.add(jaw);
    [-1, 1].forEach(s => {
      const a = new THREE.Group(); a.position.set(0.85 * s, 2.0, 0.2); a.rotation.set(-1.1, 0, -0.35 * s); g.add(a);
      a.add(mk(cap(0.22, 0.8), c, { p: [0, -0.5, 0] }));
      [-0.08, 0, 0.08].forEach(cx => a.add(mk(new THREE.ConeGeometry(0.04, 0.3, 6), 0xe9e0cc, { p: [cx, -1.1, 0.05], r: [Math.PI, 0, 0] })));
    });
    [-1, 1].forEach(s => g.add(mk(cap(0.3, 0.5), c, { p: [0.6 * s, 0.35, 0.65], r: [Math.PI / 2, 0, 0] })));
    const leaf = mk(new THREE.ConeGeometry(0.25, 0.7, 6), 0x3f7a66, { p: [0, 2.35, 0.95], r: [1.2, 0, 0] }); g.add(leaf);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { g, head, jaw };
  }
  W.sloth = sloth(); forest.add(W.sloth.g);

  // Saber-toothed cat + dead horse (silhouette, no gore)
  function cat() {
    const g = new THREE.Group(); const c = 0xc49a5a, cd = 0x9c7440;
    [[-0.22, 0.5], [0.22, 0.5], [-0.22, -0.5], [0.22, -0.5]].forEach(([x, z]) => g.add(mk(cap(0.1, 0.45), cd, { p: [x, 0.35, z] })));
    g.add(mk(sph(0.5), c, { p: [0, 0.8, 0], s: [0.85, 0.8, 1.55] }));
    const head = new THREE.Group(); head.position.set(0, 1.05, 0.85); g.add(head);
    head.add(mk(sph(0.34), c, { s: [1.1, 0.95, 1.05] }));
    head.add(mk(sph(0.14), 0xe2c690, { p: [0, -0.12, 0.27], s: [1.1, 0.55, 0.75] }));
    head.add(mk(new THREE.ConeGeometry(0.035, 0.05, 3), 0x3a2414, { p: [0, -0.04, 0.38], r: [Math.PI / 2 + 0.3, 0, Math.PI], line: false }));
    [-1, 1].forEach(s => {
      head.add(mk(new THREE.ConeGeometry(0.04, 0.6, 8), 0xffffff, { p: [0.085 * s, -0.46, 0.3], r: [Math.PI - 0.08, 0, 0], line: 1.1 }));
      head.add(mk(new THREE.ConeGeometry(0.06, 0.1, 6), cd, { p: [0.2 * s, 0.28, -0.08] }));
      head.add(mk(cap(0.022, 0.12), 0x3a2414, { p: [0.12 * s, 0.17, 0.27], r: [0, 0, Math.PI / 2 + 0.45 * s], line: false }));
      head.add(mesh(sph(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe6c240 }), [0.13 * s, 0.07, 0.28]));
      head.add(mesh(sph(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: 0x111111 }), [0.13 * s, 0.07, 0.315]));
    });
    g.add(mk(cap(0.06, 0.3), cd, { p: [0, 0.9, -0.85], r: [-1.1, 0, 0] }));
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { g, head };
  }
  W.cat = cat(); forest.add(W.cat.g);
  const horse = new THREE.Group(); horse.position.set(20, 0, -14); horse.rotation.y = 0.4; forest.add(horse); W.horse = horse;
  horse.add(mk(sph(1), 0x4a3a30, { p: [0, 0.42, 0], s: [0.55, 0.42, 1.2] }));
  horse.add(mk(cap(0.16, 0.7), 0x4a3a30, { p: [0, 0.3, 1.3], r: [Math.PI / 2 - 0.2, 0, 0] }));
  horse.add(mk(sph(0.25), 0x4a3a30, { p: [0, 0.25, 1.85], s: [0.8, 0.8, 1.4] }));

  // breath puffs + frost
  W.puffs = new THREE.Group(); scene.add(W.puffs);
  for (let i = 0; i < 6; i++) W.puffs.add(mesh(sph(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })));
  W.frost = new THREE.Group();
  for (let i = 0; i < 40; i++) {
    const a = rnd() * Math.PI * 2, y = 0.95 + rnd() * 0.5, r = 0.26 + rnd() * 0.02;
    W.frost.add(mesh(sph(0.012 + rnd() * 0.01, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), [Math.cos(a) * r * 1.15, y, Math.sin(a) * r * 0.9]));
  }
  // sticks for the fire attempt
  W.sticks = new THREE.Group(); forest.add(W.sticks);
  W.stickA = mk(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), 0x7a5a3a); W.stickA.rotation.z = Math.PI / 2; W.sticks.add(W.stickA);
  W.stickB = mk(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), 0x7a5a3a); W.sticks.add(W.stickB);
  W.smoke = mesh(sph(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0 })); W.sticks.add(W.smoke);

  // phone (attached to Max's hand when used)
  const screenC = document.createElement("canvas"); screenC.width = 256; screenC.height = 512;
  W.screenTex = new THREE.CanvasTexture(screenC); W.screenTex.colorSpace = THREE.SRGBColorSpace;
  W.drawScreen = (label, pct) => {
    const g = screenC.getContext("2d");
    g.fillStyle = "#1f2f5e"; g.fillRect(0, 0, 256, 512);
    g.fillStyle = "#F6F1E7"; g.font = "bold 70px Arial"; g.textAlign = "center"; g.fillText("6:12", 128, 150);
    g.font = "bold 34px Arial"; g.fillText(label, 128, 260);
    g.strokeStyle = "#F6F1E7"; g.lineWidth = 5; g.strokeRect(150, 30, 70, 32);
    g.fillStyle = pct > 20 ? "#E8B04A" : "#ff5a4a"; g.fillRect(155, 35, 60 * pct / 100, 22);
    g.fillStyle = "#F6F1E7"; g.font = "bold 26px Arial"; g.fillText(pct + "%", 100, 56);
    W.screenTex.needsUpdate = true;
  };
  W.drawScreen("No Service", 41);
  W.phone = new THREE.Group();
  W.phone.add(mesh(new THREE.BoxGeometry(0.075, 0.15, 0.012), new THREE.MeshStandardMaterial({ color: 0x1b1a1f, roughness: 0.4 })));
  W.phone.add(mesh(new THREE.PlaneGeometry(0.066, 0.138), new THREE.MeshBasicMaterial({ map: W.screenTex }), [0, 0, 0.0065]));

  return W;
};
