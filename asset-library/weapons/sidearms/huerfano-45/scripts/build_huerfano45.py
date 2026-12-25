"""Huerfano .45 - original fictional .45 ACP semi-automatic (A0 prototype P1).

Run:  python build_huerfano45.py            (with the `bpy` module)
  or: blender -b --factory-startup -P build_huerfano45.py
Env:  EOW_QUICK=1 for fast low-res iteration, EOW_NORENDER=1 to skip renders.

Design frame used below: f = forward, u = up, w = gun's right, all in millimetres.
The origin matches the game's current viewmodel: bore axis at u = +27.
"""
import math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "..", "..", "tools", "blender"))
import bpy, bmesh
from mathutils import Vector
import eow

ASSET = os.path.dirname(HERE)
eow.reset()

S = eow.surface
srgb = eow.srgb
gunmetal = S("gunmetal", srgb("56585b"), 0.36, 1.0, wear=srgb("a9a8a4"), wear_amount=0.75,
             grime=srgb("241d18"), grime_amount=0.45, bump=0.000012)
steel = S("steel", srgb("8f8c86"), 0.27, 1.0, wear=srgb("d8d5cc"), wear_amount=0.5,
          grime=srgb("35271c"), grime_amount=0.45, bump=0.000010, noise_scale=90)
graphite = S("graphite", srgb("3c3d3c"), 0.55, 0.65, wear=srgb("77756f"), wear_amount=0.55,
             grime=srgb("3a2c1f"), grime_amount=0.35, bump=0.00003, bump_scale=1400)
polymer = S("polymer", srgb("3d3229"), 0.72, 0.0, grime=srgb("4a3a2a"), grime_amount=0.4,
            bump=0.00045, bump_scale=750, bevel=0.0008)
brass = S("brass", srgb("a8834a"), 0.3, 1.0, grime=srgb("3c2a14"), grime_amount=0.55, variation=0.18)
oxide = S("oxide", srgb("8a3b1f"), 0.55, 0.2, wear=srgb("9a958c"), wear_amount=0.8, variation=0.2)
black = S("bore", srgb("050505"), 0.8, 0.0, bevel=0)


def P(f, u, w=0.0):
    return Vector((-w / 1000, -f / 1000, u / 1000))


def finish(ob, bevel=0.6, segments=2, angle=32):
    if bevel:
        m = ob.modifiers.new("bevel", "BEVEL")
        m.width = bevel / 1000
        m.segments = segments
        m.limit_method = "ANGLE"
        m.angle_limit = math.radians(34)
        m.harden_normals = False
        eow.apply_modifiers(ob)
    for p in ob.data.polygons:
        p.use_smooth = True
    ob.data.set_sharp_from_angle(angle=math.radians(angle))
    return ob


def rings(name, loops, mat):
    n = len(loops[0])
    verts = [v for loop in loops for v in loop]
    faces = [list(range(n))[::-1], [(len(loops) - 1) * n + i for i in range(n)]]
    for k in range(len(loops) - 1):
        for i in range(n):
            a, b = k * n + i, k * n + (i + 1) % n
            faces.append([a, b, b + n, a + n])
    return eow.mesh_object(name, verts, faces, mat)


def prism(name, pts, width, mat, w=0.0, bevel=0.8):
    """Extrude a side-view profile [(f,u)...] to `width`, centred on w."""
    loops = [[P(f, u, w + s * width / 2) for f, u in pts] for s in (-1, 1)]
    return finish(rings(name, loops, mat), bevel)


def octa(name, sections, mat, bevel=0.5):
    """Chamfered octagonal loft along f. sections: (f, half_w, u0, u1, chamfer)."""
    loops = []
    for f, hw, u0, u1, c in sections:
        pts = [(hw - c, u1), (hw, u1 - c), (hw, u0 + c), (hw - c, u0),
               (-hw + c, u0), (-hw, u0 + c), (-hw, u1 - c), (-hw + c, u1)]
        loops.append([P(f, u, x) for x, u in pts])
    return finish(rings(name, loops, mat), bevel)


def cyl(name, f0, f1, r, mat, u=27.0, w=0.0, seg=36, bevel=0.5, r1=None):
    loops = [[P(f, u + rr * math.sin(2 * math.pi * i / seg), w + rr * math.cos(2 * math.pi * i / seg))
              for i in range(seg)] for f, rr in ((f0, r), (f1, r if r1 is None else r1))]
    return finish(rings(name, loops, mat), bevel)


