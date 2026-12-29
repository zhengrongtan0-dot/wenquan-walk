import json, pathlib
from osgeo import osr,gdal
import numpy as np
gdal.UseExceptions()
base=pathlib.Path(__file__).resolve().parents[1]
a=base/'.work'
h=json.loads((a/'relative-height.json').read_text('utf-8'))
yx=h['ny'],h['nx']
z=np.fromfile(a/'relative-height.f32','<f4').reshape(yx)
s=osr.SpatialReference()
s.SetFromUserInput('ESRI:102025')
target=base/'地图资料/校内地面_模型相对高.tif'
d=gdal.GetDriverByName('GTiff').Create(str(target),h['nx'],h['ny'],1,gdal.GDT_Float32,options=['COMPRESS=DEFLATE','TILED=YES','PREDICTOR=3'])
d.SetProjection(s.ExportToWkt())
d.SetGeoTransform([h['west'],1,0,h['north'],0,-1])
d.SetMetadataItem('SOURCE','Game terrain only. Approximate local height above library plaza. Not a surveyed DEM.')
b=d.GetRasterBand(1)
b.SetDescription('Scene ground relative to plaza (model m)')
b.SetNoDataValue(-9999)
b.SetUnitType('m')
b.WriteArray(z)
b.FlushCache()
b.ComputeStatistics(False)
b=None
d=None
# ArcGIS handoff keeps its overview pyramid in the paired .tif.ovr file.
d=gdal.Open(str(target),gdal.GA_ReadOnly)
d.BuildOverviews('AVERAGE',[2,4,8,16])
d=None
d=gdal.Open(str(target))
assert d.GetRasterBand(1).GetOverviewCount()>=4
check=d.ReadAsArray()
assert np.array_equal(check,z) and int((check!=-9999).sum())==h['count']
print(h['nx'],h['ny'],h['count'],np.round(check[check!=-9999].min(),2),np.round(check.max(),2),target.name)

