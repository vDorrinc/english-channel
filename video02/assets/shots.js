// Shot list for Video 02 (times = voiceover cues, seconds).
const fy = (x1, z1, x2, z2) => Math.atan2(x2 - x1, z2 - z1);
const BX = 40, GX = 80, YX = 120, CX = 160, SX = 200;
const kidLieZ = -1.95 + 1.084, maxLieZ = -1.95 + 1.64;
const stairY = (z) => { if (z > 1.56) return 0; const i = Math.max(0, Math.min(8, Math.round((1.4 - z) / 0.32))); return 0.18 * (i + 1); };
// classroom seats (desk index -> seat x,z)
const seat = (i) => [CX - 1.6 + (i % 3) * 1.6, -1.0 + Math.floor(i / 3) * 1.35 + 0.45];
const classKids = (ex, extra = {}) => [0, 1, 2, 3, 6, 7].map((d, j) => { const [x, z] = seat(d); return [KIDS[j], x, z, Math.PI, "sit", ex, Object.assign({ seat: 0.35 }, extra)]; });
const camAt = (P, off, lookOff) => (lt) => { const h = headOf(P); return [h.clone().add(V(...off)), h.clone().add(V(...(lookOff || [0, 0, 0])))]; };

// ---------------- HOOK ----------------
shot(0, 2.52, { L: "bedmorn", f: V(BX, 0, 0), c: [BX - 1.6, 1.25, -1.62, BX - 1.6, 0.55, -1.98], c2: [BX - 1.6, 1.1, -1.7, BX - 1.6, 0.55, -1.98],
  who: [[KID, BX - 1.6, kidLieZ, 0, "lie", "wake", { y: 0.5 }]] });
shot(2.52, 6.99, { L: "bedmorn", f: V(BX, 0, 0), c: [BX - 0.2, 1.2, 0.9, BX - 1.6, 0.75, -1.6], c2: [BX - 0.5, 1.05, 0.4, BX - 1.6, 0.75, -1.6],
  who: [[KID, BX - 1.6, -1.75, 0, "sitbed", "worried", { seat: 0.48 }]] });
shot(6.99, 7.52, { L: "bedmorn", f: V(BX, 0, 0), cf: camFront(KID, 0.62, 0.12, 0.02),
  who: [[KID, BX - 1.6, -1.75, 0, "sitbed", "shock", { seat: 0.48 }]] });
// flashback: Max (19) falls asleep holding the stone (2026 room, night)
shot(7.52, 12.9, { L: "bednight", f: V(BX, 0, 0), c: [BX - 1.25, 1.55, -0.9, BX - 1.6, 0.6, -1.6], c2: [BX - 1.35, 1.35, -1.2, BX - 1.6, 0.6, -1.7],
  who: [[MAX, BX - 1.6, maxLieZ, 0, "lieStone", "closed", { y: 0.5 }]],
  fx: (lt) => { W.poster16.visible = false; W.poster26.visible = true; setCal("NOV", 1, 2026); },
  after: (lt) => { propToHand(W.stone, MAX, [0, 0.02, 0]); W.stoneMat.emissive.setHex(0x4a7ab0); W.stoneGlow.intensity = 1.2 + Math.sin(lt * 4) * 0.4; } });
shot(12.9, 15.55, { L: "bedmorn", f: V(BX, 0, 0), c: [BX - 1.6, 0.95, -1.95, BX - 1.6, 2.7, -1.2], c2: [BX - 1.6, 0.85, -1.95, BX - 1.55, 2.7, -1.0],
  who: [[KID, BX - 1.6, kidLieZ, 0, "lie", "", { y: 0.5 }]], fov: 50 });
shot(15.55, 17.9, { L: "bedmorn", f: V(BX, 0, 0), c: [BX - 0.4, 0.75, 0.6, BX - 1.6, 0.45, -0.6],
  who: [[KID, BX - 1.6, kidLieZ, 0, "lie", "", { y: 0.5 }]], fx: () => { W.blanket.visible = false; } });
shot(17.9, 19.25, { L: "bedmorn", f: V(BX, 0, 0), cf: (lt) => { const h = headOf(KID); return [h.clone().add(V(0.3, 0.02, 0.85)), h.clone().add(V(0, -0.12, 0.2))]; },
  who: [[KID, BX - 1.6, -1.75, 0, "sitbed", "shock", { seat: 0.48, fx: (P, lt) => pose(P, "hands", lt) }]] });
shot(19.25, 22.6, { L: "bedmorn", f: V(BX, 0, 0), c: [BX - 0.9, 1.45, -0.6, BX - 1.6, 1.55, -2.48], c2: [BX - 1.2, 1.5, -1.0, BX - 1.6, 1.6, -2.48],
  who: [[KID, BX - 1.6, -1.75, 0, "sitbed", "", { seat: 0.48 }]] });
shot(22.6, 26.27, { L: "bedmorn", f: V(BX, 0, 0), c: [BX + 0.3, 0.85, 0.9, BX - 1.0, 0.7, -1.1], c2: [BX + 0.1, 0.8, 0.6, BX - 1.0, 0.7, -1.1],
  who: [[KID, BX - 1.0, -1.1, -Math.PI / 2 + 0.6, "sit", "shock", { seat: 0.48 }]] });
shot(26.27, 31.31, { L: "bedmorn", f: V(BX, 0, 0), c: [BX - 0.4, 1.35, -1.0, BX, 1.55, -2.48], c2: [BX - 0.2, 1.45, -1.6, BX, 1.55, -2.48],
  who: [[KID, BX - 1.0, -1.1, -Math.PI / 2 + 0.6, "sit", "worried", { seat: 0.48 }]] });
shot(31.31, 33.42, { L: "bedmorn", f: V(BX, 0, 0), c: [BX + 1.2, 0.7, 1.3, BX, 0.8, -0.6], c2: [BX + 1.0, 0.7, 1.0, BX, 0.8, -0.6],
  who: [[KID, BX, -0.6, 0.5, "stand", "flat"]] });
// ---------------- MAX, 19 INSIDE A 9-YEAR-OLD ----------------
shot(33.42, 36.67, { L: "bedmorn", f: V(BX, 0, 0), c: [BX + 1.1, 1.0, 1.3, BX, 0.85, -0.6], c2: [BX + 0.7, 1.0, 1.1, BX, 0.85, -0.6],
  who: [[KID, BX, -0.6, 0.5, "stand", "smile"]] });
shot(36.67, 40.3, { L: "bedmorn", f: V(BX, 0, 0), c: [BX + 0.6, 0.25, 0.7, BX, 0.9, -0.6], c2: [BX + 0.5, 0.25, 0.55, BX, 0.95, -0.6], fov: 44,
  who: [[KID, BX, -0.6, 0.5, "stand", "flat"]] });
