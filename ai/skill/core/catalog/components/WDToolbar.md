<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDToolbar 语义卡

Component: `WDToolbar`
Spec: `docs/specs/02-advanced.md` (number 35)
Contract: `contracts-digest.json#WDToolbar` (source `contracts/WDToolbar.yaml`, sha256 `73b58dc7c76142ede662be365ce2662fb47c1bdb906b5c5002ab4378b479fa8f`)

## 用途（来自正式规格 §1）

与**当前上下文**相关的一组操作。和 TabBar 的区别是：TabBar 切换区域，Toolbar 操作当前内容。

- **用**：编辑器（撤销/重做/格式）、画布（缩放/对齐）、多选状态下的批量操作
- **不要用**：页面级导航（用 `WDNavigationBar`）；主区域切换（用 `WDTabBar`）；少于 2 个操作

## 来源追溯

- `docs/specs/02-advanced.md:1452,1454,1456,1457,1459,1461,1463,1467,1468,1469,1470,1471,1472,1474,1478,1479,1480,1482,1486,1487,1488,1489,1491,1493,1494,1495,1496,1498,1500,1501,1502,1504,1508,1509,1510,1511,1513,1517,1518,1519,1520,1521,1522,1523,1525,1527,1528,1529,1530,1531,1533,1535,1537,1539,1541,1543,1544,1545,1546,1547,1548`

## 设计者摘要

容器高 48；图标按钮 36×36，图标 20；按钮间距 `space.2`（4）；容器内边距 6；圆角 `radius.full`。

## 解剖（来自正式规格 §2）

- 玻璃胶囊容器 + 若干图标按钮 + 可选分割线 + 可选文字。（`docs/specs/02-advanced.md:1461`）

## 尺寸（来自正式规格 §3）

- 项=容器高; 值=48（`docs/specs/02-advanced.md:1467`）
- 项=图标按钮; 值=36×36，图标 20（`docs/specs/02-advanced.md:1468`）
- 项=按钮间距; 值=`space.2`（4）（`docs/specs/02-advanced.md:1469`）
- 项=容器内边距; 值=6（`docs/specs/02-advanced.md:1470`）
- 项=圆角; 值=`radius.full`（`radius.full` = 999）（`docs/specs/02-advanced.md:1471`）
- 项=分割线; 值=1pt × 24，色 `border.hairline`（`border.hairline` = 浅 #0A1B2414 / 深 #FFFFFF1A）（`docs/specs/02-advanced.md:1472`）

## 变体（来自正式规格 §4）

- 变体=顶部; 位置=导航栏下方; 说明=与当前对象相关的操作（`docs/specs/02-advanced.md:1478`）
- 变体=底部; 位置=内容上方; 说明=单手可达，用于高频操作（`docs/specs/02-advanced.md:1479`）
- 变体=键盘上方; 位置=键盘附着; 说明=输入辅助（格式、插入）（`docs/specs/02-advanced.md:1480`）

## 状态（来自正式规格 §5）

- 状态=默认; 视觉=`surface.glass-strong` + `border.hairline` + `elevation.1`（`docs/specs/02-advanced.md:1486`）
- 状态=按钮按下; 视觉=按钮缩放 0.94 + `fill.pressed`（`docs/specs/02-advanced.md:1487`）
- 状态=按钮选中; 视觉=按钮底 `gradient.mid` + 白色图标（`docs/specs/02-advanced.md:1488`）
- 状态=按钮禁用; 视觉=40%，不响应（`docs/specs/02-advanced.md:1489`）

## 布局（来自正式规格 §6）

- 内容宽度，水平居中；操作多时允许横向滚动（`docs/specs/02-advanced.md:1493`）
- 顶部变体与导航栏间距 `space.2`（4）（`docs/specs/02-advanced.md:1494`）
- 底部变体与内容间距 `space.4`（12），距安全区 `space.4`（12）（`docs/specs/02-advanced.md:1495`）
- 键盘上方时紧贴键盘，不叠加安全区（`docs/specs/02-advanced.md:1496`）

## 内容（来自正式规格 §7）

- 最多 7 个操作，超过时把低频操作收进"更多"（`docs/specs/02-advanced.md:1500`）
- 图标必须语义明确，含义模糊的图标要配短文字（`docs/specs/02-advanced.md:1501`）
- 破坏性操作不放进 Toolbar（容易误触）（`docs/specs/02-advanced.md:1502`）

## 交互（来自正式规格 §8）

