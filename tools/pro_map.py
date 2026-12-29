"""Create an independent ArcGIS Pro project. Run with ArcGIS Pro Python; never edits the input APRX."""
from pathlib import Path
import arcpy, json, os, hashlib, shutil, sys, math, zipfile, re
base=Path(__file__).resolve().parents[1]
os.chdir(base)
project_dir=base/'地图资料'
cache=base/'.work'
cache.mkdir(exist_ok=True)
pkg=project_dir/'温泉校区对照.gpkg'
work=project_dir/'温泉校区配套'
work.mkdir(exist_ok=True)
src=Path(arcpy.GetInstallInfo()['InstallDir'])/'Resources/ArcToolBox/Services/routingservices/data/Blank.aprx'
template=cache/'pro_blank.aprx'
shutil.copyfile(src,template)
get=lambda file:json.loads(Path(file).read_text('utf-8'))
layers=get(cache/'layers/list.json')
sr=arcpy.SpatialReference(102025)
assert sr.name=='Asia_North_Albers_Equal_Area_Conic'
gp=work/'CampusTerrain.gdb'
if not gp.exists():arcpy.management.CreateFileGDB(str(work),gp.name)
arcpy.env.overwriteOutput=False
arcpy.env.addOutputsToMap=False
arcpy.env.workspace=str(pkg)
names=arcpy.ListFeatureClasses()
index={}
stamp=work/'layers.json'
prior=get(stamp) if stamp.exists() else {}
for spec in layers:
    code=spec['layer'][:2]
    i=int(code)
    fc=next(v for v in names if v.split('.')[-1].startswith(code+'_'))
    folder=cache/'layers'
    digest=hashlib.sha256((folder/spec['file']).read_bytes()).hexdigest()[:10]
    target=gp/('Campus'+code+'_'+digest)
    if not arcpy.Exists(str(target)):
        arcpy.conversion.ExportFeatures(str(pkg/fc),str(target))
    if hasattr(arcpy,'AlterAliasName'):arcpy.AlterAliasName(str(target),spec['layer'])
    assert int(arcpy.management.GetCount(str(target))[0])==spec['count']
    index[i]=dict(source=spec['layer'],fc=target.name,count=spec['count'],checksum=digest)
    print('ready',code,spec['count'],flush=True)
stamp.write_text(json.dumps(index,ensure_ascii=False,indent=2),encoding='utf-8')
arcpy.env.workspace=str(gp)
path=lambda i:str(gp/index[i]['fc'])
def add_numbers(i,field,data):
    if field not in [f.name for f in arcpy.ListFields(path(i))]:
        arcpy.management.AddField(path(i),field,'DOUBLE')
    with arcpy.da.UpdateCursor(path(i),data[0]+[field]) as rows:
        for rec in rows:
            new=data[1](*rec[:-1])
            if rec[-1]!=new:rec[-1]=new;rows.updateRow(rec)
grades={k:float(z) for k,z in arcpy.da.SearchCursor(path(7),['tin_id','survey_z'])}
assert len(grades)==106
add_numbers(8,'mean_z',(['tin_1','tin_2','tin_3'],lambda a,b,c:round((grades[a]+grades[b]+grades[c])/3,4)))
add_numbers(8,'band_z',(['mean_z'],lambda h:min(6,max(0,math.floor((h-877)/2)))))
heights={k:float(z) for k,z in arcpy.da.SearchCursor(path(4),['model','height_m'])}
assert len(heights)==75
add_numbers(13,'height_m',(['model'],lambda name:heights[name]))
print('local index OK',len(index))
aprx=arcpy.mp.ArcGISProject(str(template))
aprx.homeFolder=str(project_dir)
aprx.defaultGeodatabase=str(gp)
toolbox=work/'Campus.atbx'
if not toolbox.exists():shutil.copyfile(src.with_suffix('.atbx'),toolbox)
aprx.defaultToolbox=str(toolbox)
aprx.updateDatabases([dict(databasePath=str(gp),isDefaultDatabase=True),dict(databasePath=str(pkg),isDefaultDatabase=False)],False)
aprx.updateFolderConnections([dict(alias='温泉校区',connectionString=str(project_dir),isHomeFolder=True)],False)
print('paths',aprx.homeFolder,aprx.defaultGeodatabase,aprx.defaultToolbox)
def rgb(hex_,alpha=100):
    return dict(RGB=[int(hex_[i:i+2],16) for i in [0,2,4]]+[alpha])
