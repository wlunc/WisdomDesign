<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDStatusSelector 语义卡

Component: `WDStatusSelector`
Spec: `docs/specs/02-advanced.md` (number 38)
Contract: `contracts-digest.json#WDStatusSelector` (source `contracts/WDStatusSelector.yaml`, sha256 `98a73058d09e8a412488c89d2540ffbe25a707d7eb3fce1c718e8821bfdfc494`)

## 用途（来自正式规格 §1）

在列表行、详情头部或局部区域，**一次点击写入 2–4 个互斥状态值之一**；写入有副作用、失败可回滚、撤销走 Toast。

- **用**：库存「充足 / 少量 / 没了」、任务「未开始 / 进行中 / 已完成」、设备「在线 / 离线 / 故障」。
- **不要用**：视图切换（用 `WDSegmentedControl`）；表单选完再保存（用 `WDRadio`）；筛选/标签（用 `WDChip`）；只读状态（用 `WDBadge`）；布尔（用 `WDSwitch`）；5 项以上（用 `WDPicker`）。

## 来源追溯

- `docs/specs/02-advanced.md:1683,1685,1687,1688,1690,1692,1695,1696,1697,1698,1699,1700,1701,1704,1708,1709,1710,1711,1712,1713,1715,1719,1720,1722,1724,1728,1729,1730,1731,1732,1734,1736,1738,1739,1740,1741,1743,1745,1746,1747,1748,1749,1751,1755,1756,1757,1758,1759,1760,1762,1766,1767,1768,1770,1772,1773,1774,1775,1776,1777,1778,1779`

## 设计者摘要

容器高 `32`（视觉；44 是热区）；内边距 `3`；单段最小宽 `56`；3 段总宽 ≥ `174`；文字 `WDType.footnote` 13；选中 600 / 未选 500；图标 `16`（`WDIconSize.sm`；设计稿 14 就近取令牌）；圆角 `radius.full`。

## 解剖（来自正式规格 §2）

- 容器 fill.field（高 32、内边距 3、radius.full）（`docs/specs/02-advanced.md:1695`）
- └─ 2–4 段等分（单段最小宽 56）（`docs/specs/02-advanced.md:1696`）
- ├─ 图标 16（WDIconSize.sm，锁死）（`docs/specs/02-advanced.md:1697`）
- ├─ 间距 4（`docs/specs/02-advanced.md:1698`）
- └─ 文字 13（`docs/specs/02-advanced.md:1699`）
- 选中段 = status-soft.<tone> 底 + status.<tone> 图标 + text.on-soft 文字 600（`docs/specs/02-advanced.md:1700`）
- 未选段 = 透明底 + text.tertiary 图标 + text.secondary 文字 500（`docs/specs/02-advanced.md:1701`）

## 尺寸（来自正式规格 §3）

- 项=容器高; 值=`32`（视觉；44 是热区）（`docs/specs/02-advanced.md:1708`）
- 项=内边距; 值=`3`；单段最小宽 `56`；3 段总宽 ≥ `174`（`docs/specs/02-advanced.md:1709`）
- 项=文字; 值=`WDType.footnote` 13；选中 600 / 未选 500（`docs/specs/02-advanced.md:1710`）
- 项=图标; 值=`16`（`WDIconSize.sm`；设计稿 14 就近取令牌）（`docs/specs/02-advanced.md:1711`）
- 项=热区; 值=`≥44×44`；视觉 32 时上下各 6 透明扩展，不越相邻行（`docs/specs/02-advanced.md:1712`）
- 项=圆角; 值=`radius.full`（`radius.full` = 999）（`docs/specs/02-advanced.md:1713`）

## 变体（来自正式规格 §4）

- 变体=标准（唯一）; 说明=32 高、2–4 段；不提供 glass / outlined / size 变体（`docs/specs/02-advanced.md:1719`）
- 变体=高对比度; 说明=选中段加 `border.hairline-strong` 或 1px `status.*`（`border.hairline-strong` = 浅 #0A1B2429 / 深 #FFFFFF2E）（`docs/specs/02-advanced.md:1720`）
- 不提供 `size` / `style` / `loading` / `readOnly`；只读用 `WDBadge`。（`docs/specs/02-advanced.md:1722`）

## 状态（来自正式规格 §5）

