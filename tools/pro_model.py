"""Extract a light, colour-grouped ArcGIS multipatch preview from the released GLB.
All vertex heights are scene-relative. The full editable scene remains in Blender.
"""
import json,struct,re,hashlib
from pathlib import Path
import numpy as np
from osgeo import osr,ogr,gdal
gdal.UseExceptions();ogr.UseExceptions()
base=Path(__file__).resolve().parents[1]
a=base/'.work'
out=a/'hardware'
out.mkdir(exist_ok=True)
meta=json.loads((base/'地图资料/坐标转换.json').read_text('utf-8'))
x0,y0=meta['origin']
A=np.asarray(meta['axisRight'])
B=np.asarray(meta['axisGate'])
xy=np.array([A,B])
assert np.linalg.det(xy)<0
s=osr.SpatialReference();s.SetFromUserInput('ESRI:102025')
raw=(base/'三维模型/温泉校区.glb').read_bytes()
md5=hashlib.sha256(raw).hexdigest()
head=struct.unpack_from('<5I',raw)
assert head[0:3]==(0x46546c67,2,len(raw))
top=json.loads(raw[20:20+head[3]])
bin0=28+head[3]
components={5126:'<f4',5125:'<u4',5123:'<u2',5121:'<u1',5122:'<i2'}
def read(i):
 r=top['accessors'][i];n={'VEC3':3,'SCALAR':1,'VEC2':2,'VEC4':4}[r['type']]
 v=top['bufferViews'][r['bufferView']];dt=np.dtype(components[r['componentType']])
 offset=bin0+v.get('byteOffset',0)+r.get('byteOffset',0)
 stride=v.get('byteStride',n*dt.itemsize)
 return np.ndarray((r['count'],n),dt,raw,offset,(stride,dt.itemsize))
def xform(n):
 m=np.asarray(n.get('matrix',np.eye(4)),float).reshape(4,4).T
 assert np.max(abs(m[:3,:3]-np.eye(3)))<1e-6 and 'scale' not in n and 'rotation' not in n
 return m[:3,3]+np.asarray(n.get('translation',[0.,0.,0.]))
def target(t):
 r=np.empty(t.shape,float)
 r[:,:,:2]=(t[:,:,[0,2]]+[0,19])@xy+[x0,y0]
 r[:,:,2]=t[:,:,1]
 return np.round(r,5)
def mpgeo(v):
 # OGR TIN consists of WKB triangles (one exterior ring of four XYZ vertices).
 data=np.empty(len(v),dtype=[('order','u1'),('tag','<u4'),('rings','<u4'),('points','<u4'),('xyz','<f8',(4,3))])
 data['order']=1;data['tag']=1017;data['rings']=1;data['points']=4
 data['xyz'][:,:3]=v;data['xyz'][:,3]=v[:,0]
 return ogr.CreateGeometryFromWkb(struct.pack('<BII',1,1016,len(v))+data.tobytes())
def openlayer(kind):
 drv=ogr.GetDriverByName('ESRI Shapefile')
 dst=out/(kind+'.shp')
 if dst.exists():drv.DeleteDataSource(str(dst))
 ds=drv.CreateDataSource(str(dst))
 lay=ds.CreateLayer(kind,s,ogr.wkbTINZ,options=['SHPT=MULTIPATCH','ENCODING=UTF-8'])
 for k,width in [('owner_id',17),('label_cn',82),('palette',20)]:
  f=ogr.FieldDefn(k,ogr.OFTString);f.SetWidth(width);lay.CreateField(f)
 for k in ('ymin_m','ymax_m'):lay.CreateField(ogr.FieldDefn(k,ogr.OFTReal))
 lay.CreateField(ogr.FieldDefn('triangles',ogr.OFTInteger))
 return ds,lay
