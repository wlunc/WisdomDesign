<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDAvatar 语义卡

Component: `WDAvatar`
Spec: `docs/specs/01-basic.md` (number 12)
Contract: `contracts-digest.json#WDAvatar` (source `contracts/WDAvatar.yaml`, sha256 `28acd147633188be1f9a1b233f3129d1664ae9ec413f184496f1070b74e11866`)

## 用途（来自正式规格 §1）

代表一个人。在家庭协作场景里，头像是"这是谁的"最省空间的答案。

- **用**：成员标识、任务归属、评论作者
- **不要用**：代表团队或组织（用 Icon + 文字）；纯装饰

## 来源追溯

- `docs/specs/01-basic.md:1117,1119,1121,1122,1124,1126,1128,1132,1133,1134,1135,1136,1138,1142,1143,1144,1145,1147,1151,1152,1153,1155,1157,1158,1159,1161,1163,1164,1165,1167,1169,1173,1174,1175,1176,1178,1179,1180,1181,1182,1184,1188,1189,1190,1192,1194,1196,1198,1199,1200,1201`

## 设计者摘要

圆形底 + 内容（首字 / 图标 / 照片）+ 可选在线点。

## 解剖（来自正式规格 §2）

- 圆形底 + 内容（首字 / 图标 / 照片）+ 可选在线点。（`docs/specs/01-basic.md:1126`）

## 尺寸（来自正式规格 §3）

- 档=`xs`; 直径=`size.avatar.xs` 20; 首字号=9; 用在哪=堆叠溢出、紧凑行（`size.avatar.xs` = 20）（`docs/specs/01-basic.md:1132`）
- 档=`sm`; 直径=28; 首字号=11; 用在哪=列表行（`docs/specs/01-basic.md:1133`）
- 档=`md`; 直径=32; 首字号=12; 用在哪=列表行（默认）（`docs/specs/01-basic.md:1134`）
- 档=`lg`; 直径=40; 首字号=14; 用在哪=详情页（`docs/specs/01-basic.md:1135`）
- 档=`xl`; 直径=56; 首字号=18; 用在哪=成员资料、空状态（`docs/specs/01-basic.md:1136`）

## 变体（来自正式规格 §4）

- 变体=文字; 说明=取名字首字，底色按成员固定分配（四档之一，见 §7「四档配色」）（`docs/specs/01-basic.md:1142`）
- 变体=图标; 说明=无姓名时用 `person` 占位，底 `surface.tint` + 图标 `text.on-soft`（`surface.tint` = 浅 #D9E9F3 / 深 #123348；`text.on-soft` = 浅 #123F5C / 深 #B0D5DF）（`docs/specs/01-basic.md:1143`）
- 变体=照片; 说明=有头像时用照片，圆形裁切，**2pt 描边**（`size.avatar.ring`）与背景分隔（`size.avatar.ring` = 2）（`docs/specs/01-basic.md:1144`）
- 变体=在线; 说明=右下角 10×10 状态点，2pt 描边，描边色 = 宿主底色（`docs/specs/01-basic.md:1145`）

## 状态（来自正式规格 §5）

- 状态=在线; 视觉=状态点 `status.success`（`docs/specs/01-basic.md:1151`）
- 状态=离线; 视觉=无状态点（**不用灰色点**，避免和在线点混淆）（`docs/specs/01-basic.md:1152`）
- 状态=已停用成员; 视觉=头像整体 50% 并去饱和（四档底同时受影响，仍保留身份识别）（`docs/specs/01-basic.md:1153`）

## 布局（来自正式规格 §6）

- 与右侧文字间距 `space.4`（12）（`docs/specs/01-basic.md:1157`）
- 列表行内头像与行边缘间距 `space.5`（16）（`docs/specs/01-basic.md:1158`）
- 头像永远垂直居中于所在行（`docs/specs/01-basic.md:1159`）

## 内容（来自正式规格 §7）