shot(40.3, 44.57, { L: "bedmorn", f: V(BX, 0, 0), cf: (lt) => { const e = wp(KID.armL.el); return [e.clone().add(V(-0.25, 0.15, 0.75)), e]; },
  who: [[KID, BX, -0.6, 0.5, "stand", "flat", { fx: (P) => { P.armL.sh.rotation.set(-0.4, 0.3, 0.6); P.armL.el.rotation.x = -1.4; P.head.rotation.set(0.35, -0.5, 0); } }]] });
// ---------------- DOWNSTAIRS ----------------
shot(44.57, 45.98, { L: "morning", f: V(2, 0, 0), c: [3.2, 1.3, 3.6, 5.4, 0.9, 0.3], c2: [3.4, 1.2, 3.4, 5.4, 0.7, 1.0], ease: "linear",
  who: [[KID, 5.45, 0, 0, "walk", "", { at: (lt) => { const z = lerp(-0.7, 1.9, lt / 1.41); return [5.45, z, stairY(z)]; } }]] });
shot(45.98, 48.58, { L: "morning", f: V(3, 0, 0), c: [3.2, 1.3, 1.8, 3.2, 1.2, -4.3], c2: [3.2, 1.3, 1.2, 3.2, 1.25, -4.3],
  who: [[KID, 4.6, 1.4, Math.PI + 0.5, "stand", "smile"]], fx: (lt) => setTV("cartoon", [Math.sin(lt * 2)]) });
shot(48.58, 51.0, { L: "morning", f: V(-3, 0, -2), c: [-1.7, 1.5, -2.4, -3.2, 1.35, -3.6],
  who: [[MOM, -3.2, -3.5, Math.PI - 0.7, "wash", "smile", { hy: -0.4 }]] });
shot(51.0, 53.25, { L: "morning", f: V(-3, 0, -2), cf: (lt) => { const s = wp(MOM.stone); return [s.clone().add(V(0.42, 0.08, -0.05)), s]; },
  who: [[MOM, -3.2, -3.4, Math.PI - 1.45, "stand", "smile"]] });
// Dad at the table (seen from behind first)
const dadTable = (ex, ps, o = {}) => [DAD, -3.45, -0.9, Math.PI / 2, ps || "phone", ex || "", Object.assign({ seat: 0.47 }, o)];
const kidDoor = (ex, ps, o) => [KID, 0.2, -0.6, -Math.PI / 2, ps || "stand", ex || "", o || {}];
const phoneInHand = () => { propToHand(W.dadPhone, DAD, [0, 0.03, 0]); };
shot(53.25, 58.72, { L: "morning", f: V(-2, 0, -1), c: [1.1, 1.4, -0.25, -3.3, 1.2, -0.9], c2: [0.85, 1.35, -0.32, -3.3, 1.2, -0.9],
  who: [dadTable("", "phone", { hx: 0.35 }), kidDoor("shock")], after: phoneInHand });
shot(58.72, 63.09, { L: "morning", f: V(-1, 0, -1), cf: camFront(KID, 0.60, -0.12, -0.02), who: [dadTable("", "phone", { hx: 0.35 }), kidDoor("worried")], after: phoneInHand });
shot(63.09, 65.9, { L: "morning", f: V(-1, 0, -1), cf: camFront(KID, 0.60, 0.12, 0.00), who: [dadTable("", "phone", { hx: 0.35 }), kidDoor("soft")], after: phoneInHand });
shot(65.9, 68.07, { L: "morning", f: V(-1.5, 0, -1), c: [-1.4, 2.3, 3.6, -1.6, 0.6, -0.8], c2: [-1.3, 2.2, 3.3, -1.6, 0.6, -0.8], who: [dadTable("", "phone", { hx: 0.35 }), kidDoor("flat")], after: phoneInHand });
shot(68.07, 69.37, { L: "morning", f: V(-2, 0, -1), c: [-4.5, 1.55, -1.25, 0.2, 0.9, -0.6], who: [dadTable("", "phone", { hx: (lt) => 0.35 - sm(lt / 0.6) * 0.45 }), kidDoor("flat")], after: phoneInHand });
shot(69.37, 71.69, { L: "morning", f: V(-2, 0, -1), c: [-4.4, 1.6, -1.35, 0.2, 0.9, -0.6], c2: [-4.3, 1.55, -1.3, 0.2, 0.9, -0.6], who: [dadTable("", "phone", { hx: -0.1, fx: (P, lt) => face(P, "talk", lt) }), kidDoor("soft")], after: phoneInHand });
shot(71.69, 74.33, { L: "morning", f: V(-1, 0, -1), cf: camFront(KID, 0.60, -0.12, -0.02), who: [dadTable("smile"), kidDoor("sad", "nod")], after: phoneInHand });
shot(74.33, 77.95, { L: "morning", f: V(-1, 0, -1), c: [-0.6, 1.2, 2.6, -0.9, 0.9, -0.6],
  who: [[DAD, 0, 0, 0, "walk", "smile", { at: (lt) => lt < 1.3 ? [lerp(-3.0, -0.35, lt / 1.3), -0.7] : [-0.35, -0.7], ry: (lt) => Math.PI / 2, fx: (P, lt) => { if (lt > 1.3) { resetP; pose(P, "ruffle", lt); P.legL.hip.rotation.x = P.legR.hip.rotation.x = 0; } } }],
        [KID, 0.2, -0.6, -Math.PI / 2, "stand", "soft", { hx: (lt) => lt > 1.3 ? 0.25 : 0 }]] });
shot(77.95, 80.91, { L: "morning", f: V(-2, 0, -1), c: [1.6, 1.0, 0.6, -3.0, 1.0, -0.8],
  who: [[DAD, 0, 0, 0, "walk", "", { at: (lt) => [lerp(-1.0, -5.4, lt / 2.96), lerp(-0.6, 0.5, lt / 2.96)], ry: () => -Math.PI / 2 - 0.25 }], [KID, 0.2, -0.6, -Math.PI / 2, "stand", "sad"]] });
// 2016 details
shot(80.91, 84.57, { L: "morning", f: V(-1, 0, -1), c: [1.4, 1.6, 3.4, -2.0, 1.0, -2.2], c2: [1.1, 1.5, 3.1, -2.4, 1.0, -2.4],
  who: [[KID, 0.0, 0.2, -2.3, "stand", "worried", { hy: (lt) => Math.sin(lt * 1.2) * 0.5 }], [MOM, -3.2, -3.5, Math.PI, "wash", "smile"]] });