def newcim(type):return arcpy.cim.CreateCIMObjectFromClassName('CIM'+type,'V3')
def cimcolor(h):
    c=newcim('RGBColor');c.values=rgb(h)['RGB'];return c
def fill(symbol,tint):
    for q in symbol.symbolLayers:
        if hasattr(q,'color'):q.color=cimcolor(tint)
def label(l,expr,height=8,ink='214644',maxscale=0):
    l.showLabels=True
    v=l.getDefinition('V3');c=v.labelClasses[0]
    c.expressionEngine='Arcade'
    c.expression=expr
    c.visibility=True
    t=c.textSymbol.symbol;t.fontFamilyName='Microsoft YaHei';t.fontStyleName='Bold';t.height=height
    fill(t.symbol,ink)
    if t.haloSymbol:fill(t.haloSymbol,'FFFDF0')
    t.haloSize=1.22
    if maxscale:c.minimumScale=maxscale
    l.setDefinition(v)
def add(m,i,name,color,edge=None,width=.6,size=None,show=True,where=None,labels=None,alpha=100):
    l=m.addDataFromPath(path(i));l.name=name
    if where:l.definitionQuery=where
    r=l.symbology
    r.renderer.symbol.color=rgb(color,alpha)
    kind=arcpy.Describe(path(i)).shapeType
    if edge:
        r.renderer.symbol.outlineColor=rgb(edge)
        r.renderer.symbol.outlineWidth=width
    elif kind=='Polygon':r.renderer.symbol.outlineWidth=0
    if size:r.renderer.symbol.size=size
    if kind=='Polyline':r.renderer.symbol.size=width
    l.symbology=r
    l.visible=show
    l.showLabels=False
    if labels:label(l,*labels)
    assert not l.isBroken
    return l
def categories(l,key,scheme,outline='FFFDF0',width=.62):
    sym=l.symbology;sym.updateRenderer('UniqueValueRenderer')
    sym.renderer.fields=[key]
    sym.renderer.useDefaultSymbol=False
    for group in sym.renderer.groups:
        for item in group.items:
            k=str(item.values[0][0])
            if key=='band_z':k=int(float(k))
            title,color=scheme[k]
            item.label=title
            item.symbol.color=rgb(color)
            item.symbol.outlineColor=rgb(outline);item.symbol.outlineWidth=width
    l.symbology=sym
def setup(m,title,background):
    for layer in m.listLayers():
        try:m.removeLayer(layer)
        except (ValueError,RuntimeError):pass
    m.name=title
    m.spatialReference=sr
    c=m.getDefinition('V3');c.backgroundColor=cimcolor(background);c.defaultScale=0.0
    m.setDefinition(c)
    return m
def view(m,x,y,w,h):
    extent=arcpy.Extent(x-w/2,y-h/2,x+w/2,y+h/2,spatial_reference=sr)
    camera=m.defaultCamera
    camera.setExtent(extent)
    camera.heading=0
    m.defaultCamera=camera
    return extent
