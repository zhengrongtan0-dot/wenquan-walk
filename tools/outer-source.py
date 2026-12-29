"""Prepare a LOCAL, approximate surrounding backdrop using open satellite, relief and OSM data.
Only three perimeter corners supply the translation. The ArcGIS source is left intact.
Python 3 with GDAL, numpy and scipy. --stage stages public data subsets from the working directory.
"""
from pathlib import Path
from osgeo import gdal,osr
from scipy.ndimage import map_coordinates, gaussian_filter, minimum_filter
import json,sys,os,numpy as np,hashlib,math
osr.UseExceptions();gdal.UseExceptions()
root=Path(__file__).resolve().parents[1];os.chdir(root)
a=root/'.work';a.mkdir(exist_ok=True)
public=root/'地图资料'/'建模输入'/'周边参考';public.mkdir(parents=True,exist_ok=True)
read=lambda p:json.loads(Path(p).read_text('utf8'))
def write(p,data,pretty=False):
 Path(p).write_text(json.dumps(data,ensure_ascii=False,indent=2 if pretty else None,separators=(',',':')),encoding='utf8')
def S(name):
 s=osr.SpatialReference();s.SetFromUserInput(name);s.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER);return s
proj,geo,utm=map(S,['ESRI:102025','EPSG:4326','EPSG:32645'])
tr=read('地图资料/坐标转换.json')
K=np.array([tr['axisRight'],tr['axisGate']])
def X(s,t,A):return np.array(osr.CoordinateTransformation(s,t).TransformPoints(np.array(A).reshape(-1,2).astype('float64')))[:,:2]
world=lambda xz:X(proj,utm,(np.array(xz)+[0,19])@K+tr['origin'])
P=np.array(read('src/layout.json')['P']['1'])
if '--stage' in sys.argv:
 o=read(a/'outer-osm.json')
 pos={p['id']:[p['lon'],p['lat']] for p in o['elements'] if p['type']=='node'}
 ways=[]
 for e in o['elements']:
  if e['type']!='way':continue
  t=e.get('tags',{})
  if 'highway' not in t and 'building' not in t and e['id']!=923015893:continue
  pts=[pos[i] for i in e['nodes'] if i in pos]
  if len(pts)<2:continue
  tags={k:t[k] for k in ('highway','name','bridge','building','building:levels','height','lanes','oneway','tunnel') if k in t}
  ways.append(dict(id=e['id'],xy=pts,tags=tags))
 write(public/'osm-public.json',dict(copyright='© OpenStreetMap contributors, ODbL 1.0',license='https://www.openstreetmap.org/copyright',bbox=o['bounds'],ways=ways))
 ds=gdal.Translate(str(public/'GLO30-N43E087.tif'),str(a/'n43subset.tif'),projWin=[87.667,43.830,87.744,43.773],creationOptions=['COMPRESS=DEFLATE']);ds=None
 ds=gdal.Translate(str(public/'S2C-45TWJ.tif'),str(a/'s2.tif'),creationOptions=['COMPRESS=DEFLATE']);ds=None
 ref26=[]
 for f in read(a/'s2new.json')['features']:
  short=f['id'].split('_')[2]
  if short not in ('20261123','20261031'):continue
  target='S2C-45TWJ-'+short+'.tif'
  cut=gdal.Translate(str(public/target),str(a/('s2_'+short+'.tif')),creationOptions=['COMPRESS=DEFLATE'])
  assert cut.RasterCount>=3 and abs(cut.GetGeoTransform()[1]-10)<.05
  cut=None
  ref26.append(dict(item=f['id'],date=f['properties']['datetime'],asset=f['assets']['visual']['href'],gsd=f['assets']['visual']['gsd'],file=target,license='Contains modified Copernicus Sentinel data 2026'))
 assert len(ref26)==2
 f=read(a/'stac.json')['features'][0];assert f['id']=='S2C_45TWJ_20250929_0_L2A'
 write(public/'sources.json',dict(collected='2026-12-29',S2_2026=ref26,S2=dict(item=f['id'],date=f['properties']['datetime'],asset=f['assets']['visual']['href'],gsd=f['assets']['visual']['gsd'],license='Contains modified Copernicus Sentinel data 2025'),GLO30=dict(asset='https://copernicus-dem-30m.s3.eu-central-1.amazonaws.com/Copernicus_DSM_COG_10_N43_00_E087_00_DEM/Copernicus_DSM_COG_10_N43_00_E087_00_DEM.tif',license='https://registry.opendata.aws/copernicus-dem/'),OSM='https://api.openstreetmap.org/api/0.6/map.json?bbox=87.6815,43.785,87.726,43.8185',hashes={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(public.glob('*')) if p.suffix=='.tif' or p.name=='osm-public.json'}),True)
