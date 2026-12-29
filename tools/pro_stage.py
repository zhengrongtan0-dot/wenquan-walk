"""Make a fresh, relocatable copy of our own output, keeping only current layers.
Run in ArcGIS Pro Python. This never opens or edits the photogrammetry or class projects.
"""
from pathlib import Path
import zipfile,json,re,shutil,uuid
import arcpy

root=Path(__file__).resolve().parents[1]
src=root/'地图资料'
tmp=root/'.work'
tmp.mkdir(exist_ok=True)
sandbox=tmp/('gis_stage_'+uuid.uuid4().hex[:12])
d=sandbox/'温泉校区'
extra=Path('温泉校区配套')
(d/extra).mkdir(parents=True)
aprx='温泉校区对照.aprx'
name='CampusTerrain.gdb'
# Only the deliverable produced by tools/pro_map.py can be read here.
with zipfile.ZipFile(src/aprx) as z:
    data={n:z.read(n) for n in z.namelist()}
g=json.loads(data['GISProject.json'])
m=json.loads(data['map/map.json'])
assert m['name'].startswith('01') and '温泉校区' in m['name']
assert g['defaultGeoDatabase'].endswith(name)
v=next(q for q in g['views'] if q.get('viewableObjectPath','').lower()=='cimpath=map/map.json')
# The template has one open view from a different spatial reference, separate from
# map.defaultCamera. Save an initial view containing the complete projected campus.
ext=m['defaultExtent']
cx=(ext['xmin']+ext['xmax'])/2
cy=(ext['ymin']+ext['ymax'])/2
assert abs(cx+531718)<1 and abs(cy-1691035)<1
v['camera'].update(x=cx,y=cy,scale=13000.,pitch=-90.,viewportHeight=2430.,viewportWidth=3990.)
local=[]
for item in g['projectItems']:
    cat=item.get('catalogPath','')
    if item['itemType']=='LocatorsConnection' and cat.startswith('https:'):continue
    if item['itemType']=='GP' and cat.endswith('Blank.atbx'):continue
    if 'pathHint' in item and cat.startswith('.'):item.pop('pathHint')
    local.append(item)
g['projectItems']=local
data['GISProject.json']=json.dumps(g,ensure_ascii=False,separators=(',',':')).encode()
with zipfile.ZipFile(d/aprx,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for key,buf in data.items():z.writestr(key,buf)
with zipfile.ZipFile(d/aprx) as z:assert z.testzip() is None
# Use a fresh GDB, without obsolete versions of the 3D features left by older iterations.
dbold=src/extra/name
new=d/extra/name
arcpy.management.CreateFileGDB(str(d/extra),name)
index=json.loads((src/extra/'layers.json').read_text('utf8'))
current=[q['fc'] for q in index.values()]
mp=sorted({n for k,b in data.items() if k.endswith('.json') for n in
           re.findall(r'"dataset":"(Campus_\w+MP_\w+)"',b.decode('utf8'))})
assert len(current)==27 and len(mp)==3
for fc in current+mp:
    assert re.fullmatch('Campus[a-zA-Z_0-9]+',fc)
    arcpy.management.Copy(str(dbold/fc),str(new/fc))
    n=int(arcpy.management.GetCount(str(dbold/fc))[0])
    assert n==int(arcpy.management.GetCount(str(new/fc))[0]) and n>0
    print(fc,n)
arcpy.management.Compact(str(new))
arcpy.management.ClearWorkspaceCache()
for f in [extra/'layers.json',extra/'Campus.atbx','温泉校区对照.gpkg',
          '温泉校区图册.pdf','校内地面_模型相对高.tif','校内地面_模型相对高.tif.ovr']:
    shutil.copy2(src/f,d/f)
for pat in ('*.csv','*.json'):
    for path in src.glob(pat):shutil.copy2(path,d/path.name)
shutil.copytree(src/'实测草坡',d/'实测草坡')
(tmp/'current-gis-stage.txt').write_text(str(d),encoding='utf8')
print(d)

