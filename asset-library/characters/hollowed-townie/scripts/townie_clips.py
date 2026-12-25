"""Animation clips for the Hollowed Townie.

Poses are written as armature-space rotations (degrees) relative to the parent:
  +X  tips the head/torso FORWARD; for a hanging limb, -X swings it forward.
  +Y  rolls toward the character's left.   +Z  turns toward the character's left.
Every keyed frame is grounded: the pelvis is shifted so the lowest point touches z = 0.
Timing follows the game's constants (windup 0.6 s, strike 0.14 s, recover 1.2 s,
hurt 0.35 s, collapse 1.0 s, recognise 0.6 s).
"""
import math
import numpy as np
import bpy
from mathutils import Euler, Quaternion, Vector

FPS = 30


def q_local(pb, deg):
    rest = pb.bone.matrix_local.to_quaternion()
    world = Euler([math.radians(a) for a in deg], "XYZ").to_quaternion()
    return rest.inverted() @ world @ rest


def S(t, period, phase=0.0):
    return math.sin(2 * math.pi * (t / period + phase))


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def keys(t, table):
    """Smoothly interpolate [(time, {bone: (x,y,z)})] at t."""
    if t <= table[0][0]:
        return table[0][1]
    for (t0, a), (t1, b) in zip(table, table[1:]):
        if t <= t1:
            k = ease((t - t0) / (t1 - t0))
            return {n: tuple(x + (y - x) * k for x, y in zip(a.get(n, (0, 0, 0)), b.get(n, (0, 0, 0))))
                    for n in set(a) | set(b)}
    return table[-1][1]


def add(*poses):
    out = {}
    for p in poses:
        for n, v in p.items():
            out[n] = tuple(a + b for a, b in zip(out.get(n, (0, 0, 0)), v))
    return out


def idle(t):
    T = 4.0
    b = S(t, T / 2)
    twitch = math.exp(-((t - 2.65) / 0.07) ** 2)
    return {"Spine": (1.0 * b, 1.2 * S(t, T), 0), "Chest": (1.6 * b, 0, 0), "Pelvis": (0, 1.0 * S(t, T), 0),
            "Neck": (1.5 * S(t, T, .2), 0, 0), "Head": (2.0 * S(t, T, .35), 4 * S(t, T, .1) + 9 * twitch, 5 * S(t, T, .6) - 7 * twitch),
            "Jaw": (3 + 3 * S(t, T / 2, .3), 0, 0), "Shoulder.L": (0, -1.5 * b, 0), "Shoulder.R": (0, 1.0 * b, 0),
            "UpperArm.L": (1.5 * S(t, T, .15), 0, 0), "UpperArm.R": (2.0 * S(t, T, .4), 0, 0),
            "Hand.R": (-14 * twitch, 0, 0), "Forearm.L": (-2 + 1.5 * S(t, T, .5), 0, 0)}


def shamble(t):
    T = 1.6
    u = (t / T) % 1.0
    # left leg leads normally; the right leg is stiff and dragged
    sl = math.sin(2 * math.pi * u)
    lift_l = max(0.0, math.cos(2 * math.pi * u))
    lift_r = max(0.0, -math.cos(2 * math.pi * u))
    return {"Pelvis": (3, 4.0 * sl + 2, 6 * sl), "Spine": (7 + 2 * S(t, T / 2), -3 * sl - 2, -4 * sl), "Chest": (6, -2 * sl, -4 * sl),
            "Neck": (4, 0, 2 * sl), "Head": (-9 + 4 * S(t, T / 2, .2), 7 + 3 * sl, 3 * sl), "Jaw": (6 + 3 * S(t, T / 2), 0, 0),
            "Thigh.L": (-23 * sl - 4, 0, 0), "Shin.L": (8 + 36 * lift_l, 0, 0), "Foot.L": (-9 * lift_l + 8 * sl, 0, 0),
            "Thigh.R": (15 * sl - 2, 0, 5), "Shin.R": (6 + 13 * lift_r, 0, 0), "Foot.R": (12 * lift_r - 4 * sl, 0, 7),
            "UpperArm.L": (-6 + 9 * S(t, T, .55), -2, 0), "Forearm.L": (-7 - 5 * S(t, T, .4), 0, 0),
            "UpperArm.R": (-9 - 7 * S(t, T, .45), 3, 0), "Forearm.R": (-4 - 6 * S(t, T, .3), 0, 0),
            "Hand.L": (6 * S(t, T, .3), 0, 0), "Hand.R": (6 * S(t, T, .2), 0, 0)}