m=read(public/'osm-public.json');C=np.array(next(p['xy'] for p in m['ways'] if p['id']==923015893))
ref=np.array([16,13,5]);ids=np.array([0,5,26])
q=X(geo,utm,C[ref])-world(P[ids]);delta=q.mean(axis=0)
toUTM=lambda xz:world(xz)+delta
local=lambda xy:(X(utm,proj,np.asarray(xy)-delta)-tr['origin'])@np.linalg.inv(K)-[0,19]
dist=np.linalg.norm(q-delta,axis=1)
assert abs(delta[0]+245.7)<2 and max(dist)<20
def IJ(ds,p):
 g=ds.GetGeoTransform()
 return np.array([(p[:,1]-g[3])/g[5]-.5,(p[:,0]-g[0])/g[1]-.5])
ds=gdal.Open(str(public/'GLO30-N43E087.tif'))
elev=gaussian_filter(minimum_filter(ds.ReadAsArray(),size=3),sigma=1.22)
s2=gdal.Open(str(public/'S2C-45TWJ.tif'))
# A 20 m interpolation grid is used as a gentle trend ONLY. Source resolution is one arc second.
gx,gz=np.arange(-1720,1721,20),np.arange(-1480,1481,20)
grid=toUTM(np.stack(np.meshgrid(gx,gz),axis=-1))
height=map_coordinates(elev,IJ(ds,X(utm,geo,grid)),order=1,mode='nearest').reshape((len(gz),len(gx)))
rgb=np.array([map_coordinates(c,IJ(s2,grid),order=1) for c in s2.ReadAsArray()],float)
baseH=float(height[74,86])
print('control points',q.round(1).tolist(),'translation',delta.round(1),'residuals',dist.round(2),'grid',baseH,height.shape,'rgb',rgb.min(),rgb.max())
write('地图资料/外景位置说明.json',{'来源':read(public/'sources.json'),'单位':'m','参照':'本场景投影点临时转至 EPSG 32645，仅将外景资料与场景近似对齐。原始工程未改动。','原校界顶点序号_从零起':ids.tolist(),'OSM校界923015893顶点_从零起':ref.tolist(),'临时平移量_东_北':delta.round(3).tolist(),'控制点残差':dist.round(2).tolist(),'控制点平面均方根距离':round(float(np.mean(dist**2)**.5),2),'用途':'拐点残差只反映粗对齐程度。公开 DSM 包含地物，3×3 邻域取低值再以 1.22 像元高斯平滑，仅约束外景起伏趋势。校内台地和楼梯为独立建模，未把公开格网与 08TP 原始 Z 相减。','卫星影像':'2025-09-29 真彩色参考用于外围地表分类，2026-10-31 和 2026-11-23 影像用于核对西区建设范围。三景分辨率均为 10 米。游戏中未贴用原影像，楼号和用途不由影像判断。'},True)
# Carry only generalized land-cover categories and relative heights into the game.
r,g,b=rgb
cover=np.select([g>1.04*r,(b>r*.9)&(g>85),(r>1.12*g)&(r>87),(r+g+b<140)],[1,3,2,4],default=0)
write(a/'relief.json',dict(x=int(gx[0]),z=int(gz[0]),step=20,w=len(gx),h=len(gz),y=np.rint((height-baseH)*10).astype(int).ravel().tolist(),c=cover.tolist()))
roads=[];blocks=[]
for item in m['ways']:
 tags=item['tags'];id=item['id']
 if id==923015893:continue
 path=local(X(geo,utm,item['xy'])).round(2)
 if not any(abs(x)<1560 and abs(z)<1330 for x,z in path):continue
 coords=path.tolist()
 if 'building' in tags:
  if len(coords)>3 and np.max(np.abs(path))<1650:blocks.append([id,tags['building'],coords])
 elif 'highway' in tags and tags['highway'] not in ('raceway','footway','track','steps'):
  roads.append([id,tags['highway'],tags.get('name',''),int(tags.get('bridge','') in ('yes','viaduct')),coords])
write(a/'context.json',dict(roads=roads,blocks=blocks))
print(len(roads),len(blocks))