def pin(name, f, u, r, w0, w1, mat, seg=20, bevel=0.4):
    """Cylinder whose axis runs across the gun (screws, pins)."""
    loops = [[P(f + r * math.cos(2 * math.pi * i / seg), u + r * math.sin(2 * math.pi * i / seg), w)
              for i in range(seg)] for w in (w0, w1)]
    return finish(rings(name, loops, mat), bevel)


def cut(ob, cutters, mat=None):
    for c in cutters:
        m = ob.modifiers.new("cut", "BOOLEAN")
        m.object = c
        m.operation = "DIFFERENCE"
        m.solver = "EXACT"
        if mat:
            m.material_mode = "TRANSFER"
        eow.apply_modifiers(ob)
        bpy.data.objects.remove(c)
    for p in ob.data.polygons:
        p.use_smooth = True
    ob.data.set_sharp_from_angle(angle=math.radians(32))
    return ob


def box(name, f0, f1, u0, u1, w0, w1, mat, bevel=0.0, skew=0.0):
    pts = [(f0, u0), (f1, u0), (f1 + skew, u1), (f0 + skew, u1)]
    loops = [[P(f, u, w) for f, u in pts] for w in (w0, w1)]
    return finish(rings(name, loops, mat), bevel)


def screw(parts, name, f, u, side, face, r=3.0):
    """Socket-head screw standing `face` mm from the centreline on side (+1 right, -1 left)."""
    head = pin(name, f, u, r, side * (face - 1.0), side * (face + 1.1), steel)
    hexa = pin(name + "_hex", f, u, r * 0.5, side * (face + 0.2), side * (face + 2.0), black, seg=6, bevel=0)
    cut(head, [hexa])
    parts.append(head)
    parts.append(pin(name + "_floor", f, u, r * 0.52, side * (face - 0.2), side * (face + 0.3), black, seg=6, bevel=0))


body, slide, mag, trig, ham, barrel = [], [], [], [], [], []

# ---- slide: short heavy breech block, the only large reciprocating mass
s = octa("slide", [(-101, 13.0, 16, 43, 4), (-96, 15.5, 13, 46, 6), (-2, 15.5, 13, 46, 6), (5, 14.0, 14.5, 44.5, 6)], gunmetal, 0.7)
cuts = [box(f"serr{k}{sd}", -90 + k * 7.6, -87 + k * 7.6, 8, 52, sd * 14.4, sd * 20, gunmetal, skew=7)
        for k in range(4) for sd in (-1, 1)]
cuts.append(box("port", -40, -7, 29, 60, 4, 30, black))
cuts.append(box("flat_l", -52, 0, 21, 36, -40, -14.6, gunmetal))
cuts.append(box("topgroove", -70, -44, 44.6, 60, -3, 3, gunmetal))
cut(s, cuts)
slide.append(s)
slide.append(cyl("chamber_hood", -41, -6, 9.6, steel, u=30))
slide.append(box("extractor", -52, -38, 31, 34.5, 14.6, 16.6, steel, 0.4))
# rear sight: two protective ears on a dovetail base
slide.append(prism("rs_base", [(-95, 45), (-76, 45), (-79, 48.5), (-93, 48.5)], 22, graphite))
for sd in (-1, 1):
    slide.append(prism(f"rs_ear{sd}", [(-93, 48), (-82, 48), (-86, 55), (-93, 55)], 5.5, graphite, w=sd * 6.5, bevel=0.6))
# stamped data plate + lettering on the left flat
slide.append(box("plate", -50, -4, 23, 34.5, -15.4, -14.2, brass, 0.35))
for i, (txt, size, f, u) in enumerate((("HUERFANO .45", 5.6, -47.5, 27.9), ("WALSEN ARMS CO.  No 0117", 2.9, -47.5, 24.3))):
    cu = bpy.data.curves.new(f"txt{i}", "FONT")
    cu.body = txt
    cu.size = size / 1000
    cu.extrude = 0.00022
    cu.resolution_u = 3
    t = eow.link(bpy.data.objects.new(f"txt{i}", cu))
    width = max(t.dimensions.x, 1e-6)
    bpy.context.view_layer.update()
    width = t.dimensions.x
    t.scale.x = min(1.0, 0.042 / width)
    # reads left-to-right from the gun's left side: local x -> Blender +Y (rearward)
    t.rotation_euler = (math.radians(90), 0, math.radians(90))
    t.location = P(-6.5, u, -15.45)
    bpy.context.view_layer.update()
    eow.select_only([t])
    bpy.ops.object.convert(target="MESH")
    t = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    t.data.materials.clear()
    t.data.materials.append(black)
    slide.append(t)