shot(84.57, 86.43, { L: "morning", f: V(-2, 0, -1), c: [-2.2, 1.2, -0.5, -1.95, 0.8, -0.85], who: [[MOM, -3.2, -3.5, Math.PI, "wash", "smile"]], fx: () => { W.dadPhone.position.set(-2.0, 0.795, -0.85); } });
shot(86.43, 90.42, { L: "morning", f: V(-3, 0, -2), c: [-1.9, 1.45, -1.8, -3.25, 1.3, -3.6], c2: [-2.1, 1.4, -2.1, -3.25, 1.3, -3.6], who: [[MOM, -3.2, -3.5, Math.PI - 0.5, "wash", "grin", { hy: (lt) => Math.sin(lt * 3) * 0.25 }]] });
shot(90.42, 96.48, { L: "morning", f: V(-4, 0, -3), c: [-4.15, 1.3, -3.1, -4.42, 1.18, -3.9], c2: [-4.25, 1.25, -3.35, -4.42, 1.18, -3.9],
  who: [[MOM, -3.6, -3.4, Math.PI + 0.6, "point", "smile"]], fx: (lt) => setMW("0:" + String(30 - Math.min(29, Math.floor(lt * 2))).padStart(2, "0")) });
// ---------------- FOURTH GRADE ----------------
const [mxS, mzS] = seat(4), [jxS, jzS] = seat(5);
const kidDesk = (ps, ex, o) => [KID, mxS, mzS, Math.PI, ps || "sit", ex || "", Object.assign({ seat: 0.35 }, o || {})];
const jorDesk = (ps, ex, o) => [JOR, jxS, jzS, Math.PI, ps || "sit", ex || "", Object.assign({ seat: 0.35 }, o || {})];
shot(96.48, 100.06, { L: "cls", f: V(CX, 0, 0), c: [CX + 3.6, 2.1, 3.4, CX - 0.4, 0.7, -0.6], c2: [CX + 3.2, 2.0, 3.0, CX - 0.4, 0.7, -0.6],
  who: [...classKids(""), kidDesk("sit", "flat"), jorDesk("sit", "smile"), [LOP, CX - 2.0, -2.4, 0.2, "stand", "smile"]] });
shot(100.06, 102.7, { L: "cls", f: V(CX, 0, 0), c: [CX + 1.05, 0.5, mzS - 0.05, CX, 0.42, mzS], c2: [CX + 0.95, 0.48, mzS - 0.05, CX, 0.42, mzS],
  who: [...classKids(""), kidDesk("sit", "flat", { fx: (P) => { P.legL.hip.rotation.x = P.legR.hip.rotation.x = -1.9; P.legL.knee.rotation.x = P.legR.knee.rotation.x = 2.0; } })] });
shot(102.7, 104.72, { L: "cls", f: V(CX, 0, 0), cf: camFront(KID, 0.61, 0.12, 0.00), who: [...classKids(""), kidDesk("sit", "squint"), jorDesk()] });
shot(104.72, 108.95, { L: "cls", f: V(CX, 0, 0), c: [CX - 1.3, 1.3, 2.4, CX, 0.6, 0.3],
  who: [...classKids("worried"), kidDesk(lerp(0, 1, 0) || "sitwrite", "flat"), jorDesk("sitwrite", "worried"), [LOP, 0, 0, 0, "walk", "smile", { at: (lt) => [lerp(CX - 2.0, CX - 0.45, sm(lt / 1.6)), lerp(-2.2, -0.35, sm(lt / 1.6))], fx: (P, lt) => { if (lt > 1.6) { pose(P, "hold", lt); P.legL.hip.rotation.x = P.legR.hip.rotation.x = 0; } } }]],
  fx: (lt) => { setQuiz(lt > 3 ? "100" : ""); } });
shot(108.95, 114.06, { L: "cls", f: V(CX, 0, 0), cf: camFront(LOP, 0.65, -0.12, 0.02),
  who: [...classKids(""), kidDesk("sit", "flat"), jorDesk(), [LOP, CX - 0.2, -0.35, 0.1, "read", "shock", { hx: (lt) => Math.sin(lt * 2.2) > 0 ? 0.35 : -0.1 }]], fx: () => setQuiz("100") });
shot(114.06, 117.68, { L: "cls", f: V(CX, 0, 0), c: [CX + 2.2, 1.4, 2.8, CX - 1.2, 1.1, -1.6],
  who: [...classKids("smile"), kidDesk("sit", "flat"), jorDesk("sit", "smile"), [LOP, CX - 1.4, -2.3, 0.3, "point", "talk"]] });
shot(117.68, 124.09, { L: "cls", f: V(CX, 0, 0), cf: camFront(KID, 0.74, 0.12, 0.00), who: [...classKids(""), kidDesk("sit", "talk", { hx: -0.1 }), jorDesk()] });
shot(124.09, 124.49, { L: "cls", f: V(CX, 0, 0), c: [CX + 3.0, 1.6, -2.9, CX - 0.2, 0.6, 0.7], who: [...classKids("shock"), kidDesk("sit", "flat"), jorDesk("sit", "shock"), [LOP, CX - 1.4, -2.3, 0.3, "stand", "shock"]] });
shot(124.49, 128.61, { L: "cls", f: V(CX, 0, 0), c: [CX + 3.1, 1.55, -2.8, CX + 0.2, 0.6, 0.8], c2: [CX + 2.8, 1.5, -2.5, CX + 0.4, 0.5, 0.8], shake: 0.03,
  who: [...classKids("laugh", { fx: (P, lt) => pose(P, "laugh", lt) }), kidDesk("sit", "flat"), [JOR, jxS, jzS, Math.PI, "fall", "laugh", { seat: 0.35, at: (lt) => [jxS + sm(lt / 0.8) * 0.35, jzS, seatY(JOR, 0.35) - sm(lt / 0.8) * 0.25] }], [LOP, CX - 1.4, -2.3, 0.3, "stand", "gasp"]] });
shot(128.61, 134.22, { L: "cls", f: V(CX, 0, 0), cf: camFront(KID, 0.76, -0.12, 0.02), who: [...classKids("laugh"), kidDesk("sit", "closed", { fx: (P, lt) => pose(P, "facepalm", lt) })] });
// ---------------- BITCOIN AT THE FENCE ----------------
const dadFence = (ps, ex, o) => [DAD, YX + 0.55, -1.75, Math.PI, ps || "hammer", ex || "", o || {}];
const hammerInHand = () => { propToHand(W.hammer, DAD, [0, 0.05, 0]); W.hammer.rotation.x = DAD.armR.sh.rotation.x + 1.6; };
shot(134.22, 137.7, { L: "afternoon", f: V(YX, 0, 0), c: [YX + 3.2, 1.3, 2.4, YX + 0.6, 0.9, -1.6], c2: [YX + 2.9, 1.25, 2.1, YX + 0.6, 0.9, -1.6],
  who: [dadFence("hammer")], after: hammerInHand, fx: () => { W.fenceMissing[0].visible = true; } });
