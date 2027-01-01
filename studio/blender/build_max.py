"""
MAX built in Blender (same identity, proportions and joint names as the approved v3 builder,
studio/src/lib/max/buildMaxV3.ts). Run:
  blender --background --python blender/build_max.py -- public/assets/character/MAX/max_blender.glb blender/max.blend
All numbers are written in the three.js convention (Y up, +Z forward, metres) and converted here.
"""
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index("--") + 1:]
OUT_GLB, OUT_BLEND = args[0], (args[1] if len(args) > 1 else None)
bpy.ops.wm.read_factory_settings(use_empty=True)
col = bpy.context.scene.collection
PI = math.pi
C3 = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))  # three -> blender


def T(p): return Vector((p[0], -p[2], p[1]))
def S(s): return Vector((s[0], s[2], s[1]))
def Q(r):
    m = Matrix.Rotation(r[0], 3, 'X') @ Matrix.Rotation(r[1], 3, 'Y') @ Matrix.Rotation(r[2], 3, 'Z')
    return (C3 @ m @ C3.inverted()).to_quaternion()


COL = dict(skin=0xe9a77a, hair=0x5a3d2b, hairH=0x7a5640, hairS=0x47301f, ink=0x1b1a1f, jak=0x1f2f5e, jakS=0x16224a,
           hood=0xa9c8f0, patch=0xe8b04a, watch=0xc9ccd1, jean=0x5c6170, shoe=0xf3efe6, mouth=0x4a1e1e, white=0xffffff,
           eyeW=0xffffff, pupil=0x2a1a12, glint=0xffffff, mouthIn=0x3a1414, sole=0xffffff)
ROUGH = dict(shoe=0.5, sole=0.55, watch=0.25, eyeW=0.35, pupil=0.3, ink=0.4, hair=0.75, hairH=0.7, hairS=0.8, skin=0.7)
_m = {}


def lin(c):
    c /= 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def mat(name):
    if name in _m: return _m[name]
    h = COL[name]; m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    rgba = (lin(h >> 16 & 255), lin(h >> 8 & 255), lin(h & 255), 1)
    b.inputs["Base Color"].default_value = rgba
    b.inputs["Roughness"].default_value = ROUGH.get(name, 0.62)
    b.inputs["Metallic"].default_value = 0.6 if name == "watch" else 0.0
    m.diffuse_color = rgba
    _m[name] = m; return m


def empty(name, parent=None, p=(0, 0, 0), r=None):
    o = bpy.data.objects.new(name, None); col.objects.link(o)
    o.empty_display_size = 0.04
    o.parent = parent; o.location = T(p); o.rotation_mode = 'QUATERNION'
    if r: o.rotation_quaternion = Q(r)
    return o


