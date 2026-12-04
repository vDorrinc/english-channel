      // ================= SECOND HALF (parts 5–8) =================
      const W2 = buildWorld2(THREE, scene, M, W);
      W2.makeMud(M);
      Object.assign(L, {
        cave: { bg: 0x050302, fog: [0x050302, 0.05], hemi: [0x4a3424, 0x050302, 0.28], sun: [0xffa040, 0.25, [1, 5, 3]], rim: [0x553322, 0.25], fire: 0, stars: 0 },
        evening: { bg: 0x3e3456, fog: [0x3e3456, 0.02], hemi: [0xffb070, 0x201828, 0.45], sun: [0xff7a40, 0.7, [-6, 1, -2]], rim: [0x7f8fff, 0.6], fire: 0, stars: 0.6 },
      });
      const CW = W2.CAMP;
      const CL = (x, y, z) => [CW.x + x, y, CW.z + z];
      const toLocal = (wx, wz) => [wx - CW.x, wz - CW.z];
      const P = W2.people;
      const base = new Map([
        [W2.girl, [1.0, 0.9]], [W2.mother, [1.7, 0.3]], [W2.brother, [-0.9, 1.4]], [W2.elder, [0.2, -1.3]],
        [W2.hunters[0], [2.4, -1.7]], [W2.hunters[1], [-2.5, -0.5]], [W2.hunters[2], [-1.7, -2.2]],
        [W2.extras[0], [-2.9, 1.9]], [W2.extras[1], [3.1, 0.6]], [W2.extras[2], [-0.3, 2.5]],
      ]);
      const MAXC = [5.0, 4.0];
      const faceYaw = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz);
      function resetPeople() {
        P.forEach(p => {
          const b = base.get(p); p.g.visible = true; p.g.position.set(b[0], 0, b[1]); p.g.rotation.set(0, faceYaw(b[0], b[1], 0, 0), 0);
          [[p.armL, -1], [p.armR, 1]].forEach(([a, s]) => { a.sh.rotation.set(0, 0, 0.12 * s); a.el.rotation.set(-0.1, 0, 0); });
          [p.legL, p.legR].forEach(l => { l.hip.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); });
          p.head.rotation.set(0, 0, 0); p.eyes.scale.set(1, 1, 1); p.mouth.visible = true; p.mouth.scale.set(1, 1, 1); p.mouthO.visible = false; p.tongue.visible = false;
        });
        W2.spears.forEach(s => s.visible = true);
        W2.flame.visible = true; W2.fireLight.intensity = 0; W2.flame.scale.set(1, 1, 1);
        W2.beam.material.opacity = 0; W2.spot.intensity = 0;
        if (W2.torch.parent !== scene) scene.add(W2.torch); W2.torch.position.copy(HIDE); W2.torchLight.intensity = 0;
        [W2.stoneBlank, W2.stoneCarved, W2.flint, W2.berries].forEach(o => { if (o.parent !== scene) scene.add(o); o.position.copy(HIDE); o.rotation.set(0, 0, 0); });
        W2.mud.forEach(m => m.visible = false);
      }
      const lookAtMax = (p) => { const b = p.g.position; p.g.rotation.y = faceYaw(b.x, b.z, MAXC[0], MAXC[1]); };
      function ppose(p, name, lt = 0) {
        const A = p.armL, B = p.armR, h = p.h;
        const sit = () => { [p.legL, p.legR].forEach(l => { l.hip.rotation.x = -1.45; l.knee.rotation.x = 1.35; }); p.g.position.y -= 0.55 * h; };
        switch (name) {
          case "gasp": p.mouth.visible = false; p.mouthO.visible = true; p.eyes.scale.set(1.15, 1.25, 1); A.sh.rotation.x = -0.5; B.sh.rotation.x = -0.5; A.el.rotation.x = -1.2; B.el.rotation.x = -1.2; break;
          case "point": B.sh.rotation.set(-1.5, 0, 0.1); B.el.rotation.x = 0; break;
          case "pointUp": B.sh.rotation.set(-2.2, 0, 0.1); B.el.rotation.x = 0; break;
          case "reach": B.sh.rotation.set(-1.1, 0, -0.1); B.el.rotation.x = -0.3; break;
          case "hide": [p.legL, p.legR].forEach(l => { l.hip.rotation.x = -0.7; l.knee.rotation.x = 1.2; }); p.g.position.y -= 0.1 * h; A.sh.rotation.x = -1.0; B.sh.rotation.x = -1.0; break;
          case "sitWork": sit(); { const o = Math.sin(lt * 9) * 0.25; A.sh.rotation.set(-1.0, 0, 0.15); B.sh.rotation.set(-1.0 + o, 0, -0.15); A.el.rotation.x = -0.8; B.el.rotation.x = -0.8 - o; p.head.rotation.x = 0.4; } break;
          case "sit": sit(); A.sh.rotation.x = -0.4; B.sh.rotation.x = -0.4; A.el.rotation.x = -0.7; B.el.rotation.x = -0.7; break;
          case "fall": p.g.rotation.x = -Math.PI / 2; p.g.position.y += 0.17 * h; A.sh.rotation.z = -1.2; B.sh.rotation.z = 1.2; p.mouth.visible = false; p.mouthO.visible = true; p.tongue.visible = true; p.eyes.scale.y = 0.15; break;
          case "cheer": { const w = Math.sin(lt * 9); A.sh.rotation.set(-2.9 + w * 0.15, 0, -0.3); B.sh.rotation.set(-2.9 - w * 0.15, 0, 0.3); A.el.rotation.x = -0.3; B.el.rotation.x = -0.3; p.g.position.y += Math.max(0, Math.sin(lt * 8 + h * 9)) * 0.08; p.mouth.scale.set(1.4, 1.4, 1); break; }
          case "run": { const w = lt * 11, s = Math.sin(w); p.legL.hip.rotation.x = 0.85 * s; p.legR.hip.rotation.x = -0.85 * s; p.legL.knee.rotation.x = Math.max(0, Math.sin(w - 1.2)); p.legR.knee.rotation.x = Math.max(0, -Math.sin(w - 1.2)); A.sh.rotation.x = -0.8 * s; B.sh.rotation.x = 0.8 * s; A.el.rotation.x = -1.3; B.el.rotation.x = -1.3; p.g.rotation.x = 0.15; break; }
          case "lift": A.sh.rotation.set(-2.8, 0, 0.25); B.sh.rotation.set(-2.8, 0, -0.25); A.el.rotation.x = -0.6; B.el.rotation.x = -0.6; p.mouth.scale.set(1.4, 1.4, 1); break;
          case "nod": p.head.rotation.x = 0.18 + Math.sin(lt * 2.2) * 0.15; p.mouth.scale.set(1.1, 0.8, 1); break;
          case "grab": B.sh.rotation.set(-1.2, 0, -0.25); B.el.rotation.x = -0.5; A.sh.rotation.set(-0.9, 0, 0.2); A.el.rotation.x = -0.8; p.mouth.scale.set(1.3, 1.3, 1); break;
          case "spear": B.sh.rotation.set(-0.9, 0, 0.15); B.el.rotation.x = -1.2; break;
          case "scared": p.mouth.visible = false; p.mouthO.visible = true; p.eyes.scale.set(1.2, 1.3, 1); A.sh.rotation.set(-1.4, 0, 0.3); B.sh.rotation.set(-1.4, 0, -0.3); A.el.rotation.x = -1.6; B.el.rotation.x = -1.6; break;
          case "smile": p.mouth.scale.set(1.3, 1.3, 1); break;
        }
      }
      function maxPose2(name, lt) {
        const A = M.armL, B = M.armR;
        switch (name) {
          case "handsUp": A.sh.rotation.set(-2.5, 0, -0.35); B.sh.rotation.set(-2.5, 0, 0.35); A.el.rotation.x = -0.35; B.el.rotation.x = -0.35; return true;
          case "flashlight": A.sh.rotation.set(-0.4, 0, -0.2); B.sh.rotation.set(-1.45, 0, 0.05); B.el.rotation.set(-0.15, 0, 0); B.wr.add(W.phone); W.phone.position.set(0, -0.12, 0.02); W.phone.rotation.set(Math.PI / 2, Math.PI, 0); return true;
          case "pointSelf": B.sh.rotation.set(-0.6, 0, -0.45); B.el.rotation.set(-2.0, 0, 0); return true;
          case "shrug": A.sh.rotation.set(-0.3, 0, -0.55); B.sh.rotation.set(-0.3, 0, 0.55); A.el.rotation.set(-1.4, 0, 0); B.el.rotation.set(-1.4, 0, 0); M.head.rotation.z = 0.12; return true;
          case "eat": B.sh.rotation.set(-1.25, 0, -0.55); B.el.rotation.set(-2.05 * sm(lt / 1.2), 0, 0); return true;
          case "cheer": { const w = Math.sin(lt * 9); A.sh.rotation.set(-2.9 + w * 0.15, 0, -0.3); B.sh.rotation.set(-2.9 - w * 0.15, 0, 0.3); A.el.rotation.x = -0.3; B.el.rotation.x = -0.3; return true; }
          case "lifted": sitLegs(); M.max.position.y += 1.15 + Math.sin(lt * 8) * 0.05; A.sh.rotation.set(-2.9, 0, -0.3); B.sh.rotation.set(-2.9, 0, 0.3); A.el.rotation.x = -0.3; B.el.rotation.x = -0.3; return true;
          case "sitFire": sitLegs(); A.sh.rotation.set(-0.5, 0, -0.2); B.sh.rotation.set(-0.7, 0, 0.1); A.el.rotation.x = -0.9; B.el.rotation.x = -1.2; return true;
          case "sitUp": sitLegs(); A.sh.rotation.set(-0.3, 0, -0.25); B.sh.rotation.set(-1.0, 0, 0.1); B.el.rotation.set(-0.9, 0, 0); return true;
          case "lookDown": M.head.rotation.x = 0.65; return true;
          case "think": B.sh.rotation.set(-0.95, 0, -0.35); B.el.rotation.set(-2.2, 0, 0); A.sh.rotation.set(-0.5, 0, 0.45); A.el.rotation.set(-1.5, 0, 0); return true;
          case "wave": B.sh.rotation.set(0.15, 0, 0.85); B.el.rotation.set(0, 0, 2.05 + Math.sin(lt * 7) * 0.25); return true;
        }
        return false;
      }
      const stoneIn = (obj, hand, p, r) => { hand.add(obj); obj.position.set(...p); if (r) obj.rotation.set(...r); };
      const fireOn = (k = 1) => { W2.fireLight.intensity = 3 * k; W2.flame.scale.set(1, Math.max(0.05, k), 1); };
      const flick = (t) => 0.85 + Math.sin(t * 17) * 0.1 + Math.sin(t * 29) * 0.05;
      const CAVE = 600;
      const EL = W2.elder, GI = W2.girl, HU = W2.hunters;
      const MY = faceYaw(5, 4, 0, 0);

      // ---- PART 5: the camp ----
      shot(226.02, 228.84, { light: "day", f: V(CW.x + 8, 0, CW.z + 6), c: CL(9.6, 0.7, 8.6).concat(CL(1, 1.2, 0)), c2: CL(9.2, 1.0, 8.0).concat(CL(1, 1.2, 0)),
        max: { atFn: (t) => CL(lerp(8.5, 6.2, t / 2.8), 0, lerp(7.0, 5.0, t / 2.8)), ry: faceYaw(8.5, 7, 0, 0), pose: "walk" } });
      shot(228.84, 233.25, { light: "day", f: V(CW.x, 0, CW.z), c: CL(9, 4.5, 9).concat(CL(0, 0.6, 0)), c2: CL(7.5, 3.8, 8).concat(CL(0, 0.6, 0)),
        max: { at: CL(MAXC[0], 0, MAXC[1]), ry: MY, pose: "stand" }, fx: (t) => { fireOn(flick(t)); P.forEach((p, i) => { if (i === 4 || i === 5) ppose(p, "spear"); else if (i === 2) ppose(p, "sitWork", t); }); } });
      shot(233.25, 235.69, { light: "day", f: V(CW.x, 0, CW.z), c: CL(-2.4, 1.5, -3.0).concat(CL(4.6, 1.2, 3.8)), c2: CL(-2.0, 1.45, -2.6).concat(CL(4.6, 1.2, 3.8)),
        max: { at: CL(MAXC[0], 0, MAXC[1]), ry: MY, pose: "stand", expr: "worried" },
        fx: (t) => { fireOn(flick(t)); P.forEach((p, i) => { const b = p.g.position; const k = sm((t - i * 0.12) / 0.5); p.g.rotation.y = lerp(p.g.rotation.y, faceYaw(b.x, b.z, MAXC[0], MAXC[1]), k); if (i >= 4 && i <= 6) ppose(p, "spear"); }); } });
      shot(235.69, 238.38, { light: "day", f: V(CW.x, 0, CW.z), cam: "max", co: [0.9, 1.4, 2.4], co2: [0.7, 1.35, 2.0], lo: [0, 1.3, 0],
        max: { at: CL(MAXC[0], 0, MAXC[1]), ry: MY, pose: "handsUp", expr: "worried" }, fx: () => { P.forEach(p => lookAtMax(p)); } });
      shot(238.38, 242.48, { light: "day", f: V(CW.x, 0, CW.z), c: CL(7.2, 1.4, 5.3).concat(CL(1.2, 1.0, 0.6)), c2: CL(6.8, 1.35, 5.0).concat(CL(1.2, 1.0, 0.6)),
        max: { at: CL(MAXC[0], 0, MAXC[1]), ry: MY, pose: "flashlight", expr: "worried" },
        fx: (t) => { P.forEach(p => lookAtMax(p)); if (t > 1.6) { W2.beam.material.opacity = 0.22; W2.spot.intensity = 30; } } });
      shot(242.48, 245.89, { light: "day", f: V(CW.x, 0, CW.z), c: CL(4.3, 1.5, 3.4).concat(CL(0.6, 1.1, 0.2)), c2: CL(4.0, 1.45, 3.1).concat(CL(0.6, 1.1, 0.2)),
        max: { at: CL(MAXC[0], 0, MAXC[1]), ry: MY, pose: "flashlight" },
        fx: () => { W2.beam.material.opacity = 0.22; W2.spot.intensity = 30; P.forEach(p => { lookAtMax(p); ppose(p, "gasp"); }); } });
      shot(245.89, 247.04, { light: "day", f: V(CW.x, 0, CW.z), c: CL(3.4, 0.9, 2.6).concat(CL(1.5, 0.6, 0.5)),
        max: { hide: true }, fx: (t) => { [GI, W2.mother].forEach(p => lookAtMax(p)); const k = sm(t / 0.6); GI.g.position.set(lerp(1.0, 1.95, k), 0, lerp(0.9, 0.0, k)); ppose(GI, "hide"); GI.head.rotation.y = 0.4; } });
      shot(247.04, 250.26, { light: "day", f: V(CW.x, 0, CW.z), c: CL(2.8, 1.75, 2.3).concat(CL(1.4, 1.6, 0.6)), c2: CL(2.6, 1.7, 2.1).concat(CL(1.4, 1.6, 0.6)),
        max: { hide: true }, fx: (t) => { const k = sm(t / 2); EL.g.position.set(lerp(0.2, 1.6, k), 0, lerp(-1.3, 0.8, k)); lookAtMax(EL); EL.eyes.scale.set(1, 0.6, 1); } });
      shot(250.26, 255.55, { light: "day", f: V(CW.x, 0, CW.z), c: CL(5.6, 1.5, 1.4).concat(CL(3.4, 1.2, 2.4)), c2: CL(5.4, 1.45, 1.6).concat(CL(3.4, 1.2, 2.4)),
        max: { at: CL(MAXC[0] - 0.4, 0, MAXC[1] - 0.3), ry: MY, pose: "flashlight", expr: "worried", fx: (t) => { M.armR.sh.rotation.x = lerp(-1.45, -0.4, sm((t - 1.2) / 1.5)); } },
        fx: (t) => { EL.g.position.set(3.4, 0, 2.4); lookAtMax(EL); ppose(EL, "reach"); EL.armR.sh.rotation.x = lerp(-1.1, -0.5, sm((t - 1.2) / 1.5)); if (t < 1.4) W2.beam.material.opacity = 0.2; } });
      shot(255.55, 258.17, { light: "day", f: V(CW.x, 0, CW.z), cam: "max", co: [1.0, 1.4, 2.0], co2: [0.85, 1.38, 1.7], lo: [0, 1.3, 0],
        max: { at: CL(MAXC[0], 0, MAXC[1]), ry: MY, pose: "pointSelf", expr: "grin" } });
      shot(258.17, 260.24, { light: "day", f: V(CW.x, 0, CW.z), c: CL(3.0, 0.9, 2.6).concat(CL(1.5, 0.75, 0.6)),
        max: { hide: true }, fx: () => { GI.g.position.set(1.6, 0, 0.7); lookAtMax(GI); ppose(GI, "point"); ppose(GI, "smile"); } });
      shot(260.24, 261.71, { light: "day", f: V(CW.x, 0, CW.z), cam: "head", co: [0.1, 0.0, 0.9], max: { at: CL(MAXC[0], 0, MAXC[1]), ry: MY, pose: "shrug", expr: "grin" } });
      shot(261.71, 269.63, { light: "day", f: V(CW.x, 0, CW.z), cam: "max", co: [-1.6, 1.4, 2.4], co2: [-1.2, 1.35, 1.9], lo: [0, 1.2, 0],
        max: { at: CL(MAXC[0], 0, MAXC[1]), ry: MY, pose: "stand", expr: "grin" }, fx: (t) => { fireOn(flick(t)); } });
      shot(269.63, 273.65, { light: "day", f: V(CW.x, 0, CW.z), c: CL(8, 2.6, 7).concat(CL(2, 0.8, 1.5)), c2: CL(7.4, 2.4, 6.4).concat(CL(2, 0.8, 1.5)),
        max: { at: CL(MAXC[0], 0, MAXC[1]), ry: MY, pose: "stand", expr: "flat" }, fx: (t) => { fireOn(flick(t)); P.forEach((p, i) => { if (i !== 0) ppose(p, i % 2 ? "sitWork" : "spear", t + i); }); } });
      shot(273.65, 277.6, { light: "day", f: V(CW.x, 0, CW.z), c: CL(1.6, 0.9, 1.6).concat(CL(0, 0.3, 0)), c2: CL(1.3, 0.8, 1.3).concat(CL(0, 0.3, 0)),
        max: { hide: true }, fx: (t) => { GI.g.position.set(0.7, 0, 0.55); GI.g.rotation.y = faceYaw(0.7, 0.55, 0, 0); ppose(GI, "sitWork", t * 1.8); const k = sm((t - 1) / 2.5); fireOn(Math.max(0.05, k) * flick(t)); } });
      shot(277.6, 280.32, { light: "day", f: V(CW.x, 0, CW.z), c: CL(-0.2, 1.0, 2.6).concat(CL(-0.9, 0.5, 1.4)),
        max: { hide: true }, fx: (t) => { fireOn(flick(t)); ppose(W2.brother, "sitWork", t * 1.6); } });
      shot(280.32, 283.68, { light: "day", f: V(CW.x, 0, CW.z), c: CL(2.8, 1.0, 1.4).concat(CL(1.7, 0.5, 0.3)),
        max: { hide: true }, fx: (t) => { fireOn(flick(t)); ppose(W2.mother, "sitWork", t * 0.8); } });
      shot(283.68, 285.44, { light: "day", f: V(CW.x, 0, CW.z), cam: "max", co: [0.9, 1.35, 1.7], lo: [0, 1.15, 0],
        max: { at: CL(MAXC[0], 0, MAXC[1]), ry: MY, pose: "phone", expr: "flat", fx: () => W.drawScreen("No Service", 38) } });

      // ---- PART 6: berries, Shiny Hands, the cave ----
      const BY = faceYaw(5, 3.4, 5.6, 2.6);
      shot(285.44, 290.06, { light: "day", f: V(CW.x + 5, 0, CW.z + 2.6), c: CL(7.6, 1.5, 4.5).concat(CL(5.4, 1.0, 2.8)), c2: CL(7.2, 1.45, 4.2).concat(CL(5.4, 1.1, 2.8)),
        max: { at: CL(5.0, 0, 3.4), ry: BY, pose: "stand", expr: "grin", fx: (t) => { maxPose2("eat", t - 2); M.armR.wr.add(W2.berries); W2.berries.position.set(0, -0.12, 0.04); } } });
      shot(290.06, 293.94, { light: "day", f: V(CW.x + 5, 0, CW.z + 2.6), c: CL(6.8, 1.2, 4.8).concat(CL(4.8, 0.9, 3.2)),
        max: { at: CL(5.0, 0, 3.4), ry: BY, pose: "stand", expr: "shock", fx: (t) => { maxPose2("eat", 1); if (t < 0.5) { M.armR.wr.add(W2.berries); W2.berries.position.set(0, -0.12, 0.04); } else { const k = t - 0.5; W2.berries.position.set(CW.x + 5.3 + k * 1.6, Math.max(0.03, 1.5 + k * 2 - 4.9 * k * k), CW.z + 3.0 + k * 0.6); } } },
        fx: (t) => { GI.g.position.set(4.4, 0, 3.0); lookAtMax(GI); ppose(GI, "point"); GI.armR.sh.rotation.x = t < 0.5 ? -1.5 - sm(t / 0.5) * 0.9 : -2.4 + sm((t - 0.5) / 0.3) * 1.4; } });
      shot(293.94, 297.82, { light: "day", f: V(CW.x + 4, 0, CW.z + 3), c: CL(6.3, 1.1, 5.4).concat(CL(4.3, 0.4, 3.0)),
        max: { hide: true }, fx: (t) => { GI.g.position.set(4.4, 0, 3.0); lookAtMax(GI); if (t < 1.4) ppose(GI, "point"); else ppose(GI, "fall"); } });
      shot(297.82, 301.64, { light: "day", f: V(CW.x + 4, 0, CW.z + 3), cam: "head", co: [0.12, 0.0, 0.85], co2: [0.1, 0.0, 0.7],
        max: { at: CL(5.0, 0, 3.4), ry: faceYaw(5, 3.4, 4.4, 3.0), pose: "lookDown", expr: "flat" }, fx: () => { GI.g.position.set(4.4, 0, 3.0); ppose(GI, "fall"); } });
      shot(301.64, 306.99, { light: "day", f: V(CW.x, 0, CW.z), c: CL(8.2, 1.8, 6.4).concat(CL(4.6, 1.1, 3.2)), c2: CL(7.6, 1.7, 5.8).concat(CL(4.6, 1.1, 3.2)),
        max: { at: CL(5.0, 0, 3.4), ry: faceYaw(5, 3.4, 0, 0), pose: "shrug", expr: "grin" }, fx: (t) => { fireOn(flick(t)); GI.g.position.set(4.2, 0, 2.6); lookAtMax(GI); ppose(GI, "point"); if (t > 1.3) [W2.brother, W2.extras[2], W2.mother].forEach(p => { lookAtMax(p); ppose(p, "point"); }); } });
      // cave (x=600)
      const caveFx = (t, at) => {
        const lo = toLocal(CAVE + at[0], at[1]); EL.g.position.set(lo[0], 0, lo[1]);
        stoneIn(W2.torch, EL.armL.hand, [0, 0.05, 0.05], [0.3, 0, 0]); EL.armL.sh.rotation.set(-1.1, 0, -0.2); EL.armL.el.rotation.x = -0.6;
        W2.torchLight.intensity = 4 * flick(t); P.forEach(p => { if (p !== EL) p.g.visible = false; });
      };
      shot(306.99, 312.37, { light: "cave", f: V(CAVE, 0, -2), c: [CAVE + 1.6, 1.5, 5.5, CAVE, 1.3, -2], c2: [CAVE + 1.0, 1.45, 3.4, CAVE, 1.3, -3],
        max: { atFn: (t) => [CAVE + 0.9, 0, lerp(4.2, 2.0, t / 5.4)], ry: Math.PI, pose: "walk", expr: "worried" },
        fx: (t) => { caveFx(t, [-0.3, lerp(3.2, 1.0, t / 5.4)]); EL.g.rotation.y = Math.PI; } });
      shot(312.37, 315.52, { light: "cave", f: V(CAVE - 2, 0, -6), c: [CAVE - 4.2, 1.8, -3.8, CAVE - 3.2, 1.9, -6.6], c2: [CAVE - 0.6, 1.8, -3.8, CAVE + 0.2, 1.9, -6.6],
        max: { at: [CAVE + 0.6, 0, -2.2], ry: Math.PI, pose: "stand" }, fx: (t) => { caveFx(t, [-1.6, -4.4]); EL.g.rotation.y = Math.PI; } });
      shot(315.52, 319.37, { light: "cave", f: V(CAVE + 3, 0, -5), c: [CAVE + 0.4, 1.6, -1.6, CAVE + 3.6, 1.6, -5.4], c2: [CAVE + 1.2, 1.6, -2.6, CAVE + 3.6, 1.6, -5.4],
        max: { hide: true }, fx: (t) => { caveFx(t, [1.6, -3.4]); EL.g.rotation.y = faceYaw(1.6, -3.4, 3.6, -5.4); W2.torchLight.intensity = 2.2 * flick(t); } });
      shot(319.37, 326.11, { light: "cave", f: V(CAVE + 3.6, 0, -5.4), c: [CAVE + 2.2, 1.7, -3.2, CAVE + 3.6, 1.7, -5.4], c2: [CAVE + 2.8, 1.75, -4.1, CAVE + 3.6, 1.8, -5.4],
        max: { hide: true }, fx: (t) => { caveFx(t, [2.3, -3.9]); EL.g.rotation.y = faceYaw(2.3, -3.9, 3.6, -5.4); W2.torchLight.intensity = 4.5 * flick(t); } });
      shot(326.11, 330.4, { light: "cave", f: V(CAVE + 3.6, 0, -5.4), c: [CAVE + 3.0, 2.5, -4.4, CAVE + 3.6, 2.45, -5.4], c2: [CAVE + 3.15, 2.5, -4.65, CAVE + 3.6, 2.45, -5.4],
        max: { hide: true }, fx: (t) => { caveFx(t, [2.3, -3.9]); W2.torchLight.intensity = 4.5 * flick(t); } });
      shot(330.4, 333.9, { light: "cave", f: V(CAVE + 3, 0, -4.5), c: [CAVE + 0.2, 1.6, -1.4, CAVE + 2.6, 1.4, -4.6],
        max: { at: [CAVE + 1.0, 0, -2.6], ry: faceYaw(1.0, -2.6, 3.6, -5.4), pose: "stand", expr: "shock" },
        fx: (t) => { caveFx(t, [2.3, -3.9]); if (t < 2.3) { EL.g.rotation.y = faceYaw(2.3, -3.9, 3.6, -5.4); ppose(EL, "pointUp"); } else { EL.g.rotation.y = faceYaw(2.3, -3.9, 1.0, -2.6); ppose(EL, "point"); } } });
      shot(333.9, 336.01, { light: "cave", f: V(CAVE + 1, 0, -2.6), cam: "head", co: [0.15, 0.0, 0.85], co2: [0.1, 0.0, 0.62],
        max: { at: [CAVE + 1.0, 0, -2.6], ry: faceYaw(1.0, -2.6, 2.3, -3.9), pose: "stand", expr: "shock" }, fx: (t) => { caveFx(t, [2.3, -3.9]); } });
      shot(336.01, 338.92, { light: "cave", f: V(CAVE + 3.6, 0, -5.4), c: [CAVE + 2.6, 1.7, -3.9, CAVE + 3.6, 1.7, -5.4], c2: [CAVE + 3.0, 1.7, -4.4, CAVE + 3.6, 1.7, -5.4],
        max: { hide: true }, fx: (t) => { caveFx(t, [2.3, -3.9]); W2.torchLight.intensity = 4.5 * flick(t); } });

      // ---- PART 7A: the attack, the gift, the twist ----
      const CAT = W.cat;
      const catAt = (lx, lz, ry) => { CAT.g.position.set(CW.x + lx, 0, CW.z + lz); CAT.g.rotation.y = ry; CAT.head.rotation.set(0, 0, 0); };
      const GZ = faceYaw(3.6, -3, 1.2, -0.6);
      shot(338.92, 342.13, { light: "sunrise", f: V(CW.x, 0, CW.z), c: CL(9, 4, -6).concat(CL(0, 0.8, 0)), c2: CL(8, 3.6, -5.4).concat(CL(0, 0.8, 0)),
        max: { at: CL(-3.2, 0, 3.3), ry: 0, pose: "stand", expr: "shock" }, fx: (t) => { fireOn(0.5 * flick(t)); P.forEach((p, i) => { if (i > 0) { ppose(p, "run", t + i); p.g.position.x += Math.sin(i) * t * 0.4; } }); } });
      shot(342.13, 345.72, { light: "sunrise", f: V(CW.x + 4, 0, CW.z - 3), c: CL(6.6, 0.6, -0.2).concat(CL(4.6, 0.7, -4.0)), c2: CL(6.2, 0.6, -0.6).concat(CL(4.0, 0.7, -3.4)),
        max: { hide: true }, fx: (t) => { catAt(lerp(6.5, 4.2, t / 3.6), lerp(-6.5, -3.6, t / 3.6), faceYaw(6.5, -6.5, 0, 0)); CAT.head.rotation.x = 0.25; } });
      shot(345.72, 349.48, { light: "sunrise", f: V(CW.x + 2, 0, CW.z - 1), c: CL(-3.2, 2.2, 4.4).concat(CL(2.0, 0.6, -1.6)), c2: CL(-2.8, 2.0, 3.9).concat(CL(2.0, 0.6, -1.6)),
        max: { at: CL(-1.6, 0, 3.0), ry: faceYaw(-1.6, 3, 3, -2), pose: "stand", expr: "shock" },
        fx: (t) => { fireOn(0.5 * flick(t)); catAt(3.6, -3.0, GZ); GI.g.position.set(1.4, 0, -0.8); GI.g.rotation.y = faceYaw(1.4, -0.8, 3.6, -3); ppose(GI, "scared"); } });
      shot(349.48, 354.48, { light: "sunrise", f: V(CW.x - 5, 0, CW.z - 6), c: CL(-1.0, 1.4, 1.5).concat(CL(-6, 1.0, -7)),
        max: { hide: true }, fx: (t) => { HU.forEach((h, i) => { h.g.position.set(lerp(-9 + i, -6 + i, t / 5), 0, lerp(-9, -7.5, t / 5)); h.g.rotation.y = faceYaw(-9, -9, 3, -3); ppose(h, "run", t * 1.2 + i); }); } });
      shot(354.48, 356.56, { light: "sunrise", f: V(CW.x, 0, CW.z), cam: "head", co: [0.15, 0.0, 0.9], co2: [0.1, 0.0, 0.7], max: { at: CL(-1.6, 0, 3.0), ry: faceYaw(-1.6, 3, 3, -2), pose: "stand", expr: "worried" } });
      shot(356.56, 360.45, { light: "sunrise", f: V(CW.x, 0, CW.z), cam: "max", co: [-1.4, 1.6, 1.8], lo: [0, 1.25, 0], max: { at: CL(-1.6, 0, 3.0), ry: faceYaw(-1.6, 3, 3, -2), pose: "phone", expr: "worried", fx: () => W.drawScreen("9%", 9) } });
      shot(360.45, 366.18, { light: "sunrise", f: V(CW.x + 1, 0, CW.z), c: CL(-3.4, 1.4, 4.8).concat(CL(2.2, 0.8, -1.4)), c2: CL(-2.4, 1.3, 3.6).concat(CL(2.6, 0.8, -1.8)),
        max: { atFn: (t) => { const k = sm(t / 2.2); return CL(lerp(-1.6, 1.0, k), 0, lerp(3.0, -0.4, k)); }, ry: faceYaw(-1.6, 3, 3.6, -3), pose: "run", expr: "shock",
          fx: (t) => { if (t > 2.2) { resetMax(); M.max.position.set(...CL(1.0, 0, -0.4)); M.max.rotation.y = faceYaw(1, -0.4, 3.6, -3); maxPose2("flashlight", t); expr("shock", t); const on = Math.sin(t * 34) > 0; W2.beam.material.opacity = on ? 0.35 : 0.05; W2.spot.intensity = on ? 60 : 0; } } },
        fx: () => { catAt(3.6, -3.0, GZ); GI.g.position.set(1.4, 0, -0.8); GI.g.rotation.y = faceYaw(1.4, -0.8, 3.6, -3); ppose(GI, "scared"); } });
      shot(366.18, 370.66, { light: "sunrise", f: V(CW.x + 3, 0, CW.z - 3), c: CL(1.6, 1.1, -0.9).concat(CL(3.6, 0.9, -3.0)), shake: 0.04,
        max: { hide: true }, fx: (t) => { catAt(3.6 + sm(t / 0.6) * 0.8, -3.0 - sm(t / 0.6) * 0.8, GZ); CAT.head.rotation.x = -0.5; CAT.g.rotation.x = -0.25 * Math.sin(Math.min(1, t / 0.6) * Math.PI); } });
      shot(370.66, 374.64, { light: "sunrise", f: V(CW.x + 5, 0, CW.z - 5), c: CL(0.5, 1.4, 1.2).concat(CL(6, 0.8, -6)),
        max: { hide: true }, fx: (t) => { const k = sm(t / 1.0); catAt(4.4 + t * 4.5, -3.8 - t * 4.5, lerp(GZ, faceYaw(0, 0, 1, -1), k)); } });
      shot(374.64, 379.32, { light: "sunrise", f: V(CW.x, 0, CW.z), c: CL(5.6, 2.4, 4.6).concat(CL(1.0, 1.0, -0.2)), c2: CL(5.0, 2.2, 4.0).concat(CL(1.0, 1.0, -0.2)),
        max: { at: CL(1.0, 0, -0.4), ry: faceYaw(1, -0.4, 5, 4), pose: "stand", expr: "shock", fx: (t) => { if (t > 1.6) { maxPose2("cheer", t); expr("grin", t); } } },
        fx: (t) => { P.forEach(p => { const b = p.g.position; p.g.rotation.y = faceYaw(b.x, b.z, 1, -0.4); if (t > 1.5) ppose(p, "cheer", t); }); } });
      shot(379.32, 381.5, { light: "sunrise", f: V(CW.x, 0, CW.z), c: CL(4.2, 1.2, 3.6).concat(CL(1.0, 1.8, -0.4)),
        max: { at: CL(1.0, 0, -0.4), ry: faceYaw(1, -0.4, 5, 4), pose: "lifted", expr: "grin" },
        fx: (t) => { HU[0].g.position.set(0.6, 0, -0.5); HU[1].g.position.set(1.4, 0, -0.3); [HU[0], HU[1]].forEach(h => { h.g.rotation.y = faceYaw(1, -0.4, 5, 4); ppose(h, "lift"); }); W2.spears.forEach(s => s.visible = false); P.forEach(p => { if (!HU.includes(p)) { const b = p.g.position; p.g.rotation.y = faceYaw(b.x, b.z, 1, -0.4); ppose(p, "cheer", t); } }); } });
      shot(381.5, 385.81, { light: "sunrise", f: V(CW.x, 0, CW.z), c: CL(1.6, 1.75, 1.6).concat(CL(0.2, 1.55, -0.3)), c2: CL(1.4, 1.72, 1.4).concat(CL(0.2, 1.55, -0.3)),
        max: { hide: true }, fx: (t) => { EL.g.position.set(0.2, 0, -0.4); EL.g.rotation.y = faceYaw(0.2, -0.4, 1.6, 1.6); ppose(EL, "nod", t); } });
      shot(385.81, 388.71, { light: "sunrise", f: V(CW.x, 0, CW.z), c: CL(2.6, 1.0, 1.4).concat(CL(1.3, 0.85, -0.1)),
        max: { at: CL(1.0, 0, -0.4), ry: faceYaw(1, -0.4, 5, 4), pose: "stand", expr: "grin" }, fx: () => { GI.g.position.set(1.55, 0, 0.05); GI.g.rotation.y = faceYaw(1.55, 0.05, 1.0, -0.4); ppose(GI, "grab"); } });
      shot(388.71, 391.72, { light: "sunrise", f: V(CW.x, 0, CW.z), cam: "max", co: [-1.3, 1.5, 1.7], lo: [0, 1.2, 0], max: { at: CL(1.0, 0, -0.4), ry: faceYaw(1, -0.4, 5, 4), pose: "phone", expr: "flat", fx: () => W.drawScreen("1%", 1) } });
      // evening by the fire
      const eveFx = (t) => { fireOn(flick(t)); P.forEach(p => { if (p !== GI) p.g.visible = false; }); GI.g.position.set(0.9, 0, 1.0); GI.g.rotation.y = faceYaw(0.9, 1.0, 0, 0); ppose(GI, "sit"); };
      const MAXF = CL(-0.1, 0, 1.55), FY = faceYaw(-0.1, 1.55, 0, 0);
      shot(391.72, 394.9, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(3.2, 1.4, 4.4).concat(CL(0.3, 0.6, 0.6)), c2: CL(2.7, 1.3, 3.8).concat(CL(0.3, 0.6, 0.6)),
        max: { at: MAXF, ry: FY, pose: "sitFire", expr: "soft" }, fx: eveFx });
      shot(394.9, 399.8, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(1.25, 0.75, 1.75).concat(CL(0.8, 0.45, 0.85)), c2: CL(1.15, 0.7, 1.6).concat(CL(0.8, 0.45, 0.85)),
        max: { at: MAXF, ry: FY, pose: "sitFire" },
        fx: (t) => { eveFx(t); ppose(GI, "sitWork", t * 1.4); stoneIn(W2.stoneBlank, GI.armL.hand, [0, -0.05, 0.05]); stoneIn(W2.flint, GI.armR.hand, [0, -0.05, 0.04]); } });
      shot(399.8, 401.04, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(1.02, 0.55, 1.3).concat(CL(0.83, 0.45, 0.9)),
        max: { hide: true }, fx: (t) => { eveFx(t); ppose(GI, "sitWork", t * 0.7); stoneIn(W2.stoneBlank, GI.armL.hand, [0, -0.05, 0.05]); stoneIn(W2.flint, GI.armR.hand, [0, -0.05, 0.04]); } });
      shot(401.04, 403.32, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(0.95, 0.6, 1.25).concat(CL(0.83, 0.47, 0.88)), c2: CL(0.92, 0.55, 1.12).concat(CL(0.83, 0.47, 0.88)),
        max: { hide: true }, fx: (t) => { eveFx(t); GI.armL.sh.rotation.set(-1.2, 0, 0.1); GI.armL.el.rotation.x = -0.9; stoneIn(W2.stoneCarved, GI.armL.hand, [0, -0.04, 0.06], [0.3, 0, 0]); W2.stoneCarved.scale.setScalar(1.8); } });
      shot(403.32, 404.54, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(0.9, 1.1, 2.4).concat(CL(0.4, 0.55, 1.2)),
        max: { at: MAXF, ry: FY, pose: "sitFire", expr: "soft", fx: () => { M.armR.sh.rotation.set(-1.0, 0, 0.3); M.armR.el.rotation.x = -0.6; stoneIn(W2.stoneCarved, M.armR.wr, [0, -0.13, 0.03]); W2.stoneCarved.scale.setScalar(1.6); } },
        fx: (t) => { eveFx(t); ppose(GI, "reach"); ppose(GI, "smile"); } });
      shot(404.54, 409.17, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(4.6, 1.8, 5.2).concat(CL(0.2, 0.5, 0.8)), c2: CL(4.0, 1.6, 4.6).concat(CL(0.2, 0.5, 0.8)),
        max: { at: MAXF, ry: FY, pose: "sitFire", expr: "soft" }, fx: (t) => { eveFx(t); W.stars.material.opacity = 0.8; } });
      shot(409.17, 413.5, { light: "evening", f: V(CW.x, 0, CW.z), cam: "head", co: [0.25, -0.02, 0.95], co2: [0.2, -0.02, 0.8],
        max: { at: MAXF, ry: FY, pose: "sitFire", expr: "soft", fx: (t) => { if (t > 2.9) M.eyes.scale.y = Math.max(0.08, 1 - (t - 2.9) * 2); } }, fx: eveFx });
      // morning in the tent (present day)
      shot(413.5, 417.66, { light: "day_desert", f: V(D, 0, 0), c: [D + 0.05, 1.9, 0.6, D, 0.3, 0.12], c2: [D + 0.03, 1.4, 0.45, D, 0.3, 0.12],
        max: { at: [D, 0, 1.75], pose: "lie", expr: "wake" }, fx: () => { W.bag.position.set(D, 0.22, 1.0); } });
      shot(417.66, 420.61, { light: "day_desert", f: V(D, 0, 0), c: [D + 2.0, 1.2, 3.6, D, 0.6, 1.3], c2: [D + 1.7, 1.15, 3.2, D, 0.65, 1.3],
        max: { at: [D, 0, 1.4], pose: "sitUp", expr: "grin" }, fx: () => { W.bag.position.set(D, 0.22, 1.0); } });
      shot(420.61, 423.34, { light: "day_desert", f: V(D, 0, 0), cam: "max", co: [0.55, 1.0, 1.1], lo: [0.1, 0.75, 0.35],
        max: { at: [D, 0, 1.4], pose: "sitUp", expr: "worried", fx: (t) => { if (t > 1.2) stoneIn(W.necklaceSmall, M.armR.wr, [0, -0.12, 0.05]); } } });
      const studioNeck = (t, r0) => { W.necklaceBig.rotation.y = r0 + t * 0.12; };
      shot(423.34, 433.7, { light: "studio", f: V(S, 1, 0), c: [S + 0.5, 1.3, 4.0, S, 1.2, 0], c2: [S + 0.1, 1.25, 2.8, S, 1.2, 0], max: { hide: true }, fx: (t) => studioNeck(t, -0.3) });
      shot(433.7, 436.44, { light: "studio", f: V(S, 1, 0), c: [S - 0.4, 1.2, 2.3, S, 1.15, 0], max: { hide: true }, fx: (t) => studioNeck(t, 0.4) });
      shot(436.44, 440.15, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(1.0, 0.6, 1.3).concat(CL(0.83, 0.45, 0.88)),
        max: { hide: true }, fx: (t) => { eveFx(t); ppose(GI, "sitWork", t * 0.7); stoneIn(W2.stoneBlank, GI.armL.hand, [0, -0.05, 0.05]); stoneIn(W2.flint, GI.armR.hand, [0, -0.05, 0.04]); } });
      shot(440.15, 443.26, { light: "evening", f: V(CW.x, 0, CW.z), c: CL(1.55, 0.95, 1.95).concat(CL(0.9, 0.85, 1.0)), c2: CL(1.45, 0.92, 1.8).concat(CL(0.9, 0.85, 1.0)),
        max: { hide: true }, fx: (t) => { eveFx(t); GI.g.rotation.y = faceYaw(0.9, 1.0, 1.6, 2.0); ppose(GI, "smile"); } });
      shot(443.26, 451.29, { light: "studio", f: V(S, 1, 0), c: [S + 2.4, 1.3, 5.2, S + 2.4, 1.2, 0], max: { hide: true }, fx: (t) => studioNeck(t, 0.8) });
      shot(451.29, 457.18, { light: "day_desert", f: V(D, 0, 0), cam: "head", co: [0.1, 0.0, 0.95], co2: [0.06, 0.0, 0.62],
        max: { at: [D, 0, 1.4], pose: "sitUp", expr: "shock", fx: () => { stoneIn(W.necklaceSmall, M.armR.wr, [0, -0.12, 0.05]); } } });
      shot(457.18, 466.3, { light: "day_desert", f: V(D, 0, 0), cam: "head", co: [0.05, 0.0, 0.62], co2: [0.03, 0.0, 0.42], ease: "in",
        max: { at: [D, 0, 1.4], pose: "sitUp", expr: "shock", fx: () => { stoneIn(W.necklaceSmall, M.armR.wr, [0, -0.12, 0.05]); } } });

      // ---- PART 8: proof + outro ----
      shot(466.3, 478.83, { light: "day_desert", f: V(D, 0, 0), cam: "max", co: [-1.4, 1.6, 2.0], co2: [-1.2, 1.55, 1.8], lo: [0, 1.2, 0],
        max: { at: [D + 1.6, 0, 3.0], ry: 0.3, pose: "phone", expr: "default", fx: () => W.drawScreen("3%", 3) } });
      shot(478.83, 484.47, { light: "day_desert", f: V(D - 3, 0, 4), c: [D - 2.5, 2.4, 2.4, D - 2.6, 0, 4.2], c2: [D - 2.45, 1.6, 2.9, D - 2.45, 0, 3.6], max: { hide: true } });
      shot(484.47, 487.07, { light: "day_desert", f: V(D, 0, 0), cam: "max", co: [0.9, 1.6, 1.6], co2: [0.6, 1.0, 1.1], lo: [0, 0.4, 0],
        max: { at: [D + 1.6, 0, 3.0], ry: 0.3, pose: "lookDown", expr: "shock" } });
      shot(487.07, 488.55, { light: "day_desert", f: V(D, 0, 0), cam: "max", co: [0.35, 0.35, 0.75], lo: [0, 0.05, 0.05],
        max: { at: [D + 1.6, 0, 3.0], ry: 0.3, pose: "lookDown", expr: "shock", fx: () => { W2.mud.forEach(m => m.visible = true); } } });
      shot(488.55, 501.3, { light: "studio", f: V(S, 0, 0), c: [S + 1.2, 1.45, 4.3, S + 1.2, 1.15, 0], c2: [S + 1.1, 1.42, 3.9, S + 1.2, 1.2, 0],
        max: { at: [S + 1.9, 0, 0], ry: -0.3, pose: "stand", expr: "grin", fx: (t) => { if (t < 5.4) maxPose2("think", t); else maxPose2("wave", t); } }, fx: () => { W.necklaceBig.position.copy(HIDE); } });