build_colors={key:(key,value) for key,value in {'教学科研':'DF8574','文体活动':'70ABB6','住宿':'EACB78','生活服务':'DE9956','行政办公':'AB95BC'}.items()}
m=setup(aprx.listMaps()[0],'01　温泉校区 · 建筑与游览点','F2F4EE')
add(m,1,'校园边界','E5EBCF','769884',1.03,where='src_id=1')
add(m,1,'春晖山、桃李山 · 原图范围','B4D39D','93BB87',.54,where='src_id in (36,78)')
add(m,6,'道路 · 深色衬线','B9BBA5',width=3.1)
add(m,6,'道路 · 游戏走向','FFFFFF',width=2.08)
add(m,18,'补充道路 · 游戏走向','FFFEF6',width=1.42)
add(m,11,'运动场与绿地','ABD191','82B77F',.42,labels=('IIf(Find("文四东侧羽毛球场",$feature.title)>=0,"",$feature.title)',7,'3E6142'))
add(m,19,'各球场单元','88BEA3','EDF2DA',.37)
add(m,24,'西区场地与附房','99C4B6','FFFFFF',.59)
add(m,25,'补充通行步道','FFFEF6',width=1.95)
add(m,22,'各区楼梯 · 模型高差','A45A38',width=1.64)
add(m,8,'实测草坡 · 位置估放','72BBB3','F6F9F0',.19)
add(m,9,'下行楼梯','BF6245',width=1.66)
bld=add(m,13,'楼宇用途 · 75 个建模单体','C6A18B','FFFFFF',.56)
categories(bld,'land_use',build_colors)
label(bld,'When(Left($feature.title, 3)=="家属区", "", IsEmpty($feature.alias), $feature.title, $feature.alias)',7.25,'3B3B34')
add(m,28,'校园附楼与连廊 · 场景投影','CCAC85','8A6A50',.4,show=False)
add(m,22,'15 条楼梯轴线 · 相对高','B35429',width=1.6,show=False,labels=('$feature.title',8.12,'805033'))
add(m,4,'首层游戏入口','23554D','FFFFFF',.83,4.89,False,labels=('$feature.model',7.2,'225340'))
add(m,5,'54 处打卡点 · 序号','286E59','FFFFFF',.95,6.01,False,labels=('Text($feature.site_no,"00")',8.1,'285548'))
add(m,20,'96 处模型全景 · 与 Z 键对应','DE653A','FFFFFF',.95,7.06,False,labels=('Text($feature.station_no,"00")+" "+$feature.title',8.11,'883519'))
add(m,21,'路名牌 · 位置估放','186760','FFFDF0',.92,4.1,False,labels=('$feature.title',8.48,'305644'))
grid=m.addDataFromPath(str(project_dir/'校内地面_模型相对高.tif'))
grid.name='校内地面 · 相对图书馆广场 · 模型米'
grid.visible=False
for i in [1,2,3,14,15,16]:
    add(m,i,index[i]['source']+' · 原始图件','829BAD','637785',.51,show=False,alpha=35)
main_extent=view(m,-531718,1691035,1905,1905)
print('base map',len(m.listLayers()),m.spatialReference.name,m.defaultCamera.X,m.defaultCamera.Y)

survey=setup(aprx.createMap('survey','MAP'),'02　图书馆东侧 · 测量实习草坡','F6F4E9')
add(survey,1,'校界','ECF2DD','C7DAAF',.63,where='src_id=1')
add(survey,11,'场地 · 现状草地','CDDEB0','9CBB83',.6,labels=('$feature.title',9.11,'55724D'))
add(survey,6,'校内道路','D9CBBB',width=6.9)
add(survey,6,'游戏道路','FFFDF2',width=5.1)
add(survey,13,'邻近建筑','DED5B5','A4947A',.67,labels=('$feature.title',9.34,'816550'))
add(survey,9,'下行楼梯 · 从图书馆往田径场','C45F38',width=4.53)
add(survey,9,'台阶走向','FCDE9E',width=2.32)
tri=add(survey,8,'实测三角面 · 顶点高程均值分级','FDF5AE')
elev_colors=['318C89','66B99D','9FCEA0','CEE4A7','EDE69A','F4C578','DF9255']
elev_names=['877 – 879','879 – 881','881 – 883','883 – 885','885 – 887','887 – 889','889 – 891']
categories(tri,'band_z',{i:(title+' m',col) for i,(title,col) in enumerate(zip(elev_names,elev_colors))},'FFFEEE',.53)
add(survey,7,'106 个测点 · 高程读数','235751','FFFFFF',.57,4.34,False,labels=('Text($feature.survey_z, "0.000")',7.41,'3A5850'))
add(survey,7,'106 个测点 · 08TP 编号','1B4A43','FFFFFF',.7,4.94,True,labels=('Text($feature.src_id, "000")',7.42,'163E3A'))
add(survey,20,'实测区附近的模型机位','D55231','FFFFFF',.81,5.64,False,labels=('$feature.title',9.06,'853524'))
add(survey,29,'长梯接坡断面 · 可查厘米高差','347577',width=.36,show=False,alpha=44)
with arcpy.da.SearchCursor(path(29),['abs_cm','seq','dist_m']) as sections:
    peak,peak_id,peak_dist=max(sections)
