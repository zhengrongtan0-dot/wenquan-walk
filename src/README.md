# 场景与交互源码

[sites.js](sites.js) 将原模型、补充轮廓和[本轮取边结果](footprints.json)合并，入口、楼体、地坪、导航图和 GIS 由同一组索引取形。图书馆裙楼与大学生活动中心的弧墙另从各自的平面模块读取。

操场与北苑的相对高度在 [levels.js](levels.js)，跑道围栏及步道在 [field-side.js](field-side.js)，西侧看台在 [stand.js](stand.js)。[road-span.js](road-span.js) 记录每段路面的宽度。

[返回首页](../README.md) · [构建与测试](../tools/README.md)

从 [main.js](main.js) 开始读。它把校园、角色、地图和相机放进同一场景。[page.html](page.html) 是构建模板，运行时请打开项目根目录的 `奶蛙游新师.html`。

| 想修改的内容 | 从这些文件开始 |
| --- | --- |
| 建筑、门厅与教室 | [校园组装](campus.js) · [建筑](buildings.js) · [室内](interiors.js) · [楼宇目录](directory.js) |
| 图书馆、长阶和停车平台 | [扇形裙楼](library.js) · [图书馆正面](library-front.js) · [平台门廊](landing-arch.js) · [景观石](lower-square.js) · [台阶与标高](campus-grade.js) · [中轴布置](axial-court.js) · [停车场](parking.js) |
| 文一至文八、校医院与护坡 | [平面与道路](arts-plan.js) · [楼群](arts.js) · [文一钟面](clocktower.js) · [文五南门](wenlan.js) · [润莲路护坡](embankment.js) · [东侧景观](east-scene.js) · [护坡截面](../tools/arts-ground.mjs) |
| 生科楼与活动中心 | [玻璃顶大厅与双梯](activity-centre.js) · [地面倒影](hall-reflection.js) · [高地建筑](north-halls.js) · [平面、连桥与环路](hall-plan.js) · [高差设计](../tools/terrace-design.mjs) |
| 博雅餐厅和北苑食堂 | [塔楼与立面](dining-halls.js) · [临街步道与廊架](dining-walk.js) · [楼梯尺寸](dining-plan.js) |
| 长梯、路牌和街边树木 | [步梯与测区](survey-frame.js) · [护栏和树木](slope-detail.js) · [路牌](wayfinding.js) · [胡杨大道草带](avenue-garden.js) |
| 精选路线与镜头 | [分段路线](trails.js) · [机位生成](../tools/viewpoints.mjs) |
| 二教后门、善思亭与若水溪 | [善思亭与致远亭](timber.js) · [二教](qixue.js) · [课间场景](afterclass.js) · [全景](panorama.js) |
| 西区宿舍和六七餐厅 | [西区](west-campus.js) · [餐厅](west-dining.js) · [内梯](canteen.js) · [附房](annex-yard.js) |
| 地形、台阶与实测草坡 | [地面](land.js) · [高差](levels.js) · [实测边界与长梯定位](survey-frame.js) · [接坡检验](../tools/profile-survey.mjs) · [西区地形](west-frame.js) |
| 三只角色与校园行人 | [角色](cast.js) · [行人](walkers.js) · [雨伞](umbrellas.js) |
| 地图、楼名搜索与自动步行 | [地图](map.js) · [搜索](finder.js) · [寻路](path.js) |
| 光照、天气与季节 | [时钟](climate.js) · [天空](atmosphere.js) · [天气](weather.js) · [树冠](crowns.js) · [足迹](traces.js) |
| 选景、拍照和界面 | [机位](vistas.json) · [选景](gallery.js) · [四季同框](postcard.js) · [样式](ui.css) |
| 环境声与动作音效 | [声音控制](audio.js) · [动作音效](foley.js) · [环境声文件](sounds/) |

[地形网格](terrace.json) 已随源码提供，常规构建无需 ArcGIS。调整建筑轮廓、门洞或楼梯后，先检查碰撞、跨层寻路和相机落点。修改机位时请同步检查 [机位生成脚本](../tools/viewpoints.mjs)，避免下次生成时覆盖手工修改。
