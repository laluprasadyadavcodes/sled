"""Sled landing scene, built and animated in Blender.

408 threads (one per visitor) twist into a cord that handwrites "sled",
run down the page and unravel. 25 survive (one per signup), group by place
into ropes and wind into coils, one turn per signup.

Run from the sled folder:
  /Applications/Blender.app/Contents/MacOS/Blender -b -P design/thread3d.py -- \
      --out design/frames/desktop --size 1600x1000 --frames 144 [--still 0.3] [--samples 16]

Outputs numbered WebP frames (0000.webp ...). --still renders one frame at
that point of the story (0..1) to <out>.webp, for quick checks.
--blend saves the scene as a .blend file so it can be opened in Blender.
"""
import math
import random
import sys

import bpy
import numpy as np

# ---------- arguments ----------
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
opts = {"--out": "design/frames/desktop", "--size": "1600x1000", "--frames": "144",
        "--samples": "24", "--still": None, "--blend": None, "--layout": "desktop"}
for i in range(0, len(argv), 2):
    opts[argv[i]] = argv[i + 1]
RES_X, RES_Y = (int(v) for v in opts["--size"].split("x"))
N_FRAMES = int(opts["--frames"])
PORTRAIT = opts["--layout"] == "mobile"

# ---------- the truth the art must tell ----------
PLACES = [  # name, colour, visits, signups, coil centre (x, y)
    ("r/webdev", "#FF3D1C", 140, 14, (-4.6, -39.6)),
    ("Discord server A", "#FFC21A", 40, 6, (0.6, -38.0)),
    ("WhatsApp group", "#FFFFFF", 18, 3, (4.0, -39.4)),
    ("X", "#0F2A5C", 210, 2, (6.6, -37.8)),
]
if PORTRAIT:  # stack the coils so they fit a tall frame
    PLACES = [
        ("r/webdev", "#FF3D1C", 140, 14, (-2.7, -37.4)),
        ("Discord server A", "#FFC21A", 40, 6, (2.9, -37.0)),
        ("WhatsApp group", "#FFFFFF", 18, 3, (-0.7, -42.8)),
        ("X", "#0F2A5C", 210, 2, (1.5, -43.6)),
    ]
SKY = "#B9D8EA"
WORLD_STRENGTH, SUN, FILL = 0.545, 1.94, 145
GROUND_GAIN = (1.0, 1.0, 1.0)  # tuned so the lit ground renders as SKY

# Story timing, as a fraction of the whole animation
T_WORD = 0.22    # the word "sled" is written
T_ROPE = 0.62    # the cord has unravelled, survivors start to group
T_COIL = 0.72    # ropes reach their coils
T_DONE = 0.92    # last turn lands; the rest is a hold

THREAD_R = 0.0105
CORD_R = 0.23
DS = 0.05
rng = random.Random(7)
np_rng = np.random.default_rng(7)


def hex_rgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


