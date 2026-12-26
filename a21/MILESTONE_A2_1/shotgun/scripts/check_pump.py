"""Moves the pump and trigger through their clips in the saved .blend and lists triangle intersections
with other parts. Intentional sleeve fits (pump on tube, action bars entering the receiver) are listed separately."""
import json
import os

import bpy
from mathutils.bvhtree import BVHTree

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT, "source", "walsen_s12_stoper.blend"))
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
INTENDED = {("pump", "tube"), ("pump", "receiver"), ("trigger", "receiver")}


def tree(o):
    mw = o.matrix_world
    return BVHTree.FromPolygons([mw @ v.co for v in o.data.vertices], [list(p.vertices) for p in o.data.polygons])


found = {}
for moving, last in (("pump", 22), ("trigger", 10)):
    for frame in range(last + 1):
        bpy.context.scene.frame_set(frame)
        bpy.context.view_layer.update()
        a = tree(bpy.data.objects[moving])
        for o in meshes:
            if o.name == moving:
                continue
            n = len(a.overlap(tree(o)))
            if n:
                key = (moving, o.name)
                found[key] = max(found.get(key, 0), n)
result = {
    "intendedFits": {"%s>%s" % k: v for k, v in found.items() if k in INTENDED},
    "unexpected": {"%s>%s" % k: v for k, v in found.items() if k not in INTENDED},
}
json.dump(result, open(os.path.join(ROOT, "metadata", "intersections.json"), "w"), indent=2)
print("CHECK", json.dumps(result))