add(survey,29,f'最大高差处 · 距梯顶约 {peak_dist:.0f} 米','804125',width=1.95,where=f'seq = {int(peak_id)}',labels=(f'"{peak:.1f} cm"',8.87,'653318'))
slope_extent=view(survey,-531660,1691291,162,152)
print('slope map',len(survey.listLayers()))
# The ArcGIS scene uses the actual game triangle meshes, simplified into display groups.
# The stored Z values are relative to the plaza. A common view offset keeps the lowest parts
# visible above the application's default flat plane. It never goes into the survey data.
scene=setup(aprx.createMap('scene','SCENE'),'05　校园地形与建筑 · 相对高度','ECF5EC')
meta=get(cache/'hardware'/'model-stats.json')
def add3d(stem,title,spec):
    target='Campus_'+stem+'_'+meta['model'][:9]
    fc=str(gp/target)
    if not arcpy.Exists(fc):
        arcpy.conversion.ExportFeatures(str(cache/'hardware'/(stem+'.shp')),fc)
    desc=arcpy.Describe(fc)
    assert desc.shapeType=='MultiPatch' and desc.hasZ and desc.spatialReference.factoryCode==102025
    keys=set(); pieces=0;labels=set()
    with arcpy.da.SearchCursor(fc,['SHAPE@','owner_id','palette','triangles','label_cn']) as rows:
        for g,k,cl,n,txt in rows:
            assert g is not None and g.pointCount>=3,(stem,k,cl)
            assert cl in spec,(stem,cl)
            pieces+=n;keys.add(k);labels.add(txt)
    assert pieces==meta['layers'][stem]['faces']
    if stem=='ArchitectureMP':
        assert sorted(keys)==meta['buildings'] and '黄文弼图书馆' in labels
    if hasattr(arcpy,'AlterAliasName'): arcpy.AlterAliasName(fc,title)
    lay=scene.addDataFromPath(fc)
    lay.name=title
    sym=lay.symbology;sym.updateRenderer('UniqueValueRenderer')
    sym.renderer.fields=['palette']
    sym.renderer.useDefaultSymbol=False
    count=0
    for g in sym.renderer.groups:
        for item in g.items:
            key=item.values[0][0]
            item.symbol.color=rgb(spec[key])
            item.label=key
            count+=1
    assert count==len(spec),(stem,count,spec)
    lay.symbology=sym
    v=lay.getDefinition('V3')
    v.layerElevation.offsetZ=24.
    lay.setDefinition(v)
    print('scene ready',title,pieces,lay.is3DLayer)
    assert not lay.isBroken and lay.is3DLayer
    return lay
