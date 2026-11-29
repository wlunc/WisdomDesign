<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDProgressBar 语义卡

Component: `WDProgressBar`
Spec: `docs/specs/01-basic.md` (number 15)
Contract: `contracts-digest.json#WDProgressBar` (source `contracts/WDProgressBar.yaml`, sha256 `bfd7dbda63e9896e68a5124be9347d85b2f444fccf3f7ce3af87ae4ac5b97ae8`)

## 用途（来自正式规格 §1）

线性进度。任务完成度、上传下载、多步骤流程。

- **用**：有一个明确的总量，进度可以量化
- **不要用**：等待时间未知且没有总量（用不确定态或 Skeleton）；强调单一指标（用 `WDProgressRing`）

## 来源追溯

- `docs/specs/01-basic.md:1373,1375,1377,1378,1380,1382,1384,1388,1389,1390,1391,1393,1397,1398,1399,1400,1402,1406,1407,1408,1409,1411,1413,1414,1415,1416,1418,1420,1421,1422,1424,1426,1428,1432,1433,1434,1436,1438,1440,1441,1442,1443,1444`

## 设计者摘要

高度 6；最小宽度 100；分段模式的段间距 2；圆角 `radius.full`。

## 解剖（来自正式规格 §2）

- 轨道 + 填充两段。轨道用浅色，填充用中蓝，两者颜色差是唯一的进度信号。（`docs/specs/01-basic.md:1382`）

## 尺寸（来自正式规格 §3）

- 项=高度; 值=6（`docs/specs/01-basic.md:1388`）
- 项=圆角; 值=`radius.full`（`radius.full` = 999）（`docs/specs/01-basic.md:1389`）
- 项=最小宽度; 值=100（`docs/specs/01-basic.md:1390`）
- 项=分段模式的段间距; 值=2（`docs/specs/01-basic.md:1391`）

## 变体（来自正式规格 §4）

- 变体=确定; 说明=按百分比填充; 用在哪=上传、下载（`docs/specs/01-basic.md:1397`）
- 变体=分段; 说明=用 n 段表示"n 项里完成几项"; 用在哪=家务完成度（比百分比直观）（`docs/specs/01-basic.md:1398`）
- 变体=不确定; 说明=一段来回移动，不表达进度; 用在哪=等待时间未知（`docs/specs/01-basic.md:1399`）
- 变体=完成; 说明=填满 + `status.success` 底色; 用在哪=流程结束（`status.success` = 浅 #2A7F5C / 深 #7FD3B4）（`docs/specs/01-basic.md:1400`）

## 状态（来自正式规格 §5）

- 状态=进行中; 视觉=填充 `gradient.mid`; 动效=数值变化 240ms 线性（`docs/specs/01-basic.md:1406`）
- 状态=完成; 视觉=填充换 `status.success`; 动效=到达 100% 时 300ms 过渡 + 一次成功触觉（`docs/specs/01-basic.md:1407`）
- 状态=不确定; 视觉=一段 35% 宽来回移动; 动效=1.4s 循环（`docs/specs/01-basic.md:1408`）
- 状态=禁用; 视觉=整体 45%; 动效=无（`docs/specs/01-basic.md:1409`）

## 布局（来自正式规格 §6）

- 轨道上方放说明文字，右侧放数值（"45%"），两者同一行（`docs/specs/01-basic.md:1413`）
- 与上下元素间距 `space.4`（12）（`docs/specs/01-basic.md:1414`）
- 默认全宽；卡片内跟随卡片内边距（`docs/specs/01-basic.md:1415`）
- 多段进度纵向排列，间距 `space.3`（8）（`docs/specs/01-basic.md:1416`）

## 内容（来自正式规格 §7）

- 百分比用等宽数字（`docs/specs/01-basic.md:1420`）
- 分段模式显示"3 / 5"而不是"60%"（`docs/specs/01-basic.md:1421`）
- 数值不超过 100%，超过时截断并记录错误（`docs/specs/01-basic.md:1422`）

## 交互（来自正式规格 §8）

- 不可交互。需要用户操作才能推进时，用 `WDButton` 而不是可点进度条。（`docs/specs/01-basic.md:1426`）

## 动效（来自正式规格 §9）

- 过渡=数值变化; 令牌=240ms 线性（不用缓出，缓出会让接近完成时看起来卡住）（`docs/specs/01-basic.md:1432`）
- 过渡=首次出现; 令牌=`motion.component.progress-easeout` 3200ms 缓出（`docs/specs/01-basic.md:1433`）
- 过渡=不确定态; 令牌=1.4s 循环，`ease-in-out`（`docs/specs/01-basic.md:1434`）
- 不确定态**超过 1 秒**才显示，避免一闪而过。（`docs/specs/01-basic.md:1436`）

## 无障碍（来自正式规格 §10）

- 角色为 `progressbar`，必须提供 `valuenow` / `valuemin` / `valuemax`（`docs/specs/01-basic.md:1440`）
- 朗读"上传进度，45%"（`docs/specs/01-basic.md:1441`）
- 不确定态不提供 `valuenow`，朗读"加载中"（`docs/specs/01-basic.md:1442`）
- 进度变化不做实时 `aria-live` 播报，只在跨越 25% / 50% / 75% / 100% 时播报（`docs/specs/01-basic.md:1443`）
- 填充与轨道的对比度 ≥ 3:1（`docs/specs/01-basic.md:1444`）

## 契约摘要（来自 YAML）

- params: 5
- slots: label, valueText
- enums: none

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 进度条, 线性进度, progress bar
- combinesWith: none
- pageRegions: collection-item, card

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
