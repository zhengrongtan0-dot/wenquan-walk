import bpy, math, json, pathlib
from mathutils import Vector
base=pathlib.Path(__file__).resolve().parent.parent
out=base/'三维模型'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.name='温泉校区 · 奶蛙游新师'
scene.render.fps=30
scene.frame_end=141
scene.unit_settings.system='METRIC'
scene.render.engine='BLENDER_EEVEE_NEXT' if bpy.app.version[0]==4 else 'CYCLES'
scene.cycles.samples=12
scene.render.resolution_x=1600
scene.render.resolution_y=1000
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
world=bpy.data.worlds.new('晴昼')
scene.world=world
world.use_nodes=True
env=next(n for n in world.node_tree.nodes if n.type=='BACKGROUND')
env.inputs['Color'].default_value=(.53,.75,1.,1)
env.inputs['Strength'].default_value=.67
def group(title,parent=None):
    c=bpy.data.collections.new(title)
    (parent or scene.collection).children.link(c)
    return c
def load(title,filename):
    coll=group(title)
    curr=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(out/filename),import_pack_images=True)
    nodes=set(bpy.data.objects)-curr
    for o in nodes:
        for old in list(o.users_collection):old.objects.unlink(o)
        coll.objects.link(o)
    return coll,[o for o in nodes if o.parent is None]
def new_cam(title,loc,target,deg):
    cam=bpy.data.cameras.new(title)
    camera=bpy.data.objects.new(title,cam);extras.objects.link(camera)
    camera.location=loc
    camera.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    cam.clip_end=2800;cam.clip_start=.08;cam.angle=math.radians(deg)
    return camera
chars=['奶蛙','奶鼠','奶蛋']
details={}
for n,x,z in zip(chars,[0,-1.22,1.09],[103,102.87,102.87]):
    c,roots=load(n,n+'.glb')
    for root in roots:
        root.location += Vector((x,-z,.063))
        root.name=n+' · '+root.name
    bpy.context.view_layer.update()
    bounds=[(o.matrix_world @ Vector(v)).z for o in c.objects if o.type=='MESH' for v in o.bound_box]
    details[n]=dict(meshes=sum(o.type=='MESH' for o in c.objects),height=round(max(bounds)-min(bounds),4),roots=[r.name for r in roots],tracks=sorted(set(tr.name for o in c.objects if o.animation_data for tr in o.animation_data.nla_tracks)))
    print(n,details[n])
extras=group('镜头与灯光')
scene.camera=new_cam('开场合影',(0,-107.48,1.36),(0,-103,1.58),83)
new_cam('中央校园鸟瞰',(138,-431,353),(71,50,0),76)
new_cam('温泉校区全景',(74,-887,1281),(29,-50,0),78)
new_cam('南门',(0,-564,.22),(0,-531,2.31),88)
new_cam('草坡实测网',(157,-27,105),(151,15,-6.9),68)
new_cam('下行楼梯口',(90.35,52.41,1.82),(138,66,-8.1),83)
new_cam('田径场',(205,91,23),(279,177,-10),75)
new_cam('图书馆正面',(0,-86,3.9),(0,0,21.8),69)
for i,view in enumerate(json.loads((base/'src'/'lookouts.json').read_text('utf-8'))):
    x,y,z=view['xyz']
    a,b=view['yaw'],view['pitch']
    look=Vector((math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),-math.sin(b)))
    eye=Vector((x,-z,y))
    focal=2*math.atan(math.tan(math.radians(view['fov']*.5))*max(view['aspect'],1.6*.672))
    camera=new_cam('山上取景 '+str(i+1)+' · '+view['name'],eye,eye+look*88,math.degrees(focal))
    camera['参考画幅']=str(view['aspect'])
    camera['参考氛围']='薄暮' if view['light']==4 else '晴昼'
    camera['机位说明']='按用户所给远景拟合，位置和焦距均为估设'
for i,view in enumerate(json.loads((base/'src'/'vistas.json').read_text('utf-8'))):
    x,y,z=view['xyz']
    a,b=view['yaw'],view['pitch']
    look=Vector((math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),-math.sin(b)))
    eye=Vector((x,-z,y))
    ang=math.degrees(2*math.atan(math.tan(math.radians(view['fov']*.5))*view['aspect']))
    camera=new_cam(f"模型全景 {i+1:02} · {view['name']}",eye,eye+look*62,ang)
    camera['near_stop']=view['stop']+1
    camera['说明']='与 K 键初始画面对应，机位为游戏估设。'
    camera['参考环境']=json.dumps(view.get('light',0),ensure_ascii=False)
    camera['说明']='按模型坐标生成的机位，光照统一为晴天。实拍历史全景未覆盖全部新楼。'
    camera['参考画幅']=str(view['aspect'])