# ---------- paths ----------
def catmull(points, per=24):
    p = np.array(points, float)
    p = np.vstack([p[0], p, p[-1]])
    out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for t in np.linspace(0, 1, per, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2
                              + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(p[-2])
    return np.array(out)


def resample(poly, ds=DS):
    seg = np.linalg.norm(np.diff(poly, axis=0), axis=1)
    s = np.concatenate([[0], np.cumsum(seg)])
    n = max(2, int(s[-1] / ds) + 1)
    t = np.linspace(0, s[-1], n)
    return np.stack([np.interp(t, s, poly[:, k]) for k in range(poly.shape[1])], 1), s[-1]


# Handwritten "sled": one stroke, x-height 2, ascenders 4.6. Starts off the left edge.
WORD = [
    (-22, -1.6), (-15, -1.2), (-9, -0.4), (-6.6, 0.0),
    # s
    (-5.7, 0.9), (-5.0, 2.05), (-4.85, 1.55), (-4.35, 0.95), (-4.25, 0.35), (-4.7, 0.0),
    (-5.25, 0.2), (-4.75, 0.08), (-4.05, 0.05), (-3.3, 0.45),
    # l
    (-2.7, 1.8), (-2.3, 3.4), (-2.25, 4.45), (-2.6, 4.65), (-2.9, 4.2), (-2.75, 2.6),
    (-2.55, 1.0), (-2.25, 0.12), (-1.6, 0.02), (-0.95, 0.5),
    # e
    (-0.35, 1.15), (0.15, 1.8), (-0.15, 2.15), (-0.65, 1.75), (-0.7, 0.85), (-0.3, 0.12),
    (0.4, 0.0), (1.05, 0.45),
    # d
    (1.75, 1.3), (2.6, 1.95), (2.0, 2.0), (1.45, 1.55), (1.3, 0.7), (1.6, 0.1), (2.2, 0.0),
    (2.65, 0.55), (2.85, 2.2), (3.0, 4.6), (2.9, 3.0), (2.8, 1.0), (3.0, 0.15), (3.6, 0.0),
    (4.5, 0.4),
    # exit, then down the page
    (6.2, 0.6), (7.6, -0.6), (7.4, -3.4), (5.0, -6.6), (1.4, -9.0), (-1.4, -11.8),
    (-1.6, -15.2), (0.6, -18.6), (1.2, -22.0), (0.0, -25.5), (-0.4, -29.0), (0.4, -32.0),
]
if PORTRAIT:
    WORD[0:3] = [(-14, -1.6), (-10, -1.2), (-8, -0.4)]
    WORD[WORD.index((6.2, 0.6)):] = [(5.0, 0.6), (5.6, -1.4), (4.4, -4.6), (1.4, -7.4),
                                      (-1.6, -10.6), (-1.8, -14.6), (0.6, -18.6), (1.0, -22.4),
                                      (0.0, -26.0), (-0.2, -29.5), (0.2, -32.5)]

cord, CORD_LEN = resample(catmull(WORD, 28))
word_end_idx = int(np.argmin(np.linalg.norm(cord - np.array([5.0 if PORTRAIT else 6.2, 0.6]), axis=1)))
S_WORD = word_end_idx * DS                 # head position when the word is done
S_UNRAVEL = (int(np.argmin(np.abs(cord[:, 1] + 9.0)))) * DS  # unravelling begins
S_GROUP = CORD_LEN                          # survivors leave the cord here

tang = np.gradient(cord, axis=0)
tang /= np.linalg.norm(tang, axis=1, keepdims=True)
norm = np.stack([-tang[:, 1], tang[:, 0]], 1)


def cord_at(s):
    i = np.clip(s / DS, 0, len(cord) - 1)
    i0 = np.floor(i).astype(int)
    i1 = np.minimum(i0 + 1, len(cord) - 1)
    f = (i - i0)[..., None]
    return cord[i0] * (1 - f) + cord[i1] * f, norm[i0] * (1 - f) + norm[i1] * f


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


# ---------- threads ----------
colours, survivor_place = [], []
for pi, (_, col, visits, signups, _) in enumerate(PLACES):
    for k in range(visits):
        colours.append(pi)
        survivor_place.append(pi if k < signups else -1)
order = list(range(len(colours)))
rng.shuffle(order)
N = len(order)
GOLDEN = math.pi * (3 - math.sqrt(5))

# Rope paths: from the end of the cord to each coil, then an inward spiral.
ropes = []
for pi, (_, col, visits, signups, centre) in enumerate(PLACES):
    cx, cy = centre
    pitch = 0.1
    r_in = 0.22
    r_out = r_in + signups * pitch
    start = cord[-1]
    entry = np.array([cx - r_out * 0.15, cy + r_out])
    mid = (start + entry) / 2 + np.array([(cx - start[0]) * 0.25, 1.2])
    approach, _ = resample(catmull([cord[-12], start, mid, entry + np.array([-0.8, 0.25]), entry], 30))
    th = np.linspace(math.pi / 2 + 0.15, math.pi / 2 + 0.15 - 2 * math.pi * signups, 220 * signups)
    rr = np.linspace(r_out, r_in, len(th))
    spiral, _ = resample(np.stack([cx + rr * np.cos(th), cy + rr * np.sin(th)], 1))
    path = np.vstack([approach, spiral])
    ropes.append({"path": path, "n_approach": len(approach), "n_total": len(path),
                  "signups": signups, "members": []})

threads = []
for rank, idx in enumerate(order):
    pi = colours[idx]
    a = rank * GOLDEN
    r = CORD_R * math.sqrt((rank + 0.5) / N)
    surv = survivor_place[idx]
    if surv < 0:
        u = rng.random()
        s_end = S_UNRAVEL + (S_GROUP - S_UNRAVEL) * (0.04 + 0.92 * u ** 0.85)
    else:
        s_end = S_GROUP
        ropes[surv]["members"].append(len(threads))
    threads.append({"place": pi, "a": a, "r": r, "s_end": s_end, "surv": surv,
                    "ph": np_rng.uniform(0, 2 * math.pi, 6), "fq": np_rng.uniform(0.15, 0.6, 3)})

TWIST = 2.4
Z_CORD = 0.45


def cord_points(t, s):
    """Thread t sampled at cord parameters s (array). Returns (n,3)."""
    c, n = cord_at(s)
    un = smooth((s - S_UNRAVEL) / (S_GROUP - S_UNRAVEL))
    spread = 1 + 5.5 * un ** 1.3
    phi = t["a"] + TWIST * s * (1 - 0.7 * un)
    off = t["r"] * spread
    wob = un ** 1.2 * 1.6
    nx = sum(np.sin(t["fq"][k] * s + t["ph"][k]) for k in range(3)) / 3
    nz = sum(np.sin(t["fq"][k] * 1.3 * s + t["ph"][k + 3]) for k in range(3)) / 3
    lat = off * np.cos(phi) + wob * nx
    z = Z_CORD + off * np.sin(phi) + 0.5 * wob * nz
    # threads sag towards the ground as they come loose
    z = z * (1 - 0.45 * un)
    xy = c + n * lat[:, None]
    return np.column_stack([xy, z])


ROPE_TWIST = 9.0
Z_COIL = 0.12
for rope in ropes:
    m = rope["members"]
    p = rope["path"]
    tg = np.gradient(p, axis=0)
    tg /= np.linalg.norm(tg, axis=1, keepdims=True)
    rope["norm"] = np.stack([-tg[:, 1], tg[:, 0]], 1)
    rope["r"] = THREAD_R * 1.3 * math.sqrt(len(m))


def rope_points(t, j0, j1):
    rope = ropes[t["surv"]]
    k = rope["members"].index(threads.index(t)) if "k" not in t else t["k"]
    t["k"] = k
    n = len(rope["members"])
    j = np.arange(j0, j1)
    rr = rope["r"] * math.sqrt((k + 0.5) / n)
    phi = k * GOLDEN + ROPE_TWIST * j * DS
    p = rope["path"][j]
    nn = rope["norm"][j]
    zbase = np.interp(j, [0, rope["n_approach"]], [Z_CORD * 0.55, Z_COIL])
    return np.column_stack([p + nn * (rr * np.cos(phi))[:, None], zbase + rr * np.sin(phi)])


def build_thread(t):
    s = np.arange(0, t["s_end"] + 1e-6, DS)
    pts = cord_points(t, s)
    if t["surv"] < 0:
        return pts, len(pts), None
    rope = ropes[t["surv"]]
    blend = 40  # samples over which the thread eases from cord to rope
    rp = rope_points(t, 0, rope["n_total"])
    w = smooth(np.linspace(0, 1, blend))[:, None]
    tail = pts[-1]
    head = rp[:blend]
    # ease the thread from where it left the cord into its place in the rope
    shifted = head + (tail - head[0]) * (1 - w)
    full = np.vstack([pts, shifted, rp[blend:]])
    return full, len(pts), rope["n_approach"]


# ---------- time: which part of each thread is visible at story time tau ----------
def head_index(t, tau, n_cord, n_appr, n_total):
    """Number of points of thread t that are drawn at story time tau."""
    if tau <= T_WORD:
        s = S_WORD * smooth(tau / T_WORD) ** 0.9 if tau < T_WORD else S_WORD
    else:
        s = S_WORD + (S_GROUP - S_WORD) * ((min(tau, T_ROPE) - T_WORD) / (T_ROPE - T_WORD))
    i = s / DS
    if t["surv"] < 0 or tau <= T_ROPE:
        return min(i, n_cord) / n_total
    if tau <= T_COIL:
        f = (tau - T_ROPE) / (T_COIL - T_ROPE)
        return (n_cord + f * n_appr) / n_total
    f = min(1.0, (tau - T_COIL) / (T_DONE - T_COIL))
    return (n_cord + n_appr + f * (n_total - n_cord - n_appr)) / n_total


# ---------- scene ----------
scene = bpy.context.scene
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)