shot(137.7, 141.91, { L: "afternoon", f: V(YX, 0, 0), c: [YX + 4.4, 1.2, 2.6, YX + 1.4, 0.8, -0.6], c2: [YX + 4.0, 1.15, 2.2, YX + 1.2, 0.8, -0.8],
  who: [dadFence("hammer"), [KID, 0, 0, 0, "walk", "flat", { at: (lt) => [lerp(YX + 3.6, YX + 1.25, sm(lt / 3.6)), lerp(1.8, -0.75, sm(lt / 3.6))], ry: () => fy(YX + 3.6, 1.8, YX + 0.55, -1.75) }]], after: hammerInHand });
const kidFence = (ex, ps) => [KID, YX + 1.25, -0.75, fy(YX + 1.25, -0.75, YX + 0.55, -1.75), ps || "stand", ex || ""];
shot(141.91, 145.43, { L: "afternoon", f: V(YX, 0, 0), cf: camFront(KID, 0.70, 0.12, 0.05), who: [dadFence("stand", "", { ry: () => 0.6 }), kidFence("talk", "point")] });
shot(145.43, 152.66, { L: "afternoon", f: V(YX, 0, 0), cf: camFront(DAD, 1.10, -0.12, 0.00),
  who: [[DAD, YX + 0.55, -1.75, 0.6, "laugh", "laugh", { fx: (P, lt) => { if (lt > 1.0) face(P, "talk", lt); } }], kidFence("flat")], after: () => { W.hammer.position.set(YX + 0.2, 0.02, -1.5); W.hammer.rotation.z = Math.PI / 2; } });
shot(152.66, 156.32, { L: "afternoon", f: V(YX, 0, 0), cf: camFront(KID, 0.67, 0.12, 0.05), who: [[DAD, YX + 0.55, -1.75, 0.6, "stand", "smile"], kidFence("squint")], after: () => { W.hammer.position.set(YX + 0.2, 0.02, -1.5); W.hammer.rotation.z = Math.PI / 2; } });
shot(156.32, 160.62, { L: "afternoon", f: V(YX, 0, 0), c: [YX + 3.0, 1.0, 0.8, YX + 0.9, 0.8, -1.2], who: [[DAD, YX + 0.55, -1.75, 0.6, "laugh", "grin"], kidFence("flat")], after: () => { W.hammer.position.set(YX + 0.2, 0.02, -1.5); W.hammer.rotation.z = Math.PI / 2; } });
shot(160.62, 163.71, { L: "afternoon", f: V(YX, 0, 0), c: [YX + 2.4, 0.9, 0.3, YX + 0.9, 0.85, -1.25],
  who: [[DAD, YX + 0.55, -1.75, 0.6, "hold", "talk"], kidFence("flat", "hold")], after: (lt) => { const k = sm((lt - 1.0) / 0.8); const a = handOf(DAD), b = handOf(KID); W.hammer.position.copy(a.lerp(b, k)); W.hammer.rotation.x = 1.2; } });
shot(163.71, 166.7, { L: "afternoon", f: V(YX, 0, 0), cf: camFront(KID, 0.65, -0.12, 0.00), who: [dadFence("hammer"), kidFence("flat", "hold")], after: () => { propToHand(W.hammer, KID, [0, 0.03, 0]); W.hammer.rotation.x = 1.2; } });
shot(166.7, 169.52, { L: "afternoon", f: V(YX, 0, 0), cf: camFront(DAD, 0.78, 0.12, 0.10),
  who: [[DAD, YX + 0.55, -1.75, Math.PI, "stand", "worried", { hy: (lt) => -sm(lt / 0.8) * 1.0 }], kidFence("flat", "hold")], after: () => { propToHand(W.hammer, KID, [0, 0.03, 0]); W.hammer.rotation.x = 1.2; } });
// ---------------- JORDAN ----------------
const jordanBike = (x, ps, ex) => { W.bike.position.set(x - YX, 0, 4.4); W.bike.rotation.y = -Math.PI / 2; };
const jorOnBike = (atx, ps, ex, o) => [JOR, 0, 0, -Math.PI / 2, ps || "ride", ex || "talk", Object.assign({ at: (lt) => [atx(lt) + 0.05, 4.4, seatY(JOR, 0.74)] }, o || {})];
const kidCurb = (ex, ps, o) => [KID, YX + 1.4, 3.1, fy(YX + 1.4, 3.1, YX + 1.0, 4.4), ps || "stand", ex || "", o || {}];
const jx1 = (lt) => lerp(YX + 9, YX + 1.0, sm(lt / 4.5));
shot(169.52, 175.23, { L: "afternoon", f: V(YX, 0, 2), c: [YX + 3.6, 1.1, 1.0, YX + 3.0, 0.8, 4.4], c2: [YX + 3.0, 1.1, 1.4, YX + 1.3, 0.8, 4.4],
  who: [jorOnBike(jx1, "ride", "talk"), kidCurb("smile")], fx: (lt) => jordanBike(jx1(lt)), after: (lt) => { W.wheels.forEach(w => w.rotation.x = lt * 8); } });