targets={name:openlayer(name) for name in ['ReliefMP','ArchitectureMP','AvenueMP']}
stats={name:{'features':0,'faces':0} for name in targets}
def write(kind,key,title,label,tri):
 if not len(tri):return
 lay=targets[kind][1]
 s=stats[kind]
 v=target(tri)
 for i in range(0,len(v),8000):
  batch=v[i:i+8000]
  row=ogr.Feature(lay.GetLayerDefn())
  row.SetField('owner_id',key);row.SetField('label_cn',title);row.SetField('palette',label)
  row.SetField('ymin_m',float(batch[:,:,2].min()));row.SetField('ymax_m',float(batch[:,:,2].max()))
  row.SetField('triangles',len(batch));row.SetGeometry(mpgeo(batch))
  if lay.CreateFeature(row):raise RuntimeError('Multipatch conversion failed for '+key)
  s['features']+=1;s['faces']+=len(batch)
numbered=set()
for root in (n for n in top['nodes'] if n.get('children') and '_' in n['name'] and n['name']!='Wenquan_Campus'):
 key,title=root['name'].split('_',1)
 isBuilding=bool(re.fullmatch('[BS]\\d{3}',key))
 if not isBuilding and key not in {'Terrain','Survey','Avenue','Stairs','Shansi','Zhiyuan','Lixing','Ruoshui','NewCourts','WestAnnex','Sports','Roads','SouthGate','Market'}:continue
 pooled={}
 for ci in root['children']:
  child=top['nodes'][ci];name=child['name']
  if any(v in name for v in ('_Tianshan','_Trees','_Fixtures','TIN_exhibit','TIN_model','botany')):continue
  if key=='Roads' and '_Structures' in name:continue
  for p in top['meshes'][child['mesh']]['primitives']:
   pos=read(p['attributes']['POSITION'])+xform(root)+xform(child)
   indices=read(p['indices']).reshape(-1,3) if 'indices' in p else np.arange(len(pos)).reshape(-1,3)
   t=pos[indices];center=t.mean(1)
   area=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
   a=np.linalg.norm(area,axis=1)
   up=area[:,1]/np.maximum(a,1e-6)
   if key=='Survey':
    assert len(t)==195
    write('ReliefMP','Survey','实测网 · 模型相对高','实测坡面',t)
   elif name=='Terrain_Campus_grade':
    # Full cell triangles at the edges for a continuous base, only include the campus vicinity.
    use=(center[:,0]>-1026)&(center[:,0]<1031)&(center[:,2]>-689)&(center[:,2]<771)&(a>1e-7)
    bins=np.digitize(center[:,1],[-9.5,-3,3,9.51,16.6,25,35])
    for j in range(8):
     write('ReliefMP','Terrain','场景地面','地面'+str(j+1),t[use&(bins==j)])
   elif isBuilding:
    # Keep primary exterior faces, window grids, rooflines and parapet bands.
    use=(a>1.55)&(up>-.974)
    if '_Surfaces_' in name:use&=(a>8.)
    elif '_Structures' not in name and '_GIS_' not in name:use&=(a>6.)
    if '_Surfaces_' in name:
     spec={'窗面':(abs(up)<.09),'台面':up>=.09}
    else:spec={'屋顶':up>.94,'楼体':up<=.94}
    for label,mask in spec.items():
     if np.any(use&mask):pooled.setdefault(label,[]).append(t[use&mask])
   else:
    if key=='Terrain' and 'Park_road' not in name:continue
    if '_Surfaces_' in name and not(name.endswith('_1')):use=(a>.0045)&(up>.44)
    else:use=(a>(.065 if key in ('Stairs','Ruoshui','Shansi','Zhiyuan') else .53))&(up>-.08)
    if key=='Roads':label='道路'
    elif key in ('Stairs','Ruoshui'):label='台阶'
    elif key in ('SouthGate','Shansi','Zhiyuan','Market','WestAnnex'):label='构筑物'
    elif key in ('Sports','NewCourts'):label='球场' if '_Surfaces_' in name else '看台'
    elif key=='Terrain':label='山道'
    else:label='铺装'
    if np.any(use):pooled.setdefault(label,[]).append(t[use])
 for label,chunks in pooled.items():
  write('ArchitectureMP' if isBuilding else 'AvenueMP',key,title,label,np.concatenate(chunks))
  if isBuilding:numbered.add(key)
assert len(numbered)==75,sorted(numbered)
targets.clear()
result=dict(model=md5,layers=stats,buildings=sorted(numbered))
(out/'model-stats.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
print('Multipatches written',stats)

