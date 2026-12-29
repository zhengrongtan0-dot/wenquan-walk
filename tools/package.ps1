param([switch]$Source)
# Package only authored artifacts and runtime dependencies. Never walk the raw
# camera roll, ArcGIS working folders, or private build caches.
$ErrorActionPreference='Stop'
Set-StrictMode -Version Latest
Add-Type -AssemblyName System.IO.Compression.FileSystem
$project=(Resolve-Path -LiteralPath (Split-Path -Parent $PSScriptRoot)).Path
$root=$project+[System.IO.Path]::DirectorySeparatorChar
$artifact='奶蛙游新师_随身版.zip'
$names=@('奶蛙游新师.html','游览手册.pdf','游玩说明.txt')
if($Source){
    $artifact='奶蛙游新师_工程源码.zip'
    $names=@('package.json','package-lock.json','README.md','STATUS.md','游玩说明.txt','.gitignore','地图资料/建模对照说明.md')
    foreach($folder in 'src','tools'){
        $files=Get-ChildItem -File -Recurse -LiteralPath (Join-Path $project $folder)
        foreach($item in $files){
            if($item.Extension -in '.mp3','.js','.mjs','.json','.html','.css','.py','.ps1'){
                $names+=($item.FullName.Substring($root.Length).Replace('\','/'))
            }
        }
    }
}
$cache=Join-Path $project '.work'
[System.IO.Directory]::CreateDirectory($cache) | Out-Null
$stage=Join-Path $cache ('package-'+[guid]::NewGuid().ToString('N')+'.zip')
$mode=[System.IO.Compression.ZipArchiveMode]::Create
$level=[System.IO.Compression.CompressionLevel]::Optimal
$z=[System.IO.Compression.ZipFile]::Open($stage,$mode,[System.Text.Encoding]::UTF8)
try{
    foreach($n in $names){
        $file=(Resolve-Path -LiteralPath (Join-Path $project $n)).Path
        if(!$file.StartsWith($root,[System.StringComparison]::OrdinalIgnoreCase)){throw 'Outside project'}
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z,$file,$n,$level) | Out-Null
    }
}finally{$z.Dispose()}
$z=[System.IO.Compression.ZipFile]::OpenRead($stage)
try{
    if($z.Entries.Count -ne $names.Count){throw 'Wrong archive count'}
    foreach($e in $z.Entries){
        if(!$names.Contains($e.FullName)){throw 'Unexpected archive entry'}
        $src=Join-Path $project $e.FullName
        $stream=$e.Open()
        try{$readback=(Get-FileHash -InputStream $stream -Algorithm SHA256).Hash}
        finally{$stream.Dispose()}
        if($readback -ne (Get-FileHash -LiteralPath $src -Algorithm SHA256).Hash){throw $e.FullName}
    }
}finally{$z.Dispose()}
$out=Join-Path $project $artifact
Move-Item -LiteralPath $stage -Destination $out -Force
[pscustomobject]@{Archive=$artifact;Entries=$names.Count;Bytes=(Get-Item -LiteralPath $out).Length;SHA256=(Get-FileHash -LiteralPath $out -Algorithm SHA256).Hash} | ConvertTo-Json
