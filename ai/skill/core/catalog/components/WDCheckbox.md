<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDCheckbox 语义卡

Component: `WDCheckbox`
Spec: `docs/specs/01-basic.md` (number 6)
Contract: `contracts-digest.json#WDCheckbox` (source `contracts/WDCheckbox.yaml`, sha256 `08d51fd1b73bd7f13f5e0c9dc95dfd69b168e2eea19d551e0f5bbb94b712e37e`)

## 用途（来自正式规格 §1）

多选，以及任务清单里的"完成"。

- **用**：多项可同时选中的列表、任务行的完成勾选
- **不要用**：单选项（用 Radio）；即时生效的开关（用 Switch）；筛选标签（用 Chip）

## 来源追溯

- `docs/specs/01-basic.md:547,549,551,552,554,556,560,561,562,564,568,569,571,573,577,578,579,581,585,586,587,588,589,590,592,594,595,596,598,600,601,602,604,608,609,610,611,613,617,618,619,620,622,624,625,626,627,628,629`

## 设计者摘要

圆角 9。

## 解剖（来自正式规格 §2）

- 方框 + 勾 + 光晕三段。勾是**描边画出来的**而不是图标，这样才能做描边动画。（`docs/specs/01-basic.md:556`）
- 段=方框; 说明=26×26，圆角 `radius.checkbox` 9（约 35%，接近 squircle，不用正圆）（`radius.checkbox` = 9）（`docs/specs/01-basic.md:560`）
- 段=勾; 说明=白色描边 2.2pt，`rotate(42deg)`（`docs/specs/01-basic.md:561`）
- 段=光晕; 说明=选中瞬间向外扩散的径向光晕，只播一次（`docs/specs/01-basic.md:562`）

## 尺寸（来自正式规格 §3）

- 档=标准; 方框=`size.checkbox` 26; 圆角=9; 标签=`type.subheadline` 15（`size.checkbox` = 26；`type.subheadline` = 15/20 · 400）（`docs/specs/01-basic.md:568`）
- 档=紧凑; 方框=22; 圆角=7; 标签=`type.footnote` 13（`type.footnote` = 13/18 · 400）（`docs/specs/01-basic.md:569`）
- 方框与标签间距 `space.3`（8）。热区 ≥ 44×44。（`docs/specs/01-basic.md:571`）

## 变体（来自正式规格 §4）

- 变体=标准; 说明=方框 + 标签（`docs/specs/01-basic.md:577`）
- 变体=无标签; 说明=只用于表头全选，必须有独立的无障碍标签（`docs/specs/01-basic.md:578`）
- 变体=任务行; 说明=与 `WDListRow` 组合，勾选后标题加删除线并降到 `text.tertiary`（`text.tertiary` = 浅 #4C616D / 深 #839EB0）（`docs/specs/01-basic.md:579`）

## 状态（来自正式规格 §5）

- 状态=未选; 视觉=描边 `border.hairline-strong` 1.5pt，底 `fill.field`; 动效=—; 触觉=—（`docs/specs/01-basic.md:585`）
- 状态=已选; 视觉=底 `gradient.mid`，无描边，顶部 1pt 内高光，`elevation.brand` 投影; 动效=勾 260ms 弹出，填充与投影同步 220ms; 触觉=轻（`docs/specs/01-basic.md:586`）
- 状态=半选; 视觉=同已选底，勾换成 12×2.4 的白色横杠; 动效=同已选; 触觉=轻（`docs/specs/01-basic.md:587`）
- 状态=按下; 视觉=缩放至 `motion.component.checkbox-press`（0.90）; 动效=`motion.duration.instant`; 触觉=轻（`docs/specs/01-basic.md:588`）
- 状态=禁用; 视觉=整体 40%，**保留当前勾选状态**; 动效=无; 触觉=无（`docs/specs/01-basic.md:589`）
- 状态=光晕; 视觉=选中瞬间外扩，`brand` 42% → 透明; 动效=`motion.component.checkbox-glow` 400ms; 触觉=—（`docs/specs/01-basic.md:590`）

## 布局（来自正式规格 §6）

- 纵向列表，行间距 `space.4`（12）（`docs/specs/01-basic.md:594`）
- 多列最多两列，列间距 `space.5`（16）（`docs/specs/01-basic.md:595`）
- 任务行内，方框在左，与标题间距 `space.3`（8）（`docs/specs/01-basic.md:596`）

## 内容（来自正式规格 §7）

- 标签 2–12 个汉字，名词短语或短句（`docs/specs/01-basic.md:600`）
- 不用问句（"是否共享？"），直接写状态（"共享给家人"）（`docs/specs/01-basic.md:601`）
- 任务行标题过长时截断，不换行（`docs/specs/01-basic.md:602`）

## 交互（来自正式规格 §8）

- 操作=点击方框; 结果=切换，光晕播放一次（`docs/specs/01-basic.md:608`）
- 操作=点击标签; 结果=同方框（`docs/specs/01-basic.md:609`）
- 操作=任务行内点击整行; 结果=切换完成状态（`docs/specs/01-basic.md:610`）
- 操作=半选点击; 结果=变为全选（不做三态循环）（`docs/specs/01-basic.md:611`）

## 动效（来自正式规格 §9）

- 过渡=勾的描边; 令牌=`motion.component.checkbox-draw` 260ms，`cubic-bezier(.2, 1.6, .5, 1)`（`docs/specs/01-basic.md:617`）
- 过渡=填充与投影; 令牌=220ms，同曲线（`docs/specs/01-basic.md:618`）
- 过渡=光晕扩散; 令牌=`motion.component.checkbox-glow` 400ms，只播一次（`docs/specs/01-basic.md:619`）
- 过渡=按下缩放; 令牌=`motion.duration.instant` 100ms（`docs/specs/01-basic.md:620`）

## 无障碍（来自正式规格 §10）

- 角色为 `checkbox`，状态为"已选中 / 未选中 / 部分选中"（`docs/specs/01-basic.md:624`）
- 任务行读"整理储物间，未完成，复选框"（`docs/specs/01-basic.md:625`）
- 勾选完成时给出触觉反馈，同时用 `aria-live` 播报"已完成"（`docs/specs/01-basic.md:626`）
- 热区 ≥ 44×44，方框视觉 26（`docs/specs/01-basic.md:627`）
- 选中态不依赖颜色：勾的**形状**是主要信号（`docs/specs/01-basic.md:628`）
- 动态字体放大时方框尺寸不变，只放大标签，行高同步增高（`docs/specs/01-basic.md:629`）

## 契约摘要（来自 YAML）

- params: 5
- slots: label
- enums: WDCheckboxSize

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 复选框, 勾选框, 多选, 完成任务, checkbox
- combinesWith: WDListRow
- pageRegions: collection-item, form

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
