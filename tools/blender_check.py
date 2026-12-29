from pathlib import Path
from mathutils import Vector
import bpy, json, math
base=Path(__file__).resolve().parent.parent
d=base/'.work'
scene=bpy.context.scene
scene.frame_set(1)
bpy.context.view_layer.update()
obj=[g for g in bpy.data.objects if g.get('xjnu_ID') is not None]
supplements=[g for g in bpy.data.objects if g.get('supplement_ID') is not None]
tin=next(o for o in scene.objects if o.get('source')=='CreateTin')
raw=json.loads((base/'src'/'survey.json').read_text(encoding='utf-8'))
xyz=[tin.matrix_world @ v.co for v in tin.data.vertices]
err=[]
for x,y,z,i in raw['p']:
    u=raw['origin'][0]+(x-27)*raw['right'][0]+(y-124)*raw['down'][0]
    v=raw['origin'][1]+(x-27)*raw['right'][1]+(y-124)*raw['down'][1]
    goal=Vector((u,-v,z-raw['zero']))
    err.append(min((p-goal).length for p in xyz))
files=[i for i in bpy.data.images if i.source=='FILE' and i.packed_file is None]
actions={}
for name in ('奶蛙','奶鼠','奶蛋'):
    nodes=bpy.data.collections[name].objects
    actions[name]=sorted(set(a.name for g in nodes if g.animation_data for a in g.animation_data.nla_tracks))
    assert len(actions[name])==7
stationList=json.loads((d.parent/'src'/'vistas.json').read_text('utf-8'))
for i,v in enumerate(stationList):
    x,y,z=v['xyz']
    camera=bpy.data.objects[f"模型全景 {i+1:02} · {v['name']}"]
    assert (camera.location-Vector((x,-z,y))).length<.00015
report=dict(buildings=len(obj),supplements=len(supplements),measuredFaces=len(tin.data.polygons),vertices=len(xyz),sceneDrift=max(err),unpackedImages=[g.name for g in files],cameras=len(bpy.data.cameras),clips=actions)
print('REOPEN',report)
(d/'reopen.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
assert len(obj)==58 and len(supplements)==17 and len(bpy.data.cameras)==11+len(stationList) and len(tin.data.polygons)==195 and max(err)<.00004 and len(xyz)==106 and not files
scene.render.engine='CYCLES'
scene.render.image_settings.file_format='PNG'
scene.render.resolution_percentage=53
scene.cycles.samples=4
scene.cycles.use_denoising=True
scene.cycles.max_bounces=2
scene.cycles.transparent_max_bounces=5
scene.render.threads_mode='FIXED'
scene.render.threads=8
scene.render.filepath=str(d/'blend_check.png')
bpy.ops.render.render(write_still=True)
print('RENDER_OK')
