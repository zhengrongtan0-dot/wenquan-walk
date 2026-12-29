# 新疆师范大学云游览|奶蛙漫游

和奶蛙、奶鼠、奶蛋一起逛新疆师范大学温泉校区。沿着中轴步行，飞到山坡上看校园全景，或选一条路线自动漫游。四季、时间和天气都可以自由切换。

**感谢各位同学对数据的支持与补充！** 从校园矢量图和实测草坡数据，到不同季节的照片、楼宇位置和上下课常走的路线，大家的分享让这座校园越来越接近我们熟悉的样子。

[下载随身版](https://github.com/zhengrongtan0-dot/wenquan-walk/raw/refs/heads/main/奶蛙游新师_随身版.zip) · [游览手册](游览手册.pdf) · [校园图册](地图资料/温泉校区图册.pdf) · [下载 GIS 公开版](https://github.com/zhengrongtan0-dot/wenquan-walk/raw/refs/heads/main/地图资料/温泉校区_GIS公开版.zip)

![温泉校区三维漫游的图书馆广场](预览/图书馆广场.jpg)

本项目是个人制作的非官方校园模型。除局部实习草坡外，地形、楼高、室内和道路均有估算与简化，仅供游览和建模学习。

## 马上开始

解压随身版，用支持 WebGL 2 的新版 Edge 或 Chrome 打开 **奶蛙游新师.html**。不需要服务器或联网，首次进入需等模型生成。只有手动打开原实拍链接、资料来源等外部网页时需要网络。声音默认关闭，按 **B** 开启。

- 按 **U** 从二教后门出发。平地左侧是致远亭，旁边有双头路灯和秋千。直走沿若水溪旁的阶梯下到立行广场。
- 按 **R** 回到图书馆广场，**M** 搜索田径场，点“地势”查看沿路起伏，再点“自动走”。按 **I** 查看下坡右侧的测量实习草坡。
- 按 **Z**，输入 **29**，选择六餐一楼并点“到这里”。在地图里搜“七餐”，点“自动走”，沿内梯走到二楼。
- **J** 开始自动漫游，约 23 分钟经过 53 个站点。用方向控制键随时接管。**H** 查看按键、调整画质和行人。浏览器本机保存印章和部分偏好，移动文件或更换浏览器可能会重置。

### 同一个机位的四季

按 **O** 或点右上角时钟。春日、夏日、金秋和冬日可以与晴朗、多云、阴天、下雨、有雾、下雪任意组合。用滑块调北京时间、天气强度和地面积雪。时间流速最高 240 倍，约 6 分钟经过一天。季节、天气可分别或一起自动轮换。

展开“日照日期”，可以输入精确到分钟的时刻，或者选取 365 天中任一天的太阳轨迹。换季会恢复该季代表日。“10 月 24 日 · 初雪”和“11 月 10 日 · 下课”按照片拍摄日期与北京时间设置。

**Z** 的选景目录有 64 个本地机位。试试 **05** 致远亭、**21** 下课时分、**22** 下行台阶、**27** 初雪、**28** 五餐和 **30** 七餐。选择“全景沿用当前环境”即可把自选季节和时刻带到其他机位。默认按各机位的预设展示，退出全景或落地时恢复此前环境。

**P** 拍照，**Enter** 保存当前画面，**X** 导出同一角度的四季同框，**Esc** 退出。**K** 切换模型全景，**L** 切换三处山上取景角度。日照按四个代表日计算，天气和人流均为场景模拟。

| 操作 | 按键或手势 |
| --- | --- |
| 移动、跑、跳、在球旁踢球 | WASD、Shift、空格 |
| 环顾、缩放 | 拖动、滚轮 |
| 切换跟随、第一人称、航拍 | V，航拍时 Q 降、E 升 |
| 奶蛙、奶鼠、奶蛋 | 1、2、3，C 切换结伴，G 做动作 |
| 地图、选景、全屏 | M、Z、F |
| 快速换季、换时段、换天气 | Y、T、N |
| 触控 | 左侧摇杆移动，拖动画面转向，点画面上的按钮操作 |

如果画面卡顿，先按 H 调到“流畅”或关闭行人。若出现 WebGL 初始化错误，请确认浏览器已启用图形加速。手机上的聊天软件或文件管理器可能仅能预览 HTML，建议解压后用桌面浏览器打开。

## 文件放在哪里

运行游戏只需要 HTML。公开仓库提供可直接构建的源码、建模输入和经过整理的交付文件。原相册、GIS 工作库、原始交接包、本机缓存和依赖目录均留在本地。

| 文件或目录 | 内容 |
| --- | --- |
| 奶蛙游新师_随身版.zip | 可单独运行的 HTML、8 页手册和纯文字说明 |
| [src](src) 和 [tools](tools) | 游戏源码、建模参数、构建和测试脚本。可用下文的打包命令自行生成工程源码 ZIP |
| 预览/温泉校区景色对照.html | 轻量离线相册。拖动对比 6 个机位的 16 种时刻和天气，可自动对照、互换和存图，无需 WebGL |
| 预览 | 两版漫游短片、三处山景、二教后门、初雪、剖面和四季同框等游戏实拍 |
| 三维模型/角色三视图与动作.html | 独立查看 GLB。播放 21 个动作片段、拖动进度、查看同尺度身高或保存三视图 |
| 三维模型 | Blender 工程、校园 GLB、三只角色各自带动作的 GLB |
| [地图资料](地图资料) | ArcGIS Pro 公开版压缩包、[GeoPackage](地图资料/温泉校区对照.gpkg)、GeoTIFF、图册、CSV、JSON 和[实测草坡](地图资料/实测草坡) OBJ |
| [建模对照说明](地图资料/建模对照说明.md) | 各资料的适用范围、坐标变换、高差、模型近似和来源链接 |
| [版本记录](STATUS.md) | 当前版本的检查范围、限制和可继续校正的部分 |

建筑按 75 个编号组织。地图的“楼宇用途”提供 76 个室内位置，六餐和七餐共用一栋楼。可进入的是代表性空间，包括部分门厅、教室、阅览区、两层餐厅等。楼内其余楼层、房间、景观和校外环境有简化。这里的路线只适合在游戏里使用。

## 继续开发

### 从 GitHub 获取完整项目

先安装 Git 和 Git LFS。校园 GLB、Blender 公开版及两段漫游短片使用 Git LFS，共约 1.15 GB。只游玩时下载上面的随身版即可。取回所有可编辑文件时运行下面的命令。

```powershell
git lfs install
git clone https://github.com/zhengrongtan0-dot/wenquan-walk.git
cd wenquan-walk
git lfs pull
git lfs fsck
```

如果已下载 GitHub 的源码 ZIP，模型或视频可能只是几行指针文本。用上面的克隆命令取回原文件。建模请打开 `三维模型/奶蛙游新师_公开版.blend`，其中的本机用户目录已清除。下方 Blender 脚本生成的 `奶蛙游新师.blend` 留作本机工作副本。

可用 [公开版校验.sha256](公开版校验.sha256) 逐项核对源码、模型、地图和离线版。文件名相对于仓库根目录，哈希按完整文件计算。根目录的 `交付校验.json` 记录本地交付版本的测试范围。

### 构建与测试

在工程根目录执行。开发时使用 Node.js 24 和 npm 11。首次安装依赖需要网络或预先填充的 npm 缓存。所有网页资源由 esbuild 打包到单文件，不要直接打开 src/page.html。

```powershell
npm.cmd ci --no-audit --no-fund
npm.cmd run build
npm.cmd test
```

测试、渲染和模型导出使用本机 Edge 或 Chrome。若浏览器在其他位置，可在 PowerShell 里把环境变量 BROWSER 设为浏览器可执行文件全路径。浏览器测试使用无头模式，结果存在 .work 里。正式版没有测试用的场景控制接口。

| 命令 | 用途 |
| --- | --- |
| npm.cmd run build:qa | 生成 .work/qa.html，仅供本地调试 |
| npm.cmd run test:all | 运行 24 组场景测试，汇总在 .work/checks.json，每组单独记日志 |
| npm.cmd run test:release | 重新打包正式版，断网检查交互、窗口适配和四季同框导出 |
| node tools/portable-test.mjs | 断网检查正式版独立运行，也可在命令末尾附上解压后的 HTML 路径 |
| npm.cmd run models | 导出三只角色及校园 GLB，校园文件约 520 MB，需留出足够内存和空间 |
| npm.cmd run characters | 重新导出三个角色 GLB，生成离线角色预览并检查 21 个动作片段 |
| npm.cmd run compare | 从固定视角渲染 96 张画面，生成独立的景色对照页并检查交互和导出 |
| npm.cmd run guide | 从当前游戏重新拍摄、排版并生成游览手册.pdf |
| npm.cmd run film | 渲染漫游短片并混入环境声，输出 .work/film-audio.mp4，逐帧生成需要较长时间 |
| & .\tools\package.ps1 | 手册和 HTML 都生成后，用 PowerShell 7 打包随身版并校验每个文件 |
| & .\tools\package.ps1 -Source | 按文件清单打包工程源码 |

### 修改一个地方后

- 地面、高差和楼梯主要在 src/land.js、levels.js、survey-frame.js、west-frame.js。src/terrace.json 存储已生成的地形，常规打包无需 ArcGIS。
- 校园组装从 src/campus.js 开始。二教及致远亭参考 qixue.js、panorama.js、afterclass.js，西区参考 west-campus.js、west-dining.js、canteen.js、annex-yard.js。室内可从 interiors.js 和 directory.js 查找。
- 三只角色见 src/cast.js。太阳和时钟参数在 climate.js，天空、天气、树木和足迹分别见 atmosphere.js、weather.js、crowns.js、traces.js。声音由本地环境声和 Web Audio 动作音效组成。
- 改过建筑轮廓、门洞或楼梯后，先检查碰撞、跨层寻路、室内落点和相机。若同步刷新全景目录，依次执行下面的命令。viewpoints.mjs 按脚本中的相机定义覆盖 vistas.json，手工调整请改生成脚本并先备份。

```powershell
npm.cmd run build:qa
node tools/geometry-check.mjs --all
node tools/viewpoints.mjs
npm.cmd run build:qa
node tools/vista-test.mjs
node tools/frames.mjs
npm.cmd run build
```

如果已经手工编辑过角色 GLB，保留好原件后，可直接运行 node tools/build-characters.mjs 生成预览页。

导出 GLB 后可用 Blender 5.3 的命令行重建和复核工程，执行前先保留自己编辑过的同名文件。将 blender 换成实际程序路径即可。

```powershell
blender --background --factory-startup --python-exit-code 1 --python tools/blender_scene.py
blender --background 三维模型/奶蛙游新师.blend --python-exit-code 1 --python tools/blender_check.py
```

工程源码包内的 src 已包含游戏运行所需的校区几何、测坡、机位及资源。原始测绘资料抽取、地形再生成、外景下载、音源预处理和 ArcGIS 制图脚本是制作记录，需要各自的输入、软件环境和临时文件。仅靠源码包不能重制全部原始 GIS 资料。具体边界见建模对照说明。

### 继续制图时

原件保留在工作区的地图资料目录。生成脚本以已导出的中间成果为输入。重新处理前应单独备份自己修改过的同名成品。tools/pro_map.py 重建工作用的全校地图、专题图、三维场景和图册，使用 ArcGIS Pro Python。tools/pro_stage.py 将当前 27 个要素类、3 个 MultiPatch 和已生成的成果转存到一个新的临时目录，校正模板启动视角和相对路径。临时目录记录在 .work/current-gis-stage.txt。把该目录作为 tools/pro_check.py 的位置参数复查，通过后运行 tools/pro_package.py 打包，再用 tools/pro_check.py 检查 .work/current-gis-unpacked.txt 指向的解压目录。

查看校区图和实测网时，解压 **地图资料/温泉校区_GIS公开版.zip**，保持 APRX 和配套目录在一起。公开版清除了机器名、本机路径和地理处理历史。图层、几何、布局和配套数据库均随包提供。重新运行本机制作脚本生成的 GIS 交接包需再次检查元数据后再分享。

## 署名

奶蛙、奶鼠和奶蛋的模型参照所提供的三视图制作。游戏保留 Three.js 的 MIT 许可原文。外围道路和轮廓使用 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 的数据，依据 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。影像与地形的完整署名、公开资料链接见[建模对照说明](地图资料/建模对照说明.md)。资料保留各自的权利和许可，本工程未附照片原件或第三方全景图像。