shot(175.23, 182.34, { L: "afternoon", f: V(YX, 0, 2), cf: camFront(KID, 0.67, -0.12, 0.02), who: [jorOnBike(() => YX + 1.0, "rideStop", "talk"), kidCurb("sad")], fx: () => jordanBike(YX + 1.0) });
shot(182.34, 184.69, { L: "afternoon", f: V(YX, 0, 2), c: [YX - 1.4, 1.0, 1.8, YX + 1.2, 0.8, 3.8], who: [jorOnBike(() => YX + 1.0, "rideStop", "talk"), kidCurb("flat")], fx: () => jordanBike(YX + 1.0) });
shot(184.69, 192.31, { L: "afternoon", f: V(YX, 0, 2), cf: camFront(KID, 0.67, 0.12, 0.02), who: [jorOnBike(() => YX + 1.0, "rideStop", ""), kidCurb("talk")], fx: () => jordanBike(YX + 1.0) });
shot(192.31, 195.55, { L: "afternoon", f: V(YX, 0, 2), cf: camFront(JOR, 0.62, -0.12, 0.00), who: [jorOnBike(() => YX + 1.0, "rideStop", "talk", { hy: 0.6 }), kidCurb("flat")], fx: () => jordanBike(YX + 1.0) });
shot(195.55, 196.87, { L: "afternoon", f: V(YX, 0, 2), cf: camFront(KID, 0.67, 0.12, 0.02), who: [jorOnBike(() => YX + 1.0, "rideStop", ""), kidCurb("talk")], fx: () => jordanBike(YX + 1.0) });
shot(196.87, 197.69, { L: "afternoon", f: V(YX, 0, 2), cf: camFront(JOR, 0.62, -0.12, 0.00), who: [jorOnBike(() => YX + 1.0, "rideStop", "smile", { hy: 0.6 }), kidCurb("flat")], fx: () => jordanBike(YX + 1.0) });
const jx2 = (lt) => lerp(YX + 1.0, YX - 8, sm(lt / 3.8));
shot(197.69, 201.49, { L: "afternoon", f: V(YX, 0, 2), c: [YX + 2.6, 1.0, 1.6, YX + 1.4, 0.9, 3.1], c2: [YX + 2.3, 1.0, 1.4, YX + 1.4, 0.9, 3.1],
  who: [jorOnBike(jx2, "ride", ""), kidCurb("sad", "stand", { hy: (lt) => -sm(lt / 3) * 0.9 })], fx: (lt) => jordanBike(jx2(lt)), after: (lt) => { W.wheels.forEach(w => w.rotation.x = lt * 8); } });
// ---------------- THE BAG + THE GRAY JACKET ----------------
shot(201.49, 205.33, { L: "garage", f: V(GX, 0, 0), c: [GX - 2.9, 1.3, 2.6, GX - 1.5, 0.8, -0.8],
  who: [[KID, 0, 0, 0, "walk", "worried", { at: (lt) => [lerp(GX - 3.3, GX - 1.0, sm(lt / 3.2)), lerp(1.6, -1.6, sm(lt / 3.2))], ry: () => fy(GX - 3.3, 1.6, GX - 1.0, -1.6) }]] });
shot(205.33, 207.8, { L: "garage", f: V(GX, 0, -2), c: [GX - 2.3, 0.75, -1.3, GX - 1.2, 0.25, -2.65], c2: [GX - 2.0, 0.65, -1.6, GX - 1.2, 0.25, -2.65], who: [[KID, GX - 0.4, -1.5, Math.PI + 0.5, "stand", "worried", { hx: 0.4 }]] });
shot(207.8, 210.56, { L: "garage", f: V(GX, 0, -2), c: [GX - 1.3, 0.75, -1.85, GX - 1.2, 0.22, -2.65], who: [[KID, GX - 0.3, -1.4, Math.PI, "stand", "worried"]] });
shot(210.56, 215.17, { L: "garage", f: V(GX, 0, -2), c: [GX + 0.6, 1.45, -1.6, GX + 0.8, 1.4, -3.55], c2: [GX + 0.75, 1.42, -2.55, GX + 0.8, 1.38, -3.55] });
shot(215.17, 216.48, { L: "garage", f: V(GX, 0, -2), cf: camFront(KID, 0.61, 0.12, 0.02), who: [[KID, GX + 0.3, -2.3, Math.PI + 0.3, "stand", "shock"]] });
shot(216.48, 222.92, { L: "garage", f: V(GX, 0, -2), c: [GX + 0.75, 1.42, -2.75, GX + 0.8, 1.38, -3.55], c2: [GX + 0.78, 1.4, -2.95, GX + 0.8, 1.38, -3.55] });
shot(222.92, 227.31, { L: "garage", f: V(GX, 0, -2), c: [GX - 0.4, 1.1, -0.9, GX + 0.6, 1.0, -3.2], who: [[KID, GX + 0.3, -2.3, Math.PI + 0.3, "stand", "worried"]] });
shot(227.31, 230.66, { L: "garage", f: V(GX, 0, -2), cf: camFront(KID, 0.62, -0.12, 0.00), who: [[KID, GX + 0.3, -2.3, Math.PI + 0.3, "stand", "flat"]] });
// keys in the cereal box
shot(230.66, 236.21, { L: "evening", f: V(-2, 0, -2), c: [-1.45, 1.3, -3.55, -2.6, 1.08, -3.95], c2: [-1.6, 1.28, -3.6, -2.6, 1.08, -3.95],
  who: [[KID, -2.45, -3.3, Math.PI, "drop", "squint"]], after: (lt) => { const k = sm((lt - 2.2) / 1.0); W.carKeys.position.copy(handOf(KID).add(V(0, -0.02, 0))).lerp(V(-2.6, 1.15, -3.95), k); W.carKeys.rotation.z = lt; } });
shot(236.21, 241.85, { L: "evening", f: V(-3, 0, 0), c: [-1.4, 1.35, 1.9, -4.3, 1.2, 0.2], c2: [-1.6, 1.4, 1.5, -4.3, 1.4, 0.2],
  who: [[DAD, -4.4, 0.3, Math.PI / 2 - 0.4, "pocket", "flat"], [KID, -2.0, -2.0, fy(-2.0, -2.0, -4.4, 0.3), "stand", "shock"]], after: (lt) => { propToHand(W.carKeys, DAD, [0, 0.02, 0]); } });