- 状态=默认 / 未选; 视觉=透明底；`text.secondary` + `text.tertiary` 图标; 动效=—（`docs/specs/02-advanced.md:1728`）
- 状态=选中; 视觉=`status-soft` 底；`text.on-soft` 600；`status.*` 图标; 动效=160ms 淡入（`docs/specs/02-advanced.md:1729`）
- 状态=按下; 视觉=该段内容 70% 不透明度; 动效=100ms（`docs/specs/02-advanced.md:1730`）
- 状态=禁用; 视觉=整体 40%，保留选中值; 动效=无（`docs/specs/02-advanced.md:1731`）
- 状态=高对比度; 视觉=选中段加边界; 动效=无（`docs/specs/02-advanced.md:1732`）
- 不定义加载中态；乐观更新、失败回滚、撤销由宿主负责。（`docs/specs/02-advanced.md:1734`）

## 布局（来自正式规格 §6）

- 默认宽度由段数撑开；行内可占满分配宽度。（`docs/specs/02-advanced.md:1738`）
- 与左侧文字间距 ≥12；文字区至少 120，否则行容器换行（见 18-A）。（`docs/specs/02-advanced.md:1739`）
- 不与返回按钮/页面标题同一行；不放在玻璃上。（`docs/specs/02-advanced.md:1740`）
- 容器内不嵌套卡片/阴影；选中段无 `elevation`。（`docs/specs/02-advanced.md:1741`）

## 内容（来自正式规格 §7）

- 每段 2–4 个汉字，名词/形容词短语；同组句式一致。（`docs/specs/02-advanced.md:1745`）
- 不用标点、不换行、不用“请选择”引导语。（`docs/specs/02-advanced.md:1746`）
- 顺序稳定：同一语义在全 App 保持同一顺序（充足 → 少量 → 没了）。（`docs/specs/02-advanced.md:1747`）
- 组标签写“是什么的状态”（库存状态），不写操作（“点击修改”）。（`docs/specs/02-advanced.md:1748`）
- 图标是辅助，不替代文字；库内零文案。（`docs/specs/02-advanced.md:1749`）

## 交互（来自正式规格 §8）

- 操作=点击未选项; 结果=立即写 `selection`，一次 `toggle` 触觉；无二次确认（`docs/specs/02-advanced.md:1755`）
- 操作=点击已选项; 结果=不重复回调、不取消（状态必须有一个值）（`docs/specs/02-advanced.md:1756`）
- 操作=连续快速点击; 结果=最后一次写赢；宿主串行化/outbox（`docs/specs/02-advanced.md:1757`）
- 操作=写入失败; 结果=宿主回滚 `selection` + `WDToastAction` 撤销（`docs/specs/02-advanced.md:1758`）
- 操作=硬件键盘; 结果=组获得焦点后 ←/→ 在段间移动并即时提交；RTL 镜像；端点停住（`docs/specs/02-advanced.md:1759`）
- 操作=手势; 结果=不支持拖动；避免与行滚动/行点击竞争（`docs/specs/02-advanced.md:1760`）

## 动效（来自正式规格 §9）

- 过渡=选中底/字/图标; 值=160ms 淡入（`motion.duration.fast`）（`docs/specs/02-advanced.md:1766`）
- 过渡=按下; 值=100ms，70% 不透明度（`docs/specs/02-advanced.md:1767`）
- 过渡=Reduce Motion; 值=直接切换，无淡入（`docs/specs/02-advanced.md:1768`）

## 无障碍（来自正式规格 §10）

- 设计语义：`radiogroup` / `radio`。（`docs/specs/02-advanced.md:1772`）
- iOS 现实：SwiftUI 无 `radio` trait；实现为“组容器 + `Button` + `.isSelected` + 位置措辞”，登记平台限制。（`docs/specs/02-advanced.md:1773`）
- 组标签必填；位置措辞由调用方注入（与 `WDSegmentedControl.positionText` 同构）。（`docs/specs/02-advanced.md:1774`）
- 每段独立焦点；不能被父级 `.combine` 合并。（`docs/specs/02-advanced.md:1775`）
- 非颜色信号：文字 + 形状不同的图标 + 选中 soft 底。（`docs/specs/02-advanced.md:1776`）
- 热区 ≥44（Android ≥48）；AX3 由行容器换行/堆叠；不降级 Picker。（`docs/specs/02-advanced.md:1777`）
- RTL：段序镜像；图标默认不镜像。（`docs/specs/02-advanced.md:1778`）
- **不得放在玻璃上**；必须放时宿主先垫 `surface.card-solid`。（`docs/specs/02-advanced.md:1779`）

## 契约摘要（来自 YAML）

- params: 5
- slots: options, label
- enums: WDStatusTone

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 状态选择, 库存状态, 状态切换, status selector
- combinesWith: WDListRow
- pageRegions: collection, list-row, collection-header

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
