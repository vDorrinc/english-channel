// Cast presets for Video 02 (uses buildPerson from chars.js).
window.buildCast = function (THREE, scene) {
  const P = (o) => buildPerson(THREE, scene, o);
  const KID = { scale: 0.64, head: 1.34 };
  const cast = {};
  cast.max = P({});                                                   // Max, 19
  cast.kid = P(Object.assign({}, KID, { glasses: "big", bomber: false, bandaid: true, hair: "kid",
    colors: { hood: 0x8FB8E8, jean: 0x3F4C6B, shoe: 0xF3EFE6 } }));     // Max, 9
  cast.kidPj = P(Object.assign({}, KID, { glasses: "big", bomber: false, patch: false, strings: false, hair: "kid",
    colors: { hood: 0x6C8FD8, jean: 0x6C8FD8, shoe: 0xE9A77A } }));     // Max, 9, pajamas (barefoot)
  const dadBase = { glasses: false, patch: false, scale: 1.07, hair: "quiff", beard: 0xC98F6A, brows: 1.3,
    colors: { hair: 0x4A3324, hairS: 0x3A281C, hairH: 0x5E4330, jean: 0x3E4452, shoe: 0x5A4030 } };
  cast.dad = P(Object.assign({}, dadBase, { bomber: false, strings: false, colors: Object.assign({}, dadBase.colors, { hood: 0x5F7F5A }) }));
  cast.dadGray = P(Object.assign({}, dadBase, { bomber: true, strings: false, tag: true,
    colors: Object.assign({}, dadBase.colors, { jak: 0x8D929B, jakS: 0x6F747D, hood: 0x2F3A4A }) }));
  const momBase = { female: true, glasses: false, patch: false, bomber: false, strings: false, hair: "long", necklace: true, scale: 0.97, watch: false,
    colors: { hair: 0x3B2A20, hairS: 0x2E2018, hairH: 0x4E3828, hood: 0xD98C7A, jean: 0x4A5568, shoe: 0x7A5A48, skin: 0xEDB089 } };
  cast.mom = P(momBase);
  cast.mom26 = P(Object.assign({}, momBase, { colors: Object.assign({}, momBase.colors, { hood: 0x8A9BB0, hairH: 0x7A6A60 }) }));
  cast.jordan = P(Object.assign({}, KID, { glasses: false, patch: false, bomber: false, hair: "buzz", watch: false,
    colors: { skin: 0x8D5A3B, hair: 0x1B1410, hairS: 0x1B1410, hairH: 0x2A201A, eye: 0x2A1A10, hood: 0xD9534F, jean: 0x2F3A55, shoe: 0x222222 } }));
  cast.lopez = P({ female: true, glasses: true, patch: false, bomber: false, strings: false, hair: "bun", watch: false, scale: 0.98,
    colors: { skin: 0xC68B5E, hair: 0x2A1E18, hairS: 0x1E1612, hairH: 0x3A2A20, hood: 0x3AA08E, jean: 0x3A3F4A, shoe: 0x3A2A20 } });
  const kidCols = [[0xF2C14E, 0x8A5A44, 0x2E2A26, "kid"], [0x7BC47F, 0xE9A77A, 0xC28A3A, "pony"], [0xB084CC, 0x6B4A35, 0x1E1612, "buzz"],
    [0xF28C6B, 0xEDB089, 0x5A3D2B, "kid"], [0x5BC0EB, 0x9C6644, 0x1E1612, "pony"], [0xE5E5E5, 0xE9A77A, 0xD9A441, "kid"]];
  cast.kids = kidCols.map(([h, skin, hair, style]) => P(Object.assign({}, KID, { glasses: false, patch: false, bomber: false, hair: style, watch: false,
    female: style === "pony", colors: { hood: h, skin, hair, hairS: hair, hairH: hair, jean: 0x3F4C6B, shoe: 0xFFFFFF } })));
  cast.all = [cast.max, cast.kid, cast.kidPj, cast.dad, cast.dadGray, cast.mom, cast.mom26, cast.jordan, cast.lopez, ...cast.kids];
  cast.all.forEach(c => c.root.traverse(o => { if (o.isMesh) o.castShadow = true; }));
  return cast;
};