shot(241.85, 247.73, { L: "evening", f: V(-2, 0, -2), cf: camFront(KID, 0.65, 0.12, 0.02), who: [[KID, -2.0, -2.0, fy(-2.0, -2.0, -4.4, 0.3), "stand", "flat"]] });
// Mom and the dream
shot(247.73, 252.4, { L: "evening", f: V(-3, 0, -2), c: [-1.4, 1.2, -1.6, -3.0, 1.0, -3.4], who: [[MOM, -3.2, -3.5, Math.PI, "wash", "soft"], [KID, -2.3, -2.6, fy(-2.3, -2.6, -3.2, -3.5), "stand", "talk"]] });
shot(252.4, 256.12, { L: "evening", f: V(-3, 0, -2), cf: camFront(MOM, 0.69, -0.12, 0.02), who: [[MOM, -3.2, -3.5, Math.PI - 0.4, "wash", "talk", { hy: 0.5 }], [KID, -2.3, -2.6, fy(-2.3, -2.6, -3.2, -3.5), "stand", "flat"]] });
shot(256.12, 261.87, { L: "evening", f: V(-3, 0, -2), c: [-2.0, 1.3, -2.0, -3.2, 1.25, -3.5], c2: [-2.2, 1.3, -2.3, -3.2, 1.25, -3.5], who: [[MOM, -3.2, -3.5, Math.PI - 0.4, "wash", "talk", { hy: 0.5 }], [KID, -2.3, -2.6, fy(-2.3, -2.6, -3.2, -3.5), "stand", "worried"]] });
shot(261.87, 265.85, { L: "evening", f: V(-3, 0, -2), cf: camFront(MOM, 0.68, 0.12, 0.00), who: [[MOM, -3.2, -3.5, Math.PI - 0.4, "wash", "talk", { hy: 0.5 }]] });
shot(265.85, 268.4, { L: "evening", f: V(-3, 0, -1), cf: camFront(KID, 0.65, -0.12, 0.00), who: [[KID, -3.45, -0.9, Math.PI / 2, "siteat", "shock", { seat: 0.47 }]] });
// ---------------- GAME SEVEN ----------------
const dadCouch = (ps, ex, o) => [DAD, 3.78, 0.95, Math.PI, ps || "sitcouch", ex || "", Object.assign({ seat: 0.5 }, o || {})];
const kidCouch = (ps, ex, o) => [KID, 2.62, 0.95, Math.PI, ps || "sitcouch", ex || "", Object.assign({ seat: 0.5 }, o || {})];
const popc = (on) => () => { W.popcorn.position.set(on ? 3.45 : 3.25, on ? 0.6 : 0.52, on ? 0.75 : 0.95); };
shot(268.4, 273.47, { L: "nighttv", f: V(3, 0, -1), c: [3.2, 1.6, 3.6, 3.2, 1.0, -2.5], c2: [3.2, 1.5, 3.0, 3.2, 1.1, -3.0], who: [dadCouch("sitcouch", "smile"), kidCouch()], fx: () => setTV("game", [6, 6, "9TH"]), after: popc(true) });
shot(273.47, 279.04, { L: "nighttv", f: V(3, 0, -1), c: [3.2, 1.25, -1.5, 3.2, 1.25, -4.3], c2: [3.2, 1.25, -2.2, 3.2, 1.25, -4.3], who: [dadCouch(), kidCouch()], fx: () => setTV("game", [6, 6, "9TH"]) });
shot(279.04, 284.69, { L: "nighttv", f: V(3, 0, -1), c: [4.9, 1.0, -1.2, 3.7, 1.0, 0.9], c2: [4.6, 1.0, -1.0, 3.7, 1.0, 0.9], who: [dadCouch("sitcouch", "smile", { fx: (P, lt) => { P.armR.sh.rotation.set(-1.1, 0, -0.3); P.armR.el.rotation.x = -1.4; } }), kidCouch()], fx: () => setTV("game", [6, 6, "9TH"]), after: popc(true) });
shot(284.69, 293.2, { L: "nighttv", f: V(3, 0, -1), cf: camFront(KID, 0.65, 0.12, 0.02), who: [dadCouch(), kidCouch("sitcouch", "talk", { hy: -0.35 })], fx: () => setTV("game", [6, 6, "9TH"]), after: popc(true) });
shot(293.2, 297.08, { L: "nighttv", f: V(3, 0, -1), cf: camFront(DAD, 0.70, -0.12, 0.02), who: [dadCouch("sitcouch", "talk", { hy: 0.35 }), kidCouch()], fx: () => setTV("game", [6, 6, "9TH"]), after: popc(true) });
shot(297.08, 300.24, { L: "nighttv", f: V(3, 0, -1), c: [2.0, 1.3, 2.6, 3.4, 1.1, -3.2], who: [dadCouch("sitcouch", "flat"), kidCouch()], fx: () => setTV("game", [6, 6, "END 9"]), after: popc(true) });
shot(300.24, 303.49, { L: "nighttv", f: V(3, 0, -1), c: [3.2, 1.25, -2.0, 3.2, 1.25, -4.3], who: [dadCouch(), kidCouch()], fx: () => setTV("game", [6, 6, "10TH"], "RAIN DELAY") });
shot(303.49, 306.73, { L: "nighttv", f: V(3, 0, -1), c: [4.8, 0.9, -0.6, 3.6, 0.7, 0.9], who: [dadCouch("sitcouch", "worried", { fx: (P, lt) => { P.armR.sh.rotation.set(-0.6 + sm(lt / 1.2) * 0.2, 0, -0.2); P.armR.el.rotation.x = -0.8; } }), kidCouch()], fx: () => setTV("game", [6, 6, "10TH"], "RAIN DELAY"), after: (lt) => { W.popcorn.position.set(3.45, lerp(0.6, 0.53, sm(lt / 1.2)), lerp(0.75, 1.0, sm(lt / 1.2))); } });
shot(306.73, 312.07, { L: "nighttv", f: V(3, 0, -1), c: [3.2, 1.25, -2.4, 3.2, 1.25, -4.3], c2: [3.2, 1.25, -2.9, 3.2, 1.25, -4.3], who: [dadCouch(), kidCouch()], fx: () => setTV("game", [8, 7, "FINAL"], "8 - 7") });
shot(312.07, 316.13, { L: "nighttv", f: V(3, 0, -1), cf: camFront(DAD, 0.61, 0.12, 0.02), who: [dadCouch("sitcouch", "shock", { hy: 0.55 }), kidCouch()], fx: () => setTV("game", [8, 7, "FINAL"], "8 - 7") });
// ---------------- 11:40, THE GARAGE ----------------
const doorUp = (k) => { W.garageDoor.position.y = lerp(1.15, 3.6, k); };
const bagOnDad = () => { W.duffel.position.copy(wp(DADG.armL.wr)).add(V(0, -0.1, 0)); };
shot(316.13, 319.01, { L: "garage", f: V(GX, 0, 0), c: [GX + 2.0, 1.95, -2.6, GX + 2.2, 2.05, -3.73], c2: [GX + 2.1, 2.0, -3.0, GX + 2.2, 2.05, -3.73], fx: () => setClock(11, 41) });
shot(319.01, 322.32, { L: "garage", f: V(GX, 0, 0), c: [GX - 2.8, 1.4, 2.8, GX, 1.0, 0], fx: (lt) => { setClock(11, 41); doorUp(sm(lt / 3)); },
  who: [[DADG, 0, 0, 0, "walk", "flat", { at: (lt) => [lerp(GX - 3.0, GX + 0.05, sm(lt / 3.3)), lerp(-1.2, -0.2, sm(lt / 3.3))], ry: () => fy(GX - 3, -1.2, GX, 0), fx: (P) => { P.armL.sh.rotation.set(-0.15, 0, 0.35); } }]], after: bagOnDad });
