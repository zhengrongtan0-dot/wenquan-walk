"""Read a copy of the Esri TIN. Require a 1:1 match against the 3D source and the ArcGIS TinTriangle validation export."""
from pathlib import Path
import numpy as np
from scipy.spatial import ConvexHull,cKDTree
import math, csv, json
root=Path(__file__).resolve().parents[1]
work=root/'地图资料'/'建模输入'
dest=root/'地图资料'/'实测草坡'
dest.mkdir(parents=True,exist_ok=True)
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
def write(p,o):
 p.write_text(json.dumps(o,ensure_ascii=False,indent=None if p.name=='survey.json' else 2),encoding='utf-8')
def writecsv(p,header,rows):
 with p.open('w',encoding='utf-8-sig',newline='') as f:
  writer=csv.writer(f)
  writer.writerow(header);writer.writerows(rows)
src=work/'TinSource'
xy=np.fromfile(src/'tnxy.adf',dtype='>f8').reshape((-1,2))
z=np.fromfile(src/'tnz.adf',dtype='>f4').astype(float)
faces=np.fromfile(src/'tnod.adf',dtype='>i4').reshape((-1,3)).astype(int)-1
assert len(xy)==len(z)==110 and (z[:4]<-1e30).all() and (z[4:]>0).all()
verts=np.c_[xy,z][4:]
tri=faces[faces.min(axis=1)>=4]-4
assert tri.min()==0 and tri.max()==105 and len(tri)==195
tree=cKDTree(verts[:,:2])
raw=read(work/'survey3d.json')['features']
gdb_xyz=np.array([f['geometry']['coordinates'] for f in raw])
match,ix=tree.query(gdb_xyz[:,:2])
assert len(set(ix))==106 and match.max()<.00025
order=np.argsort(ix)
ids=np.array([int(f['id']) for f in raw])[order]
labels=[raw[i]['properties']['Field1'] for i in order]
dz=np.abs(gdb_xyz[order,2]-verts[:,2]).max()
assert dz<.00012
arctri=np.array(read(work/'tin_arctri.json'))[:,:3,:]
d,ix=tree.query(arctri[:,:,:2])
tri_set=lambda t:{tuple(sorted(a)) for a in t.tolist()}
assert d.max()<.0002 and tri_set(ix)==tri_set(tri)
assert np.abs(verts[ix,2]-arctri[:,:,2]).max()<.00012
# Order faces CCW in the source XY coordinate system. The handedness change maps this to upwards normals in X/Y(up)/Z.
areas=np.cross(verts[tri[:,1]]-verts[tri[:,0]],verts[tri[:,2]]-verts[tri[:,0]])
tri[areas[:,2]<0]=tri[areas[:,2]<0][:,[0,2,1]]
planArea=float(np.abs(areas[:,2]).sum()/2);surfArea=float(np.linalg.norm(areas,axis=1).sum()/2)
slopes=np.degrees(np.arctan2(np.linalg.norm(areas[:,:2],axis=1),np.abs(areas[:,2])))
# Follow the one-sided actual TIN edges. A geometric convex hull would omit point 003.
edges=set()
for face in tri:
 for i,j in zip(face,np.roll(face,-1)):
  if (j,i) in edges: edges.remove((j,i))
  else: edges.add((i,j))
nxt=dict(edges);ring=[int(min(nxt))]
while nxt[ring[-1]]!=ring[0]:
 ring.append(int(nxt[ring[-1]]))
 assert len(ring)<=len(edges)
assert len(ring)==len(edges)==15
x,y=verts[ring,:2].T
assert abs(np.sum(x*np.roll(y,-1)-y*np.roll(x,-1))/2-planArea)<1e-6
assert np.all(areas[:,2]!=0)
layout=read(root/'src'/'layout.json')
# Independently adjustable registration. The stair axis follows the long segment of Road 54.
A,B=np.array(layout['R']['54'][::-1][:2]);vec=(B-A)/np.linalg.norm(B-A)
right=[float(-vec[1]),float(vec[0])];down=vec.tolist()
origin=[151.,-18.];ref=[27.,124.];level=float(verts[:,2].max());low=float(verts[:,2].min())
scene=(verts[:,:2]-ref)@np.array([right,down])+origin
delta=level-low
meta={'dataset':'CreateTin','pointSource':'Export_Output','spatialReference':'独立坐标，未定义空间参考。按米使用，垂直基准未知。','sourceNodes':len(verts),'validFaces':len(tri),'boundaryNodes':len(ring),'sourceXYZMin':verts.min(axis=0).tolist(),'sourceXYZMax':verts.max(axis=0).tolist(),'relativeHeight':delta,'planArea':planArea,'surfaceArea':surfArea,'maxSourceXYDifference':float(match.max()),'maxSourceZDifference':float(dz),'arcgisFaceMatchCount':len(tri_set(ix)&tri_set(tri)),'sourceFacesPreserved':True,'medianFaceSlopeDeg':float(np.median(slopes)),'maxFaceSlopeDeg':float(max(slopes)),'placement':'沿原线要素 54 主段定向。用户确认图书馆往田径场为下坡，实测草坡在楼梯右侧。原始点未提供全校控制点，刚性平移和旋转为估放，水平及竖向都不缩放。','origin':origin,'referenceXY':ref,'positiveX':right,'positiveY':down,'gameZero':level,'equation':'[x,z]=origin+(X-27)*positiveX+(Y-124)*positiveY, y=Z-gameZero'}
write(dest/'校核与放置.json',meta)
writecsv(dest/'实测节点.csv',['TIN节点号','源OBJECTID','点名','原始X','原始Y','原始Z','游戏x','游戏y_竖直','游戏z'],[[i+5,ids[i],labels[i],*['%.8f'%x for x in v],f'{scene[i,0]:.5f}',f'{v[2]-level:.6f}',f'{scene[i,1]:.5f}'] for i,v in enumerate(verts)])
writecsv(dest/'三角面.csv',['面序','TIN节点A','TIN节点B','TIN节点C','源OBJECTID_A','源OBJECTID_B','源OBJECTID_C','面坡度_度'],[[i+1,*(f+5),*ids[f],round(float(slopes[i]),5)] for i,f in enumerate(tri)])
export=['# CreateTin, raw local XYZ, Z up; 106 vertices, 195 faces','o SurveyTIN']
export.extend('v %.10f %.10f %.10f'%tuple(v) for v in verts);export.extend('f %d %d %d'%tuple(row+1) for row in tri)
(dest/'草坡原始坐标.obj').write_text('\n'.join(export)+'\n',encoding='ascii')
write(root/'src'/'survey.json',dict(origin=origin,ref=ref,right=right,down=down,zero=level,low=low,p=np.c_[verts,ids].tolist(),tri=tri.tolist(),hull=ring))
print(json.dumps({k:meta[k] for k in ['sourceNodes','validFaces','boundaryNodes','relativeHeight','planArea','surfaceArea','maxSourceXYDifference','maxSourceZDifference','arcgisFaceMatchCount','medianFaceSlopeDeg','maxFaceSlopeDeg']}))