# ---- fixed front: locking collar, rotating barrel, vented shroud, recoil tube
body.append(cyl("lock_collar", 5.6, 19, 14.2, graphite, bevel=1.2))
for k in range(18):
    a = 2 * math.pi * k / 18
    body.append(cyl(f"knurl{k}", 8, 16.5, 1.25, gunmetal, u=27 + 14.1 * math.sin(a), w=14.1 * math.cos(a), seg=8, bevel=0.3))
br = cyl("barrel", 5, 134, 8.2, steel)
cut(br, [cyl("borecut", 90, 150, 5.73, black, bevel=0)])
barrel.append(br)
barrel.append(cyl("bore_floor", 89, 90.4, 5.9, black, bevel=0))
for f in (24, 29):
    barrel.append(cyl(f"barrel_band{f}", f, f + 2.4, 9.3, steel))

sh = octa("shroud", [(36, 12.5, 14.5, 39.5, 6.5), (42, 15, 12, 42, 7), (116, 15, 12, 42, 7), (121, 14, 13, 41, 7)], gunmetal, 0.6)
cuts = [cyl("shroud_bore", 20, 140, 11.2, black, bevel=0)]
for k in range(5):   # side vents, raked
    f = 51 + k * 12.5
    cuts.append(box(f"vent{k}", f, f + 6.5, 21.5, 33, -25, 25, gunmetal, 1.4, skew=5))
for k in range(4):   # upper chamfer drillings
    for sd in (-1, 1):
        c = cyl(f"drill{k}{sd}", 0, 1, 2.3, black, seg=16, bevel=0)
        a, b = P(58 + k * 13, 27, 0), P(58 + k * 13, 49, sd * 22)
        d = b - a
        r = 0.0023
        x = d.orthogonal().normalized()
        y = d.normalized().cross(x)
        loops = [[p + (x * math.cos(2 * math.pi * i / 16) + y * math.sin(2 * math.pi * i / 16)) * r for i in range(16)] for p in (a, b)]
        bpy.data.objects.remove(c)
        cuts.append(rings(f"drill{k}{sd}", loops, black))
cut(sh, cuts)
body.append(sh)
# top rib on standoffs
rib = prism("rib", [(38, 44.2), (119, 44.2), (116, 47.6), (42, 47.6)], 8, graphite, bevel=0.5)
body.append(rib)
for f in (42, 61, 80, 99, 114):
    body.append(box(f"standoff{f}", f, f + 4, 41, 44.6, -3, 3, graphite, 0.3))
# muzzle crown + front sight
mz = cyl("muzzle_cap", 119, 133, 14.6, graphite, bevel=1.4)
cut(mz, [cyl("mz_bore", 100, 160, 9.3, black, bevel=0)] +
    [box(f"mz_notch{i}", 126.5, 129.5, u0, u1, -30, 30, graphite) for i, (u0, u1) in enumerate(((35, 39), (15, 19)))])
body.append(mz)
crown = cyl("crown", 130.5, 136, 10.4, brass, bevel=0.8)
cut(crown, [cyl("crown_bore", 100, 160, 8.4, black, bevel=0)])
body.append(crown)
body.append(prism("fs_ramp", [(118, 40.5), (132, 40.5), (129.5, 49), (127, 54), (123.5, 54)], 4.2, graphite, bevel=0.5))
body.append(cyl("fs_bead", 122.6, 126, 1.25, brass, u=53.6, seg=12, bevel=0.3))
# recoil-spring tube (reads like a pneumatic reservoir)
body.append(cyl("tube", 14, 107, 8.6, gunmetal, u=0.5))
body.append(cyl("tube_cap", 107, 118, 9.8, steel, u=0.5, bevel=1.4))
for k in range(16):
    a = 2 * math.pi * k / 16
    body.append(cyl(f"capk{k}", 109.5, 115.5, 0.95, steel, u=0.5 + 9.7 * math.sin(a), w=9.7 * math.cos(a), seg=8, bevel=0.2))
body.append(cyl("tube_plug", 117.5, 120, 4.2, brass, u=0.5, seg=6, bevel=0.5))
for f in (62, 96):   # clamp straps tying tube to shroud
    body.append(octa(f"clamp{f}", [(f, 11.4, -10.2, 14, 6), (f + 8, 11.4, -10.2, 14, 6)], graphite, 0.8))
    for sd in (-1, 1):
        screw(body, f"clampscrew{f}{sd}", f + 4, 8.5, sd, 11.2, 2.6)