shot(322.32, 325.84, { L: "garageout", f: V(GX, 0, 2), c: [GX + 3.4, 1.0, 5.6, GX + 1.2, 0.7, 3.6], fx: () => { doorUp(1); setClock(11, 43); },
  who: [[KIDPJ, 0, 0, 0, "run", "worried", { at: (lt) => [lerp(GX - 1.2, GX + 1.2, sm(lt / 2.6)), lerp(1.8, 4.4, sm(lt / 2.6))], ry: (lt) => lt < 2.4 ? fy(GX - 1.2, 1.8, GX + 1.2, 4.4) : Math.PI, fx: (P, lt) => { if (lt > 2.6) { P.legL.hip.rotation.x = P.legR.hip.rotation.x = 0; P.legL.knee.rotation.x = P.legR.knee.rotation.x = 0; P.armL.sh.rotation.set(-0.2, 0, 0.9); P.armR.sh.rotation.set(-0.2, 0, -0.9); } } }],
        [DADG, GX + 0.1, -0.1, fy(GX, 0, GX + 1.2, 4.4), "stand", "worried"]], after: bagOnDad });
const kidDrive = (ex, ps) => [KIDPJ, GX + 1.2, 4.45, Math.PI, ps || "stand", ex || ""];
const dadKneel = (ps, ex, o) => [DADG, GX + 1.2, 3.65, 0, ps || "kneel", ex || "", o || {}];
shot(325.84, 326.79, { L: "garageout", f: V(GX, 0, 3), cf: camFront(KIDPJ, 0.63, -0.12, 0.02), who: [kidDrive("talk"), [DADG, GX + 1.2, 2.9, 0, "stand", "worried"]], fx: () => doorUp(1) });
shot(326.79, 329.81, { L: "garageout", f: V(GX, 0, 3), c: [GX - 2.3, 1.1, 4.05, GX + 1.2, 0.8, 4.05], fx: () => doorUp(1),
  who: [kidDrive("worried"), [DADG, GX + 1.2, 0, 0, "kneel", "soft", { at: (lt) => [GX + 1.2, lerp(2.9, 3.65, sm(lt / 1.0))], fx: (P, lt) => { if (lt < 1.0) { P.max.position.y *= sm(lt / 1.0); } } }]] });
shot(329.81, 332.87, { L: "garageout", f: V(GX, 0, 3), cf: camFront(DADG, 0.89, 0.12, 0.05), who: [kidDrive("worried"), dadKneel("kneel", "talk")], fx: () => doorUp(1) });
// the truth
const truth = [[332.87, 336.01, "kid"], [336.01, 340.96, "two"], [340.96, 344.33, "dad"], [344.33, 348.77, "kid"], [348.77, 351.45, "two2"], [351.45, 355.76, "dad"], [355.76, 359.29, "two"]];
truth.forEach(([a, b, m]) => {
  const cams = {
    kid: { cf: camFront(KIDPJ, 0.60, -0.12, 0.03) },
    dad: { cf: camFront(DADG, 0.82, 0.12, 0.05) },
    two: { c: [GX - 2.3, 1.1, 4.05, GX + 1.2, 0.8, 4.05], c2: [GX - 2.0, 1.05, 4.05, GX + 1.2, 0.8, 4.05] },
    two2: { c: [GX + 3.4, 1.15, 4.4, GX + 1.2, 0.75, 4.0], c2: [GX + 3.1, 1.1, 4.3, GX + 1.2, 0.75, 4.0] },
  }[m];
  shot(a, b, Object.assign({ L: "garageout", f: V(GX, 0, 3), who: [kidDrive(m === "kid" || m === "two" || m === "two2" ? "talk" : "sad"), dadKneel("kneel", m === "dad" ? "worried" : "soft")], fx: () => doorUp(1) }, cams));
});
shot(359.29, 368.07, { L: "garageout", f: V(GX, 0, 3), cf: camFront(DADG, 0.82, -0.12, 0.05), who: [kidDrive("flat"), dadKneel("kneel", "talk", { hx: 0.15 })], fx: () => doorUp(1) });
shot(368.07, 375.17, { L: "garageout", f: V(GX, 0, 3), cf: camFront(DADG, 0.95, 0.35, 0.05), who: [kidDrive("flat"), dadKneel("kneel", "worried", { fx: (P, lt) => pose(P, "sleeve", lt) })], fx: () => doorUp(1) });
shot(375.17, 379.35, { L: "garageout", f: V(GX, 0, 3), cf: camFront(DADG, 0.82, 0.12, 0.05), who: [kidDrive("flat"), dadKneel("kneel", "talk")], fx: () => doorUp(1) });
shot(379.35, 383.77, { L: "garageout", f: V(GX, 0, 3), cf: camFront(DADG, 0.81, -0.12, 0.06), who: [kidDrive("flat"), dadKneel("kneel", "talk")], fx: () => doorUp(1) });
const stoneInKid = () => { const h = handOf(KIDPJ); W.stone.position.copy(h).add(V(0, 0.02, -0.06)); };
shot(383.77, 387.98, { L: "garageout", f: V(GX, 0, 3), cf: (lt) => { const h = handOf(KIDPJ); return [h.clone().add(V(0.45, 0.3, 0.05)), h]; },
  who: [[KIDPJ, GX + 1.2, 4.45, Math.PI, "stand", "gasp", { fx: (P) => { P.armR.sh.rotation.set(-1.1, 0, -0.1); P.armR.el.rotation.x = -0.4; } }], dadKneel("kneel", "soft")], fx: () => doorUp(1), after: stoneInKid });
shot(387.98, 392.83, { L: "garageout", f: V(GX, 0, 3), c: [GX + 2.2, 1.0, 4.2, GX + 1.2, 0.8, 4.05],
  who: [[KIDPJ, GX + 1.2, 4.45, Math.PI, "stand", "soft", { fx: (P) => { P.armR.sh.rotation.set(-1.1, 0, -0.1); P.armR.el.rotation.x = -0.4; } }], dadKneel("kneelHand", "talk")], fx: () => doorUp(1), after: stoneInKid });
shot(392.83, 396.56, { L: "garageout", f: V(GX, 0, 3), c: [GX + 2.6, 1.1, 2.6, GX + 1.2, 0.8, 4.0], c2: [GX + 2.2, 1.1, 5.4, GX + 1.2, 0.8, 4.0],
  who: [[KIDPJ, GX + 1.2, 4.2, Math.PI, "hug", "closed"], [DADG, GX + 1.2, 3.85, 0, "kneelHug", "closed"]], fx: () => doorUp(1) });
