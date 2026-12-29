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
plaza=db.execute('SELECT title,category,model,game_x,game_z FROM "05_游览点_估放" WHERE site_no=23').fetchone()
mid=db.execute('SELECT avg(game_x),avg(game_z) FROM "05_游览点_估放" WHERE site_no IN (49,50)').fetchone()
assert plaza[:2]==('公寓灯廊','广场') and not plaza[2] and all(abs(a-b)<.01 for a,b in zip(mid,plaza[3:]))
assert db.execute('SELECT kind FROM "24_西区球场与附房_估放" WHERE title=?',('公寓灯廊',)).fetchone()==('广场',)
faces=dict(db.execute('SELECT name,face_cn FROM "04_模型入口_估放"'))
for name,want in [('一号教学楼','西'),('行政楼','西'),('行知楼','西'),('行远楼','东'),('四号教学楼','东'),('生科实验楼','东')]:
    assert faces[name]==want,(name,faces[name])
n,avg,peak,res=db.execute('SELECT count(*),avg(abs_cm),max(abs_cm),max(abs(diff_cm-100*(step_y-edge_y))) FROM "29_长梯接坡断面_相对高差"').fetchone()
assert n==1235 and abs(avg-5.98575)<.001 and abs(peak-17.2846)<.001 and res<.0001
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
    assert len(names)==len(layers)==29
    assert report['05_游览点_估放']['features']==54
    assert report['20_模型全景机位_估放']['features']==96
    assert report['21_路名牌_估放']['features']==17
    assert report['10_补充建筑_估放']['features']==17
    assert report['13_楼宇用途_推定']['features']==75
    assert sum(v['features'] for n,v in report.items() if n[:2] in ['14','15','16'])==218
    assert report['17_场地与服务点_估放']['features']==40
    assert report['22_楼梯轴线_模型相对高']['features']==15
    assert report['28_附楼与连廊_估放']['features']==26
    assert report['29_长梯接坡断面_相对高差']['features']==1235
    assert report['27_二教后门景物_估放']['features']==14
    assert report['26_楼内落点_场景设计']['features']==76
    for c in names:
        if c.split('.')[-1].startswith('22_'):
            with arcpy.da.SearchCursor(c,['seq','SHAPE@','rise_m']) as rows:
                dz={i:g.lastPoint.Z-g.firstPoint.Z for i,g,h in rows}
                want=[-12.789978,-13.109978,-13.109978,-13.109978,7.2,7.2,5.76,3.84,3.84,3.84,3.84,5.76,2.88,4.482,4.482]
                assert all(abs(dz[i+1]-y)<.0001 for i,y in enumerate(want)),dz
                print('Relative stair heights verified',dz)
print('PASS',[(k,v['features']) for k,v in report.items()])
(root/'.work'/'gpkg-check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
