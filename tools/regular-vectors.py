"""Export the fitted model to independent, metrically orthogonal GIS footprints.
Run tools/regular-sites.mjs first. Requires Python 3 and GDAL/OGR.
"""
from pathlib import Path
from itertools import combinations
from collections import Counter
from tempfile import TemporaryDirectory
import json
import math
import zipfile
from osgeo import gdal, ogr, osr

ogr.UseExceptions()
gdal.UseExceptions()
osr.UseExceptions()
root = Path(__file__).resolve().parents[1]
model = json.loads((root / ".work/orthogonal.json").read_text(encoding="utf8"))
items, streets = model["record"], model["roads"]
out = root / "地图资料"
srs = osr.SpatialReference()
srs.SetFromUserInput("ESRI:102025")
assert srs.IsProjected() and srs.GetLinearUnits() == 1
assert len(items) == 75 and len(streets) == 53

def geom(kind, pts):
    if kind == "Polygon":
        pts = [pts + [pts[0]]]
    obj = ogr.CreateGeometryFromJson(json.dumps(dict(type=kind, coordinates=pts)))
    assert obj and not obj.IsEmpty() and obj.IsValid()
    return obj

def angle_error(p):
    angles = []
    for i, (x, y) in enumerate(p):
        a, b = p[i - 1]
        e, f = p[(i + 1) % len(p)]
        u, v, w, z = a-x, b-y, e-x, f-y
        q = (u*w + v*z) / math.hypot(u,v) / math.hypot(w,z)
        angles.append(math.degrees(math.asin(min(1, abs(q)))))
    return max(angles)

def feature_data():
    blocks, doors, before, registered, roads = [], [], [], [], []
    for row in items:
        key = {"code":row["code"], "title":row["name"]}
        body = dict(**key, alias=row["alias"], form=row["shape"],
                    method=row["method"], retraced=int(row["changed"]),
                    matches=row["edges"], area_m2=row["area"], shift_m=row["shift"],
                    dev_deg=row["dev"], est_rel_m=row["above"], source="模型估计")
        blocks.append((body, geom("Polygon", row["uv"])))
        doors.append((dict(**key, face_cn=row["face"], source="场景估放"), geom("Point", row["pt"])))
        before.append((key, geom("Polygon", row["prior"])))
        registered.append((key, geom("Polygon", row["reg"])))
    for row in streets:
        roads.append(({"line_id":row["id"], "source":"模型轴线"}, geom("LineString", row["uv"])))
    return {"footprints":blocks, "entries":doors, "before":before,
            "registered":registered, "streets":roads}

def write_layer(db, name, features, shp=False):
    sr = srs.Clone()
    opts = ["ENCODING=UTF-8"] if shp else ["SPATIAL_INDEX=YES"]
    ly = db.CreateLayer(name, sr, features[0][1].GetGeometryType(), options=opts)
    for field in features[0][0]:
        vals = [a[field] for a,_ in features if a[field] is not None]
        kind = ogr.OFTString if isinstance(vals[0],str) else (ogr.OFTReal if any(isinstance(x,float) for x in vals) else ogr.OFTInteger)
        f = ogr.FieldDefn(field,kind)
        if kind == ogr.OFTString:
            f.SetWidth(min(250, max(32, max(len(x.encode('utf8')) for x in vals)+3)))
        if kind == ogr.OFTReal:
            f.SetWidth(18)
            f.SetPrecision(6)
        assert ly.CreateField(f)==0
    for values,shape in features:
        ft = ogr.Feature(ly.GetLayerDefn())
        for k,v in values.items():
            if v is not None:
                ft.SetField(k,v)
        ft.SetGeometry(shape)
        assert ly.CreateFeature(ft)==0
        ft = None
    ly.SyncToDisk()

def validate(path, data):
    db = ogr.Open(str(path),0)
    assert db and db.GetLayerCount()==len(data)
    result = {}
    for name, features in data.items():
        ly = db.GetLayerByName(name)
        assert ly and ly.GetFeatureCount()==len(features), name
        crs = ly.GetSpatialRef()
        assert crs and crs.IsProjected() and crs.GetLinearUnits()==1
        assert crs.IsSame(srs) or crs.GetName() == srs.GetName()
        loaded = []
        for ft,(attrs,shape) in zip(ly,features):
            item = ft.GetGeometryRef().Clone()
            assert item.IsValid()
            if name=='streets':
                assert ft['line_id']==attrs['line_id']
            else:
                assert ft["title"]==attrs["title"] and ft["code"]==attrs["code"]
            for key,val in attrs.items():
                loaded_val = ft[key]
                if isinstance(val,(int,float)):
                    assert abs(loaded_val-val)<.000001,(name,key,loaded_val,val)
                else:
                    assert (loaded_val or "")==(val or ""), (name,key,loaded_val,val)
            assert max(abs(x-y) for x,y in zip(item.GetEnvelope(),shape.GetEnvelope()))<.00001
            loaded.append(item)
        result[name] = loaded
    db = None
    offsets, errors, clear = [], [], []
    for polys in ('footprints','registered','before'):
        for i,j in combinations(range(len(items)),2):
            a,b=result[polys][i],result[polys][j]
            if a.Intersects(b):
                assert a.Intersection(b).GetArea()<.00001,(polys,i,j)
    for row,p,d,t in zip(items,result["footprints"],result["entries"],result["registered"]):
        assert abs(p.GetArea()-row["area"]) < .001
        offsets.append(p.Centroid().Distance(t.Centroid()))
        assert p.Distance(d)<1,(row['code'],'door')
        if row["dev"] is not None:
            errors.append(angle_error(p.GetGeometryRef(0).GetPoints()[:-1]))
        for line in result['streets']:
            clear.append(p.Distance(line))
            assert not t.Intersects(line)
    assert min(clear)>0 and max(errors)<.01 and max(offsets)<.00001
    return dict(counts={k:len(v) for k,v in result.items()}, rightAngled=len(errors),
                maxAngleErrorDeg=round(max(errors),6), maxCentroidOffsetM=round(max(offsets),8),
                minCentrelineDistanceM=round(min(clear),4), overlaps=0, invalid=0)

