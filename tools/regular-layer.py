"""Attach a portable ArcGIS Pro layer group to the optional vector archive.

Run after regular-vectors.py, in the ArcGIS Pro Python environment. The
shapefiles remain byte-for-byte identical. No open ArcGIS project is used.
"""
from copy import deepcopy
from pathlib import Path
import json
import re
import shutil
import sys
import zipfile
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".work"
ARCHIVE = ROOT / "地图资料" / "温泉校区_规整矢量.zip"
LYR = "楼宇轮廓与入口.lyrx"


def rgb(code, alpha=100):
    return {"RGB": [int(code[i:i + 2], 16) for i in (0, 2, 4)] + [alpha]}


def annotate(layer, expression, height, color, cutoff):
    layer.showLabels = True
    spec = layer.getDefinition("V3")
    label = spec.labelClasses[0]
    label.expressionEngine = "Arcade"
    label.expression = expression
    label.visibility = True
    label.minimumScale = cutoff
    text = label.textSymbol.symbol
    text.fontFamilyName = "Microsoft YaHei"
    text.fontStyleName = "Bold"
    text.height = height
    for symbol in text.symbol.symbolLayers:
        if hasattr(symbol, "color"):
            symbol.color.values = rgb(color)["RGB"]
    if text.haloSymbol:
        for symbol in text.haloSymbol.symbolLayers:
            if hasattr(symbol, "color"):
                symbol.color.values = rgb("FFFEF6")["RGB"]
    text.haloSize = 1.2
    if expression == "$feature.title":
        label.name = "楼名"
        label.minimumScale = 4200
        short = deepcopy(label)
        short.name = "模型号"
        short.iD = 2
        short.expression = "$feature.code"
        short.textSymbol.symbol.height = 7.6
        short.minimumScale = 11000
        short.maximumScale = 4200
        spec.labelClasses = [label, short]
    layer.setDefinition(spec)


def write_group(folder):
    src = Path(arcpy.GetInstallInfo()["InstallDir"]) / "Resources/ArcToolBox/Services/routingservices/data/Blank.aprx"
    blank = folder.parent / "blank.aprx"
    shutil.copyfile(src, blank)
    project = arcpy.mp.ArcGISProject(str(blank))
    m = project.createMap("温泉校区楼宇比对", "MAP")
    for l in m.listLayers():
        m.removeLayer(l)
    group = m.createGroupLayer("温泉校区 · 楼宇与入口（模型）")

    def add(name, source, visible, color, stroke=None, size=1, query=None, titles=None, alpha=100):
        layer = m.addDataFromPath(str(folder / "shapefiles" / (source + ".shp")))
        layer.name = name
        if query:
            layer.definitionQuery = query
        sym = layer.symbology
        symbol = sym.renderer.symbol
        symbol.color = rgb(color, alpha)
        if source in ("streets", "entries"):
            symbol.size = size
        if stroke:
            symbol.outlineColor = rgb(stroke)
            symbol.outlineWidth = size if source != "entries" else 0.9
        layer.symbology = sym
        layer.visible = visible
        layer.showLabels = False
        if titles:
            annotate(layer, *titles)
        m.addLayerToGroup(group, layer, "BOTTOM")
        m.removeLayer(layer)

    add("主入口 · 按校园轴线", "entries", True, "D96624", "FFFFFC", 5.4,
        titles=("$feature.face_cn", 8.2, "954213", 1600))
    add("优先复核 · 东门商业楼", "footprints", True, "FFF2DD", "D56716", 2,
        query="code = 'S109'", alpha=0)
    add("调整前的模型", "before", False, "FFFFFF", "C15E46", 1.35, alpha=0)
    add("按主库第 13 层回投", "registered", False, "FFFFFF", "795CAE", 1.2, alpha=0)
    add("本轮重画 · 64 栋", "footprints", True, "B2DED1", "176754", 0.85,
        query="retraced = 1", titles=("$feature.title", 8.3, "184840", 4200))
    add("沿用轮廓 · 11 栋", "footprints", True, "DDE4EC", "586F89", 0.85,
        query="retraced = 0", titles=("$feature.title", 8.3, "294864", 4200))
    add("道路中心线 · 模型", "streets", True, "B4B7B0", size=1.3)
    assert len(group.listLayers()) == 7
    group.saveACopy(str(folder / LYR))


