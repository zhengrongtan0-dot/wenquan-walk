param([string]$QgisRoot='D:\Program Files\QGIS 4.2.3')
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$bin=Join-Path $QgisRoot 'bin'
$env:PATH=$bin+';'+$env:PATH
$env:PROJ_DATA=Join-Path $QgisRoot 'share\proj'
$env:GDAL_DATA=Join-Path $QgisRoot 'share\gdal'
$env:GDAL_FILENAME_IS_UTF8='YES'
$stage=Join-Path (Get-Location) '.work\layers'
$layers=Get-Content (Join-Path $stage 'list.json') -Encoding utf8 -Raw | ConvertFrom-Json
$pkg=Join-Path $stage ('crosswalk_'+[guid]::NewGuid().ToString('N')+'.gpkg')
foreach ($item in $layers) {
    $argsList=@('-f','GPKG','-a_srs','ESRI:102025','-dim',$item.dimension,'-nln',$item.layer,'-lco','SPATIAL_INDEX=YES','-lco','GEOMETRY_NAME=geom','-lco','FID=gpkg_id')
    if(Test-Path -LiteralPath $pkg){$argsList+='-update'}
    $argsList+=$pkg
    $argsList+=Join-Path $stage $item.file
    & "$bin\ogr2ogr.exe" @argsList
    if($LASTEXITCODE -ne 0){throw "GDAL export error - $($item.layer)"}
}
& "$bin\ogrinfo.exe" -ro -so $pkg
if($LASTEXITCODE -ne 0){throw 'GeoPackage cannot be reopened'}
Copy-Item -LiteralPath $pkg -Destination '地图资料\温泉校区对照.gpkg' -Force
