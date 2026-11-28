<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDChip 语义卡

Component: `WDChip`
Spec: `docs/specs/01-basic.md` (number 10)
Contract: `contracts-digest.json#WDChip` (source `contracts/WDChip.yaml`, sha256 `e39ea876f02aad39968c24a6be0a759135a9e82d365074a8bb934054410e7ca9`)

## 用途（来自正式规格 §1）

轻量标记与筛选。三种用法语义不同，**不要混在同一行**。


## 来源追溯

- `docs/specs/01-basic.md:935,937,943,945,947,949,953,954,956,960,961,962,963,964,966,970,971,972,973,975,977,978,979,980,982,984,985,986,988,992,993,994,995,997,999,1000,1002,1004,1005,1006,1007,1008`

## 设计者摘要

高度 标准 32 / 紧凑 28；圆角 `radius.full`。

## 解剖（来自正式规格 §2）

- 容器 + 可选前导图标 + 文字 + 可选删除键。删除键的热区 28×28，不与容器重叠。（`docs/specs/01-basic.md:947`）

## 尺寸（来自正式规格 §3）

- 档=标准; 高度=32; 水平内距=12（带图标时左 10 右 14）; 字号=13; 圆角=`radius.full`（`radius.full` = 999）（`docs/specs/01-basic.md:953`）
- 档=紧凑; 高度=28; 水平内距=10; 字号=12; 圆角=`radius.full`（`radius.full` = 999）（`docs/specs/01-basic.md:954`）

## 变体（来自正式规格 §4）

- 变体=展示; 背景=`surface.card`; 文字=`text.secondary`; 描边=`border.hairline`（`surface.card` = 浅 #FFFFFFF0 / 深 #132836D1；`text.secondary` = 浅 #3E5764 / 深 #A4BCCB；`border.hairline` = 浅 #0A1B2414 / 深 #FFFFFF1A）（`docs/specs/01-basic.md:960`）
- 变体=可选 · 未选; 背景=`surface.card`; 文字=`text.secondary`; 描边=`border.hairline`（`surface.card` = 浅 #FFFFFFF0 / 深 #132836D1；`text.secondary` = 浅 #3E5764 / 深 #A4BCCB；`border.hairline` = 浅 #0A1B2414 / 深 #FFFFFF1A）（`docs/specs/01-basic.md:961`）
- 变体=可选 · 已选; 背景=`surface.tint`; 文字=`text.on-soft`; 描边=`text.brand` 42%（`surface.tint` = 浅 #D9E9F3 / 深 #123348；`text.on-soft` = 浅 #123F5C / 深 #B0D5DF；`text.brand` = 浅 #1677B3 / 深 #7EC4CF）（`docs/specs/01-basic.md:962`）
- 变体=可删除; 背景=`surface.card`; 文字=`text.secondary`; 描边=`border.hairline`（`surface.card` = 浅 #FFFFFFF0 / 深 #132836D1；`text.secondary` = 浅 #3E5764 / 深 #A4BCCB；`border.hairline` = 浅 #0A1B2414 / 深 #FFFFFF1A）（`docs/specs/01-basic.md:963`）
- 变体=带图标; 背景=同上，图标 15; 文字=—; 描边=—（`docs/specs/01-basic.md:964`）

## 状态（来自正式规格 §5）

- 状态=默认; 视觉=见变体表; 动效=—（`docs/specs/01-basic.md:970`）
- 状态=按下; 视觉=缩放至 0.96; 动效=100ms（`docs/specs/01-basic.md:971`）
- 状态=选中; 视觉=换 surface 底 + 深色文字; 动效=200ms 底色与文字同步（`docs/specs/01-basic.md:972`）
- 状态=禁用; 视觉=40%; 动效=无（`docs/specs/01-basic.md:973`）

## 布局（来自正式规格 §6）

- 横向排列，间距 `space.3`（8）（`docs/specs/01-basic.md:977`）
- **允许横向滚动**（横向溢出不换行）——换行会让筛选区高度跳动（`docs/specs/01-basic.md:978`）
- 与下方内容间距 `space.4`（12）（`docs/specs/01-basic.md:979`）
- 同一行内所有 Chip 高度一致（`docs/specs/01-basic.md:980`）

## 内容（来自正式规格 §7）

- 文字 2–6 个汉字（`docs/specs/01-basic.md:984`）
- 可删除芯片的内容必须是**具体值**（"妈妈"），不是类别（"成员"）（`docs/specs/01-basic.md:985`）
- 展示型芯片不要超过 3 个，超出的信息用文字表达（`docs/specs/01-basic.md:986`）

## 交互（来自正式规格 §8）

- 操作=点击可选芯片; 结果=切换选中，立即过滤（`docs/specs/01-basic.md:992`）
- 操作=点击删除键; 结果=只删除该芯片，不触发整行点击（`docs/specs/01-basic.md:993`）
- 操作=长按可删除芯片; 结果=不做额外菜单，避免和拖拽排序冲突（`docs/specs/01-basic.md:994`）
- 操作=横向拖动; 结果=滚动，不触发放大或删除（`docs/specs/01-basic.md:995`）

## 动效（来自正式规格 §9）

- 选中切换 200ms；删除时 240ms 淡出 + 宽度收缩（同排后续芯片左移）；（`docs/specs/01-basic.md:999`）
- 新芯片插入时 240ms 淡入 + 右移，错峰 20ms。（`docs/specs/01-basic.md:1000`）

## 无障碍（来自正式规格 §10）

- 可选芯片角色为 `checkbox`（多选）或 `radio`（单选），朗读"已完成，已选中"（`docs/specs/01-basic.md:1004`）
- 删除键标签"移除筛选：妈妈"（`docs/specs/01-basic.md:1005`）
- 展示型芯片不作为焦点元素（`docs/specs/01-basic.md:1006`）
- 触控热区：可选 32 高需补到 44；删除键 28×28 需补到 44（`docs/specs/01-basic.md:1007`）
- 选中态不依赖颜色：已选芯片同时有底色变化和文字加粗（`docs/specs/01-basic.md:1008`）

## 契约摘要（来自 YAML）

- params: 6
- slots: label, leadingIcon
- enums: WDChipSize

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 标签, 胶囊, 筛选标签, 过滤, chip
- combinesWith: WDSegmentedControl
- pageRegions: collection-header, toolbar

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