# ---- frame / lower receiver
frame = prism("frame", [(-99, 13.5), (44, 13.5), (50, 9), (50, -3), (43, -8), (-46, -8), (-56, -13),
                        (-92, -13), (-101, -2), (-110, 7), (-108, 10.5), (-100, 10)], 25, graphite, bevel=1.5)
cut(frame, [box("frame_relief_l", -20, 36, -3, 7, -30, -11.6, graphite), box("frame_relief_r", -20, 36, -3, 7, 11.6, 30, graphite),
            cyl("tube_seat", 12, 90, 9.2, black, u=0.5, bevel=0)])
body.append(frame)
# exposed trigger bar and its pivot screws (left), takedown lever (left), safety (both)
body.append(prism("trigbar", [(-58, -1), (-24, -1), (-18, 3.5), (8, 3.5), (8, 6), (-19, 6), (-25, 1.8), (-58, 1.8)], 1.8, steel, w=-12.4, bevel=0.3))
for i, (f, u) in enumerate(((-56, 0.4), (6, 4.7))):
    screw(body, f"barscrew{i}", f, u, -1, 13.0, 2.4)
for i, (f, u) in enumerate(((30, 2), (-12, -3.5))):
    screw(body, f"rscrew{i}", f, u, 1, 11.7 if i == 0 else 12.4, 2.8)
body.append(prism("takedown", [(14, 8), (31, 9), (31, 12), (14, 12.5)], 2.4, oxide, w=-13.2, bevel=0.6))
body.append(pin("takedown_hub", 16, 10, 3.4, -11, -15, steel))
for sd in (-1, 1):
    body.append(pin(f"safety_hub{sd}", -72, 5, 4.2, sd * 12, sd * 14.6, gunmetal))
    body.append(prism(f"safety{sd}", [(-72, 2.4), (-57, 4.4), (-57, 8.2), (-72, 8.6)], 2.6, oxide, w=sd * 14.6, bevel=0.8))
# trigger guard: squared, forward-raked loop
guard = prism("guard", [(-48, -6), (20, -6), (23, -10), (17, -33), (10, -38), (-36, -38), (-46, -31), (-52, -10)], 10, graphite, bevel=1.6)
cut(guard, [prism("guard_void", [(-46, -5), (16.5, -5), (12.5, -31), (8, -33.5), (-35, -33.5), (-42, -28), (-47, -12)], 30, graphite, bevel=2.0)])
body.append(guard)

# ---- grip: raked, waisted, with a tail; stippled side panels
grip = prism("grip_core", [(-47, -7), (-99, -10), (-103, -20), (-108, -45), (-119, -78), (-129, -103),
                           (-127, -108), (-84, -108), (-80, -101), (-72, -75), (-65, -52), (-57, -30), (-52, -12)], 24, graphite, bevel=4.0)
cut(grip, [prism("magwell", [(-61, -14), (-90, -14), (-116, -115), (-88, -115)], 17.4, black, bevel=0)])
body.append(grip)
body.append(prism("backstrap", [(-99.5, -12), (-105, -21), (-110, -45), (-121, -78), (-130.5, -102), (-126, -103), (-116, -77), (-105, -45), (-96, -14)], 20, polymer, bevel=2.5))
for sd in (-1, 1):
    pts = [(-58, -16), (-94, -17), (-101, -40), (-112, -74), (-121, -99), (-88, -101), (-78, -76), (-69, -48), (-61, -26)]
    panel = prism(f"panel{sd}", pts, 6.5, polymer, w=sd * 13.0, bevel=2.8)
    # horizontal traction grooves in the lower half
    cut(panel, [box(f"g{sd}{k}", -130, -60, -66 - k * 7, -63.6 - k * 7, sd * 14.6, sd * 22, polymer) for k in range(4)])
    body.append(panel)
    screw(body, f"gripscrew_a{sd}", -77, -27, sd, 16.0, 3.4)
    screw(body, f"gripscrew_b{sd}", -102, -91.5, sd, 16.0, 3.4)
    body.append(pin(f"medallion{sd}", -86, -45, 7.0, sd * 15.4, sd * 16.8, brass, seg=6, bevel=0.6))
    body.append(pin(f"medallion_in{sd}", -86, -45, 4.2, sd * 16.4, sd * 17.2, oxide, seg=6, bevel=0.4))
body.append(pin("lanyard_boss", -125, -108, 4.0, -5, 5, steel))