- 首字取名字第一个字符；英文名取首字母大写（`docs/specs/01-basic.md:1163`）
- **同一个人的配色在任何页面都必须一致**——按成员 ID 固定，不按出现顺序分配（`docs/specs/01-basic.md:1164`）
- 照片缺失时不显示破图，退回文字头像（`docs/specs/01-basic.md:1165`）
- #### 四档配色（A-11 定稿 2026-11-21）（`docs/specs/01-basic.md:1167`）
- 四档是**一条单调递减的明度阶梯**，不是四个随手挑的颜色；首字色按档配对（每档一对 `fill` / `ink`）。（`docs/specs/01-basic.md:1169`）
- 档=1; 浅色 fill=`#B0D5DF`; 浅色 ink=`#0A1B24`; 深色 fill=`#97CBD8`; 深色 ink=`#0A1B24`（`docs/specs/01-basic.md:1173`）
- 档=2; 浅色 fill=`#7EC4CF`; 浅色 ink=`#0A1B24`; 深色 fill=`#6BBBC7`; 深色 ink=`#0A1B24`（`docs/specs/01-basic.md:1174`）
- 档=3; 浅色 fill=`#1A7BA3`; 浅色 ink=`#FFFFFF`; 深色 fill=`#4193B4`; 深色 ink=`#0A1B24`（`docs/specs/01-basic.md:1175`）
- 档=4; 浅色 fill=`#065279`; 浅色 ink=`#FFFFFF`; 深色 fill=`#356997`; 深色 ink=`#FFFFFF`（`docs/specs/01-basic.md:1176`）
- 每档首字对比度 **≥ 4.5:1**（最低 4.77:1），生成器 `assertMemberTones()` 逐档断言；（`docs/specs/01-basic.md:1178`）
- 相邻两档相对亮度差 **≥ 0.05**（四档必须肉眼可分），同由生成器断言；（`docs/specs/01-basic.md:1179`）
- **分配 = `FNV1a32(memberID) mod 4`**（成员 ID 的 UTF-8 字节做 FNV-1a，取 mod 4）。不用数组下标、不用出现顺序；**允许撞色**；（`docs/specs/01-basic.md:1180`）
- 四色刻意**不进 `semantic`**（U12 槽位冻结在 32），落在令牌 `member.{light,dark}.tone-N`；（`docs/specs/01-basic.md:1181`）
- 完整推导（含取样 fixture 与深色档抬亮理由）见 `../14-member-tones-media-tooltip.md` §1。（`docs/specs/01-basic.md:1182`）

## 交互（来自正式规格 §8）

- 操作=点击（成员资料入口）; 结果=打开该成员的资料页（`docs/specs/01-basic.md:1188`）
- 操作=点击（仅标识）; 结果=不响应，无按下反馈（`docs/specs/01-basic.md:1189`）
- 操作=长按; 结果=显示成员名提示（仅紧凑列表里姓名被隐藏时）（`docs/specs/01-basic.md:1190`）

## 动效（来自正式规格 §9）

- 头像不做动画。照片加载完成用 160ms 淡入（不用缩放，避免列表滚动时抖动）。（`docs/specs/01-basic.md:1194`）

## 无障碍（来自正式规格 §10）

- 朗读成员名，如"妈妈"；不朗读"头像"或首字（`docs/specs/01-basic.md:1198`）
- 首字 / 图标标记为装饰（`docs/specs/01-basic.md:1199`）
- 在线状态并入朗读："妈妈，在线"（`docs/specs/01-basic.md:1200`）
- 触控热区 ≥ 44×44（`sm` 及以下需向外扩热区）（`docs/specs/01-basic.md:1201`）

## 契约摘要（来自 YAML）

- params: 5
- slots: icon, label
- enums: WDAvatarSize, WDMemberTone

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 头像, 成员头像, 用户头像, avatar
- combinesWith: none
- pageRegions: collection-item, toolbar, card-header

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