def verify_group(folder):
    f = arcpy.mp.LayerFile(str(folder / LYR))
    layers = f.listLayers()
    assert len(layers) == 8 and layers[0].isGroupLayer
    summary = []
    for l, count in zip(layers[1:], [75, 1, 75, 75, 64, 11, 53]):
        assert not l.isBroken, l.name
        assert Path(l.dataSource).resolve().parent == (folder / "shapefiles").resolve(), l.dataSource
        assert int(arcpy.management.GetCount(l)[0]) == count, l.name
        summary.append(dict(layer=l.name, count=count, on=l.visible))
    assert [l.visible for l in layers[1:]] == [True, True, False, False, True, True, True]
    return summary


NOTE = """ArcGIS Pro 快速对照
解压后把同目录的“楼宇轮廓与入口.lyrx”拖到地图中，保留 shapefiles 子目录和层级。
绿色为本轮重画楼体，蓝灰色为沿用轮廓，橙点为入口。橙色外框标出优先复核的东门商业楼。
总览显示模型号，放大至约 1∶4200 可查看楼名，约 1∶1600 可查看门的朝向。
展开图层组可勾选“调整前的模型”看原有边线，也可勾选“按主库第 13 层回投”看两套表示。
此图层组引用 Shapefile。直接编辑这些面不会改动 Wenquan.gpkg 或游戏文件。

"""


def bundle():
    # ArcGIS Pro keeps file handles until process shutdown. Isolate it so
    # the temporary layer sources can be moved and cleaned safely.
    with TemporaryDirectory(dir=CACHE, prefix="pro-layer-") as temp:
        stage = Path(temp)
        folder = stage / "Wenquan"
        member = "Wenquan/" + LYR
        with zipfile.ZipFile(ARCHIVE) as source:
            assert source.testzip() is None
            shp = [f for f in source.namelist() if re.fullmatch(
                r"Wenquan/shapefiles/[a-z]+\.(shp|shx|dbf|prj|cpg)", f)]
            assert len(shp) == 25
            source.extractall(stage, shp)
            subprocess.run([sys.executable, __file__, "--style", str(folder)], check=True)
            raw = (folder / LYR).read_text(encoding="utf-8-sig")
            document = json.loads(raw)
            layers = document["layerDefinitions"]
            links = [v["featureTable"]["dataConnection"]["workspaceConnectionString"]
                     for v in layers if "featureTable" in v]
            assert len(links) == 7 and all(s == r"DATABASE=.\shapefiles" for s in links)
            assert not re.search(r"[A-Za-z]:[/\\]|https?://|file:|pro-layer-", raw, re.I)
            dest = stage / "styled.zip"
            with zipfile.ZipFile(dest, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as out:
                for f in source.namelist():
                    if f == member:
                        continue
                    payload = source.read(f)
                    if f == "Wenquan/使用说明.txt":
                        text = payload.decode("utf-8-sig")
                        if NOTE not in text:
                            payload = (NOTE + text).encode("utf-8-sig")
                    out.writestr(f, payload)
                out.write(folder / LYR, member)
        with zipfile.ZipFile(dest) as check:
            assert check.testzip() is None and len(set(check.namelist())) == 31
        dest.replace(ARCHIVE)
    print("Saved", ARCHIVE.name)


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--style":
        import arcpy
        root = Path(sys.argv[2]).resolve()
        assert root.parent.parent == CACHE and root.parent.name.startswith("pro-layer-")
        write_group(root)
        print(json.dumps(verify_group(root), ensure_ascii=False))
    elif len(sys.argv) == 1:
        bundle()
    else:
        raise SystemExit("Run regular-layer.py with no arguments.")
