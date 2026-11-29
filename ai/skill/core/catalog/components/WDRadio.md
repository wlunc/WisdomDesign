<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDRadio 语义卡

Component: `WDRadio`
Spec: `docs/specs/01-basic.md` (number 7)
Contract: `contracts-digest.json#WDRadio` (source `contracts/WDRadio.yaml`, sha256 `d3961d208e652e194ccfa11b317f1647a4ddb2c8540a514386a9b1edd5e10ed0`)

## 用途（来自正式规格 §1）

在一组互斥选项里选一个，且**选中即生效**。

- **用**：2–5 个并列选项，且用户需要看到全部选项才能决定（仅自己 / 共享给全家）
- **不要用**：超过 5 个选项（改用 `WDPicker`）；需要点"保存"才生效（改用 `WDCheckbox`）；两个选项且语义相反（改用 `WDSwitch` 或 `WDSegmentedControl`）；选择要写入数据、有副作用或需撤销（改用 `WDStatusSelector`）

## 来源追溯

- `docs/specs/01-basic.md:656,658,660,661,663,665,667,671,672,674,676,680,681,683,687,688,689,690,692,694,695,696,698,700,701,702,704,708,709,710,712,714,716,718,719,720,721,722`

## 设计者摘要

圆形底 + 内圆点 + 标签。内圆点是**实心圆**而不是勾，用于和 Checkbox 在形状上区分。

## 解剖（来自正式规格 §2）

- 圆形底 + 内圆点 + 标签。内圆点是**实心圆**而不是勾，用于和 Checkbox 在形状上区分。（`docs/specs/01-basic.md:665`）

## 尺寸（来自正式规格 §3）

- 档=标准; 外圆=26; 内圆点=12; 标签=`type.subheadline` 15（`type.subheadline` = 15/20 · 400）（`docs/specs/01-basic.md:671`）
- 档=紧凑; 外圆=22; 内圆点=10; 标签=`type.footnote` 13（`type.footnote` = 13/18 · 400）（`docs/specs/01-basic.md:672`）
- 外圆与标签间距 `space.3`（8）；同组内两项间距 `space.4`（12）；热区 ≥ 44×44。（`docs/specs/01-basic.md:674`）

## 变体（来自正式规格 §4）

- 变体=标准; 说明=兜底（`docs/specs/01-basic.md:680`）
- 变体=带描述; 说明=选项下方一行 `type.footnote` 说明差异，仅在选项含义不易区分时使用（`type.footnote` = 13/18 · 400）（`docs/specs/01-basic.md:681`）

## 状态（来自正式规格 §5）

- 状态=未选; 视觉=描边 `border.hairline-strong` 1.5pt，底 `fill.field`; 动效=—; 触觉=—（`docs/specs/01-basic.md:687`）
- 状态=已选; 视觉=底 `gradient.mid`，内圆点白色 `scale(1)`; 动效=内点 200ms 弹出，底 220ms; 触觉=轻（`docs/specs/01-basic.md:688`）
- 状态=按下; 视觉=缩放至 0.92; 动效=100ms; 触觉=轻（`docs/specs/01-basic.md:689`）
- 状态=禁用; 视觉=整体 40%，**保留选中状态**; 动效=无; 触觉=无（`docs/specs/01-basic.md:690`）

## 布局（来自正式规格 §6）

- 纵向排列，组内间距 `space.4`（12）（`docs/specs/01-basic.md:694`）
- 一组最多 5 项，超过改用 `WDPicker`（`docs/specs/01-basic.md:695`）
- 一组内**不换行**：换行会让用户误以为分成两组（`docs/specs/01-basic.md:696`）

## 内容（来自正式规格 §7）

- 标签 2–10 个汉字，名词短语（`docs/specs/01-basic.md:700`）
- 同组内所有选项的句式保持一致（都是名词，或都是"动词 + 宾语"）（`docs/specs/01-basic.md:701`）
- 不要加"请选择"之类的引导语，选项本身就是引导（`docs/specs/01-basic.md:702`）

## 交互（来自正式规格 §8）

- 操作=点击选项; 结果=选中该项，同组其余项自动取消（`docs/specs/01-basic.md:708`）
- 操作=点击已选项; 结果=**保持选中**，不提供取消（单选组的语义是"必须有一个"）（`docs/specs/01-basic.md:709`）
- 操作=键盘; 结果=方向键在组内移动并即时选中，`Tab` 整组进出一个焦点（`docs/specs/01-basic.md:710`）

## 动效（来自正式规格 §9）

- 内圆点 200ms `cubic-bezier(.2, 1.5, .5, 1)`；外圈底色 220ms 线性；按下缩放 100ms。（`docs/specs/01-basic.md:714`）

## 无障碍（来自正式规格 §10）

- 每个选项角色为 `radio`，**整组用 `radiogroup` 包裹并给出组标签**（如"可见范围"）（`docs/specs/01-basic.md:718`）
- 读屏朗读"仅自己可见，已选中，单选按钮，第 1 项，共 2 项"（`docs/specs/01-basic.md:719`）
- 方向键切换时即时播报新选项（`docs/specs/01-basic.md:720`）
- 触控热区 ≥ 44×44（`docs/specs/01-basic.md:721`）
- 选中态不依赖颜色：内圆点的**有无**是主要信号（`docs/specs/01-basic.md:722`）

## 契约摘要（来自 YAML）

- params: 4
- slots: label, options
- enums: WDRadioSize

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 单选框, 单选, 互斥选项, radio
- combinesWith: none
- pageRegions: form

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
