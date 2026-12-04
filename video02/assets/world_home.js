// Sets for Video 02: house (x=0), bedroom (x=40), garage (x=80), yard + street (x=120), classroom (x=160).
window.buildHome = function (THREE, scene, H) {
  const { mk, sph, cap } = H;
  const W = {};
  let seed = 7654321;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.85, metalness: o.m ?? 0, side: THREE.DoubleSide, ...(o.extra || {}) });
  const mesh = (geo, mat, p, r, s) => { const m = new THREE.Mesh(geo, mat); if (p) m.position.set(...p); if (r) m.rotation.set(...r); if (s) m.scale.set(...s); m.castShadow = true; m.receiveShadow = true; return m; };
  const box = (w, h, d, c, p, r, o) => (o && o.ink ? mk(new THREE.BoxGeometry(w, h, d), c, { p, r, line: 1.02 }) : mesh(new THREE.BoxGeometry(w, h, d), std(c, o), p, r));
  const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData = { c, g }; return t; };
  const plane = (w, h, tex, p, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); if (p) m.position.set(...p); if (r) m.rotation.set(...r); return m; };
  function room(g, x0, w, d, h, wallC, floorC, o = {}) {
    const ns = (m) => { m.castShadow = false; return m; };
    const fl = mesh(new THREE.PlaneGeometry(w, d), std(floorC, { r: 0.7 }), [0, 0, 0], [-Math.PI / 2, 0, 0]); fl.castShadow = false; g.add(fl);
    const wm = std(wallC, { r: 0.95 });
    g.add(ns(mesh(new THREE.PlaneGeometry(w, h), wm, [0, h / 2, -d / 2])));
    g.add(ns(mesh(new THREE.PlaneGeometry(d, h), wm, [-w / 2, h / 2, 0], [0, Math.PI / 2, 0])));
    g.add(ns(mesh(new THREE.PlaneGeometry(d, h), wm, [w / 2, h / 2, 0], [0, -Math.PI / 2, 0])));
    if (!o.noFront) g.add(ns(mesh(new THREE.PlaneGeometry(w, h), wm, [0, h / 2, d / 2], [0, Math.PI, 0])));
    if (!o.noCeil) g.add(ns(mesh(new THREE.PlaneGeometry(w, d), std(0xf4f0e8), [0, h, 0], [Math.PI / 2, 0, 0])));
    g.add(box(w, 0.1, 0.03, 0xffffff, [0, 0.05, -d / 2 + 0.02]));
    return g;
  }
  function windowOn(g, p, r, w, h, sky) {
    const f = new THREE.Group(); f.position.set(...p); f.rotation.set(...(r || [0, 0, 0])); g.add(f);
    f.add(mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: sky }), [0, 0, 0.005]));
    [[0, h / 2, w + 0.1, 0.08], [0, -h / 2, w + 0.1, 0.08]].forEach(([x, y, ww, hh]) => f.add(box(ww, hh, 0.08, 0xffffff, [x, y, 0.03])));
    [[-w / 2, 0], [w / 2, 0], [0, 0]].forEach(([x]) => f.add(box(0.07, h, 0.07, 0xffffff, [x, 0, 0.03])));
    f.add(box(w, 0.05, 0.05, 0xffffff, [0, 0, 0.03]));
    f.userData.glass = f.children[0];
    return f;
  }
  const label = (txt, size, col, bg) => canvasTex(512, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = col; g.font = `900 ${size}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2); });

  // ================= HOUSE (origin) : kitchen + living room =================
  const house = new THREE.Group(); scene.add(house); W.house = house;
  room(house, 0, 12, 9, 2.9, 0xEFE3CF, 0xB98A5E);
  W.houseWindows = [windowOn(house, [-3.2, 1.65, -4.49], null, 1.4, 1.0, 0xBFE0F0), windowOn(house, [1.3, 1.65, -4.49], null, 1.2, 1.0, 0xBFE0F0)];
  // kitchen counters (back-left)
  house.add(box(4.2, 0.9, 0.7, 0xF7F4EE, [-3.6, 0.45, -4.1], null, { ink: true }));
  house.add(box(4.3, 0.06, 0.78, 0x6E6A66, [-3.6, 0.93, -4.08]));
  house.add(box(4.2, 0.7, 0.4, 0xF7F4EE, [-3.6, 2.2, -4.28], null, { ink: true }));
  house.add(box(0.7, 0.04, 0.45, 0xC0C6CC, [-3.2, 0.965, -4.05])); // sink
  house.add(mesh(new THREE.TorusGeometry(0.08, 0.015, 8, 16, Math.PI), std(0xC0C6CC, { m: 0.6, r: 0.3 }), [-3.2, 1.08, -4.3], [0, 0, 0]));
  house.add(box(0.7, 0.03, 0.6, 0x2B2B2B, [-1.9, 0.96, -4.08]));   // stove top
  W.fridge = box(0.9, 1.9, 0.75, 0xE9EEF2, [-5.4, 0.95, -3.9], null, { ink: true }); house.add(W.fridge);
  // microwave with display
  W.mwTex = label("12:00", 150, "#7CFFB2", "#0D1A12");
  house.add(box(0.6, 0.36, 0.42, 0x303438, [-4.6, 1.15, -4.1], null, { ink: true }));
  house.add(plane(0.16, 0.08, W.mwTex, [-4.38, 1.2, -3.885]));
  // cereal box + coffee mug + plate
  W.cereal = box(0.22, 0.32, 0.08, 0xE8B04A, [-2.6, 1.12, -3.95], [0, 0.3, 0], { ink: true }); house.add(W.cereal);
  // dining table + chairs
  W.TABLE = new THREE.Vector3(-2.6, 0, -0.9);
  house.add(mk(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 40), 0xC49A6C, { p: [-2.6, 0.76, -0.9], line: 1.03 }));
  house.add(mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.74, 12), std(0x8A6A48), [-2.6, 0.37, -0.9]));
  W.chairs = [];
  [[-1.75, -0.9, -Math.PI / 2], [-3.45, -0.9, Math.PI / 2], [-2.6, -0.05, Math.PI]].forEach(([x, z, ry]) => {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; house.add(c); W.chairs.push(c);
    c.add(box(0.44, 0.05, 0.44, 0xA57B52, [0, 0.47, 0])); c.add(box(0.44, 0.5, 0.05, 0xA57B52, [0, 0.72, -0.2]));
    [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([a, b]) => c.add(box(0.04, 0.47, 0.04, 0x8A6A48, [a, 0.235, b])));
  });
  W.mug = mk(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16), 0xE8E2D6, { p: [-2.25, 0.84, -1.05] }); house.add(W.mug);
  W.dadPhone = box(0.08, 0.008, 0.15, 0x1A1A1E, [-1.95, 0.8, -0.85], [0, 0.4, 0]); house.add(W.dadPhone);
  // living room: couch facing the TV on the back wall
  W.COUCH = new THREE.Vector3(3.2, 0, 1.0);
  const couch = new THREE.Group(); couch.position.copy(W.COUCH); couch.rotation.y = 0; house.add(couch); W.couch = couch;
  couch.add(box(2.4, 0.42, 0.9, 0x4F6D8A, [0, 0.21, 0], null, { ink: true }));
  couch.add(box(2.4, 0.6, 0.22, 0x4F6D8A, [0, 0.62, 0.36], null, { ink: true }));
  [-1.12, 1.12].forEach(x => couch.add(box(0.2, 0.62, 0.9, 0x43607C, [x, 0.36, 0], null, { ink: true })));
  [-0.58, 0.58].forEach(x => couch.add(box(1.08, 0.12, 0.66, 0x5B7B99, [x, 0.48, -0.06])));
  house.add(box(2.6, 0.04, 1.6, 0x8C5A44, [3.2, 0.02, -0.9]));             // rug
  house.add(box(1.6, 0.42, 0.45, 0x6B4A35, [3.2, 0.21, -4.15], null, { ink: true })); // TV stand
  W.tvTex = canvasTex(640, 360, (g, w, h) => { g.fillStyle = "#123"; g.fillRect(0, 0, w, h); });
  W.tv = new THREE.Group(); W.tv.position.set(3.2, 1.25, -4.3); house.add(W.tv);
  W.tv.add(box(1.75, 1.02, 0.06, 0x111214, [0, 0, 0], null, { ink: true }));
  W.tv.add(plane(1.65, 0.93, W.tvTex, [0, 0, 0.035]));
  W.tvLight = new THREE.PointLight(0x9fd0ff, 0, 5, 2); W.tvLight.position.set(3.2, 1.2, -3.2); house.add(W.tvLight);
  W.drawTV = (mode, a, b) => {
    const { g, c } = W.tvTex.userData; const w = c.width, h = c.height;
    if (mode === "cartoon") {
      g.fillStyle = "#7FD3FF"; g.fillRect(0, 0, w, h); g.fillStyle = "#8EE06E"; g.fillRect(0, h * 0.7, w, h * 0.3);
      g.fillStyle = "#FFD24A"; g.beginPath(); g.arc(w * 0.82, h * 0.2, 36, 0, 7); g.fill();
      g.fillStyle = "#FF7A59"; g.beginPath(); g.arc(w * 0.38 + a * 60, h * 0.6, 55, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(w * 0.36 + a * 60, h * 0.55, 14, 0, 7); g.arc(w * 0.42 + a * 60, h * 0.55, 14, 0, 7); g.fill();
      g.fillStyle = "#111"; g.beginPath(); g.arc(w * 0.36 + a * 60, h * 0.56, 6, 0, 7); g.arc(w * 0.42 + a * 60, h * 0.56, 6, 0, 7); g.fill();
    } else if (mode === "news") {
      g.fillStyle = "#1F2F5E"; g.fillRect(0, 0, w, h); g.fillStyle = "#E8B04A"; g.fillRect(0, h - 70, w, 70);
      g.fillStyle = "#fff"; g.font = "900 40px Arial"; g.fillText("MORNING NEWS", 30, 60);
    } else if (mode === "game") {
      // generic baseball broadcast: field + plain scoreboard, no team logos
      g.fillStyle = "#2F7A3B"; g.fillRect(0, 0, w, h); g.fillStyle = "#3C944A";
      for (let i = 0; i < 8; i++) g.fillRect(i * 80, 0, 40, h);
      g.fillStyle = "#C98A55"; g.beginPath(); g.moveTo(w / 2, h * 0.35); g.lineTo(w * 0.72, h * 0.62); g.lineTo(w / 2, h * 0.9); g.lineTo(w * 0.28, h * 0.62); g.closePath(); g.fill();
      g.fillStyle = "#fff"; [[w / 2, h * 0.37], [w * 0.7, h * 0.62], [w * 0.3, h * 0.62], [w / 2, h * 0.88]].forEach(([x, y]) => g.fillRect(x - 8, y - 8, 16, 16));
      if (b) { g.fillStyle = "rgba(20,30,60,0.55)"; g.fillRect(0, 0, w, h); }
      g.fillStyle = "#101828"; g.fillRect(20, 20, 360, 96); g.strokeStyle = "#E8B04A"; g.lineWidth = 4; g.strokeRect(20, 20, 360, 96);
      g.fillStyle = "#fff"; g.font = "900 30px Arial"; g.fillText("CHICAGO", 36, 58); g.fillText("CLEVELAND", 36, 100);
      g.font = "900 34px Arial"; g.fillText(String(a[0]), 330, 58); g.fillText(String(a[1]), 330, 100);
      g.fillStyle = "#E8B04A"; g.font = "900 28px Arial"; g.fillText(a[2], 400, 75);
      if (b) { g.fillStyle = "#fff"; g.font = "900 64px Arial"; g.textAlign = "center"; g.fillText(b, w / 2, h / 2 + 20); g.textAlign = "left"; }
    } else { g.fillStyle = "#0b0d10"; g.fillRect(0, 0, w, h); }
    W.tvTex.needsUpdate = true;
  };
  W.drawTV("cartoon", 0);
  W.popcorn = new THREE.Group(); house.add(W.popcorn);
  W.popcorn.add(mk(new THREE.CylinderGeometry(0.16, 0.11, 0.12, 20, 1, true), 0xE04A3A, { line: 1.04 }));
  for (let i = 0; i < 14; i++) W.popcorn.add(mesh(sph(0.03, 8, 6), std(0xFFF4D6), [(rnd() - 0.5) * 0.2, 0.06 + rnd() * 0.04, (rnd() - 0.5) * 0.2]));
  // stairs (right wall, going up toward the back)
  for (let i = 0; i < 9; i++) house.add(box(1.0, 0.18 * (i + 1), 0.32, 0xA0764F, [5.45, 0.09 * (i + 1), 1.4 - i * 0.32]));
  house.add(box(0.05, 0.05, 3.3, 0x6B4A35, [4.92, 1.6, 0.1], [0.5, 0, 0])); for (let i = 0; i < 5; i++) house.add(box(0.03, 0.8, 0.03, 0x6B4A35, [4.92, 0.6 + i * 0.32, 1.3 - i * 0.6]));
  // hall closet (back wall, right of TV)
  W.CLOSET = new THREE.Vector3(5.0, 0, -4.2);
  house.add(box(1.0, 2.1, 0.05, 0x6B4A35, [4.7, 1.05, -4.46]));
  W.closetPivot = new THREE.Group(); W.closetPivot.position.set(4.22, 0, -4.4); house.add(W.closetPivot); W.closetDoor = W.closetPivot; W.closetPivot.add(box(0.95, 2.05, 0.05, 0xF7F4EE, [0.475, 1.03, 0], null, { ink: true }));
  house.add(box(0.9, 0.04, 0.4, 0xA0764F, [4.7, 1.8, -4.25]));
  W.shoebox = new THREE.Group(); W.shoebox.position.set(4.7, 1.9, -4.25); house.add(W.shoebox);
  W.shoebox.add(box(0.36, 0.16, 0.24, 0xC9B79C, [0, 0, 0], null, { ink: true }));
  W.shoeLid = box(0.38, 0.04, 0.26, 0xB8A584, [0, 0.1, 0], null, { ink: true }); W.shoebox.add(W.shoeLid);
  // family photos on the wall (dad's part torn in 2026 - toggled)
  W.frames = new THREE.Group(); house.add(W.frames);
  [[-0.8, 1.7], [-0.2, 1.85], [0.35, 1.65]].forEach(([x, y], i) => {
    W.frames.add(box(0.42, 0.32, 0.03, 0x3A2A20, [x, y, -4.47]));
    W.frames.add(mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshBasicMaterial({ color: [0xBFD9E8, 0xF2D2A8, 0xC8E0BC][i] }), [x, y, -4.45]));
  });
  // ceiling lamp + light
  W.houseLamp = new THREE.PointLight(0xffe2b8, 0, 12, 1.5); W.houseLamp.position.set(0, 2.6, 0); house.add(W.houseLamp);

  // ================= BEDROOM (x=40) =================
  const bed = new THREE.Group(); bed.position.set(40, 0, 0); scene.add(bed); W.bedroom = bed;
  room(bed, 40, 5, 5, 2.7, 0xBFD7EA, 0xA9805A);
  W.bedWindow = windowOn(bed, [1.1, 1.55, -2.49], null, 1.1, 0.9, 0xCFE8F7);
  bed.add(box(1.0, 0.35, 2.0, 0x8A6A48, [-1.6, 0.18, -1.3], null, { ink: true }));
  W.blanket = box(1.02, 0.12, 1.5, 0x4F8CC9, [-1.6, 0.42, -1.05], null, { ink: true }); bed.add(W.blanket);
  bed.add(box(0.8, 0.14, 0.35, 0xFFFFFF, [-1.6, 0.45, -2.05], null, { ink: true }));
  bed.add(box(1.04, 0.8, 0.08, 0x8A6A48, [-1.6, 0.4, -2.33]));
  bed.add(box(0.45, 0.5, 0.4, 0x8A6A48, [-0.75, 0.25, -2.2], null, { ink: true }));
  W.alarmTex = label("7:58", 160, "#FF5A4A", "#140808");
  bed.add(box(0.2, 0.12, 0.08, 0x222222, [-0.75, 0.56, -2.15]));
  bed.add(plane(0.17, 0.08, W.alarmTex, [-0.75, 0.565, -2.105]));
  W.poster16 = plane(0.8, 1.05, canvasTex(400, 520, (g, w, h) => {
    g.fillStyle = "#F2E6C8"; g.fillRect(0, 0, w, h); g.fillStyle = "#2F7A3B";
    g.beginPath(); g.ellipse(200, 290, 110, 70, 0, 0, 7); g.fill();                     // body
    g.beginPath(); g.ellipse(300, 200, 60, 42, -0.4, 0, 7); g.fill();                    // head
    g.fillRect(150, 330, 30, 110); g.fillRect(230, 330, 30, 110);                        // legs
    g.beginPath(); g.moveTo(90, 280); g.lineTo(10, 230); g.lineTo(100, 320); g.fill();   // tail
    g.fillStyle = "#fff"; g.beginPath(); g.arc(318, 190, 8, 0, 7); g.fill();
    g.fillStyle = "#1B1A1F"; g.font = "900 54px Arial Black"; g.textAlign = "center"; g.fillText("DINO", 200, 80);
  }), [-1.6, 1.6, -2.48]);
  bed.add(W.poster16);
  W.poster26 = plane(0.8, 1.05, canvasTex(400, 520, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0b1224"); gr.addColorStop(1, "#3a2a6a"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff"; for (let i = 0; i < 70; i++) g.fillRect(rnd() * w, rnd() * h, 2, 2);
    g.fillStyle = "#E8B04A"; g.beginPath(); g.arc(270, 180, 60, 0, 7); g.fill();
  }), [-1.6, 1.6, -2.48]);
  bed.add(W.poster26); W.poster26.visible = false;
  W.calTex = canvasTex(400, 440, () => {});
  W.drawCal = (month, day, year) => {
    const { g, c } = W.calTex.userData; const w = c.width, h = c.height;
    g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#D9534F"; g.fillRect(0, 0, w, 110);
    g.fillStyle = "#fff"; g.font = "900 46px Arial"; g.textAlign = "center"; g.fillText(month + " " + year, w / 2, 72);
    g.fillStyle = "#1B1A1F"; g.font = "900 210px Arial Black"; g.fillText(String(day), w / 2, 340);
    W.calTex.needsUpdate = true;
  };
  W.drawCal("NOV", 2, 2016);
  W.calendar = plane(0.5, 0.55, W.calTex, [0.0, 1.55, -2.48]); bed.add(W.calendar);
  bed.add(box(0.9, 0.06, 0.55, 0x6B4A35, [1.7, 0.75, -1.8]));
  W.bedLight = new THREE.PointLight(0xffe7c2, 0, 6, 1.6); W.bedLight.position.set(0, 2.3, 0); bed.add(W.bedLight);

  // ================= GARAGE (x=80) =================
  const gar = new THREE.Group(); gar.position.set(80, 0, 0); scene.add(gar); W.garage = gar;
  room(gar, 80, 7, 7.5, 2.8, 0xBFC3C7, 0x8E9196, { noFront: true });
  [[-2.2, 1.4, 2.6, 2.8], [3.4, 1.4, 0.2, 2.8], [1.2, 2.55, 4.2, 0.5]].forEach(([x, y, w2, h2]) => { const p = mesh(new THREE.PlaneGeometry(w2, h2), std(0xBFC3C7, { r: 0.95 }), [x, y, 3.75], [0, Math.PI, 0]); p.castShadow = false; gar.add(p); });
  gar.add(box(2.8, 0.9, 0.7, 0x7A5A40, [-1.2, 0.45, -3.3], null, { ink: true }));               // workbench
  gar.add(box(2.8, 1.2, 0.04, 0xC9A27A, [-1.2, 1.6, -3.72]));                                     // pegboard
  for (let i = 0; i < 6; i++) gar.add(box(0.05, 0.3, 0.04, [0x444, 0xC0392B, 0x555, 0x2980B9, 0x666, 0xE8B04A][i], [-2.3 + i * 0.4, 1.6, -3.68], [0, 0, 0.2]));
  W.duffel = mk(new THREE.CapsuleGeometry(0.2, 0.5, 8, 16), 0x2F4F3A, { p: [-1.2, 0.22, -3.25], r: [0, 0, Math.PI / 2] }); gar.add(W.duffel);
  W.duffel.add(mesh(new THREE.TorusGeometry(0.15, 0.02, 8, 20, Math.PI), std(0x1E2E24), [0.0, 0.2, 0], [0, 0, Math.PI / 2]));
  // hook + hanging gray jacket
  gar.add(box(0.06, 0.06, 0.12, 0x333333, [0.8, 1.9, -3.68]));
  W.hangJacket = new THREE.Group(); W.hangJacket.position.set(0.8, 1.42, -3.55); gar.add(W.hangJacket);
  [-1, 1].forEach(sd => W.hangJacket.add(mk(new THREE.BoxGeometry(0.22, 0.62, 0.1), 0x8D929B, { p: [0.12 * sd, -0.02, 0], r: [0, 0, -0.04 * sd] })));
  W.hangJacket.add(mk(new THREE.BoxGeometry(0.06, 0.6, 0.06), 0x2F3A4A, { p: [0, -0.02, -0.01], line: false }));
  W.hangJacket.add(mk(new THREE.BoxGeometry(0.5, 0.07, 0.11), 0x6F747D, { p: [0, -0.33, 0] }));
  [-1, 1].forEach(sd => W.hangJacket.add(mk(cap(0.055, 0.5), 0x8D929B, { p: [0.27 * sd, -0.05, -0.02], r: [0, 0, 0.08 * sd] })));
  [-1, 1].forEach(sd => W.hangJacket.add(mk(new THREE.BoxGeometry(0.14, 0.12, 0.06), 0x6F747D, { p: [0.08 * sd, 0.29, 0.03], r: [0.3, 0, 0.5 * sd] })));
  W.jacketTag = mk(new THREE.BoxGeometry(0.07, 0.1, 0.01), 0xffffff, { p: [-0.18, 0.12, 0.12], r: [0, 0, 0.2], line: 1.1 }); W.hangJacket.add(W.jacketTag);
  gar.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 4), std(0x333333), [0.66, 1.6, -3.43]));
  // wall clock
  W.clockTex = canvasTex(256, 256, () => {});
  W.drawClock = (hh, mm) => {
    const { g } = W.clockTex.userData; g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#1B1A1F"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = "#1B1A1F"; g.fillRect(128 + Math.sin(a) * 98 - 4, 128 - Math.cos(a) * 98 - 4, 8, 8); }
    const ha = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, ma = mm / 60 * Math.PI * 2;
    g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ha) * 58, 128 - Math.cos(ha) * 58); g.stroke();
    g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(ma) * 88, 128 - Math.cos(ma) * 88); g.stroke();
    g.fillStyle = "#D9534F"; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill();
    W.clockTex.needsUpdate = true;
  };
  W.drawClock(11, 41);
  W.clock = new THREE.Mesh(new THREE.CircleGeometry(0.28, 40), new THREE.MeshBasicMaterial({ map: W.clockTex })); W.clock.position.set(2.2, 2.05, -3.73); gar.add(W.clock);
  gar.add(mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 40), std(0x1B1A1F), [2.2, 2.05, -3.72]));
  // car facing the garage door (+z)
  const car = new THREE.Group(); car.position.set(1.2, 0, 0.3); gar.add(car); W.car = car;
  car.add(box(1.8, 0.6, 4.2, 0x2F6FA8, [0, 0.55, 0], null, { ink: true }));
  car.add(box(1.6, 0.5, 2.2, 0x2F6FA8, [0, 1.1, -0.3], null, { ink: true }));
  car.add(box(1.5, 0.42, 2.1, 0x9FC4E0, [0, 1.12, -0.3]));
  [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.3], [0.9, -1.3]].forEach(([x, z]) => car.add(mk(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 20), 0x1B1A1F, { p: [x, 0.32, z], r: [0, 0, Math.PI / 2] })));
  [-0.6, 0.6].forEach(x => car.add(mesh(new THREE.CircleGeometry(0.12, 16), new THREE.MeshBasicMaterial({ color: 0xFFF4C2 }), [x, 0.62, 2.11])));
  W.headlights = new THREE.SpotLight(0xfff0c0, 0, 12, 0.5, 0.5); W.headlights.position.set(1.2, 0.7, 2.6); W.headlights.target.position.set(1.2, 0.2, 8); gar.add(W.headlights); gar.add(W.headlights.target);
  // garage door (front wall replaced by a door that can rise)
  W.garageDoor = box(4.2, 2.3, 0.08, 0xE6E8EA, [1.2, 1.15, 3.7], null, { ink: true }); gar.add(W.garageDoor);
  for (let i = 1; i < 4; i++) W.garageDoor.add(box(4.2, 0.03, 0.1, 0xB8BCC0, [0, -1.15 + i * 0.575, 0]));
  W.bulb = new THREE.PointLight(0xffd59a, 0, 9, 1.4); W.bulb.position.set(0, 2.5, -0.5); gar.add(W.bulb);
  gar.add(mesh(sph(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: 0xFFE7B0 }), [0, 2.65, -0.5]));
  W.carKeys = new THREE.Group(); gar.add(W.carKeys);
  W.carKeys.add(mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 16), std(0xC0C6CC, { m: 0.6, r: 0.3 })));
  W.carKeys.add(mesh(new THREE.BoxGeometry(0.02, 0.06, 0.006), std(0xC0C6CC, { m: 0.6, r: 0.3 }), [0, -0.045, 0]));

  // ================= YARD + STREET (x=120) =================
  const yard = new THREE.Group(); yard.position.set(120, 0, 0); scene.add(yard); W.yard = yard;
  yard.add(mesh(new THREE.PlaneGeometry(36, 40), std(0x7DBA5A, { r: 0.95 }), [0, 0, 4], [-Math.PI / 2, 0, 0]));
  yard.add(mesh(new THREE.PlaneGeometry(36, 5), std(0x5C6066), [0, 0.01, 7.5], [-Math.PI / 2, 0, 0]));   // road
  yard.add(mesh(new THREE.PlaneGeometry(36, 1.6), std(0xC9C6C0), [0, 0.015, 4.4], [-Math.PI / 2, 0, 0])); // sidewalk
  for (let i = -5; i < 6; i++) yard.add(mesh(new THREE.PlaneGeometry(1.2, 0.12), std(0xF2E6A0), [i * 3, 0.02, 7.5], [-Math.PI / 2, 0, 0]));
  // our house exterior (behind the yard)
  yard.add(box(10, 3.2, 6, 0xE7D7BC, [0, 1.6, -7], null, { ink: true }));
  yard.add(mesh(new THREE.ConeGeometry(7.6, 2.2, 4), std(0x8A4B3A), [0, 4.3, -7], [0, Math.PI / 4, 0], [1, 1, 0.62]));
  [[-2.5, 1.8], [2.5, 1.8]].forEach(([x, y]) => { const wf = windowOn(yard, [x, y, -3.99], null, 1.2, 0.9, 0x9FC4E0); });
  // picket fence (some boards missing for the "fixing" beat)
  W.fenceMissing = [];
  for (let i = -14; i <= 14; i++) {
    const p = box(0.14, 1.1, 0.04, 0xF4F1EA, [i * 0.22, 0.55, -2.2], null, { ink: true });
    yard.add(p); if (i === 2 || i === 3) { p.visible = false; W.fenceMissing.push(p); }
  }
  yard.add(box(6.5, 0.07, 0.06, 0xF4F1EA, [0, 0.35, -2.23])); yard.add(box(6.5, 0.07, 0.06, 0xF4F1EA, [0, 0.85, -2.23]));
  W.board = box(0.14, 1.1, 0.04, 0xF4F1EA, [0.6, 0.55, -1.9], [0, 0, 0], { ink: true }); yard.add(W.board);
  // neighbour houses across the street + round trees
  [[-12, 0xD6E3EA], [-4, 0xF0D9B5], [5, 0xD9E8CF], [13, 0xE8CFC9]].forEach(([x, c]) => {
    yard.add(box(6, 2.8, 5, c, [x, 1.4, 14], null, { ink: true }));
    yard.add(mesh(new THREE.ConeGeometry(4.6, 1.8, 4), std(0x6B6F78), [x, 3.7, 14], [0, Math.PI / 4, 0], [1, 1, 0.78]));
  });
  [[-7, 3], [8, 2.6], [-15, 2], [17, 3.2]].forEach(([x, z]) => {
    yard.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.6, 8), std(0x6B4A35), [x, 0.8, z]));
    yard.add(mk(sph(1.0), 0x5E9E4A, { p: [x, 2.1, z], s: [1, 0.9, 1] }));
  });
  // Jordan's bike
  const bike = new THREE.Group(); yard.add(bike); W.bike = bike;
  W.wheels = [];
  [-0.5, 0.5].forEach(z => { const wh = mk(new THREE.TorusGeometry(0.3, 0.035, 8, 24), 0x1B1A1F, { p: [0, 0.33, z], r: [0, Math.PI / 2, 0] }); bike.add(wh); W.wheels.push(wh); });
  bike.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), std(0xE04A3A), [0, 0.55, 0], [Math.PI / 2, 0, 0]));
  bike.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), std(0xE04A3A), [0, 0.45, -0.25], [0.6, 0, 0]));
  bike.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), std(0xE04A3A), [0, 0.6, 0.45], [-0.2, 0, 0]));
  bike.add(box(0.5, 0.03, 0.03, 0x1B1A1F, [0, 0.85, 0.5]));
  bike.add(box(0.16, 0.05, 0.25, 0x1B1A1F, [0, 0.72, -0.25]));
  // hammer prop
  W.hammer = new THREE.Group(); scene.add(W.hammer);
  W.hammer.add(mk(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), 0xA0764F, { p: [0, -0.1, 0] }));
  W.hammer.add(mk(new THREE.BoxGeometry(0.12, 0.04, 0.04), 0x5A5E66, { p: [0, 0.06, 0] }));

  // ================= CLASSROOM (x=160) =================
  const cls = new THREE.Group(); cls.position.set(160, 0, 0); scene.add(cls); W.classroom = cls;
  room(cls, 160, 9, 8, 2.9, 0xF2E8C9, 0xB7A58C);
  cls.add(box(3.6, 1.3, 0.05, 0x2F5D50, [0, 1.6, -3.97], null, { ink: true }));
  cls.add(plane(3.4, 1.15, canvasTex(1024, 346, (g, w, h) => {
    g.fillStyle = "#2F5D50"; g.fillRect(0, 0, w, h); g.fillStyle = "#F4F1EA"; g.font = "700 64px Comic Sans MS, Arial"; g.fillText("Fractions!", 60, 100);
    g.font = "700 90px Arial"; g.fillText("1/2 + 1/4 = ?", 120, 240);
  }), [0, 1.6, -3.94]));
  windowOn(cls, [4.49, 1.6, -1], [0, -Math.PI / 2, 0], 2.2, 1.2, 0xBFE0F0);
  cls.add(box(1.6, 0.75, 0.7, 0x8A6A48, [-2.6, 0.38, -2.8], null, { ink: true }));   // teacher desk
  cls.add(mk(sph(0.08), 0xD9534F, { p: [-2.3, 0.82, -2.8] }));                        // apple
  W.desks = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const d = new THREE.Group(); d.position.set(-1.6 + c * 1.6, 0, -1.0 + r * 1.35); cls.add(d); W.desks.push(d);
    d.add(box(0.75, 0.05, 0.5, 0xD8B98E, [0, 0.55, 0], null, { ink: true }));
    d.add(box(0.06, 0.55, 0.06, 0x5A5E66, [0, 0.27, 0]));
    d.add(box(0.4, 0.04, 0.38, 0x3A7CC9, [0, 0.33, 0.45])); d.add(box(0.4, 0.4, 0.04, 0x3A7CC9, [0, 0.55, 0.64]));
  }
  W.quizTex = canvasTex(256, 320, () => {});
  W.drawQuiz = (score) => {
    const { g } = W.quizTex.userData; g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 320);
    g.strokeStyle = "#9EC5E8"; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(16, 70 + i * 30); g.lineTo(240, 70 + i * 30); g.stroke(); }
    g.fillStyle = "#1B1A1F"; g.font = "700 26px Arial"; g.fillText("Fractions Quiz", 30, 44);
    if (score) { g.fillStyle = "#D9534F"; g.font = "900 72px Arial Black"; g.fillText(score, 60, 200); g.fillStyle = "#E8B04A"; g.beginPath(); g.arc(200, 250, 26, 0, 7); g.fill(); }
    W.quizTex.needsUpdate = true;
  };
  W.drawQuiz("");
  W.quiz = plane(0.24, 0.3, W.quizTex, [0, 0.581, 0], [-Math.PI / 2, 0, 0]);
  W.desks[4].add(W.quiz);
  W.classLight = new THREE.PointLight(0xfff2dd, 0, 12, 1.4); W.classLight.position.set(0, 2.6, 0); cls.add(W.classLight);

  // ================= SMALL PROPS =================
  const stoneTex = canvasTex(128, 128, (g) => {
    g.fillStyle = "#8d9096"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#4a4d55"; g.lineWidth = 6; g.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.05) { const r = 3 + a * 2.8; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.stroke();
  });
  W.stone = new THREE.Group(); scene.add(W.stone);
  W.stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.5, emissive: 0x000000 });
  W.stone.add(new THREE.Mesh(sph(0.05, 24, 16), W.stoneMat)); W.stone.children[0].scale.set(1, 1.2, 0.4);
  W.stoneGlow = new THREE.PointLight(0xA9D8FF, 0, 3, 2); W.stone.add(W.stoneGlow);
  W.note = new THREE.Group(); scene.add(W.note);
  W.noteTex = canvasTex(512, 640, (g, w, h) => {
    g.fillStyle = "#FBF6E9"; g.fillRect(0, 0, w, h); g.strokeStyle = "#BFD2E6"; g.lineWidth = 3;
    for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(20, 80 + i * 46); g.lineTo(w - 20, 80 + i * 46); g.stroke(); }
    g.fillStyle = "#2A2A3A"; g.font = "italic 36px Georgia"; ["I have to go.", "One day you'll understand.", "Take care of your mom."].forEach((t, i) => g.fillText(t, 40, 120 + i * 92));
    g.fillStyle = "#1F2F5E"; g.font = "italic 700 38px Georgia"; g.fillText("Thank you for telling me, Max.", 30, 480);
  });
  W.note.add(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.25), new THREE.MeshStandardMaterial({ map: W.noteTex, roughness: 0.9, side: THREE.DoubleSide })));
  W.phone26 = box(0.075, 0.15, 0.008, 0x1A1A1E, [0, -50, 0]); scene.add(W.phone26);
  return W;
};