DETECT = [(0.0, {}),
          (0.10, {"Head": (5, -4, -3), "Jaw": (-2, 0, 0)}),
          (0.27, {"Head": (-27, -13, 2), "Neck": (-13, 0, 0), "Chest": (-7, 0, 0), "Jaw": (14, 0, 0),
                  "Shoulder.L": (0, -13, 0), "Shoulder.R": (0, 8, 0), "Forearm.L": (-12, 0, 0), "Hand.L": (-18, 0, 0), "Hand.R": (-15, 0, 0)}),
          (0.60, {"Head": (-22, -15, 0), "Neck": (-10, 0, 0), "Chest": (-4, 0, 0), "Spine": (-2, 0, 0), "Jaw": (10, 0, 0),
                  "Shoulder.L": (0, -8, 0), "Shoulder.R": (0, 5, 0), "UpperArm.R": (-7, 0, 0), "Forearm.R": (-16, 0, 0), "Forearm.L": (-8, 0, 0)})]


def investigate(t):
    T = 3.2
    look = S(t, T)
    return {"Spine": (5 + 2 * S(t, T / 2), 0, 9 * look), "Chest": (5, 0, 9 * S(t, T, -.04)), "Neck": (6, 0, 12 * S(t, T, .03)),
            "Head": (-10 + 5 * S(t, T / 2, .2), 13 * S(t, T, .25), 22 * S(t, T, .06)), "Jaw": (5 + 4 * S(t, T / 4), 0, 0),
            "Pelvis": (0, 3 * look, 3 * look), "Shoulder.L": (0, -4, 0),
            "UpperArm.R": (-14 - 6 * look, 3, 0), "Forearm.R": (-30 - 10 * S(t, T, .2), 0, 0), "Hand.R": (-10 * S(t, T / 2), 0, 0),
            "UpperArm.L": (-4 * look, 0, 0), "Forearm.L": (-9, 0, 0)}


WINDUP = {"Pelvis": (-3, 0, -12), "Spine": (-6, -4, -18), "Chest": (-9, -6, -20), "Neck": (3, 0, 14), "Head": (-6, 9, 26), "Jaw": (16, 0, 0),
          "Shoulder.R": (0, 14, -10), "UpperArm.R": (-112, 46, 0), "Forearm.R": (-68, 0, 0), "Hand.R": (-30, 0, 0),
          "UpperArm.L": (-38, -8, 0), "Forearm.L": (-30, 0, 0), "Thigh.L": (-16, 0, 0), "Shin.L": (16, 0, 0), "Thigh.R": (8, 0, 0), "Shin.R": (8, 0, 0)}
STRIKE = {"Pelvis": (6, 0, 6), "Spine": (20, 3, 8), "Chest": (17, 5, 9), "Neck": (-9, 0, -6), "Head": (-19, -5, -12), "Jaw": (24, 0, 0),
          "Shoulder.R": (0, 2, 14), "UpperArm.R": (-82, -4, 8), "Forearm.R": (-12, 0, 0), "Hand.R": (20, 0, 0),
          "UpperArm.L": (22, -14, 0), "Forearm.L": (-24, 0, 0), "Thigh.L": (-34, 0, 0), "Shin.L": (34, 0, 0), "Thigh.R": (20, 0, 0), "Shin.R": (10, 0, 0)}
FOLLOW = add(STRIKE, {"Spine": (8, 0, 5), "Chest": (5, 0, 4), "UpperArm.R": (34, 0, 6), "Head": (6, 0, 0)})
ATTACK = [(0.0, {}), (0.20, {k: tuple(v * 0.45 for v in p) for k, p in WINDUP.items()}), (0.56, WINDUP), (0.60, WINDUP),
          (0.74, STRIKE), (0.98, FOLLOW), (1.94, {})]

HURT = [(0.0, {}),
        (0.08, {"Spine": (-12, 4, 10), "Chest": (-14, 5, 14), "Neck": (-10, 0, 0), "Head": (-22, -16, -18), "Jaw": (20, 0, 0),
                "Shoulder.L": (0, -14, -14), "UpperArm.L": (18, -24, 0), "Forearm.L": (-40, 0, 0), "UpperArm.R": (8, 14, 0),
                "Thigh.R": (6, 0, 0), "Shin.R": (14, 0, 0), "Pelvis": (-5, 0, 6)}),
        (0.35, {})]