- 操作=点击按钮; 结果=执行操作（`docs/specs/02-advanced.md:1508`）
- 操作=长按按钮 **≥ 500ms**; 结果=显示工具提示（文字标签），**并取消本次点击**（抬手不执行操作）（`docs/specs/02-advanced.md:1509`）
- 操作=长按未到 500ms 抬手; 结果=按普通点击处理：执行操作，**不显示提示**（`docs/specs/02-advanced.md:1510`）
- 操作=无可用操作; 结果=保持显示但按钮禁用，**不要隐藏整条工具栏**（隐藏会导致布局跳动）；禁用按钮**不显示长按提示**（`docs/specs/02-advanced.md:1511`）
- #### 长按提示（A-14 定稿 2026-11-21）（`docs/specs/02-advanced.md:1513`）
- 项=长按阈值; 值=**500ms**; 令牌=`size.tooltip.press-duration`（`docs/specs/02-advanced.md:1517`）
- 项=气泡高; 值=**28**; 令牌=`size.tooltip.height`（`docs/specs/02-advanced.md:1518`）
- 项=气泡最大宽; 值=**200**; 令牌=`size.tooltip.max-width`（`docs/specs/02-advanced.md:1519`）
- 项=距按钮热区上边; 值=**8**; 令牌=`size.tooltip.offset`（`docs/specs/02-advanced.md:1520`）
- 项=圆角; 值=**8**（`radius.xs`）; 令牌=—（`docs/specs/02-advanced.md:1521`）
- 项=底色 / 文字; 值=`surface.card-solid` + `text.primary`（浅 17.57:1 / 深 14.38:1）; 令牌=实底，**不上玻璃**（`docs/specs/02-advanced.md:1522`）
- 项=出现 / 消失; 值=120ms 淡入 + 上移 4pt；160ms 淡出; 令牌=—（`docs/specs/02-advanced.md:1523`）
- 仲裁规则（**这是本条的实质内容**）：（`docs/specs/02-advanced.md:1525`）
- 1. 按下 → 按钮进入按下态（缩放 0.94 + `fill.pressed`），与原行为一致；（`docs/specs/02-advanced.md:1527`）
- 2. 按住到 **500ms** → 显示提示，**同时取消按下态**并**吞掉本次点击**；（`docs/specs/02-advanced.md:1528`）
- 3. 500ms 后抬手 → **不执行 action**，提示在抬手后 160ms 淡出；（`docs/specs/02-advanced.md:1529`）
- 4. 500ms 后滑出热区 → 提示消失，本次手势作废；（`docs/specs/02-advanced.md:1530`）
- 5. 实现上**禁止**用 `.simultaneousGesture`（两个手势都收事件正是误触成因）；按钮本体用 `Button` + 自定义 `PrimitiveButtonStyle`，让"是否算点击"只有一个判断点。（`docs/specs/02-advanced.md:1531`）
- **提示是补充，不是替代**：每个图标按钮的 `accessibilityLabel` 仍然必填；提示本身 `accessibilityHidden`，**不进无障碍树**、不重复播报。文案上限 **6 个汉字**（`07-content.md` §4 按钮档），与 `accessibilityLabel` 同源。（`docs/specs/02-advanced.md:1533`）
- 完整推导见 `../14-member-tones-media-tooltip.md` §3。（`docs/specs/02-advanced.md:1535`）

## 动效（来自正式规格 §9）

- 按钮按下 100ms；按钮选中态切换 160ms；工具栏本身不做进出动画。（`docs/specs/02-advanced.md:1539`）

## 无障碍（来自正式规格 §10）

- 每个图标按钮必须有标签，长按提示是补充不是替代（`docs/specs/02-advanced.md:1543`）
- 整条工具栏有分组标签（如"编辑工具"）（`docs/specs/02-advanced.md:1544`）
- 按钮的选中 / 禁用状态要能被读出（`docs/specs/02-advanced.md:1545`）
- 触控热区 ≥ 44×44（按钮视觉 36，热区向外扩 4）（`docs/specs/02-advanced.md:1546`）
- 长按提示 `accessibilityHidden`，不进无障碍树、不重复播报（`docs/specs/02-advanced.md:1547`）
- 功能在**点击**路径上必须可达（长按只是辅助路径，不能是唯一入口）（`docs/specs/02-advanced.md:1548`）

## 契约摘要（来自 YAML）

- params: 4
- slots: items
- enums: none

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 工具栏, 操作栏, 底部操作栏, toolbar
- combinesWith: WDIconButton
- pageRegions: toolbar

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