floor3=add3d('ReliefMP','地面 · 场景相对高',{'实测坡面':'72C69B',**{f'地面{i+1}':h for i,h in enumerate(['9BC69F','A2D1A2','ABD194','BDCD8F','BDC689','BBBC83','A2B383','86A07B'])}})
road3=add3d('AvenueMP','道路、场地与构筑物',{'道路':'737878','台阶':'D7B183','构筑物':'B68054','球场':'4CA99F','看台':'BAC9CC','山道':'C9AA73','铺装':'E6DAC0'})
b3=add3d('ArchitectureMP','建筑外壳 · 75 个编号',{'窗面':'9AABB2','楼体':'D2AA78','屋顶':'D2CBC3','台面':'BEBDB8'})
cube=scene.defaultCamera
cube.X=-531390;cube.Y=1690120;cube.Z=758
cube.pitch=-39;cube.heading=-17;cube.roll=0
scene.defaultCamera=cube

def closeup(n):
    west=n==4
    dest=setup(aprx.createMap('west' if west else 'stairs','MAP'),'04　西区新楼与餐厅' if west else '03　二教后门与立行广场','F3F2EA')
    add(dest,1,'校园范围','E7EED7','93B89A',.86,where='src_id=1')
    parks=add(dest,11,'场地与草坪','C0D99A','8FB57A',.76)
    label(parks,'IIF($feature.title=="立行广场", "", $feature.title)',10.23,'507148')
    if not west:
        add(dest,19,'运动场单元','8CC3B3','DDF1D3',.74)
    add(dest,6,'道路底线','D1C9AF',width=9)
    add(dest,6,'校园道路','FFFEF4',width=7.1)
    add(dest,18,'补充道路','FFFEF7',width=4.72)
    add(dest,25,'街巷 · 估放','FEFCF6',width=8,where='seq<7')
    if west:
        add(dest,24,'西区球场','7FB6AD','619E8C',.87,where='seq<5',labels=('$feature.title',9,'215F56'))
        add(dest,24,'公寓灯廊','F8DAA0','B87A35',1.04,where='seq=6',labels=('$feature.title',8.4,'684422'))
        add(dest,24,'附房','E8C89F','AE8B66',1.05,where='seq=5',labels=('$feature.title',8.5,'694634'))
    b=add(dest,13,'建筑','DABF90','FFF8DC',1.)
    categories(b,'land_use',build_colors,'FFFDFA',1.16)
    label(b,'When($feature.model=="B038", "二教 · 齐学楼", $feature.model=="S117", "", $feature.title)',11.05,'553A2F')
    if not west:
        for kind,color in [('平台','ECDFBD'),('踏步','D7B39B'),('水道','59BBB7'),('桥','C8875B'),('花架','D3A86B'),('亭','AA5E3A')]:
            add(dest,27,kind,color,width=0,where="kind='"+kind+"'")
        add(dest,25,'步行路线','D78250',width=2.25,where='seq=7')
    add(dest,22,'模型阶梯','904823',width=5.21,where='seq>4' if west else 'seq>1 AND seq<5')
    add(dest,22,'模型阶梯中心线','FFD26F',width=2.74,where='seq>4' if west else 'seq>1 AND seq<5')
    add(dest,23,'参考位置','145D56','FFFEF0',1,7,where='seq IN (7,8,9)' if west else 'seq IN (1,2,6)',labels=('$feature.title',9.75,'14564E'))
    add(dest,20,'全景机位 · Z 键','BD6044','FDF9EE',.82,6.72,False,labels=('Text($feature.station_no,"00") +" "+ $feature.title',9.25,'8F3D2C'))
    add(dest,26,'建筑内落点','238172','FDFDF4',1,6.17,False,labels=('$feature.title',8.68,'174B41'))
    if west:
        extent=view(dest,-532256,1691210,353,353)
    else:
        extent=view(dest,-531600,1691210,238,238)
    return dest,extent
rear,rear_extent=closeup(3)
west,west_extent=closeup(4)
for sm in [m,survey,rear,west,scene]:
    assert not sm.listBrokenDataSources()
    assert sm.spatialReference.factoryCode==102025
print('ready for layout')

