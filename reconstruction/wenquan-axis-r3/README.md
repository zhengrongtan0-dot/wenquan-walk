# 温泉校区中轴 · R3

本目录保存全校研究工程、局部研究工程和游戏增量。适用基线为 wenquan-walk 的 `5fdd2fa4528c4e4593907da4359b97420a61107d`。游戏和 Blender 共用米制校园坐标。建筑、山体和远景包含既有项目的推测，不能据此量测校园。

![全校模型](Campus_R3.png)

## 查看场景

用 Blender 5.3 打开 [全校工程](Wenquan_Campus_R3.blend)，默认相机沿楼梯中线望向图书馆。[局部工程](B007_Study_R3.blend) 只含三栋楼及局部环境，用于灯具和黄昏构图研究，不要与全校模型叠加。两份文件放在同一目录。全校工程中的追加来源记录指向局部工程，实际使用的模型和贴图已内嵌。无需脚本、MCP 或联网。

| 同机位模型对照 | 校准前 | 校准后 |
|---|---|---|
| 正视 | ![正视前](StoneFront_R2.png) | ![正视后](StoneFront_R3.png) |
| 斜俯 | ![俯视前](StoneAxis_R2.png) | ![俯视后](StoneAxis_R3.png) |

楼梯前的景石花池按现场补充移至中线。游戏平面中心由 (−21.39, 94.63) 调为 (0, 94.63)，前后距离沿用旧值，喷泉旁的校训石未动。原图中的灯、树和楼体仍不足以解算照片 49 的确切机位。两块绿岛及行道树依据配准底图和实景估计，宽度、分段、树数与季相均待核。花灯按照片塑形，灯臂数、高度和旗位为近似值。

## 在独立副本重建游戏

仅在上述提交的干净源码副本中操作，使用 LF 换行和项目锁定的既有依赖。以下命令从副本根目录执行，假定本目录为 `reconstruction/wenquan-axis-r3`。先单独执行检查，失败时停止，勿覆盖同名资源。

```powershell
$assets = 'reconstruction/wenquan-axis-r3'
git apply --check "$assets/firstwalk-r3.patch"
```

检查通过且目标文件均不存在时再执行。

```powershell
git apply "$assets/firstwalk-r3.patch"
foreach ($name in 'Axis_Add.glb','Lamp_Flag.glb','Lamp_Plain.glb','placements.json') {
  [IO.File]::Copy((Join-Path $assets $name), (Join-Path 'src' $name), $false)
}
node tools/build.mjs
```

补丁调整游戏入口、场景、铺装、景石、花灯和构建器，新增 `src/axis-r3.js`。输出为 `Wenquan_R3.html`，可离线打开。已用第二份基线重建并逐字节对比。只替换 20 个已配对灯位，保留旧灯光晕与夜间登记。绿岛及树池加入碰撞和导航。场景导出工具未接入新增 GLB，重新导出全校时应另做核查。

| 运行画面 | 运行画面 |
|---|---|
| ![阶前景石](game-stone.png) | ![绿岛及树池](game-garden.png) |
| ![日间花灯](game-lamp.png) | ![夜间花灯](game-night.png) |

[验证记录](verification.json)包含 Blender 重开结果、GLB 回读、游戏碰撞、昼夜和寻路测试。在桌面 Chromium 离线环境中复测，移动设备性能和四季植被变化待验。素材以模型和自行渲染画面为限，原始底图、全景与实拍不随附。