def obj(name, bm, m, parent, p=(0, 0, 0), r=None, s=None, sub=0, bevel=0.0, solid=0.0, smooth=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = smooth
    me.materials.append(mat(m))
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    o.parent = parent; o.location = T(p); o.rotation_mode = 'QUATERNION'
    if r: o.rotation_quaternion = Q(r)
    if s: o.scale = S(s)
    if solid:
        d = o.modifiers.new("solid", 'SOLIDIFY'); d.thickness = solid; d.offset = 1
    if bevel:
        d = o.modifiers.new("bevel", 'BEVEL'); d.width = bevel; d.segments = 3; d.limit_method = 'ANGLE'
    if sub:
        d = o.modifiers.new("sub", 'SUBSURF'); d.levels = sub; d.render_levels = sub
    return o


# ---------------------------------------------------------------- geometry (three coordinates in, blender mesh out)
def sph(r=1.0, seg=40, rings=24, f=None):
    """sphere; f(x, y, z) -> (x, y, z) reshapes every vertex (three coordinates)"""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    if f:
        for v in bm.verts:
            v.co = T(f(v.co.x, v.co.z, -v.co.y))
    return bm


def loft(rings, seg=28, cap=True):
    """rings: (y, rx, rz[, cx, cz]) from bottom to top; elliptical cross-sections"""
    bm = bmesh.new(); loops = []
    for g in rings:
        y, rx, rz = g[0], max(g[1], 1e-4), max(g[2], 1e-4); cx = g[3] if len(g) > 3 else 0; cz = g[4] if len(g) > 4 else 0
        loops.append([bm.verts.new(T((cx + rx * math.cos(2 * PI * i / seg), y, cz + rz * math.sin(2 * PI * i / seg)))) for i in range(seg)])
    for a, b in zip(loops, loops[1:]):
        for i in range(seg):
            j = (i + 1) % seg; bm.faces.new((a[i], a[j], b[j], b[i]))
    if cap:
        bm.faces.new(loops[0]); bm.faces.new(loops[-1])
    return bm


def limb(y0, y1, r0, r1, n=6, sx=1.0, sz=1.0):
    """tapered capsule from y0 (top, radius r0) down to y1 (bottom, radius r1)"""
    rings = []
    for i in range(n + 1):
        a = PI / 2 * i / n; rings.append((y1 - r1 * math.cos(a), r1 * math.sin(a) * sx, r1 * math.sin(a) * sz))
    for k in (0.33, 0.66):
        rr = r1 + (r0 - r1) * k; rings.append((y1 + (y0 - y1) * k, rr * sx, rr * sz))
    for i in range(n + 1):
        a = PI / 2 * i / n; rings.append((y0 + r0 * math.sin(a), r0 * math.cos(a) * sx, r0 * math.cos(a) * sz))
    return loft(rings, 24)


def cap(r, l): return limb(l / 2, -l / 2, r, r)


def tube(pts, rad, seg=10, closed=False):
    """round tube along a path; rad is one radius or one per point"""
    bm = bmesh.new(); P = [Vector(p) for p in pts]; n = len(P); loops = []
    rs = rad if isinstance(rad, (list, tuple)) else [rad] * n
    up = None
    for i in range(n):
        a = P[i - 1] if (i > 0 or closed) else P[i]; b = P[(i + 1) % n] if (i < n - 1 or closed) else P[i]
        t = (b - a).normalized()
        if up is None:
            up = Vector((0, 1, 0)) if abs(t.y) < 0.9 else Vector((1, 0, 0))
        side = t.cross(up).normalized(); up = side.cross(t).normalized()
        loops.append([bm.verts.new(T(P[i] + (side * math.cos(2 * PI * k / seg) + up * math.sin(2 * PI * k / seg)) * rs[i])) for k in range(seg)])
    m = n if closed else n - 1
    for i in range(m):
        a, b = loops[i], loops[(i + 1) % n]
        for k in range(seg):
            j = (k + 1) % seg; bm.faces.new((a[k], a[j], b[j], b[k]))
    if not closed:
        bm.faces.new(loops[0]); bm.faces.new(loops[-1])
    return bm


def ring(y, rx, rz, rad, a0=0.0, a1=2 * PI, n=48, seg=10):
    """tube around an ellipse in the XZ plane; angles measured from +Z (front) towards +X"""
    full = abs(a1 - a0 - 2 * PI) < 1e-6
    k = n if full else n + 1
    pts = [(rx * math.sin(a0 + (a1 - a0) * i / n), y, rz * math.cos(a0 + (a1 - a0) * i / n)) for i in range(k)]
    return tube(pts, rad, seg, closed=full)


def box(w, h, d):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = T((v.co.x * w, v.co.z * h, -v.co.y * d))
    return bm


def rrect(w, h, r, n=6):
    pts = []
    for cx, cy, a in ((w - r, h - r, 0), (-w + r, h - r, PI / 2), (-w + r, -h + r, PI), (w - r, -h + r, 1.5 * PI)):
        for i in range(n + 1):
            t = a + PI / 2 * i / n; pts.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    return pts


def frame(w, h, r, iw, ih, ir, depth):
    """glasses frame: rounded rectangle with a rounded hole, extruded along +Z"""
    bm = bmesh.new(); o, i = rrect(w, h, r), rrect(iw, ih, ir); n = len(o)
    L = [[bm.verts.new(T((x, y, z))) for x, y in pts] for z in (0, depth) for pts in (o, i)]  # o0 i0 o1 i1
    for k in range(n):
        j = (k + 1) % n
        bm.faces.new((L[0][k], L[0][j], L[1][j], L[1][k])); bm.faces.new((L[2][k], L[3][k], L[3][j], L[2][j]))
        bm.faces.new((L[0][k], L[2][k], L[2][j], L[0][j])); bm.faces.new((L[1][k], L[1][j], L[3][j], L[3][k]))
    return bm


def text_mesh(ch, size):
    cu = bpy.data.curves.new("txt", 'FONT'); cu.body = ch; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    cu.extrude = 0.003; cu.offset = size * 0.035
    o = bpy.data.objects.new("txt", cu); col.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(me)
    for v in bm.verts: v.co = T((v.co.x, v.co.y, v.co.z))  # text lies in blender XY = three XY, facing +Z
    return bm


# ---------------------------------------------------------------- MAX
MAX = empty("MAX")

# legs
for side, L in ((-1, "L"), (1, "R")):
    hip = empty("hip" + L, MAX, (0.105 * side, 0.74, 0))
    obj("thigh" + L, limb(0.0, -0.33, 0.1, 0.09), "jean", hip, sub=1)
    knee = empty("knee" + L, hip, (0, -0.33, 0))
    obj("shin" + L, limb(0.0, -0.295, 0.09, 0.08), "jean", knee, sub=1)
    obj("cuff" + L, ring(-0.3, 0.082, 0.082, 0.017), "jean", knee, sub=1)
    def upper(x, y, z):
        y2 = y * (1.0 - 0.35 * max(0.0, z)) + 0.25 * max(0.0, -z) * max(0.0, y)   # low toe, higher heel
        return (x * 0.094 * (1 - 0.12 * max(0, -z)), max(y2 * 0.082, -0.045), z * 0.152)
    obj("shoe" + L, sph(1, 32, 20, upper), "shoe", knee, (0, -0.345, 0.055), sub=1)
    obj("sole" + L, sph(1, 32, 16, lambda x, y, z: (x * 0.1 * (1 - 0.1 * max(0, -z)), max(-0.016, min(0.016, y * 0.05)), z * 0.16)), "sole", knee, (0, -0.394, 0.055))
    obj("stripe" + L, box(0.012, 0.03, 0.13), "jak", knee, (0.089 * side, -0.352, 0.05), bevel=0.004)
    for i in range(3):
        z = 0.1 + i * 0.03; w = 0.04 - i * 0.005; yy = -0.285 - i * 0.012
        obj("lace%s%d" % (L, i), tube([(-w, yy - 0.006, z), (0, yy, z), (w, yy - 0.006, z)], 0.006, 8), "white", knee)

# hips and torso
obj("pelvis", sph(1, 32, 20, lambda x, y, z: (x * 0.2, y * 0.105, z * 0.13)), "jean", MAX, (0, 0.765, 0))
obj("hoodie", loft([(0.70, 0.215, 0.16), (0.80, 0.235, 0.172), (1.0, 0.245, 0.178), (1.15, 0.235, 0.17), (1.23, 0.16, 0.125), (1.28, 0.09, 0.08)], 32), "hood", MAX, sub=2)
GAP = 0.36
jb = loft([(0.765, 0.262, 0.205), (0.80, 0.275, 0.215), (0.95, 0.283, 0.222), (1.08, 0.28, 0.22), (1.17, 0.262, 0.205), (1.225, 0.21, 0.165), (1.262, 0.135, 0.118)], 48, cap=False)
bmesh.ops.delete(jb, geom=[f for f in jb.faces if abs(math.atan2(f.calc_center_median().x, -f.calc_center_median().y)) < GAP * (0.62 + 0.38 * min(1.0, max(0.0, (f.calc_center_median().z - 0.76) / 0.45)))], context='FACES')
obj("jacket", jb, "jak", MAX, sub=2, solid=0.02)
obj("hem", ring(0.772, 0.272, 0.213, 0.03, GAP * 0.72, 2 * PI - GAP * 0.72), "jakS", MAX, sub=1)
obj("collar", ring(1.25, 0.128, 0.112, 0.027, 0.62, 2 * PI - 0.62, 32), "jakS", MAX, sub=1)
for side in (-1, 1):
    obj("shoulderCap" + ("L" if side < 0 else "R"), sph(0.105, 32, 20), "jak", MAX, (0.25 * side, 1.15, 0))
    obj("string" + ("L" if side < 0 else "R"), cap(0.009, 0.1), "white", MAX, (0.045 * side, 1.1, 0.176))
    obj("zip" + ("L" if side < 0 else "R"), tube([(0.062 * side, 0.78, 0.214), (0.075 * side, 0.95, 0.222), (0.092 * side, 1.1, 0.214), (0.105 * side, 1.2, 0.15)], 0.008, 8), "jakS", MAX, sub=1)
obj("hoodRoll", ring(0, 0.11, 0.11, 0.05, n=32), "hood", MAX, (0, 1.2, -0.03), r=(0.25, 0, 0), sub=1)
# "?" patch on the chest (wearer's left, as in the approved design)
px = 0.16; pz = 0.222 * math.sqrt(1 - (px / 0.283) ** 2) + 0.024; pyaw = math.atan2(px / 0.283 ** 2, (pz - 0.024) / 0.222 ** 2)
patch = empty("patch", MAX, (px, 1.08, pz), (-0.08, pyaw, 0))
obj("patchDisc", loft([(-0.003, 0.05, 0.05), (0.003, 0.05, 0.05)], 40), "patch", patch, r=(PI / 2, 0, 0), bevel=0.0015)
obj("patchQ", text_mesh("?", 0.085), "ink", patch, (0, 0.002, 0.004), smooth=False)
obj("neck", cap(0.06, 0.05), "skin", MAX, (0, 1.24, 0), sub=1)

# arms and hands
for side, L in ((-1, "L"), (1, "R")):
    sh = empty("shoulder" + L, MAX, (0.28 * side, 1.14, 0), (0, 0, 0.13 * side))
    obj("upperArm" + L, limb(0.0, -0.22, 0.078, 0.068), "jak", sh, sub=1)
    el = empty("elbow" + L, sh, (0, -0.22, 0))
    obj("foreArm" + L, limb(0.0, -0.17, 0.068, 0.061), "jak", el, sub=1)
    obj("sleeveCuff" + L, ring(-0.18, 0.058, 0.058, 0.023, n=28), "jakS", el, sub=1)
    if side > 0:
        obj("watch", ring(-0.207, 0.052, 0.052, 0.014, n=28), "watch", el, sub=1)
        obj("watchFace", loft([(-0.006, 0.022, 0.022), (0.006, 0.022, 0.022)], 20), "watch", el, (0.058, -0.207, 0), r=(0, 0, PI / 2), bevel=0.002)
    wr = empty("wrist" + L, el, (0, -0.21, 0))
    obj("palm" + L, sph(1, 24, 16, lambda x, y, z: (x * 0.036, y * 0.06, z * 0.057)), "skin", wr, (0, -0.05, 0))
    for i, z in enumerate((-0.034, -0.012, 0.012, 0.034)):
        obj("finger%s%d" % (L, i), cap(0.014, (0.04, 0.05, 0.047, 0.036)[i]), "skin", wr, (0.004 * side, -0.12, z), (z * 2, 0, 0.1 * side))
    obj("thumb" + L, cap(0.016, 0.034), "skin", wr, (0.02 * side, -0.07, 0.05), (-0.6, 0, 0.4 * side))

# head
head = empty("head", MAX, (0, 1.5, 0)); R = 0.27
obj("skull", sph(R, 56, 36), "skin", head, s=(1, 1.02, 0.97))
for side in (-1, 1):
    obj("ear" + ("L" if side < 0 else "R"), sph(0.055, 24, 16), "skin", head, (0.262 * side, -0.02, -0.01), s=(0.5, 0.9, 0.8))
obj("nose", sph(0.035, 24, 16), "skin", head, (0, -0.05, 0.262), s=(1.1, 0.85, 0.8))
eyes = empty("eyes", head)
for side, L in ((-1, "L"), (1, "R")):
    e = empty("eye" + L, eyes, (0.092 * side, 0.03, 0.225))
    obj("eyeWhite" + L, sph(0.062, 32, 20), "eyeW", e, s=(0.85, 1.05, 0.5))
    obj("pupil" + L, sph(0.034, 24, 16), "pupil", e, (0.004 * side, -0.004, 0.027), s=(1, 1.1, 0.45))
    obj("glint" + L, sph(0.011, 12, 8), "glint", e, (0.014, 0.016, 0.045))
glasses = empty("glasses", head)
for side, L in ((-1, "L"), (1, "R")):
    obj("frame" + L, frame(0.078, 0.06, 0.022, 0.06, 0.043, 0.014, 0.02), "ink", glasses, (0.095 * side, 0.032, 0.252), (0, 0.12 * side, 0), bevel=0.004, smooth=False)
    obj("temple" + L, box(0.01, 0.014, 0.24), "ink", glasses, (0.178 * side, 0.04, 0.13), (0, -0.18 * side, 0), bevel=0.003, smooth=False)
obj("bridge", cap(0.008, 0.03), "ink", glasses, (0, 0.045, 0.275), (0, 0, PI / 2))
for side, L in ((-1, "L"), (1, "R")):
    obj("brow" + L, cap(0.014, 0.06), "hairS", head, (0.092 * side, 0.125, 0.245), (0, 0, PI / 2 + 0.06 * side))
obj("mouth", tube([(0.042 * math.cos(PI * i / 16), 0.042 * math.sin(PI * i / 16), 0) for i in range(17)], 0.007, 8), "mouth", head, (0, -0.125, 0.24), (0.25, 0, PI))
obj("mouthO", sph(0.034, 20, 14), "mouthIn", head, (0, -0.128, 0.245), s=(1, 1.3, 0.45))

# hair: faded sides and back, one sculpted top with a swept quiff, one highlight sweep
def cut(bm, co, no, clear=True):
    """slice the mesh with a plane (three coordinates); clear=True removes the side behind the normal"""
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=T(co), plane_no=T(no), clear_inner=clear, clear_outer=False)
def d3(v): return Vector((v.x, v.z, -v.y))
A = 0.36 * PI
fade = sph(1, 64, 40)
cut(fade, (0, -0.31, 0), (0, 1, 0))
nR, nL = Vector((-math.cos(A), 0, math.sin(A))), Vector((math.cos(A), 0, math.sin(A)))
cut(fade, (0, 0, 0), nR, False); cut(fade, (0, 0, 0), nL, False)
bmesh.ops.delete(fade, geom=[f for f in fade.faces if d3(f.calc_center_median()).dot(nR) > 0 and d3(f.calc_center_median()).dot(nL) > 0], context='FACES')
for v in fade.verts: v.co *= R * 1.035
obj("hairFade", fade, "hairS", head, (0, 0.01, -0.012), solid=0.006)
QD = Vector((0.14, 0.66, 0.74)).normalized()      # where the quiff is tallest: up, forward, a little to one side
def topshape(x, y, z):
    d = Vector((x, y, z)); a = d.angle(QD)
    bump = 0.42 * math.exp(-(a / 0.58) ** 2)
    k = R * (1.065 + bump)
    return (x * k + 0.05 * bump, y * k + 0.02 * bump, z * k + 0.03 * bump)
c35, s35 = math.cos(0.35), math.sin(0.35)
top = sph(1, 72, 48)
n3 = Vector((0, c35, -s35)); cut(top, n3 * math.cos(0.43 * PI), n3)
for v in top.verts:
    v.co = T(topshape(v.co.x, v.co.z, -v.co.y))
obj("hairTop", top, "hair", head, (0, 0.02, -0.015), solid=0.014)
hp = Vector(topshape(*(Vector((0.3, 0.72, 0.62)).normalized())))
obj("hairShine", sph(1, 32, 20, lambda x, y, z: (x * 0.1, y * 0.03, z * 0.075)), "hairH", head, (hp.x, hp.y + 0.012, hp.z - 0.02), (-0.75, 0, -0.5))

if OUT_BLEND:
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
bpy.ops.export_scene.gltf(filepath=OUT_GLB, export_format='GLB', export_apply=True, export_yup=True, export_animations=False)
print("MAX exported:", OUT_GLB, "objects:", len(bpy.data.objects))
