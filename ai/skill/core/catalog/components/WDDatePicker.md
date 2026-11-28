<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDDatePicker 语义卡

Component: `WDDatePicker`
Spec: `docs/specs/02-advanced.md` (number 23)
Contract: `contracts-digest.json#WDDatePicker` (source `contracts/WDDatePicker.yaml`, sha256 `b27941cf9ef0513ba24d1049c8b7ac1b54b7582b0c285cb4ff695de81341ea8c`)

## 用途（来自正式规格 §1）

选日期、时间或时间范围。

- **用**：截止日期、提醒时间、体检预约
- **不要用**：自由文本输入日期（格式错误率高）；只需要"今天/明天"两个选项（用 Chip）

## 来源追溯

- `docs/specs/02-advanced.md:225,227,229,230,232,236,237,238,239,241,245,246,247,248,250,254,255,256,257,259,263,264,265,266,267,268,270,272,273,274,276,278,279,280,282,286,287,288,289,290,292,294,295,297,299,300,301,302,303`

## 设计者摘要

触发入口高 44；快捷 Chip 高 32；日历单元 44×44；圆角 触发入口 `radius.md`，弹出层 `radius.xl`。

## 解剖（来自正式规格 §2）

- 段=触发入口; 说明=一行，左侧标签，右侧当前值 + `calendar` 图标（`docs/specs/02-advanced.md:236`）
- 段=快捷选项; 说明=可选，「今天 / 明天 / 下周一」三个 Chip（`docs/specs/02-advanced.md:237`）
- 段=选择器; 说明=系统日历 / 滚轮（`docs/specs/02-advanced.md:238`）
- 段=清除; 说明=可选，用于"无截止日期"（`docs/specs/02-advanced.md:239`）

## 尺寸（来自正式规格 §3）

- 项=触发入口高; 值=44（`docs/specs/02-advanced.md:245`）
- 项=快捷 Chip 高; 值=32（`docs/specs/02-advanced.md:246`）
- 项=日历单元; 值=44×44（`docs/specs/02-advanced.md:247`）
- 项=圆角; 值=触发入口 `radius.md`，弹出层 `radius.xl`（`radius.md` = 14；`radius.xl` = 24）（`docs/specs/02-advanced.md:248`）

## 变体（来自正式规格 §4）

- 形态=日期; 说明=只选日期（`docs/specs/02-advanced.md:254`）
- 形态=时间; 说明=只选时间（`docs/specs/02-advanced.md:255`）
- 形态=日期 + 时间; 说明=两段式，先日期后时间（`docs/specs/02-advanced.md:256`）
- 形态=范围; 说明=起止两个日期，起始不得晚于结束（`docs/specs/02-advanced.md:257`）

## 状态（来自正式规格 §5）

- 状态=未选; 视觉="设置日期"，色 `text.tertiary`（`docs/specs/02-advanced.md:263`）
- 状态=已选; 视觉=格式化后的日期，色 `text.primary`（`docs/specs/02-advanced.md:264`）
- 状态=今天; 视觉=日历上带圆点标记（`docs/specs/02-advanced.md:265`）
- 状态=选中; 视觉=实心圆底 `text.brand` + 白字（`docs/specs/02-advanced.md:266`）
- 状态=已过期; 视觉=日期文字用 `status.danger`（`docs/specs/02-advanced.md:267`）
- 状态=禁用; 视觉=40%，日历中不可选的日期降到 30%（`docs/specs/02-advanced.md:268`）

## 布局（来自正式规格 §6）

- 触发行在表单里右对齐（`docs/specs/02-advanced.md:272`）
- 快捷 Chip 放在触发行下方，左对齐，横向可滚动（`docs/specs/02-advanced.md:273`）
- 日历弹出时占据底部或内联展开，不与键盘同时出现（`docs/specs/02-advanced.md:274`）

## 内容（来自正式规格 §7）

- 日期格式跟随系统区域设置，**不硬编码为 YYYY-MM-DD**（`docs/specs/02-advanced.md:278`）
- 相对日期用自然语言："今天"、"明天"、"3 天后"（`docs/specs/02-advanced.md:279`）
- 范围显示"10月3日 – 10月7日"，中间用短横线（`docs/specs/02-advanced.md:280`）

## 交互（来自正式规格 §8）

- 操作=点击触发入口; 结果=展开日历，默认定位到当前值所在的月份（`docs/specs/02-advanced.md:286`）
- 操作=点击快捷 Chip; 结果=直接选定并关闭（`docs/specs/02-advanced.md:287`）
- 操作=点击日期; 结果=选中；范围模式下第二次点击设置结束日期（`docs/specs/02-advanced.md:288`）
- 操作=切换月份; 结果=左右滑动或箭头，`motion.duration.fast`（`docs/specs/02-advanced.md:289`）
- 操作=清除; 结果=清空值，触发一次 `onChange(nil)`（`docs/specs/02-advanced.md:290`）

## 动效（来自正式规格 §9）

- 日历展开 340ms `motion.spring.gentle`；月份切换 160ms 横向位移；（`docs/specs/02-advanced.md:294`）
- 选中日期 200ms `motion.spring.snappy` 缩放反馈。（`docs/specs/02-advanced.md:295`）

## 无障碍（来自正式规格 §10）

- 触发行朗读"截止日期，已选，2026年10月3日，按钮"（`docs/specs/02-advanced.md:299`）
- 日历网格中每个日期朗读完整日期与状态（"10月3日，星期五，已选中"）（`docs/specs/02-advanced.md:300`）
- 触控热区 ≥ 44×44（日历单元本身就是 44）（`docs/specs/02-advanced.md:301`）
- 不用颜色单独表示"今天"，同时有圆点标记（`docs/specs/02-advanced.md:302`）
- 时间选择支持直接输入，避免滚轮被迫长时间滑动（`docs/specs/02-advanced.md:303`）

## 契约摘要（来自 YAML）

- params: 9
- slots: label
- enums: WDDatePickerMode

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 日期选择, 日历, 时间选择, 选日期, date picker
- combinesWith: none
- pageRegions: form

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
