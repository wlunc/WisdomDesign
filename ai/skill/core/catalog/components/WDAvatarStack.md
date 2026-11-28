<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDAvatarStack 语义卡

Component: `WDAvatarStack`
Spec: `docs/specs/01-basic.md` (number 13)
Contract: `contracts-digest.json#WDAvatarStack` (source `contracts/WDAvatarStack.yaml`, sha256 `b39f848469f2f4f0bcd9731e977908ee2cbe77f515191e6ea435063dc5c403fc`)

## 用途（来自正式规格 §1）

一眼看出"有多少人参与"。用于卡片头部、任务归属、共享状态。

- **用**：成员数 2 人及以上
- **不要用**：1 个人（直接用 `WDAvatar`）；需要精确知道每个人是谁（用完整列表）

## 来源追溯

- `docs/specs/01-basic.md:1222,1224,1226,1227,1229,1231,1233,1237,1238,1239,1240,1242,1246,1247,1249,1251,1253,1255,1256,1257,1259,1261,1262,1263,1265,1269,1270,1271,1273,1275,1277,1279,1280,1281`

## 设计者摘要

头像档位 `sm` 28 或 `md` 32；重叠量 直径的 30%（28 → 8，32 → 9）；描边 2pt，颜色取所在容器底色（卡片或画布）；最大显示数 4。

## 解剖（来自正式规格 §2）

- 最多 4 个头像 + 溢出计数。溢出项显示 `+n`，底色用 `surface.glass-strong`。（`surface.glass-strong` = 浅 #FFFFFFDB / 深 #0C202CC7）（`docs/specs/01-basic.md:1231`）

## 尺寸（来自正式规格 §3）

- 项=头像档位; 值=`sm` 28 或 `md` 32（`docs/specs/01-basic.md:1237`）
- 项=重叠量; 值=直径的 30%（28 → 8，32 → 9）（`docs/specs/01-basic.md:1238`）
- 项=描边; 值=2pt，颜色取所在容器底色（卡片或画布）（`docs/specs/01-basic.md:1239`）
- 项=最大显示数; 值=4（`docs/specs/01-basic.md:1240`）

## 变体（来自正式规格 §4）

- 变体=标准; 说明=最多 4 个 + 溢出计数（`docs/specs/01-basic.md:1246`）
- 变体=无溢出; 说明=总数 ≤ 4 时不显示 `+n`（`docs/specs/01-basic.md:1247`）

## 状态（来自正式规格 §5）

- 堆叠本身无状态。成员变动时（新增/离开）用 240ms 淡入淡出，不重排已有位置。（`docs/specs/01-basic.md:1251`）

## 布局（来自正式规格 §6）

- 与右侧文字间距 `space.3`（8）（`docs/specs/01-basic.md:1255`）
- 与其他元素竞争空间时，**优先压缩堆叠**（减少显示数量），而不是压缩文字（`docs/specs/01-basic.md:1256`）
- 堆叠总宽 = 直径 + (显示数 − 1) × (直径 − 重叠量)（`docs/specs/01-basic.md:1257`）

## 内容（来自正式规格 §7）

- `+n` 中的 n = 总人数 − 已显示数（`docs/specs/01-basic.md:1261`）
- 少于 2 人不使用堆叠（`docs/specs/01-basic.md:1262`）
- 溢出项用 `text.secondary` 而不是某个成员的配色（`docs/specs/01-basic.md:1263`）

## 交互（来自正式规格 §8）

- 操作=点击堆叠; 结果=展开完整成员列表（用 `WDBottomSheet`）（`docs/specs/01-basic.md:1269`）
- 操作=点击单个头像; 结果=打开该成员资料（`docs/specs/01-basic.md:1270`）
- 操作=点击 `+n`; 结果=同点击堆叠（`docs/specs/01-basic.md:1271`）

## 动效（来自正式规格 §9）

- 展开时成员逐个进入，错峰 `motion.component.list-stagger`（20ms），240ms `motion.spring.gentle`。（`docs/specs/01-basic.md:1275`）

## 无障碍（来自正式规格 §10）

- 作为**一个**元素朗读："家庭成员 6 人：我、妈妈、爸爸、妹妹，另有 2 人"（`docs/specs/01-basic.md:1279`）
- 不逐个朗读每个头像，否则读屏用户要听 6 遍才能往下走（`docs/specs/01-basic.md:1280`）
- 触控热区 ≥ 44×44（堆叠整体）（`docs/specs/01-basic.md:1281`）

## 契约摘要（来自 YAML）

- params: 3
- slots: items
- enums: WDAvatarStackSize

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 头像组, 头像叠加, 参与者头像, avatar stack
- combinesWith: WDAvatar
- pageRegions: card-header, collection-item

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