shot(396.56, 399.23, { L: "garage", f: V(GX, 0, 0), c: [GX + 2.05, 1.98, -2.9, GX + 2.2, 2.05, -3.73], c2: [GX + 2.15, 2.02, -3.2, GX + 2.2, 2.05, -3.73], fx: () => setClock(11, 59) });
shot(399.23, 405.04, { L: "garageout", f: V(GX, 0, 3), c: [GX + 2.6, 1.2, 5.3, GX + 1.2, 0.8, 4.0], c2: [GX + 2.3, 1.1, 5.0, GX + 1.2, 0.8, 4.0],
  who: [[KIDPJ, GX + 1.2, 4.2, Math.PI, "hug", "closed"], [DADG, GX + 1.2, 3.85, 0, "kneelHug", "closed"]], fx: () => doorUp(1),
  after: (lt) => { W.stone.position.copy(wp(KIDPJ.armR.wr)).add(V(0, -0.05, 0)); W.stoneMat.emissive.setHex(0x6aa8ff); W.stoneGlow.intensity = 1 + lt * 1.4; } });
// ---------------- 2026 ----------------
const b26 = () => { W.poster16.visible = false; W.poster26.visible = true; setCal("NOV", 3, 2026); };
shot(405.04, 409.63, { L: "bedmorn", f: V(BX, 0, 0), c: [BX - 0.3, 1.1, 0.7, BX - 1.6, 0.85, -1.2], c2: [BX - 0.5, 1.05, 0.4, BX - 1.6, 0.85, -1.2], fx: b26,
  who: [[MAX, BX - 1.6, -1.95, 0, "sitbed", "shock", { seat: 0.48, fx: (P, lt) => { if (lt > 2.6) pose(P, "hands", lt); } }]] });
shot(409.63, 411.27, { L: "morning", f: V(4, 0, 0), c: [3.0, 1.4, 3.6, 5.4, 1.0, 0.4], ease: "linear",
  who: [[MAX, 5.45, 0, 0, "run", "worried", { at: (lt) => { const z = lerp(-1.0, 2.0, lt / 1.64); return [5.45, z, stairY(z)]; } }]] });
shot(411.27, 415.23, { L: "morning", f: V(-3, 0, -2), fov: 52, c: [-0.5, 1.6, -4.1, -2.25, 1.15, -2.65],
  who: [[MOM26, -3.0, -3.55, Math.PI - 0.3, "hold", "flat"], [MAX, -1.4, -1.8, fy(-1.4, -1.8, -3.0, -3.55), "stand", "talk"]], fx: () => { W.mug.visible = false; } });
shot(415.23, 422.07, { L: "morning", f: V(-3, 0, -2), cf: camFront(MOM26, 0.71, 0.12, 0.00),
  who: [[MOM26, -3.0, -3.55, Math.PI - 1.0, "hold", "sad", { fx: (P, lt) => { if (lt > 3.9) face(P, "talk", lt); } }], [MAX, -1.4, -1.8, fy(-1.4, -1.8, -3.0, -3.55), "stand", "flat"]] });
shot(422.07, 423.35, { L: "morning", f: V(-2, 0, -2), cf: camFront(MAX, 0.65, -0.12, 0.02), who: [[MAX, -1.4, -1.8, fy(-1.4, -1.8, -3.0, -3.55), "stand", "sad"]] });
shot(423.35, 426.06, { L: "morning", f: V(4, 0, -3), c: [3.0, 1.6, -1.6, 4.7, 1.6, -4.1],
  who: [[MAX, 4.7, -3.45, Math.PI, "shoebox", "flat"]], fx: () => { W.closetDoor.rotation.y = 1.9; }, after: (lt) => { const k = sm(lt / 1.6); W.shoebox.position.set(4.7, lerp(1.9, 1.32, k), lerp(-4.25, -3.75, k)); } });
const holdNote = () => { const a = wp(MAX.armL.wr), b = wp(MAX.armR.wr); W.note.position.copy(a.add(b).multiplyScalar(0.5)).add(V(0, 0.04, 0.02)); W.note.rotation.set(-0.5, Math.PI, 0); };
shot(426.06, 432.35, { L: "morning", f: V(4, 0, -3), c: [4.6, 1.9, -3.6, 4.0, 1.15, -2.75], c2: [4.55, 1.85, -3.5, 4.0, 1.15, -2.75],
  who: [[MAX, 4.0, -3.2, 0, "read", "sad"]], fx: () => { W.closetDoor.rotation.y = 1.9; W.shoebox.position.set(4.6, 1.9, -4.25); W.shoeLid.position.set(0.25, 0.0, 0.2); }, after: holdNote });
shot(432.35, 440.35, { L: "morning", f: V(4, 0, -3), c: [4.55, 1.85, -3.55, 4.0, 1.13, -2.78], c2: [4.5, 1.8, -3.45, 4.0, 1.13, -2.78], who: [[MAX, 4.0, -3.2, 0, "read", "sad"]], after: holdNote });
shot(440.35, 446.09, { L: "morning", f: V(4, 0, -3), cf: (lt) => { const h = headOf(MAX); return [h.clone().add(V(0.05 - lt * 0.01, 0.03, 0.75 - lt * 0.05)), h.clone().add(V(0, -0.04, 0))]; }, who: [[MAX, 4.0, -3.2, 0, "read", "shock", { hx: 0.15 }]], after: holdNote });
shot(446.09, 456.27, { L: "morning", f: V(4, 0, -3), c: [2.3, 1.3, -1.1, 4.0, 1.4, -3.2], c2: [2.6, 1.35, -1.6, 4.0, 1.45, -3.2], who: [[MAX, 4.0, -3.2, 0.5, "read", "worried", { hx: -0.1 }]], after: holdNote });
shot(456.27, 460.34, { L: "morning", f: V(4, 0, -3), cf: camFront(MAX, 0.67, 0.12, 0.02), who: [[MAX, 4.0, -3.2, 0.3, "stand", "soft"]] });
shot(460.34, 464.77, { L: "morning", f: V(4, 0, -3), c: [5.2, 1.4, -1.6, 4.0, 1.3, -3.2], who: [[MAX, 4.0, -3.2, 0.3, "phone", "shock"]], after: () => { propToHand(W.phone26, MAX, [0, 0.05, 0]); } });
// ---------------- END SCREEN ----------------
shot(464.77, 477.3, { L: "studio", f: V(SX, 0, 0), c: [SX - 0.9, 1.1, 3.4, SX - 1.25, 1.0, 0], c2: [SX - 0.8, 1.1, 3.1, SX - 1.15, 1.0, 0],
  who: [[MAX, SX, 0, -0.35, "stand", "smile", { fx: (P, lt) => { if (lt > 7.3) pose(P, "wave", lt); } }]] });
