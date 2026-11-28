<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDSearchField 语义卡

Component: `WDSearchField`
Spec: `docs/specs/01-basic.md` (number 4)
Contract: `contracts-digest.json#WDSearchField` (source `contracts/WDSearchField.yaml`, sha256 `f7faf3335575a4bd67f309a41ce93f4d450225ddd8486e84ab1af1fe29c33198`)

## 用途（来自正式规格 §1）

在一个已知集合里查找。**搜索的对象是已知的，筛选的对象是未知的**——这是它和 Chip 的分界。

- **用**：在任务、成员、历史记录里按关键词查找
- **不要用**：几个固定选项之间切换（用 `WDSegmentedControl` 或 `WDChip`）；跳转到别的页面

## 来源追溯

- `docs/specs/01-basic.md:336,338,340,341,343,347,348,349,350,351,353,357,358,359,360,361,363,367,368,370,374,375,376,377,378,380,382,383,384,386,388,389,390,392,396,397,398,399,400,401,403,407,408,409,411,413,414,415,416,417`

## 设计者摘要

高度 **46**（与 `WDTextField` 一致，同一页面里两者高度必须相同）；水平内距 12；前导图标与输入区间距 `space.3` 8；容器与取消按钮间距 `space.4` 12；圆角 `radius.full`；必有 容器 / 前导图标 / 输入区。

## 解剖（来自正式规格 §2）

- 段=容器; 是否必有=必有; 说明=胶囊底，与输入框同高（`docs/specs/01-basic.md:347`）
- 段=前导图标; 是否必有=必有; 说明=搜索图标 `size.icon.md`，色 `text.tertiary`，位置固定不随状态变动（`size.icon.md` = 20；`text.tertiary` = 浅 #4C616D / 深 #839EB0）（`docs/specs/01-basic.md:348`）
- 段=输入区; 是否必有=必有; 说明=`type.body` 17（`type.body` = 17/22 · 400）（`docs/specs/01-basic.md:349`）
- 段=清除按钮; 是否必有=条件; 说明=有值时出现，清空内容但保持聚焦（`docs/specs/01-basic.md:350`）
- 段=取消按钮; 是否必有=条件; 说明=聚焦时出现在**容器外**右侧，不挤占容器内空间（`docs/specs/01-basic.md:351`）

## 尺寸（来自正式规格 §3）

- 项=高度; 值=**46**（与 `WDTextField` 一致，同一页面里两者高度必须相同）（`docs/specs/01-basic.md:357`）
- 项=圆角; 值=`radius.full`（`radius.full` = 999）（`docs/specs/01-basic.md:358`）
- 项=水平内距; 值=12（`docs/specs/01-basic.md:359`）
- 项=前导图标与输入区间距; 值=`space.3` 8（`space.3` = 8）（`docs/specs/01-basic.md:360`）
- 项=容器与取消按钮间距; 值=`space.4` 12（`space.4` = 12）（`docs/specs/01-basic.md:361`）

## 变体（来自正式规格 §4）

- 变体=标准; 说明=空态 → 有值 → 聚焦三态（`docs/specs/01-basic.md:367`）
- 变体=带取消; 说明=聚焦时展开取消按钮；不聚焦时不占位（`docs/specs/01-basic.md:368`）

## 状态（来自正式规格 §5）

- 状态=空态（未聚焦）; 视觉=容器底 `surface.card`，占位符 `text.tertiary`; 动效=—（`docs/specs/01-basic.md:374`）
- 状态=聚焦; 视觉=描边换 `text.brand` 1.5pt + 18% 光环；取消按钮展开; 动效=160ms（`docs/specs/01-basic.md:375`）
- 状态=有值; 视觉=右侧出现清除按钮; 动效=160ms 淡入（`docs/specs/01-basic.md:376`）
- 状态=无结果; 视觉=容器保持正常；下方换成 `WDEmptyState`; 动效=—（`docs/specs/01-basic.md:377`）
- 状态=禁用; 视觉=整体 40%; 动效=无（`docs/specs/01-basic.md:378`）

## 布局（来自正式规格 §6）

- 位于页头或列表上方，左右边距 `space.5`（16）（`docs/specs/01-basic.md:382`）
- 与下方内容的间距 `space.4`（12）（`docs/specs/01-basic.md:383`）
- 聚焦展开取消按钮时，**容器宽度收窄，不是整体右移**——列表内容位置保持不动（`docs/specs/01-basic.md:384`）

## 内容（来自正式规格 §7）

- 占位符写清搜索范围：「搜索任务或成员」，不要只写「搜索」（`docs/specs/01-basic.md:388`）
- 输入 1 个字符即可开始搜，不需要最少字符数（`docs/specs/01-basic.md:389`）
- 无结果文案要给出下一步：「没找到"储物间"，换个词试试」（`docs/specs/01-basic.md:390`）

## 交互（来自正式规格 §8）

- 操作=聚焦; 结果=键盘弹出，取消按钮展开（`docs/specs/01-basic.md:396`）
- 操作=输入; 结果=300ms 防抖后过滤，输入过程中不阻塞（`docs/specs/01-basic.md:397`）
- 操作=点击清除; 结果=清空内容，保持聚焦与取消按钮展开（`docs/specs/01-basic.md:398`）
- 操作=点击取消; 结果=清空内容、收起键盘、取消按钮收回（`docs/specs/01-basic.md:399`）
- 操作=回车; 结果=收起键盘，保留结果（`docs/specs/01-basic.md:400`）
- 操作=结果更新; 结果=通过 `aria-live` 播报「找到 3 项」（`docs/specs/01-basic.md:401`）

## 动效（来自正式规格 §9）

- 过渡=取消按钮展开; 令牌=`motion.duration.fast` 160ms，宽度与透明度同步（`docs/specs/01-basic.md:407`）
- 过渡=清除按钮出现; 令牌=`motion.duration.fast` 160ms 淡入（`docs/specs/01-basic.md:408`）
- 过渡=结果刷新; 令牌=不做整列表动画，避免输入时闪烁（`docs/specs/01-basic.md:409`）

## 无障碍（来自正式规格 §10）

- 角色为 `searchbox`，朗读文本包含搜索范围（`docs/specs/01-basic.md:413`）
- 清除按钮标签「清除搜索内容」，取消按钮标签「取消搜索」（`docs/specs/01-basic.md:414`）
- 结果数量变化用 `aria-live="polite"` 播报，**不要播报每次按键**（`docs/specs/01-basic.md:415`）
- 前导图标标记为装饰（`docs/specs/01-basic.md:416`）
- 触控热区 ≥ 44×44；输入字号 ≥ 16（`docs/specs/01-basic.md:417`）

## 契约摘要（来自 YAML）

- params: 7
- slots: placeholder, leadingIcon, label
- enums: none

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 搜索框, 查询输入, 搜索, filter input, search
- combinesWith: WDChip, WDSegmentedControl
- pageRegions: toolbar, collection-header

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
