// Second-half sets: tribe camp, people, cave, props. Deterministic.
window.buildWorld2 = function (THREE, scene, H, W) {
  const { mk, sph, cap } = H;
  const W2 = {};
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.85, metalness: 0, side: THREE.DoubleSide, ...(o.extra || {}) });
  const mesh = (geo, mat, p, r, s) => { const m = new THREE.Mesh(geo, mat); if (p) m.position.set(...p); if (r) m.rotation.set(...r); if (s) m.scale.set(...s); return m; };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  W2.CAMP = new THREE.Vector3(-22, 0, -24);

  // ================= CAMP =================
  // clear trees around the camp without changing the rest of the forest
  W.forest.children.forEach(c => { if (c.isGroup && c.children.length === 7 && Math.hypot(c.position.x - W2.CAMP.x, c.position.z - W2.CAMP.z) < 9) c.visible = false; });
  const camp = new THREE.Group(); camp.position.copy(W2.CAMP); W.forest.add(camp); W2.camp = camp;
  // fire pit
  const pit = new THREE.Group(); camp.add(pit); W2.pit = pit;
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; pit.add(mk(new THREE.DodecahedronGeometry(0.16), 0x7d7f86, { p: [Math.cos(a) * 0.62, 0.08, Math.sin(a) * 0.62], line: 1.06 })); }
  for (let i = 0; i < 5; i++) pit.add(mk(new THREE.CylinderGeometry(0.05, 0.06, 0.8, 6), 0x5a3d26, { p: [0, 0.18, 0], r: [Math.PI / 2 - 0.4, (i / 5) * Math.PI * 2, 0], line: false }));
  W2.flame = new THREE.Group(); pit.add(W2.flame);
  W2.flame.add(mesh(new THREE.ConeGeometry(0.32, 0.9, 10), new THREE.MeshBasicMaterial({ color: 0xff9a2e }), [0, 0.6, 0]));
  W2.flame.add(mesh(new THREE.ConeGeometry(0.18, 0.55, 10), new THREE.MeshBasicMaterial({ color: 0xffe066 }), [0, 0.48, 0.02]));
  W2.fireLight = new THREE.PointLight(0xff9a40, 0, 14, 1.5); W2.fireLight.position.set(0, 1.0, 0); pit.add(W2.fireLight);
  // hide tents (A-frames)
  const hideMat = std(0xb08a5e), poleMat = std(0x5a3d26);
  function hut(x, z, ry, s) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); camp.add(g);
    const shape = new THREE.Shape(); shape.moveTo(-1.3, 0); shape.lineTo(0, 2.2); shape.lineTo(1.3, 0); shape.lineTo(-1.3, 0);
    const tri = new THREE.ShapeGeometry(shape);
    g.add(mk(new THREE.ConeGeometry(1.5, 2.3, 4, 1, true), 0xb08a5e, { p: [0, 1.15, 0], r: [0, Math.PI / 4, 0], line: 1.02 }));
    [[-0.25, 0.3], [0.25, -0.3], [0.2, 0.25]].forEach(([px, pz]) => g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 6), poleMat, [px, 1.4, pz], [px * 0.4, 0, pz * 0.4])));
    g.add(mesh(new THREE.PlaneGeometry(0.9, 1.2), std(0x3a2a1c), [0, 0.6, 1.07], [-0.28, 0, 0]));
    return g;
  }
  hut(-4.5, -2.5, 0.6, 1.1); hut(6.4, -5.2, -0.5, 1.0); hut(-1.0, -5.2, 0.05, 1.2);
  // drying rack + rocks + hide
  camp.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), poleMat, [2.5, 1.2, 1.6], [0, 0, Math.PI / 2]));
  [[1.3, 1.6], [3.7, 1.6]].forEach(([x, z]) => camp.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.3, 6), poleMat, [x, 0.65, z])));
  camp.add(mesh(new THREE.PlaneGeometry(1.4, 0.9), hideMat, [2.5, 0.75, 1.62]));
  [[-2.6, 1.8, 0.45], [4.6, -0.4, 0.38], [-3.8, 0.9, 0.32]].forEach(([x, z, r]) => camp.add(mk(new THREE.DodecahedronGeometry(r), 0x8a8f99, { p: [x, r * 0.6, z], line: 1.04 })));
  // berry bush
  const bush = new THREE.Group(); bush.position.set(5.6, 0, 2.6); camp.add(bush); W2.bush = bush;
  [[0, 0.45, 0, 0.5], [0.4, 0.35, 0.2, 0.38], [-0.38, 0.35, 0.1, 0.36]].forEach(([x, y, z, r]) => bush.add(mk(sph(r, 16, 12), 0x3f7a4a, { p: [x, y, z] })));
  for (let i = 0; i < 16; i++) { const a = i * 2.4, rr = 0.42 + (i % 3) * 0.05; bush.add(mesh(sph(0.04, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd8222e, roughness: 0.3 }), [Math.cos(a) * rr, 0.4 + Math.sin(i * 1.7) * 0.22, Math.sin(a) * rr * 0.8 + 0.1])); }
  W2.berries = new THREE.Group();
  for (let i = 0; i < 6; i++) W2.berries.add(mesh(sph(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd8222e, roughness: 0.3 }), [Math.cos(i) * 0.03, Math.sin(i * 2) * 0.02, Math.sin(i) * 0.03]));
  scene.add(W2.berries);

  // ================= PEOPLE =================
  function person(o) {
    const g = new THREE.Group(); const skin = o.skin, cloth = o.cloth, clothD = o.clothD || 0x6f5236, hair = o.hair;
    const legs = [];
    [-1, 1].forEach(s => {
      const hip = new THREE.Group(); hip.position.set(0.085 * s, 0.85, 0); g.add(hip);
      hip.add(mk(cap(0.07, 0.34), skin, { p: [0, -0.22, 0] }));
      const knee = new THREE.Group(); knee.position.set(0, -0.42, 0); hip.add(knee);
      knee.add(mk(cap(0.065, 0.32), skin, { p: [0, -0.2, 0] }));
      knee.add(mk(cap(0.075, 0.12), clothD, { p: [0, -0.4, 0.05], r: [Math.PI / 2, 0, 0] }));
      legs.push({ hip, knee });
    });
    g.add(mk(new THREE.CylinderGeometry(0.2, 0.27, 0.36, 18, 1, true), cloth, { p: [0, 0.86, 0], s: [1, 1, 0.85], line: 1.03 }));
    g.add(mk(cap(0.17, 0.32), cloth, { p: [0, 1.17, 0], s: [1.12, 1, 0.82] }));
    g.add(mk(new THREE.TorusGeometry(0.17, 0.025, 6, 20), clothD, { p: [0, 0.98, 0], r: [Math.PI / 2, 0, 0], s: [1.15, 0.85, 1], line: false }));
    const arms = [];
    [-1, 1].forEach(s => {
      const sh = new THREE.Group(); sh.position.set(0.23 * s, 1.35, 0); sh.rotation.z = 0.12 * s; g.add(sh);
      sh.add(mk(cap(0.06, 0.18), cloth, { p: [0, -0.12, 0] }));
      const el = new THREE.Group(); el.position.set(0, -0.25, 0); sh.add(el);
      el.add(mk(cap(0.05, 0.17), skin, { p: [0, -0.11, 0] }));
      const hand = new THREE.Group(); hand.position.set(0, -0.25, 0); el.add(hand);
      hand.add(mk(sph(0.055, 14, 10), skin, { s: [0.8, 1, 0.7] }));
      arms.push({ sh, el, hand });
    });
    g.add(mk(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 12), skin, { p: [0, 1.46, 0] }));
    const head = new THREE.Group(); head.position.set(0, 1.62, 0); g.add(head);
    head.add(mk(sph(0.17, 32, 24), skin, { s: [1, 1.08, 0.98] }));
    [-1, 1].forEach(s => head.add(mk(sph(0.035), skin, { p: [0.168 * s, -0.01, -0.01], s: [0.55, 1, 0.9] })));
    head.add(mk(sph(0.024), skin, { p: [0, -0.03, 0.167], line: false }));
    const eyes = new THREE.Group(); head.add(eyes);
    [-1, 1].forEach(s => {
      eyes.add(mk(sph(0.036, 14, 10), 0xffffff, { p: [0.058 * s, 0.02, 0.145], s: [1, 1.1, 0.5], line: 1.1 }));
      eyes.add(mk(sph(0.021, 10, 8), 0x2a1a10, { p: [0.058 * s, 0.017, 0.162], s: [1, 1, 0.5], line: false }));
      head.add(mk(cap(0.009, 0.045), o.brow || 0x1d1512, { p: [0.058 * s, 0.075, 0.155], r: [0, 0, Math.PI / 2 + 0.08 * s], line: false }));
    });
    const mouth = mk(new THREE.TorusGeometry(0.03, 0.005, 6, 18, Math.PI), 0x4a1e1e, { p: [0, -0.085, 0.152], r: [0.2, 0, Math.PI], line: false }); head.add(mouth);
    const mouthO = mk(sph(0.026, 12, 8), 0x3a1414, { p: [0, -0.09, 0.155], s: [1, 1.3, 0.5], line: false }); head.add(mouthO); mouthO.visible = false;
    const tongue = mk(cap(0.014, 0.03), 0xd8566a, { p: [0, -0.125, 0.16], line: false }); head.add(tongue); tongue.visible = false;
    if (o.hairType !== "bald") head.add(mk(new THREE.SphereGeometry(0.182, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, { p: [0, 0.015, -0.012], r: [-0.3, 0, 0], s: [1, 1.08, 0.98], line: 1.03 }));
    if (o.hairType === "long") { head.add(mk(cap(0.12, 0.3), hair, { p: [0, -0.15, -0.12], s: [1.15, 1, 0.6] })); }
    if (o.band) head.add(mk(new THREE.TorusGeometry(0.175, 0.016, 6, 24), o.band, { p: [0, 0.07, -0.01], r: [Math.PI / 2 - 0.3, 0, 0], line: false }));
    if (o.beard) head.add(mk(sph(0.11, 16, 12), o.beard, { p: [0, -0.12, 0.07], s: [1.1, 0.9, 0.8] }));
    g.scale.setScalar(o.h);
    g.traverse(m => { if (m.isMesh) m.castShadow = true; });
    camp.add(g);
    return { g, head, eyes, mouth, mouthO, tongue, armL: arms[0], armR: arms[1], legL: legs[0], legR: legs[1], h: o.h };
  }
  W2.girl = person({ h: 0.62, skin: 0xb97a50, cloth: 0xa0784e, hair: 0x1d1512, hairType: "long", band: 0xd2a24c });
  W2.brother = person({ h: 0.82, skin: 0xa86e48, cloth: 0x8a6a46, hair: 0x1d1512 });
  W2.mother = person({ h: 0.95, skin: 0xb0754c, cloth: 0x9a7650, hair: 0x241a14, hairType: "long" });
  W2.elder = person({ h: 0.98, skin: 0x9a6440, cloth: 0x7a5c3e, hair: 0xbdb6ad, brow: 0xd8d2ca, beard: 0xc8c2ba });
  W2.hunters = [
    person({ h: 1.0, skin: 0xa26a44, cloth: 0x7d6040, hair: 0x1d1512 }),
    person({ h: 1.03, skin: 0x8f5a3a, cloth: 0x8a6b48, hair: 0x2a1d14 }),
    person({ h: 0.98, skin: 0xb27a52, cloth: 0x6f5438, hair: 0x1d1512, band: 0x6b8f5a }),
  ];
  W2.extras = [
    person({ h: 0.93, skin: 0xa8704a, cloth: 0x9a7a52, hair: 0x241a14, hairType: "long" }),
    person({ h: 0.97, skin: 0x93603e, cloth: 0x86663f, hair: 0x1d1512 }),
    person({ h: 0.7, skin: 0xb27a52, cloth: 0xa38058, hair: 0x1d1512 }),
  ];
  W2.people = [W2.girl, W2.brother, W2.mother, W2.elder, ...W2.hunters, ...W2.extras];
  // spears
  W2.spears = W2.hunters.map(hn => {
    const s = new THREE.Group();
    s.add(mk(new THREE.CylinderGeometry(0.02, 0.02, 2.0, 6), 0x6b4a2b, { line: false }));
    s.add(mk(new THREE.ConeGeometry(0.045, 0.2, 5), 0x9aa0a8, { p: [0, 1.08, 0] }));
    hn.armR.hand.add(s); s.rotation.x = Math.PI / 2 - 0.2; return s;
  });
  // girl's tools: blank stone, carved stone, flint
  const spiralTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = "#8f949c"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#4a4d55"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath();
    for (let a = 0; a < Math.PI * 7; a += 0.05) { const r = 6 + a * 5.2; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.stroke();
  });
  W2.stoneBlank = mk(sph(0.05, 24, 16), 0x8f949c, { s: [1, 1.2, 0.4], line: 1.08 });
  W2.stoneCarved = new THREE.Group();
  W2.stoneCarved.add(mesh(sph(0.05, 24, 16), new THREE.MeshStandardMaterial({ map: spiralTex, roughness: 0.55 }), [0, 0, 0], [0, 0, 0], [1, 1.2, 0.4]));
  W2.stoneCarved.add(mesh(sph(0.05, 24, 16), new THREE.MeshBasicMaterial({ color: 0x1b1a1f, side: THREE.BackSide }), [0, 0, 0], null, [1.08, 1.28, 0.44]));
  W2.flint = mk(new THREE.TetrahedronGeometry(0.035), 0x3a3d44, { line: 1.08 });
  scene.add(W2.stoneBlank, W2.stoneCarved, W2.flint);

  // ================= FLASHLIGHT BEAM =================
  W2.beam = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff6d0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  W2.beam.geometry.translate(0, -2, 0); W2.beam.rotation.x = -Math.PI / 2;
  W2.spot = new THREE.SpotLight(0xfff2cc, 0, 14, 0.45, 0.5, 1.2);
  W.phone.add(W2.beam); W.phone.add(W2.spot); W.phone.add(W2.spot.target); W2.spot.target.position.set(0, 0, 3);

  // ================= CAVE (x = 600) =================
  const cave = new THREE.Group(); cave.position.set(600, 0, 0); scene.add(cave); W2.cave = cave;
  const rock = 0x6a4a36;
  cave.add(mesh(new THREE.CircleGeometry(9, 40), std(0x4e3828), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const dome = mesh(new THREE.SphereGeometry(8, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), std(rock, { extra: { side: THREE.BackSide } }), [0, 0, 0], null, [1, 0.5, 1.2]);
  dome.receiveShadow = true; cave.add(dome);
  for (let i = 0; i < 9; i++) { const a = i * 0.7; cave.add(mk(new THREE.ConeGeometry(0.25 + (i % 3) * 0.1, 1.2 + (i % 2) * 0.6, 6), 0x5a3e2c, { p: [Math.cos(a) * 4.5, 3.6 - (i % 2) * 0.3, Math.sin(a) * 5], r: [Math.PI, 0, 0], line: false })); }
  const paintTex = tex(1024, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = "rgba(200,86,43,0.9)"; g.strokeStyle = "rgba(200,86,43,0.9)"; g.lineCap = "round";
    const mam = (x, y, s) => { g.beginPath(); g.ellipse(x, y, 70 * s, 48 * s, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x + 62 * s, y - 18 * s, 32 * s, 30 * s, 0, 0, Math.PI * 2); g.fill();
      g.lineWidth = 12 * s; [-40, -15, 20, 45].forEach(d => { g.beginPath(); g.moveTo(x + d * s, y + 30 * s); g.lineTo(x + d * s, y + 85 * s); g.stroke(); });
      g.beginPath(); g.moveTo(x + 88 * s, y - 5 * s); g.quadraticCurveTo(x + 110 * s, y + 60 * s, x + 90 * s, y + 80 * s); g.stroke(); };
    const man = (x, y, s) => { g.lineWidth = 9 * s; g.beginPath(); g.arc(x, y - 52 * s, 13 * s, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(x, y - 38 * s); g.lineTo(x, y + 8 * s); g.lineTo(x - 18 * s, y + 46 * s); g.moveTo(x, y + 8 * s); g.lineTo(x + 18 * s, y + 46 * s); g.moveTo(x, y - 25 * s); g.lineTo(x + 30 * s, y - 45 * s); g.lineTo(x + 55 * s, y - 70 * s); g.moveTo(x, y - 25 * s); g.lineTo(x - 25 * s, y - 5 * s); g.stroke(); };
    const wolf = (x, y, s) => { g.beginPath(); g.ellipse(x, y, 45 * s, 20 * s, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(x + 40 * s, y - 10 * s); g.lineTo(x + 75 * s, y - 25 * s); g.lineTo(x + 55 * s, y + 5 * s); g.fill(); g.lineWidth = 7 * s; [-30, -10, 15, 32].forEach(d => { g.beginPath(); g.moveTo(x + d * s, y + 15 * s); g.lineTo(x + d * s, y + 50 * s); g.stroke(); }); };
    mam(170, 250, 1.1); mam(700, 200, 0.8); man(420, 300, 1); man(500, 310, 0.9); wolf(820, 380, 1); wolf(300, 430, 0.8);
    g.fillStyle = "rgba(240,220,170,0.85)"; [[80, 60], [260, 90], [560, 50], [900, 80], [980, 140], [640, 110]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill(); });
  });
  const wall1 = mesh(new THREE.PlaneGeometry(7, 3.5), new THREE.MeshStandardMaterial({ map: paintTex, transparent: true, roughness: 0.9 }), [-2.0, 1.9, -6.6], [0, 0.35, 0]); cave.add(wall1); W2.wall1 = wall1;
  const grayTex = tex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "rgba(160,165,172,0.95)"; g.beginPath(); g.arc(256, 120, 46, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(190, 180); g.lineTo(322, 180); g.lineTo(338, 360); g.lineTo(174, 360); g.closePath(); g.fill();
    g.lineWidth = 30; g.lineCap = "round"; g.strokeStyle = "rgba(160,165,172,0.95)"; g.beginPath(); g.moveTo(205, 360); g.lineTo(205, 450); g.moveTo(307, 360); g.lineTo(307, 450); g.stroke();
    g.fillStyle = "rgba(232,176,74,0.95)"; g.fillRect(272, 220, 30, 22);
    g.strokeStyle = "rgba(240,225,190,0.9)"; g.lineWidth = 9;
    [[180, 70, 0.9], [150, 50, 1.3]].forEach(([x, y, k]) => { g.beginPath(); g.arc(256, 120, 70 * k, Math.PI * 0.75, Math.PI * 1.25); g.stroke(); g.beginPath(); g.arc(256, 120, 70 * k, -Math.PI * 0.25, Math.PI * 0.25); g.stroke(); });
  });
  const wall2 = mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshStandardMaterial({ map: grayTex, transparent: true, roughness: 0.9 }), [3.6, 1.7, -5.4], [0, -0.55, 0]); cave.add(wall2); W2.wall2 = wall2;
  W2.torch = new THREE.Group();
  W2.torch.add(mk(new THREE.CylinderGeometry(0.025, 0.03, 0.55, 6), 0x5a3d26, { line: false }));
  W2.torch.add(mesh(new THREE.ConeGeometry(0.07, 0.22, 8), new THREE.MeshBasicMaterial({ color: 0xffb030 }), [0, 0.36, 0]));
  W2.torchLight = new THREE.PointLight(0xffa040, 0, 10, 1.4); W2.torchLight.position.set(0, 0.45, 0); W2.torch.add(W2.torchLight);
  scene.add(W2.torch);

  // ================= SNEAKER PRINT + MUD =================
  W2.sneaker = new THREE.Group(); W2.sneaker.position.set(3.55, 0.045, -21.6); W2.sneaker.rotation.y = -0.15; W.forest.add(W2.sneaker);
  W2.sneaker.add(mesh(sph(0.1, 20, 10), std(0x3a2a1c, { r: 0.4 }), [0, 0, 0], null, [1.05, 0.05, 2.4]));
  for (let i = 0; i < 7; i++) W2.sneaker.add(mesh(new THREE.BoxGeometry(0.17, 0.012, 0.025), std(0x6b5440), [0, 0.006, -0.19 + i * 0.065], [0, i % 2 ? 0.4 : -0.4, 0]));
  // present-day White Sands: same prints + the sneaker print, in the desert set
  W2.dprints = W.prints.clone(); W2.dprints.position.set(-3, 0.03, 6); W.desert.add(W2.dprints);
  W2.dsneaker = W2.sneaker.clone(); W2.dsneaker.position.set(-2.45, 0.03, 3.4); W.desert.add(W2.dsneaker);
  W2.mud = [];
  [M2 => M2.legL.knee, M2 => M2.legR.knee].forEach(() => {});
  W2.makeMud = (M) => [M.legL.knee, M.legR.knee].forEach(k => {
    const g = new THREE.Group(); g.position.set(0, -0.47, 0.05); k.add(g); W2.mud.push(g);
    [[0.04, -0.03, 0.09, 0.035], [-0.04, -0.04, 0.03, 0.03], [0.0, -0.045, -0.06, 0.04], [0.05, 0.0, 0.02, 0.025]].forEach(([x, y, z, r]) => g.add(mesh(sph(r, 10, 8), std(0x5b4330, { r: 0.6 }), [x, y, z], null, [1.4, 0.7, 1.2])));
    g.visible = false;
  });
  return W2;
};
