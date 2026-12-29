# 构建、测试与打包

[返回首页](../README.md) · [源码索引](../src/README.md) · [版本记录](../文档/版本记录.md) · [建模说明](../地图资料/建模对照说明.md)

以下命令从仓库根目录运行。开发环境使用 Node.js 24、npm 11 和 PowerShell 7。只想游玩时，直接[下载随身版](https://github.com/zhengrongtan0-dot/wenquan-walk/raw/refs/heads/main/奶蛙游新师_随身版.zip)即可。

运行 `npm run guide` 后，可运行 `node tools/highlights.mjs` 更新 96 个机位的总览图和重点场景。运行 `npm run build:qa` 和 `node tools/detail-shots.mjs after featured 1680` 可重拍图书馆北侧、博雅和北苑三张外景。步行剖面图另由 `node tools/terrain-test.mjs` 生成。

运行 `node tools/doors-test.mjs` 检查六处主门朝向、旧门封闭、三列往返和两组自动导航。先完成 `node tools/geometry-check.mjs --all`、`node tools/viewpoints.mjs` 和 `npm run guide`，再运行 `node tools/door-sheet.mjs` 生成主门示意图。

构建测试版后可运行 `node tools/atrium-test.mjs`，检验从活动中心入口到双梯夹层的往返步行。保留仓库历史时，`node tools/changes.mjs --capture` 可生成离线的[改造前后对照页](../预览/校园改造前后对照.html)。再运行 `node tools/profile-survey.mjs` 和 `node tools/grade-sheet.mjs` 生成[草坡与长阶](../预览/草坡与长阶.jpg)。完成剖面检查后运行 `node tools/survey-sheet.mjs`，可生成并离线测试[断面核对图](../预览/草坡断面核对.html)。地形、街道和楼宇的十组对照取自 `a7bd6ce` 和当前版本，其余十四组取自 `7dea895` 和当前版本。

修改地形后，按顺序运行 `node tools/slope.mjs`、`node tools/profile-survey.mjs`、`node tools/profile-north.mjs`、`node tools/profile-east.mjs` 和 `node tools/trace-trails.mjs`。检查脚本直接取角色踩到的地面高度，分别核对实测草坡与长梯、图书馆高地、文科区道路和三条路线。草坡的检验结果保存在 `.work/survey-profile.json`。

## 校舍取边和高差复核

1. 默认构建读取已提交的 `src/footprints.json`，无需在线地图。原项目中如有本次配准的底图，可运行 `node tools/trace-roofs.mjs "底图路径"` 复算。其他影像需先重新配准。底图不随代码分发。
2. 重新取边后，用 `node tools/slope.mjs` 生成地面，再运行 `node tools/profile-field.mjs`、`node tools/roads-check.mjs --base` 和 `npm run test:all`，分别检查操场平整度、台地地坪、道路纵坡、路面与楼体的间距和全套交互。只在需要重算地面时使用原项目的地形输入。
3. 运行 `node tools/regular-sites.mjs` 和 `python tools/regular-vectors.py` 生成并重读 GeoPackage、Shapefile 和对照表。需要 Python 的 GDAL 绑定，须先完成 `node tools/geometry-check.mjs --all`。独立包和主库的几何差异见[建模说明](../地图资料/建模对照说明.md)。需要带配色和分级标注的图层组时，在 ArcGIS Pro 的 Python 环境下继续运行 `python tools/regular-layer.py`。它核对各图层引用与数量，把相对路径的 `.lyrx` 加入同一份压缩包。运行 `node tools/footprint-book.mjs` 可从同一份 `.work/orthogonal.json` 生成三页 A3 轮廓核对图。
4. 留存上个测试构建为 `.work/north-before.html`，用 `node tools/detail-shots.mjs north-old hero,from8,stand,side 1792 tools/field-views.json` 拍摄旧景，再把命令中的 north-old 换为 north-final 拍摄新景。历史地面采样从 .work/north-before.json 读取，缺少时可直接读取仓库中已有对照页的同断面数据。用 `node tools/north-sheet.mjs` 生成，`node tools/north-page-test.mjs` 检查离线页面、宽度和 75 个选择项。

## 获取项目

安装 Git 和 Git LFS 后运行下面的命令。校园 GLB、Blender 公开版和两段短片共约 1.15 GB。若从 GitHub 下载源码 ZIP，这四个文件可能只包含几行 LFS 指针。

```powershell
git lfs install
git clone https://github.com/zhengrongtan0-dot/wenquan-walk.git
Set-Location wenquan-walk
git lfs pull
git lfs fsck
```

只改网页时，可在克隆前设置 `$env:GIT_LFS_SKIP_SMUDGE = '1'`，克隆后移除该环境变量并跳过最后两条 LFS 命令。需要模型或视频时再执行 `git lfs pull`。

## 外景与路线检查

- `node tools/profile-north.mjs` 从游戏地表复核两个长阶、行远和行知楼前停车平台、连桥净高、五餐到操场的坡向和博雅东侧步梯。一般测试只读 `src/terrace.json`，无需本地 GIS 原始数据。

- `node tools/profile-east.mjs` 采样文科楼前柏油路高程，并从文八门口向校医院各段屋顶做地形遮挡检查。仅读取已生成的模型地面。
- `node tools/trace-trails.mjs` 检查三条精选路线的转点、碰撞和台阶，输出模型剖面。
- `npm run build:qa` 之后运行 `node tools/trail-test.mjs`，通过游戏实际移动逻辑测试按键、暂停、接管与触屏选择。
- 修改地形后运行 `node tools/geometry-check.mjs --all` 核对入口、楼面和 54 × 54 条路线，再运行 `node tools/viewpoints.mjs` 更新机位。随后重新构建诊断页面，依次执行 `node tools/vista-test.mjs`、`node tools/frames.mjs` 和 `npm run build`。

## 构建离线版

```powershell
npm.cmd ci --no-audit --no-fund
npm.cmd run build
npm.cmd test
```

首次安装依赖需要网络或已填充的 npm 缓存。构建将网页资源打包进根目录的 `奶蛙游新师.html`。测试和模型导出使用本机 Edge 或 Chrome。在非默认位置安装浏览器时，可将环境变量 `BROWSER` 指向可执行文件。

| 要检查什么 | 命令 |
| --- | --- |
| 生成带测试接口的 `.work/qa.html` | `npm.cmd run build:qa` |
| 运行 27 组场景测试，查看 `.work/checks.json` 和各组日志 | `npm.cmd run test:all` |
| 重新构建正式版，检查断网交互、窗口适配和四季同框 | `npm.cmd run test:release` |
| 单独测试解压后的 HTML，可在命令末尾附上文件路径 | `node tools/portable-test.mjs` |

## 导出与打包

运行前请备份手工修改过的同名文件。重新制作手册和视频需要渲染场景，耗时会比网页构建长。

| 输出 | 命令 |
| --- | --- |
| 校园和三只角色的 GLB，校园文件约 735 MB | `npm.cmd run models` |
| 角色 GLB、离线查看器和 21 个动作片段的测试 | `npm.cmd run characters` |
| 96 张同角度画面、离线景色对照页与交互测试 | `npm.cmd run compare` |
| 重新拍摄并生成 `文档/游览手册.pdf` | `npm.cmd run guide` |
| 逐帧渲染漫游短片并混音到 `.work/film-audio.mp4` | `npm.cmd run film` |
| 将 HTML、PDF 和文字说明打包到随身版 ZIP，并逐项校验 | `& .\tools\package.ps1` |
| 按清单打包工程源码 | `& .\tools\package.ps1 -Source` |

源码包包含游戏运行所需的校区几何、测坡、机位和资源。原始测绘资料抽取、地形再生成、外景下载、音源预处理和 ArcGIS 制图脚本另需各自的输入、软件环境及临时文件。大体积模型、图册和完整 GIS 工程请从仓库单独获取。

## 校正建筑和机位

改过轮廓、门洞或楼梯后，先检查碰撞、寻路及落点。需要同步刷新全景目录时，按顺序执行以下命令。`viewpoints.mjs` 会覆盖 `src/vistas.json`，手工调整请先备份，并修改生成脚本中的相机定义。

```powershell
npm.cmd run build:qa
node tools/geometry-check.mjs --all
node tools/viewpoints.mjs
npm.cmd run build:qa
node tools/vista-test.mjs
node tools/frames.mjs
npm.cmd run build
```

如需更新西区广场位置图，在生成全景缩略图后运行以下两条命令。大图从侧路取景，小图取自 31、49 和 63 号机位。

```powershell
node tools/detail-shots.mjs lamps lampCourt 2112
node tools/lamp-sheet.mjs
```

## 继续编辑三维模型

现成工程在 [三维模型](../三维模型/README.md) 目录。若已手工修改角色 GLB，直接运行 `node tools/build-characters.mjs` 可刷新角色查看器。

导出 GLB 后，可用 Blender 5.3 重建本机工作副本并复核。将 `blender` 换成本机程序路径。

```powershell
blender --background --factory-startup --python-exit-code 1 --python tools/blender_scene.py
blender --background 三维模型/奶蛙游新师.blend --python-exit-code 1 --python tools/blender_check.py
```

## 继续制图

查看现成地图请先读[地图资料索引](../地图资料/README.md)。重制地图需要 ArcGIS Pro Python 和已导出的中间成果。

1. 用 [pro_map.py](pro_map.py) 重建工作用的全校地图、专题图、三维场景和图册。
2. 用 [pro_stage.py](pro_stage.py) 转存 29 个要素类、3 个 MultiPatch 图层和配套文件，校正启动视角和相对路径。临时目录路径写在 `.work/current-gis-stage.txt`。
3. 将临时目录作为 [pro_check.py](pro_check.py) 的位置参数。检查通过后运行 [pro_package.py](pro_package.py)，再用同一检查脚本复查 `.work/current-gis-unpacked.txt` 指向的解压目录。

公开版已清除电脑名、本机路径和地理处理历史。重新制作的交接包需要单独检查元数据，确认适合分享后再发布。

## 核对下载文件

[公开版校验清单](../文档/公开版校验.sha256) 中的路径以仓库根目录为准，校验值对应完整文件。下载全部 LFS 文件后，在 Git Bash 里运行 `sha256sum -c 文档/公开版校验.sha256`。重新构建前核对，避免把本机重新生成的文件与发布版本混在一起。