# ---- magazine (separate node; 7 rounds)
mag.append(prism("mag_body", [(-64, -16), (-89, -16), (-114, -104), (-89, -104)], 15.5, steel, bevel=1.2))
mag.append(prism("mag_base", [(-83.5, -108.2), (-128, -108.2), (-131, -117), (-126, -119), (-86, -119), (-81, -113)], 27, polymer, bevel=1.8))
mag.append(prism("mag_floor", [(-92, -118.6), (-122, -118.6), (-121, -121), (-93, -121)], 18, oxide, bevel=0.6))

# ---- trigger + hammer (separate nodes)
trig.append(prism("trigger", [(-24, -5), (-15, -5), (-17, -13), (-16, -21), (-11, -28), (-14.5, -30), (-21, -24), (-24.5, -15)], 6.5, steel, bevel=1.0))
h = prism("hammer", [(-101, 17), (-99, 27), (-103, 35), (-112, 40), (-118, 37), (-118, 30), (-111, 25), (-108, 16)], 7, gunmetal, bevel=1.0)
cut(h, [pin("ham_hole", -110.5, 32.5, 3.6, -10, 10, black)])
ham.append(h)
ham.append(pin("ham_pin", -104, 16, 3.2, -13.2, 13.2, steel))

# ------------------------------------------------------------ assemble, UV, bake
root = eow.empty("Huerfano45", size=0.05)
groups = {"body": body, "slide": slide, "barrel": barrel, "magazine": mag, "trigger": trig, "hammer": ham}
pivots = {"body": (0, 0), "slide": (-48, 27), "barrel": (5, 27), "magazine": (-90, -60), "trigger": (-20, -5), "hammer": (-104, 16)}
obs = {k: eow.join(v, k) for k, v in groups.items()}
for o in obs.values():
    eow.select_only([o])
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    tm = o.modifiers.new("tri", "TRIANGULATE")
    tm.keep_custom_normals = True
    eow.apply_modifiers(o)
eow.unwrap(list(obs.values()), margin=0.0025)
eow.bake(list(obs.values()), "Huerfano45", 2048, os.path.join(ASSET, "textures"), "M_Huerfano45")

for k, o in obs.items():
    bpy.context.scene.cursor.location = P(*pivots[k])
    eow.select_only([o])
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    o.parent = root
    o.matrix_parent_inverse.identity()
    o.name = k


def socket(name, f, u, w=0.0, parent=root):
    bpy.context.view_layer.update()
    e = eow.empty(name, parent=parent)
    e.matrix_parent_inverse = parent.matrix_world.inverted()
    e.location = P(f, u, w)
    return e


socket("socket_muzzle", 136, 27)
socket("socket_eject", -23, 40, 17)
socket("socket_grip_r", -88, -45)
socket("socket_grip_l", -70, -55, -14)
socket("socket_magwell", -101, -110)
socket("socket_sight_rear", -90, 53.8)
socket("socket_sight_front", 124, 53.8)

eow.export_glb(os.path.join(ASSET, "export", "huerfano45.glb"))
eow.save_blend(os.path.join(ASSET, "source", "huerfano45.blend"))

st = eow.stats(list(obs.values()))
dims = [o.matrix_world @ Vector(c) for o in obs.values() for c in o.bound_box]
st["dimensions_m"] = {a: round(max(v[i] for v in dims) - min(v[i] for v in dims), 4) for i, a in enumerate(("width", "length", "height"))}
eow.write_json(os.path.join(ASSET, "stats.json"), st)
print("STATS", st)

if os.environ.get("EOW_NORENDER") != "1":
    center = (0, -0.004, -0.032)
    cam = eow.studio(0.16, center)
    out = os.path.join(ASSET, "previews")
    wanted = os.environ.get("EOW_VIEWS")
    views = {
        "hero": dict(direction=(1.0, -0.75, 0.38), dist=0.78, lens=90),
        "left": dict(direction=(1, 0, 0), dist=1.0, ortho=0.30),
        "right": dict(direction=(-1, 0, 0), dist=1.0, ortho=0.30),
        "rear34": dict(direction=(0.8, 1.0, 0.45), dist=1.1, lens=85),
        "muzzle": dict(direction=(0.45, -1.0, 0.18), dist=0.70, lens=85),
        "top": dict(direction=(0.001, 0.0, 1), dist=1.0, ortho=0.30),
    }
    for name, v in views.items():
        if not wanted or name in wanted.split(","):
            eow.shot(cam, os.path.join(out, name + ".png"), center=center, **v)
