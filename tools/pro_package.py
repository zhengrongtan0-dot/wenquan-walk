"""ZIP the checked GIS stage. Validate each member, then extract for the second ArcPy check."""
from pathlib import Path
import zipfile,shutil,uuid,hashlib,os,json
root=Path(__file__).resolve().parents[1]
src=root/'地图资料'
cache=root/'.work'
d=Path((cache/'current-gis-stage.txt').read_text(encoding='utf8')).resolve()
assert d.is_relative_to(cache) and d.parent.name.startswith('gis_stage_') and d.name=='温泉校区'
report=json.loads((cache/'ArcGIS-relocated.json').read_text('utf8'))
assert report['layers']==27 and len(report['model'])==3 and report['startup'][2]==13000
shutil.copy2(src/'建模对照说明.md',d/'建模对照说明.md')
entries=[f for f in sorted(d.rglob('*')) if f.is_file()]
assert not any(f.suffix in ('.lock','.log','.tmp') or '建模输入' in f.parts for f in entries)
assert len(list(d.glob('*.aprx')))==1 and len(list(d.rglob('*.gdb')))==1
key=uuid.uuid4().hex[:12]
target=src/'温泉校区_GIS交接.zip'
stage=cache/('GIS_'+key+'.zip')
loc=cache/('GIS 核验_'+key)
loc.mkdir()
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
with zipfile.ZipFile(stage,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for file in entries:
        z.write(file,file.relative_to(d.parent).as_posix())
with zipfile.ZipFile(stage) as z:
    assert len(z.infolist())==len(entries) and z.testzip() is None
    z.extractall(loc)
for p in entries:assert digest(p)==digest(loc/p.relative_to(d.parent))
(cache/'current-gis-unpacked.txt').write_text(str(loc/d.name),encoding='utf8')
os.replace(stage,target)
print('Verified',len(entries),target.stat().st_size,digest(target))

