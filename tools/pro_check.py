from pathlib import Path
import arcpy,json,sys,math
from pypdf import PdfReader
root=Path(__file__).resolve().parent.parent
d=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path((root/'.work/current-gis-stage.txt').read_text('utf8')).resolve()
import sqlite3,zipfile
with zipfile.ZipFile(d/'温泉校区对照.aprx') as z:
    g=json.loads(z.read('GISProject.json'))
    m=json.loads(z.read('map/map.json'))
    camera=next(v['camera'] for v in g['views'] if v['viewableObjectPath'].lower()=='cimpath=map/map.json')
    assert camera['x']==m['defaultCamera']['x'] and camera['y']==m['defaultCamera']['y']
    assert camera['scale']==13000 and all('https:' not in item.get('catalogPath','') for item in g['projectItems'])
    assert all('pathHint' not in a or not a['catalogPath'].startswith('.') for a in g['projectItems'])

p=arcpy.mp.ArcGISProject(str(d/'温泉校区对照.aprx'))
assert Path(p.defaultGeodatabase).resolve()==d/'温泉校区配套'/'CampusTerrain.gdb' and len(p.listMaps())==5
assert Path(p.defaultToolbox).resolve()==d/'温泉校区配套'/'Campus.atbx' and Path(p.homeFolder).resolve()==d
assert len(p.listLayouts())==4
index=json.loads((d/'温泉校区配套/layers.json').read_text('utf8'))
assert len(index)==29
gpkg=d/'温泉校区对照.gpkg'
db=sqlite3.connect(gpkg.resolve().as_uri()+'?mode=ro',uri=True)
assert db.execute('PRAGMA quick_check').fetchone()[0]=='ok'
for spec in index.values():
    name=spec['source'].replace('"','""')
    assert db.execute(f'SELECT count(*) FROM "{name}"').fetchone()[0]==spec['count']
for station,stamp,date in [(21,'19:13','11 月 10 日'),(27,'18:27','10 月 24 日')]:
    row=db.execute('SELECT time_cn,solar_md FROM "20_模型全景机位_估放" WHERE station_no=?',(station,)).fetchone()
    assert row in ((stamp,date),(stamp+':00',date)),row
db.close()
ras=arcpy.Raster(str(d/'校内地面_模型相对高.tif'))
assert ras.width==ras.height==1828 and abs(ras.meanCellWidth-1)<.00001 and ras.spatialReference.factoryCode==102025
report={'maps':{},'layers':0,'panels':[],'model':{}}
for mp in p.listMaps():
    broken=mp.listBrokenDataSources()
    assert not broken and mp.spatialReference.factoryCode==102025,[o.name for o in broken]
    ls=mp.listLayers()
    report['maps'][mp.name]=len(ls)
    for l in ls:
        if l.isGroupLayer:continue
        assert Path(l.dataSource).resolve().is_relative_to(d),(l.name,l.dataSource)
        if mp.mapType!='SCENE':continue
        definition=l.getDefinition('V3')
        assert l.is3DLayer and abs(definition.layerElevation.offsetZ-24)<1e-6
        assert arcpy.Describe(l).shapeType=='MultiPatch'
        with arcpy.da.SearchCursor(l,['owner_id','label_cn','triangles','ymin_m','ymax_m','SHAPE@']) as cur:
            rows=list(cur)
            assert all(r[-1] is not None and r[-1].pointCount>2 for r in rows)
            if '建筑' in l.name:
                assert len({r[0] for r in rows})==75
                assert any('图书馆' in str(r[1]) for r in rows) and any('宿舍' in str(r[1]) for r in rows)
            if '地面' in l.name:
                survey=[r for r in rows if r[0]=='Survey']
                assert len(survey)==1 and survey[0][2]==195 and abs(survey[0][3]+12.789978)<.01
            report['model'][l.name]=[len(rows),sum(r[2] for r in rows),len({r[0] for r in rows})]
for key,ds in index.items():
    source=Path(p.defaultGeodatabase)/ds['fc']
    assert int(arcpy.management.GetCount(str(source))[0])==ds['count']
    if str(key)=='29':
        with arcpy.da.SearchCursor(str(source),['dist_m','abs_cm']) as rows:
            pairs=list(rows)
        assert len(pairs)==1235 and abs(max(p[1] for p in pairs)-17.2846)<.001
    if str(key)=='20':
        dates={r[0]:r[1:] for r in arcpy.da.SearchCursor(str(source),['station_no','time_cn','solar_md'])}
        assert dates[21] in (('19:13','11 月 10 日'),('19:13:00','11 月 10 日')),dates[21]
        assert dates[27] in (('18:27','10 月 24 日'),('18:27:00','10 月 24 日')),dates[27]
    report['layers']+=1
for lay in sorted(p.listLayouts(),key=lambda x:x.name):
    f=lay.listElements('MAPFRAME_ELEMENT')
    assert len(f)==1
    report['panels'].append([lay.name,round(f[0].camera.scale)])
assert [v[1] for v in report['panels']]==[8000,740,1040,1550]
check=PdfReader(str(d/'温泉校区图册.pdf'))
assert len(check.pages)==4
for i,page in enumerate(check.pages):
    assert abs(float(page.mediabox.width)-1190.55)<5 and abs(float(page.mediabox.height)-841.89)<5
    assert '/VP' in page,(i,list(page.keys()))
report['startup']=[camera['x'],camera['y'],camera['scale']]
print(json.dumps(report,ensure_ascii=False))
(root/'.work'/('ArcGIS-relocated.json' if len(sys.argv)>1 else 'ArcGIS-validation.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf-8')

