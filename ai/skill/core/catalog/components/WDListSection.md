<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDListSection 语义卡

Component: `WDListSection`
Spec: `docs/specs/01-basic.md` (number 19)
Contract: `contracts-digest.json#WDListSection` (source `contracts/WDListSection.yaml`, sha256 `46e730dbde13fb474b219a9747b6fa3a76829f9897555383ff77f264d9befef7`)

## 用途（来自正式规格 §1）

把列表项分组。**分组的边界靠间距和标题，不靠分割线**。

- **用**：同一页面有多组语义不同的内容（今天 / 本周）
- **不要用**：只有一组内容（直接用 `WDListRow` 列表）；分组内只有一项且不需要标题

## 来源追溯

- `docs/specs/01-basic.md:1960,1962,1964,1965,1967,1971,1972,1973,1974,1976,1980,1981,1982,1983,1985,1987,1991,1992,1993,1995,1997,1999,2001,2002,2003,2004,2006,2008,2009,2010,2012,2016,2017,2018,2020,2022,2024,2026,2027,2028,2029`

## 设计者摘要

标题与内容间距 `space.3`（8）；内容与页脚间距 `space.2`（4）；分组与分组之间 `space.7`（24）；页面左右边距 `space.5`（16）；必有 分组标题 / 内容容器；可选 标题右侧动作 / 页脚。

## 解剖（来自正式规格 §2）

- 段=分组标题; 是否必有=必有; 说明=`type.overline` 12 · 500 · 字距 +0.6，色 `text.secondary`（`type.overline` = 12/16 · 500；`text.secondary` = 浅 #3E5764 / 深 #A4BCCB）（`docs/specs/01-basic.md:1971`）
- 段=标题右侧动作; 是否必有=可选; 说明=分组级操作（"编辑"/"全部"），`text.brand`，**最多一个**（`text.brand` = 浅 #1677B3 / 深 #7EC4CF）（`docs/specs/01-basic.md:1972`）
- 段=内容容器; 是否必有=必有; 说明=一个卡片，内部是 `WDListRow` 序列（`docs/specs/01-basic.md:1973`）
- 段=页脚; 是否必有=可选; 说明=汇总信息，`type.footnote`，色 `text.secondary`（`type.footnote` = 13/18 · 400；`text.secondary` = 浅 #3E5764 / 深 #A4BCCB）（`docs/specs/01-basic.md:1974`）

## 尺寸（来自正式规格 §3）

- 项=标题与内容间距; 值=`space.3`（8）（`docs/specs/01-basic.md:1980`）
- 项=内容与页脚间距; 值=`space.2`（4）（`docs/specs/01-basic.md:1981`）
- 项=分组与分组之间; 值=`space.7`（24）（`docs/specs/01-basic.md:1982`）
- 项=页面左右边距; 值=`space.5`（16）（`docs/specs/01-basic.md:1983`）
- 标题左侧与卡片内文本对齐时额外缩进 `space.1`（2）。（`docs/specs/01-basic.md:1985`）

## 变体（来自正式规格 §4）

- 变体=标准; 说明=标题 + 卡片（`docs/specs/01-basic.md:1991`）
- 变体=带动作; 说明=标题右侧加一个文字动作（`docs/specs/01-basic.md:1992`）
- 变体=带页脚; 说明=卡片下方加一行汇总（`docs/specs/01-basic.md:1993`）

## 状态（来自正式规格 §5）

- 分组本身无状态。空分组**整个隐藏**（连标题一起），不要显示空标题。（`docs/specs/01-basic.md:1997`）

## 布局（来自正式规格 §6）

- 分组纵向排列，间距 24（`docs/specs/01-basic.md:2001`）
- 分组内行与行之间由 `WDListRow` 自己处理分隔线（`docs/specs/01-basic.md:2002`）
- 同一页面最多 4 个分组，超过时考虑用 Tab 拆分（`docs/specs/01-basic.md:2003`）
- 分组标题**左对齐**，与卡片左边缘对齐，不要居中（`docs/specs/01-basic.md:2004`）

## 内容（来自正式规格 §7）

- 标题 ≤ 6 个汉字，用时间或类别名词（"今天"、"本周"、"家庭共享"）（`docs/specs/01-basic.md:2008`）
- 标题与页脚不用来放操作说明（`docs/specs/01-basic.md:2009`）
- 页脚一行，≤ 20 个汉字，写汇总而不写引导语（"共 2 项，已完成 1 项"而不是"点击查看更多"）（`docs/specs/01-basic.md:2010`）

## 交互（来自正式规格 §8）

- 操作=点击标题右侧动作; 结果=执行分组级操作（`docs/specs/01-basic.md:2016`）
- 操作=点击标题文字; 结果=不响应（标题不是按钮）（`docs/specs/01-basic.md:2017`）
- 操作=点击页脚; 结果=不响应（`docs/specs/01-basic.md:2018`）

## 动效（来自正式规格 §9）

- 无。分组不做进出动画，避免列表滚动时抖动。（`docs/specs/01-basic.md:2022`）

## 无障碍（来自正式规格 §10）

- 分组标题作为 `header` 语义，读屏用户可快速跳转到分组（`docs/specs/01-basic.md:2026`）
- 读屏顺序：标题 → 标题右侧动作 → 组内各行 → 页脚（`docs/specs/01-basic.md:2027`）
- 页脚作为分组的补充说明朗读（`docs/specs/01-basic.md:2028`）
- 分组标题与背景对比度 ≥ 4.5:1（`docs/specs/01-basic.md:2029`）

## 契约摘要（来自 YAML）

- params: 6
- slots: header, items, footer
- enums: none

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 列表分组, 列表区, 分组列表, list section
- combinesWith: WDListRow
- pageRegions: collection

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