def road_verification():
    # Width is defined in the game frame only, never as a real-world cadastral buffer.
    shapes = [geom("Polygon", row["v"]) for row in items]
    checks = []
    for row in streets:
        for i,width in enumerate(row["widths"]):
            if width>0:
                part = geom("LineString",row["v"][i:i+2])
                checks.append(min(pg.Distance(part) for pg in shapes)-width/2)
    assert min(checks)>.24, min(checks)
    return dict(segments=len(checks), minModelClearanceM=round(min(checks),4))

guide = """温泉校区    楼宇轮廓对照
坐标参考为 ESRI 102025  Asia North Albers Equal Area Conic，单位米。所有几何均为模型估计。

ArcGIS Pro 或 QGIS 可直接加载 Wenquan.gpkg。ArcMap 用户可从 shapefiles 文件夹加载同名 shp。
建议先显示 footprints 和 entries，按 code 关联“楼宇规整对照.csv”。勾选 before 可对照调整前的形状。

footprints    75 栋楼的规整面。矩形保持四个角，组合楼保留内院与翼楼，有依据的斜边或曲线另存为特殊轮廓。
entries       与规整面同步旋转的入口。face_cn 的东西南北按校园轴线表示，不能当作真方位角。
before        本轮调整前的模型面，按校区坐标转换回投。它已包含早期拆分、补建和室内设计调整。
registered    当前游戏面按同样的全校转换回投，与主对照库的 13 层相同。两条原定位轴有斜交，直角也会呈斜角。
streets       53 条游戏道路参考中心线，和主库一致。没有附带实测红线、路缘或通行宽度。

全校定位转换保留历史校准。独立规整层以 registered 每栋面的形心为锚，保留游戏轮廓的长度和夹角，
仅将局部方向取为原有两轴最接近的正交坐标架。地块整体位置保留，楼角和门点与游戏直接回投会有小幅差别。
对齐游戏、TIN 或室内点请用原对照库中的 13 层与 04 层。检查楼体正交性则请用本包的 footprints 与 entries。
原始数字化成果见主库的 01 至 03 层。底图未随文件复制。以上几何不能用于测绘、施工、校产和权属认定。

主要字段
code 为模型号。title 是场景楼名，alias 是别名。form 描述类型，method 描述取边方式，retraced 为 1 表示本次重画。
matches 是条形楼可用影像边数，取值 0 至 4。其他方法留空。东门商业楼 S109 只有一条边支持，建议先复核。
area_m2 是规整后的模型占地面积，shift_m 是新旧轮廓在模型平面内的形心移动量。
dev_deg 为各直角偏差的最大绝对值，特殊轮廓留空。est_rel_m 是楼体形心处地面相对田径场的场景估计高度，
不代表楼高、入口标高或海拔。原实测草坡的三角网与高程未作更改。

本次重画 64 栋，其中 52 栋为矩形，11 栋为正交组合，文育楼保留斜边。沿用既有控制轮廓 11 栋。
楼群分界采用用户项目内的配准卫星底图、已有楼号、校内实拍全景与通道约束。屋顶边缘受树木、遮挡、偏移和标注影响。
在游戏平面内对 40 栋条形楼逐边搜索，其余按底图和入口人工控制。所有推断均可根据现场复测修订。
"""
with TemporaryDirectory(dir=root/".work",prefix="rect-") as tmp:
    folder = Path(tmp)
    data=feature_data()
    files = {"GPKG":"Wenquan.gpkg","ESRI Shapefile":"shapefiles"}
    for fmt, filename in files.items():
        ds = ogr.GetDriverByName(fmt).CreateDataSource(str(folder/filename))
        for key,value in data.items():
            write_layer(ds,key,value,fmt!="GPKG")
        ds=None
    result={k:validate(folder/v,data) for k,v in files.items()}
    result["modelRoads"]=road_verification()
    result["changed"]=dict(Counter(b["shape"] for b in items if b["changed"]))
    details=json.dumps(result,ensure_ascii=False,indent=2)
    (folder/"几何检查.json").write_text(details,encoding="utf8")
    (folder/"使用说明.txt").write_text(guide,encoding="utf-8-sig")
    for filename in ["楼宇规整对照.csv","楼宇取边记录.json"]:
        (folder/filename).write_bytes((out/filename).read_bytes())
    (root/".work/vector-check.json").write_text(details,encoding="utf8")
    with zipfile.ZipFile(folder/"data.zip","w",compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for f in sorted(folder.rglob("*")):
            if f.is_file() and f.suffix.lower() in {".txt",".csv",".json",".shp",".cpg",".dbf",".prj",".shx",".gpkg"}:
                z.write(f, "Wenquan/"+f.relative_to(folder).as_posix())
    with zipfile.ZipFile(folder/"data.zip") as z:
        assert z.testzip() is None
        assert len(z.namelist())==30,len(z.namelist())
    (folder/"data.zip").replace(out/"温泉校区_规整矢量.zip")
    print(json.dumps(result,ensure_ascii=False))
