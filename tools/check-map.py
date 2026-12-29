from pathlib import Path
import sqlite3,json,sys
root=Path(__file__).resolve().parent.parent
pkg=root/'地图资料'/'温泉校区对照.gpkg'
layers=json.loads((root/'.work/layers/list.json').read_text('utf-8'))
db=sqlite3.connect(pkg.resolve().as_uri()+'?mode=ro',uri=True)
assert db.execute('pragma quick_check').fetchone()[0]=='ok'
assert db.execute('SELECT organization FROM gpkg_spatial_ref_sys WHERE srs_id=102025').fetchone()[0]=='ESRI'
report={}
for item in layers:
    name=item['layer']
    t,dim,crs=db.execute('select geometry_type_name,z,srs_id from gpkg_geometry_columns where table_name=?',(name,)).fetchone()
    n=db.execute('select count(*) from "'+name+'"').fetchone()[0]
    assert n==item['count'] and (dim==1)==(item['dimension']=='XYZ') and crs==102025
    report[name]=dict(features=n,z=dim,type=t)
db.close()
if '--arcpy' in sys.argv:
    import arcpy
    arcpy.env.workspace=str(pkg)
    names=arcpy.ListFeatureClasses()
    for name in names:
        key=name.split('.')[-1]
        count=int(arcpy.management.GetCount(name)[0])
        desc=arcpy.Describe(name)
        with arcpy.da.SearchCursor(name,['SHAPE@']) as c:
            shapes=[row[0] for row in c]
        assert all(g is not None and g.pointCount>0 for g in shapes)
        report[key]['ArcGIS_count']=count
        report[key]['ArcGIS_sr']=desc.spatialReference.name
        report[key]['ArcGIS_hasZ']=bool(desc.hasZ)
        assert count==report[key]['features'] and desc.hasZ==bool(report[key]['z'])
        if key.startswith('07_'):
            v=[g.firstPoint.Z for g in shapes];assert abs(min(v)-877.421)<.001 and abs(max(v)-890.211)<.001
        if key.startswith('08_'):assert all(g.pointCount==4 for g in shapes)
    assert len(names)==len(layers)==27
    assert report['05_游览点_估放']['features']==54
    assert report['20_模型全景机位_估放']['features']==84
    assert report['21_路名牌_估放']['features']==17
    assert report['10_补充建筑_估放']['features']==17
    assert report['13_楼宇用途_推定']['features']==75
    assert sum(v['features'] for n,v in report.items() if n[:2] in ['14','15','16'])==218
    assert report['17_场地与服务点_估放']['features']==40
    assert report['22_楼梯轴线_模型相对高']['features']==7
    assert report['27_二教后门景物_估放']['features']==14
    assert report['26_楼内落点_场景设计']['features']==76
    for c in names:
        if c.split('.')[-1].startswith('22_'):
            with arcpy.da.SearchCursor(c,['seq','SHAPE@','rise_m']) as rows:
                dz={i:g.lastPoint.Z-g.firstPoint.Z for i,g,h in rows}
                want=[-12.789978,-6.4,-6.4,-6.4,7.2,7.2,5.76]
                assert all(abs(dz[i+1]-y)<.0001 for i,y in enumerate(want)),dz
                print('Relative stair heights verified',dz)
print('PASS',[(k,v['features']) for k,v in report.items()])
(root/'.work'/'gpkg-check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