light=bpy.data.lights.new('阳光','SUN')
light.energy=2.3
light.angle=math.radians(4)
light.color=(1,.913,.79)
sun=bpy.data.objects.new('阳光',light);extras.objects.link(sun)
sun.rotation_euler=Vector((-.53,.53,-.9)).to_track_quat('-Z','Y').to_euler()
campus,roots=load('校园 · 温泉校区','温泉校区.glb')
buildings=group('01 建筑单体 · xjnu 编号',campus)
landscape=group('02 地形与公共空间',campus)
survey=group('03 实测草坡与图书馆侧楼梯',campus)
outdoor=group('04 街景与球场',campus)
assert len(roots)==1,roots
additional=group('05 依据补充图件建模 · 估放',campus)
building_ids=[];supplements=[]
for owner in sorted(roots[0].children,key=lambda g:g.name):
    key=owner.name.split('_')[0]
    if owner.get('xjnu_ID',None) is not None:
        building_ids.append(int(owner['xjnu_ID']))
        parent=buildings
    elif owner.get('supplement_ID',None) is not None:
        supplements.append(int(owner['supplement_ID']))
        parent=additional
    elif key in ('Survey','Stairs','SurveyObjects'):
        parent=survey
    elif key in ('Parks','Terrain','Greens','Roads','PathLights','Avenue','Horizon','Farm','Lawn'):
        parent=landscape
    else:
        parent=outdoor
    collection=group(owner.name,parent)
    for child in [owner,*list(owner.children_recursive)]:
        campus.objects.unlink(child);collection.objects.link(child)
    owner.empty_display_size=2.7
assert len(set(building_ids))==58 and len(set(supplements))==17
tin=next(o for o in bpy.data.objects if o.get('source')=='CreateTin')
tin.name='实测网 · 106 个节点 · 195 个三角面'
assert len(tin.data.vertices)==106 and len(tin.data.polygons)==195
tin['placement_note']='独立坐标按现场描述估放，三角面与校核导出一致，非测量控制网配准。'
tin['source_datum_m']=890.2109985351562
tin.show_wire=True
tin.show_all_edges=True
for camera in list(extras.objects):
    if camera.type=='CAMERA':camera.data.display_size=.67
scene['校区']='新疆师范大学温泉校区'
scene['数据说明']='按个人矢量底图和实拍制作。楼高、楼名、室内和周边景观存在推定，非测绘级复原。'
scene['实测草坡']='TIN 独立坐标按 1:1 放置，位置与朝向估配。导入后 Blender (X,Y,Z) 对应漫游 (x,-z,y)。'
notes=bpy.data.texts.new('请先读我.txt')
notes.write('奶蛙游新师 ｜ 新疆师范大学温泉校区\n\n在大纲视图的 01 建筑单体分组中，B007 对应 xjnu 图层的 7 号要素。05 组的 S101 至 S117 是参考补充图件、实拍和规划公示等补建或拆分的 17 个单体。选中各楼同名空物体可整体移动。\n64 个模型全景相机对应网页 K 键的机位。四季、实时光影和天气在网页里呈现。历史全景参考 https://vr.om.cn/view/543119。\n03 中的实测网保留 106 个测点与 195 个三角面，原坐标 OBJ 和对应表在项目的地图资料内。\nCtrl + 数字小键盘 0 将选中镜头设为活动相机。“山上取景”的三个镜头来自校园远景构图。三位角色有各自的动画轨道，支持待机、走、跑、挥手、跳舞、跳跃和射门。\n实时行走、自动漫游、动态天气和实测读数在同目录上级的 HTML 里运行。\n\n'+scene['数据说明']+'\n'+scene['实测草坡'])
details['buildings']=sorted(building_ids)
details['supplements']=sorted(supplements)
details['tin']={'faces':len(tin.data.polygons),'vertices':len(tin.data.vertices)}
for w in bpy.data.screens:
    for a in w.areas:
        if a.type=='VIEW_3D':
            space=a.spaces.active
            space.clip_start=.055;space.clip_end=3600
            space.region_3d.view_perspective='CAMERA'
            space.region_3d.view_camera_zoom=11
            space.region_3d.view_distance=7
            space.region_3d.view_location=(0,-103,1.37)
            space.shading.type='MATERIAL'
            space.overlay.show_overlays=False
bpy.ops.object.select_all(action='DESELECT')
scene.frame_set(1)
details['scene']=dict(meshes=len(bpy.data.meshes),images=len(bpy.data.images),actions=len(bpy.data.actions),cameras=len(bpy.data.cameras))
(base/'.work'/'blend.json').write_text(json.dumps(details,ensure_ascii=False,indent=2),encoding='utf-8')
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'奶蛙游新师.blend'),compress=True)
print('BLEND_OK',details['scene'])
