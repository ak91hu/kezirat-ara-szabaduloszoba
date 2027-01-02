# Öltözőszekrény a BlendSwap 28421-es darabjából (5h0ckw4v3, CC0): külön test és külön nyíló ajtó, az anyagot a játék adja rá.
# Használat: python -I tools/assets/szekreny.py <bpy mappája> <locker.blend> <kimenet.glb>
import sys
sys.path.insert(0, sys.argv[1])
import bpy
bpy.ops.wm.open_mainfile(filepath=sys.argv[2], use_scripts=False)
o = bpy.data.objects['Locker']
for m in list(o.modifiers):
    if m.type == 'ARRAY': o.modifiers.remove(m)
bpy.context.view_layer.objects.active = o
o.select_set(True)
for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.separate(type='LOOSE')
bpy.ops.object.mode_set(mode='OBJECT')
d = [x for x in bpy.data.objects if x.type == 'MESH']
def szel(x): return max(v.co.y for v in x.data.vertices)
test = [x for x in d if szel(x) > 0]
ajto = [x for x in d if szel(x) <= 0]
def egybe(l, nev, hely):
    bpy.ops.object.select_all(action='DESELECT')
    for x in l: x.select_set(True)
    bpy.context.view_layer.objects.active = l[0]
    bpy.ops.object.join()
    r = bpy.context.view_layer.objects.active
    r.name = nev
    bpy.context.scene.cursor.location = hely
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    return r
z = d[0].location.copy()
t, a = egybe(test, 'test', (z.x, z.y - 0.042, 0)), egybe(ajto, 'ajto', (z.x + 0.131, z.y - 0.184, 0))
for x in list(bpy.data.objects):
    if x not in (t, a): bpy.data.objects.remove(x)
for x in (t, a): x.location = (x.location.x - z.x, x.location.y - (z.y - 0.042), 0)
for m in bpy.data.materials:
    m.use_nodes = True
    m.node_tree.nodes.clear()
bpy.ops.export_scene.gltf(filepath=sys.argv[3], export_format='GLB', export_apply=True, export_yup=True)
print([(x.name, tuple(round(v, 3) for v in x.location), tuple(round(v, 3) for v in x.dimensions), len(x.data.polygons)) for x in (t, a)])