BUCKLE = {"Pelvis": (8, 5, 6), "Spine": (10, 6, 6), "Chest": (8, 8, 0), "Neck": (18, 0, 0), "Head": (22, 16, 6), "Jaw": (18, 0, 0),
          "Thigh.L": (-48, -4, 0), "Shin.L": (92, 0, 0), "Foot.L": (-24, 0, 0), "Thigh.R": (-24, 6, 0), "Shin.R": (66, 0, 0), "Foot.R": (-10, 0, 0),
          "UpperArm.L": (-14, -8, 0), "UpperArm.R": (-8, 12, 0), "Forearm.L": (-20, 0, 0), "Forearm.R": (-14, 0, 0)}
KNEES = add(BUCKLE, {"Pelvis": (14, 2, 0), "Spine": (10, 0, 0), "Thigh.L": (-6, 0, 0), "Shin.L": (16, 0, 0), "Thigh.R": (-18, 0, 0),
                     "Shin.R": (30, 0, 0), "UpperArm.L": (-34, -6, 0), "UpperArm.R": (-40, 6, 0)})
# face down: the whole body pitched forward about the pelvis, legs trailing
DOWN = {"Pelvis": (84, 6, 5), "Spine": (3, 3, 4), "Chest": (-1, 3, 0), "Neck": (-10, 0, 8), "Head": (-20, 8, 42), "Jaw": (20, 0, 0),
        "Thigh.L": (-4, -7, 0), "Shin.L": (20, 0, 0), "Foot.L": (58, 0, 0), "Thigh.R": (4, 9, 0), "Shin.R": (5, 0, 0), "Foot.R": (60, 0, 0),
        "Shoulder.L": (0, -8, 0), "UpperArm.L": (-142, -12, 0), "Forearm.L": (-22, 0, 0), "Hand.L": (10, 0, 0),
        "UpperArm.R": (2, 24, 0), "Forearm.R": (-6, 0, 0)}
DEATH = [(0.0, {}), (0.14, {"Head": (-18, 8, 0), "Chest": (-10, 0, 0), "Jaw": (16, 0, 0), "Shin.L": (10, 0, 0)}),
         (0.45, BUCKLE), (0.66, KNEES), (1.0, DOWN),
         (1.12, add(DOWN, {"Pelvis": (-4, 0, 0), "Head": (-5, 0, 0)})), (1.4, DOWN)]

CLIPS = {
    "Townie_Idle": (4.0, True, idle),
    "Townie_Shamble": (1.6, True, shamble),
    "Townie_Detect": (0.6, False, lambda t: keys(t, DETECT)),
    "Townie_Investigate": (3.2, True, investigate),
    "Townie_Attack": (1.94, False, lambda t: keys(t, ATTACK)),
    "Townie_Hurt": (0.35, False, lambda t: keys(t, HURT)),
    "Townie_Death": (1.4, False, lambda t: keys(t, DEATH)),
}


def lowest(meshes):
    dg = bpy.context.evaluated_depsgraph_get()
    low = 1e9
    for m in meshes:
        ev = m.evaluated_get(dg)
        me = ev.to_mesh()
        co = np.empty(len(me.vertices) * 3, np.float32)
        me.vertices.foreach_get("co", co)
        low = min(low, float(co[2::3].min()))
        ev.to_mesh_clear()
    return low


def author(rig, meshes):
    scene = bpy.context.scene
    rig.animation_data_create()
    solid = [m for m in meshes if m.name not in ("hair",)]
    info = {}
    for pb in rig.pose.bones:
        pb.rotation_mode = "QUATERNION"
    for name, (seconds, loop, fn) in CLIPS.items():
        act = bpy.data.actions.new(name)
        rig.animation_data.action = act
        frames = round(seconds * FPS)
        previous = {}
        for f in list(range(0, frames, 2)) + [frames]:
            scene.frame_set(f)
            pose = fn(0.0 if loop and f == frames else f / FPS)
            for pb in rig.pose.bones:
                q = q_local(pb, pose.get(pb.name, (0, 0, 0)))
                if pb.name in previous:
                    q.make_compatible(previous[pb.name])
                previous[pb.name] = q
                pb.rotation_quaternion = q
                pb.location = (0, 0, 0)
            bpy.context.view_layer.update()
            pelvis = rig.pose.bones["Pelvis"]
            shift = -lowest(solid)
            pelvis.location = pelvis.bone.matrix_local.to_3x3().inverted() @ Vector((0, 0, shift))
            pelvis.keyframe_insert("location", frame=f)
            for pb in rig.pose.bones:
                if pb.name != "Root":
                    pb.keyframe_insert("rotation_quaternion", frame=f)
        rig.animation_data.action = None
        track = rig.animation_data.nla_tracks.new()
        track.name = name
        track.strips.new(name, 0, act)
        track.mute = True
        info[name] = {"seconds": round(frames / FPS, 3), "loop": loop}
    return info