def polygon(x,y,w,h):
    return arcpy.Polygon(arcpy.Array([arcpy.Point(*p) for p in [(x,y),(x,y+h),(x+w,y+h),(x+w,y),(x,y)]]))
def banner(lay,x,y,w,h,color,name):
    obj=aprx.createGraphicElement(lay,polygon(x,y,w,h),name=name)
    v=obj.getDefinition('V3')
    sym=v.graphic.symbol.symbol
    for layer in sym.symbolLayers:
        layer.color=cimcolor(color)
        if hasattr(layer,'width'):layer.width=0
    obj.setDefinition(v)
    return obj
def word(lay,x,y,t,size,ink='1B4641',bold=False):
    o=aprx.createTextElement(lay,arcpy.Point(x,y),'POINT',t,size,'Microsoft YaHei','Bold' if bold else 'Regular',name=t[:32])
    o.setAnchor('TOP_LEFT_CORNER')
    o.elementPositionX=x;o.elementPositionY=y
    c=o.getDefinition('V3')
    fill(c.graphic.symbol.symbol.symbol,ink)
    o.setDefinition(c)
    return o
def paper(n,map_,extent,scale):
    name=['01  校区建筑与场地','02  测量实习草坡','03  二教后门与立行广场','04  西区新楼与餐厅'][n-1]
    lay=aprx.createLayout(42,29.7,'CENTIMETER',name)
    frame=lay.createMapFrame(polygon(.99,1.93,24.17,24.17),map_,name+' 图框')
    frame.camera.setExtent(extent)
    frame.camera.scale=scale
    frame.camera.heading=0
    print('camera',n,frame.camera.X,frame.camera.Y,frame.camera.scale)
    c=frame.getDefinition('V3');c.graphicFrame.borderSymbol=None;frame.setDefinition(c)
    banner(lay,0,27.04,42,2.66,'154D47','标题底色')
    word(lay,.99,29.13,'新疆师范大学   温泉校区',26,'FFF8E3',True)
    word(lay,12.82,28.76,['校园建筑与场地','图书馆东侧测量实习草坡','二教后门与立行广场','西区新楼与餐厅'][n-1],16.8,'C0E5D1',True)
    word(lay,36.3,28.81,'游览图册    0'+str(n)+' / 04',13.1,'F6D880',True)
    banner(lay,26.03,1.93,15.03,24.17,'F4F3EA','说明栏')
    x=26.96
    if n==1:
        word(lay,x,25.21,'沿中轴走进温泉校区',21.8,bold=True)
        word(lay,x,23.73,'从南门出发，沿右侧胡杨大道，经过校训石和',12.3)
        word(lay,x,22.9,'喷泉，穿过教学楼之间的广场，拾级进入图书馆。',12.3)
        word(lay,x,21.45,'楼宇用途',14.2,bold=True)
        order=['教学科研','行政办公','文体活动','生活服务','住宿']
        for j,key in enumerate(order):
            u=x+6.42*(j%2);v=20.01-1.12*(j//2)
            banner(lay,u,v-.33,.6,.49,build_colors[key][1],key)
            word(lay,u+.96,v+.23,key,12.41)
        banner(lay,x+6.42,17.44,.6,.49,'ABD191','运动和绿地')
        word(lay,x+7.38,18.0,'运动场与绿地',12.41)
        word(lay,x,15.93,'在电脑上继续游览',14.1,bold=True)
        for i,(k,name) in enumerate([('M','查找 75 处建筑入口，查看楼宇用途'),('J','依次前往 54 个打卡点'),('Z','按编号选 96 处模型全景，拖动环视'),('I','查看草坡三角网与脚下高程')]):
            y=14.43-i*1.259
            banner(lay,x,y-.52,.77,.77,'23665A',k+' 键')
            word(lay,x+.207,y+.195,k,12.3,'FFFCED',True)
            word(lay,x+1.14,y+.203,name,11.9)
        word(lay,x,8.47,'图层与资料',14.1,bold=True)
        for i,t in enumerate(['以原图定位，结合卫星底图重绘 64 栋楼。','名称参考土地利用图、校园实拍及在线全景。','操场低于北苑，场外高差按地形关系估计。','部分楼名、位置和分界为推定，仅用于模型对照。']):
            word(lay,x,7.15-.861*i,t,11.42)
    elif n==2:
        word(lay,x,25.21,'从图书馆往田径场下行',21.5,bold=True)
        word(lay,x,23.71,'下楼时，实测草坡在右手边。点号前缀为 08TP。',12.05)
        word(lay,x,22.83,'在图层列表中切换“编号”和“高程读数”。',12.05)
        word(lay,x,21.23,'106  个实测点      195  个三角面',16,bold=True)
        word(lay,x,19.75,'三角面顶点平均高程  /  m',13.55,bold=True)
        for j,(name,color) in enumerate(zip(elev_names,elev_colors)):
            u=x+6.41*(j%2);v=18.4-j//2*1.04
            banner(lay,u,v-.294,.888,.458,color,name)
            word(lay,u+1.129,v+.21,name,11.75)
        banner(lay,x+6.41,15.12,.854,.14,'C45F38','楼梯线')
        word(lay,x+7.53,15.49,'楼梯走向',11.75)
        word(lay,x,13.39,'877.421  至  890.211  m',18.2,bold=True)
        word(lay,x,12.05,'实测网最高点与最低点相差约 12.79 米。',12.4)
        word(lay,x,11.14,'网内任一位置按所在三角面线性插值。',12.4)
        word(lay,x,9.62,'位置说明',14.1,bold=True)
        for i,t in enumerate(['测量采用独立坐标，垂直基准未知，数值按米使用。','平面位置和朝向按实地描述估放，级数为估计。','临梯边界两端的连线与楼梯平行。沿线采样','1,235 次，踏面与边线高差最大约 17 厘米。','本图仅供查看模型，不能用于测量放样。']):
            word(lay,x,8.28-.892*i,t,11.37)
    else:
        west=n==4
        word(lay,x,25.21,'一栋楼，两层餐厅' if west else '从二教后门走到立行广场',21.1,bold=True)
        intro=['13 号楼南侧，一楼是六餐，二楼是七餐。','按总平面图摆放 12 至 15 号宿舍楼及四片球场。','照片中的平顶附房暂按一层处理，另设独立图层。'] if west else [
            '出齐学楼后门是平地，善思亭在路左侧。','继续直行，沿若水溪旁的阶梯下到立行广场。','橙色细线标示从后门出发的步行路线。']
        for i,line in enumerate(intro):word(lay,x,23.72-i*.913,line,11.66)
        word(lay,x,20.17,'室内上行     /     约 5.76 米' if west else '室外下行     /     约 13.11 米',15.9,bold=True)
        # A side elevation of the actual stair positions used in the game.
        with arcpy.da.SearchCursor(path(22),['SHAPE@'],'seq='+('7' if west else '2')) as cur:
            line=next(cur)[0]
            values=[p.Z for p in line.getPart(0) if p]
        low,high=min(values),max(values)
        steps=[]
        for j,value in enumerate(values):
            if not steps or abs(steps[-1][1]-value)>1.e-4:
                steps.append([j,value])
        for j,(k,y) in enumerate(steps):
            a=x+.07+12.63*k/len(values)
            b=x+.07+12.63*(steps[j+1][0]/len(values) if j+1<len(steps) else 1.)
            h=3.49*(y-low)/(high-low)+.12
            banner(lay,a,15.15,b-a+.012,h,'D8E9D1','剖面'+str(j))
            banner(lay,a,15.15+h-.062,b-a+.014,.078,'216B57','踏步'+str(j))
        word(lay,x+.05,14.89,'六餐    1F' if west else '二教后门',11.67,'20594A',True)
        word(lay,x+10.7,14.89,'七餐    2F' if west else '广场方向',11.56,'20594A',True)
        word(lay,x,13.82,'场景楼梯剖面    ·    纵向放大示意    ·    高差为建模估值',10.74,'55776D')
        word(lay,x,12.22,'实机取景',14.6,bold=True)
        options=[('25','西区二期鸟瞰'),('49','12、13 号楼之间的公寓灯廊'),('29','从六餐上楼'),('30','七餐回看楼梯')] if west else [('05','亭边花架'),('21','下课时分，二教后门'),('22','下行台阶'),('23','双阶与水道')]
        for i,(number,txt) in enumerate(options):
            y=10.75-i*1.247
            banner(lay,x,y-.474,1.45,.77,'23665A','机位 '+number)
            word(lay,x+.188,y+.234,'Z '+number,10.95,'FFFCED',True)
            word(lay,x+1.85,y+.206,txt,11.87)
        word(lay,x,5.48,'按 Z 输入两位编号，选好画面后拖动环视。',11.41)
        word(lay,x,4.62,'楼层关系按同学说明还原，室内台阶位置为设计。' if west else '善思亭在二教后门，图书馆坡脚另有一亭。',11.03,'55776D')
    banner(lay,x,3.53,12.74,.032,'BACCBF','图记分隔')
    word(lay,x,3.25,'ESRI 102025     /     北亚阿尔伯斯等积圆锥投影',10.15,'46675E')
    word(lay,1.05,1.35,'奶蛙游新师     /     非官方校园示意图',11.6,'34665B',True)
    word(lay,12.57,1.35,'1 ∶ '+str(scale)+'      图上方为格网北',10.8,'46675E')
    word(lay,26.15,1.35,'个人矢量资料   ·   课程补充图层   ·   温泉校区现场资料',10.41,'46675E')
    val=[400,40,50,80][n-1]
    length=val*100/scale
    for i in range(4):banner(lay,1.74+i*length/4,2.54,length/4,.158,'225247' if i%2==0 else 'AECFB2','比例尺'+str(i))
    word(lay,1.67,3.23,'0',9.7,'27483C',True)
    word(lay,1.5+length,3.23,str(val)+' m',9.7,'27483C',True)
    arrow=2.02 if n in (3,4) else 23.99
    banner(lay,arrow-.33,24.21,1.056,1.47,'FDFCF5','北向标记底色')
    word(lay,arrow,25.56,'N',12.2,'315640',True)
    word(lay,arrow-.05,25.07,'▲',13.83,'315640',True)
    return lay
papers=[paper(1,m,main_extent,8000),paper(2,survey,slope_extent,740),paper(3,rear,rear_extent,1040),paper(4,west,west_extent,1550)]
print('layout count',len(papers))
target=project_dir/'温泉校区对照.aprx'
# Only replace this generated output after the project has been saved successfully.
import uuid
saved=target.with_name('atlas_'+uuid.uuid4().hex[:10]+'.aprx')
aprx.saveACopy(str(saved))
saved.replace(target)
for i,lay in enumerate(papers,1):
    lay.exportToPNG(str(cache/f'proof{i}.png'),resolution=93)
    lay.exportToPDF(str(cache/f'pro{i}.pdf'),resolution=200,embed_fonts=True,georef_info=True,layers_attributes='LAYERS_ONLY')
print('saved',target)
out=cache/'campus-atlas.pdf'
if out.exists():out.unlink()
pdf=arcpy.mp.PDFDocumentCreate(str(out))
for i in range(1,len(papers)+1):pdf.appendPages(str(cache/f'pro{i}.pdf'))
pdf.updateDocProperties(pdf_title='奶蛙游新师 · 温泉校区游览图册',pdf_author='奶蛙游新师')
pdf.saveAndClose()
del pdf
shutil.copyfile(out,project_dir/'温泉校区图册.pdf')
print('atlas exported')