scene.render.engine = "BLENDER_EEVEE"
scene.render.resolution_x, scene.render.resolution_y = RES_X, RES_Y
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "Standard"
scene.view_settings.look = "None"
try:
    scene.eevee.taa_render_samples = int(opts["--samples"])
except AttributeError:
    pass
for attr, val in (("use_shadows", True), ("use_raytracing", True), ("shadow_ray_count", 2),
                  ("use_gtao", True), ("fast_gi_method", "GLOBAL_ILLUMINATION")):
    try:
        setattr(scene.eevee, attr, val)
    except (AttributeError, TypeError):
        pass

world = bpy.data.worlds.new("Sky")
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (1, 1, 1, 1)
bg.inputs[1].default_value = WORLD_STRENGTH
scene.world = world


def material(name, rgb, rough=0.5, sheen=0.4, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    for key in ("Sheen Weight", "Sheen"):
        if key in b.inputs:
            b.inputs[key].default_value = sheen
            break
    if emit:
        b.inputs["Emission Color"].default_value = (*rgb, 1)
        b.inputs["Emission Strength"].default_value = emit
    return m


# Ground: a sky-coloured plane that catches soft shadows.
bpy.ops.mesh.primitive_plane_add(size=400, location=(0, -20, 0))
ground = bpy.context.object
ground.data.materials.append(material("Ground", [c * g for c, g in zip(hex_rgb(SKY), GROUND_GAIN)], rough=0.95, sheen=0))

mats = [material(p[0], hex_rgb(p[1]), rough=0.42 if p[1] != "#0F2A5C" else 0.35,
                 sheen=0.6) for p in PLACES]

# Sun from the upper left, soft
bpy.ops.object.light_add(type="SUN", rotation=(math.radians(38), math.radians(-24), math.radians(-20)))
sun = bpy.context.object
sun.data.energy = SUN
sun.data.angle = math.radians(9)
bpy.ops.object.light_add(type="AREA", location=(-6, 6, 14))
fill = bpy.context.object
fill.data.energy = FILL
fill.data.size = 20

objects = []
for t in threads:
    pts, n_cord, n_appr = build_thread(t)
    t["n_cord"], t["n_appr"], t["n_total"] = n_cord, (n_appr or 0), len(pts)
    seg = np.linalg.norm(np.diff(pts, axis=0), axis=1)
    t["cum"] = np.concatenate([[0], np.cumsum(seg)]) / max(seg.sum(), 1e-6)
    cu = bpy.data.curves.new(f"t{len(objects)}", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = THREAD_R
    cu.bevel_resolution = 1
    cu.use_fill_caps = True
    cu.bevel_factor_mapping_end = "SPLINE"
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    flat = np.column_stack([pts, np.ones(len(pts))]).ravel()
    sp.points.foreach_set("co", flat)
    ob = bpy.data.objects.new(cu.name, cu)
    ob.data.materials.append(mats[t["place"]])
    scene.collection.objects.link(ob)
    objects.append(ob)


# ---------- camera ----------
cam_data = bpy.data.cameras.new("Cam")
cam_data.lens = 50
cam_data.sensor_fit = "HORIZONTAL"
cam = bpy.data.objects.new("Cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
TILT = math.radians(22)

if PORTRAIT:
    KEYS = [  # tau, look-at x, y, distance
        (0.00, -0.4, -4.2, 19), (T_WORD, -0.4, -4.2, 19), (0.36, 0.4, -12, 19),
        (0.50, 0.0, -21, 19.5), (T_ROPE, 0.0, -30, 20), (T_COIL, 0.0, -38.5, 20),
        (T_DONE, 0.0, -41.0, 19.5), (1.0, 0.0, -41.0, 19.5)]
else:
    KEYS = [
        (0.00, 1.4, -0.2, 24), (T_WORD, 1.4, -0.4, 24), (0.36, 2.4, -8.4, 24),
        (0.50, 1.0, -18.5, 24), (T_ROPE, 0.8, -29.5, 25), (T_COIL, 0.8, -36.6, 24),
        (T_DONE, 0.8, -37.6, 23.5), (1.0, 0.8, -37.6, 23.5)]


def cam_at(tau):
    ts = [k[0] for k in KEYS]
    i = max(0, min(len(KEYS) - 2, int(np.searchsorted(ts, tau, side="right")) - 1))
    a, b = KEYS[i], KEYS[i + 1]
    f = smooth((tau - a[0]) / (b[0] - a[0]))
    x, y, d = (a[j] * (1 - f) + b[j] * f for j in (1, 2, 3))
    return x, y, d


def place_camera(tau):
    x, y, d = cam_at(tau)
    cam.location = (x, y - d * math.sin(TILT), d * math.cos(TILT))
    cam.rotation_euler = (TILT, 0, 0)


def pose(tau):
    for t, ob in zip(threads, objects):
        f = head_index(t, tau, t["n_cord"], t["n_appr"], t["n_total"])
        i = min(int(f * (t["n_total"] - 1)), t["n_total"] - 1)
        e = float(t["cum"][i])
        ob.data.bevel_factor_end = e
        ob.hide_render = e <= 0.0005
    place_camera(tau)


# ---------- render ----------
if opts["--blend"]:
    pose(1.0)
    bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath(opts["--blend"]))

img = scene.render.image_settings
img.file_format = "WEBP"
img.quality = int(opts.get("--quality", 72))
img.color_mode = "RGB"

if opts["--still"] is not None:
    pose(float(opts["--still"]))
    scene.render.filepath = opts["--out"] + ".webp"
    bpy.ops.render.render(write_still=True)
else:
    start = int(opts.get("--from", 0))
    for f in range(start, N_FRAMES):
        tau = f / (N_FRAMES - 1)
        pose(tau)
        scene.render.filepath = f"{opts['--out']}/{f:04d}.webp"
        bpy.ops.render.render(write_still=True)
        print(f"FRAME {f + 1}/{N_FRAMES}", flush=True)

# ---------- label positions for the page ----------
# Where each coil sits in the last frame, as fractions of the frame (0,0 = top left),
# so the HTML labels can be placed under the coils.
import json
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

pose(1.0)
bpy.context.view_layer.update()
labels = []
for (name, col, visits, signups, (cx, cy)) in PLACES:
    r_out = 0.22 + signups * 0.1
    below = world_to_camera_view(scene, cam, Vector((cx, cy - r_out - 0.25, 0)))
    centre = world_to_camera_view(scene, cam, Vector((cx, cy, 0)))
    labels.append({"place": name, "visits": visits, "signups": signups,
                   "x": round(below.x, 4), "y": round(1 - below.y, 4),
                   "cx": round(centre.x, 4), "cy": round(1 - centre.y, 4)})
timing = {"word": T_WORD, "rope": T_ROPE, "coil": T_COIL, "done": T_DONE}
dest = (opts["--out"] + ".json") if opts["--still"] is not None else f"{opts['--out']}/scene.json"
with open(dest, "w") as fh:
    json.dump({"frames": N_FRAMES, "size": [RES_X, RES_Y], "timing": timing, "coils": labels}, fh, indent=1)
print("LABELS", dest, flush=True)
