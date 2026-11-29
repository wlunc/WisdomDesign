<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDDivider 语义卡

Component: `WDDivider`
Spec: `docs/specs/01-basic.md` (number 14)
Contract: `contracts-digest.json#WDDivider` (source `contracts/WDDivider.yaml`, sha256 `3505f4ae6ecd91c75c710f3d953d569d65235c2aa3fb74ffc96c0d4e48e7ba9a`)

## 用途（来自正式规格 §1）

分隔。**这是最后手段**——能用间距表达的，不要画线。

- **用**：列表行之间、两个语义不同的区块之间
- **不要用**：卡片与卡片之间（用 `space.4` 间距）；分组标题与内容之间（用间距）；装饰性分隔

## 来源追溯

- `docs/specs/01-basic.md:1306,1308,1310,1311,1313,1315,1317,1321,1322,1324,1326,1328,1330,1332,1334,1335,1336,1338,1340,1342,1344,1346,1348,1350,1352`

## 设计者摘要

一条 1pt 的线，无圆角。

## 解剖（来自正式规格 §2）

- 一条 1pt 的线，无圆角。（`docs/specs/01-basic.md:1315`）

## 尺寸（来自正式规格 §3）

- 变体=全宽; 起点=容器左边缘; 终点=容器右边缘（`docs/specs/01-basic.md:1321`）
- 变体=内缩; 起点=文本区起始（16 + 34 + 12 = 62）; 终点=容器右边缘（`docs/specs/01-basic.md:1322`）

## 变体（来自正式规格 §4）

- 全宽 / 内缩两种。列表行之间用内缩，卡片内部整体分区用全宽。（`docs/specs/01-basic.md:1326`）

## 状态（来自正式规格 §5）

- 无状态。颜色固定 `border.hairline`，不随选中或按下变化。（`docs/specs/01-basic.md:1330`）

## 布局（来自正式规格 §6）

- 列表内：行与行之间自动绘制，**末行不画**（`docs/specs/01-basic.md:1334`）
- 卡片内：与上下内容各留 `space.4`（12）间距（`docs/specs/01-basic.md:1335`）
- 不要连续画两条线（中间没有内容时说明分组设计有问题）（`docs/specs/01-basic.md:1336`）

## 内容（来自正式规格 §7）

- 分割线不带文字。需要标签的分隔请用分组标题（`WDListSection`）。（`docs/specs/01-basic.md:1340`）

## 交互（来自正式规格 §8）

- 不可交互，不进入无障碍树。（`docs/specs/01-basic.md:1344`）

## 动效（来自正式规格 §9）

- 无。（`docs/specs/01-basic.md:1348`）

## 无障碍（来自正式规格 §10）

- 不进入无障碍树；分组语义由 `WDListSection` 的标题承担，不由分割线承担。（`docs/specs/01-basic.md:1352`）

## 契约摘要（来自 YAML）

- params: 1
- slots: 无
- enums: WDDividerStyle

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 分割线, 分隔线, 横线, divider
- combinesWith: none
- pageRegions: collection, form

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
