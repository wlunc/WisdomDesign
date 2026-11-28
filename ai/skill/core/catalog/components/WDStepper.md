<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDStepper 语义卡

Component: `WDStepper`
Spec: `docs/specs/01-basic.md` (number 9)
Contract: `contracts-digest.json#WDStepper` (source `contracts/WDStepper.yaml`, sha256 `6b97e2e356b41faa3c27bfe36bf5b6b2b3324d684be7dfe10dc6e40e42f80179`)

## 用途（来自正式规格 §1）

小范围整数增减，取值精度比 Slider 高、输入成本比 TextField 低。

- **用**：数量（买几个）、人数、重复次数
- **不要用**：范围超过 20（用 `WDTextField`）；连续值（用 `WDSlider`）

## 来源追溯

- `docs/specs/01-basic.md:844,846,848,849,851,853,855,859,860,862,864,868,869,870,872,876,877,878,879,880,882,884,885,886,888,890,891,893,897,898,899,900,902,904,906,908,909,910,911,912`

## 设计者摘要

减号按钮 + 数值 + 加号按钮，包在一个胶囊容器里。数值区不可编辑，避免键盘与步进冲突。

## 解剖（来自正式规格 §2）

- 减号按钮 + 数值 + 加号按钮，包在一个胶囊容器里。数值区不可编辑，避免键盘与步进冲突。（`docs/specs/01-basic.md:853`）

## 尺寸（来自正式规格 §3）

- 档=标准; 容器高=36; 按钮宽=40; 字号=14（`docs/specs/01-basic.md:859`）
- 档=紧凑; 容器高=30; 按钮宽=32; 字号=13（`docs/specs/01-basic.md:860`）
- 容器圆角 `radius.full`；数值区最小宽 26，居中。（`radius.full` = 999）（`docs/specs/01-basic.md:862`）

## 变体（来自正式规格 §4）

- 变体=标准; 说明=用于表单（`docs/specs/01-basic.md:868`）
- 变体=紧凑; 说明=用于列表行内（`docs/specs/01-basic.md:869`）
- 变体=带单位; 说明=数值后加单位（如"3 个"），单位用 `text.secondary`（`text.secondary` = 浅 #3E5764 / 深 #A4BCCB）（`docs/specs/01-basic.md:870`）

## 状态（来自正式规格 §5）

- 状态=默认; 视觉=容器 `surface.glass-strong` + `border.hairline`；按钮符号 `text.brand`（`docs/specs/01-basic.md:876`）
- 状态=按下; 视觉=按钮区域 `fill.pressed`，`motion.duration.instant`（`docs/specs/01-basic.md:877`）
- 状态=到下限; 视觉=减号按钮禁用（40%），加号正常（`docs/specs/01-basic.md:878`）
- 状态=到上限; 视觉=加号按钮禁用，减号正常（`docs/specs/01-basic.md:879`）
- 状态=整体禁用; 视觉=全部 45%（`docs/specs/01-basic.md:880`）

## 布局（来自正式规格 §6）

- 表单里右对齐，与字段标签在同一行（`docs/specs/01-basic.md:884`）
- 与相邻元素间距 `space.4`（12）（`docs/specs/01-basic.md:885`）
- 容器宽度随内容变化，不拉伸（`docs/specs/01-basic.md:886`）

## 内容（来自正式规格 §7）

- 数值用等宽数字，位数变化时容器宽度**可以**变化，但要给出 100ms 宽度过渡避免抖动（`docs/specs/01-basic.md:890`）
- 到边界时不做提示文字，按钮置灰即可（`docs/specs/01-basic.md:891`）

## 交互（来自正式规格 §8）

- 操作=点击 + / −; 结果=步进 1，带轻触觉（`docs/specs/01-basic.md:897`）
- 操作=长按 + / −; 结果=连续步进，先慢后快（`docs/specs/01-basic.md:898`）
- 操作=到达边界; 结果=按钮禁用，继续点击无效果、无触觉（`docs/specs/01-basic.md:899`）
- 操作=键盘; 结果=方向键上下调整（`docs/specs/01-basic.md:900`）

## 动效（来自正式规格 §9）

- 数值切换 100ms 淡入（不是滑动，滑动会让连续步进时的数字糊成一片）；按钮按下 100ms；容器宽度变化 100ms。（`docs/specs/01-basic.md:904`）

## 无障碍（来自正式规格 §10）

- 容器角色为 `adjustable`（iOS）/ `progressBar`-like 可调整控件（Android）（`docs/specs/01-basic.md:908`）
- 读屏朗读"数量，3，可调整"，并支持直接的增减手势（`docs/specs/01-basic.md:909`）
- **不要**把两个按钮分别独立暴露成焦点——会让读屏用户按多次才能改一个值（`docs/specs/01-basic.md:910`）
- 每个按钮仍需独立的无障碍标签"减少数量" / "增加数量"，供直接点击（`docs/specs/01-basic.md:911`）
- 触控热区 ≥ 44×44（标准档按钮宽 40，热区向外扩 2）（`docs/specs/01-basic.md:912`）

## 契约摘要（来自 YAML）

- params: 6
- slots: label
- enums: WDStepperSize

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 步进器, 数量增减, 加减, stepper
- combinesWith: none
- pageRegions: form, collection-item

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
