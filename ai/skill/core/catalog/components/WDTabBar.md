<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDTabBar 语义卡

Component: `WDTabBar`
Spec: `docs/specs/02-advanced.md` (number 34)
Contract: `contracts-digest.json#WDTabBar` (source `contracts/WDTabBar.yaml`, sha256 `705fbb65bdd9f8114ead8e8d2d5bb050c6a0d19ee491769d7934671e2a3d5446`)

## 用途（来自正式规格 §1）

顶层导航。在互不隶属的几个主区域之间切换。

- **用**：2–5 个平级的主区域
- **不要用**：超过 5 个（需要重新做信息架构）；二级页面（用 `WDNavigationBar`）；页面内的视图切换（用 `WDSegmentedControl`）

## 扩展状态（来自登记）

- `WDTabActionSlot` · **proposed**：Tab 栏中间的动作位（0.2.0 候选）：点击不切页，语义是 button 不是 tab。设计规格已签发（源仓 docs/15-tabbar-accessory.md，不随包发布）；API 形态已定（WDTabBarAccessory 值类型 + WDTabBar 新增重载，D-2）；工作树已实现并通过两端门禁（iOS 412 / Android 248），**未随 0.1.1 发布**；真机读屏 / 视觉矩阵仍【未验证】；转正前不要自建。

登记见 `page-spec/extensions.json`；裁定见 `REFERENCES.md`「UI 扩展提案裁定」。**未实现前不要自建**，也不要把它当作已有能力。

## 来源追溯

- `docs/specs/02-advanced.md:1356,1358,1360,1361,1363,1365,1367,1371,1372,1373,1374,1375,1376,1377,1378,1379,1380,1382,1386,1387,1389,1393,1394,1395,1396,1398,1400,1401,1402,1403,1404,1405,1406,1407,1409,1411,1412,1413,1415,1419,1420,1421,1422,1423,1424,1426,1428,1429,1431,1432,1434,1436,1437,1438,1439,1440,1441,1442,1443`

## 设计者摘要

高度 58；距左右边缘 `space.5`（16）；距底部安全区 `space.3`（8）；图标 22；圆角 `radius.full`。

## 解剖（来自正式规格 §2）

- 悬浮玻璃胶囊 + 若干项目（图标 + 标签 + 选中标记）。（`docs/specs/02-advanced.md:1365`）

## 尺寸（来自正式规格 §3）

- 项=高度; 值=58（`docs/specs/02-advanced.md:1371`）
- 项=距左右边缘; 值=`space.5`（16）（`docs/specs/02-advanced.md:1372`）
- 项=距底部安全区; 值=`space.3`（8）（`docs/specs/02-advanced.md:1373`）
- 项=图标; 值=22（`docs/specs/02-advanced.md:1374`）
- 项=标签; 值=10 · 500（选中 600）（`docs/specs/02-advanced.md:1375`）
- 项=圆角; 值=`radius.full`（`radius.full` = 999）（`docs/specs/02-advanced.md:1376`）
- 项=项目数; 值=2–5（`docs/specs/02-advanced.md:1377`）
- 项=附属动作位圆; 值=44（`docs/specs/02-advanced.md:1378`）
- 项=附属动作位图标; 值=24（两端一致）（`docs/specs/02-advanced.md:1379`）
- 项=附属动作位列宽; 值=iOS 44 / Android 48（Android 为热区宽）（`docs/specs/02-advanced.md:1380`）

## 变体（来自正式规格 §4）

- 变体=iOS 悬浮胶囊; 说明=默认，浮在内容之上，带 `elevation.2`（`elevation.2` = 0 2 6 #0A3C640F ; 0 14 32 #0A3C6417）（`docs/specs/02-advanced.md:1386`）
- 变体=Android 全宽; 说明=贴底全宽，`surface.glass-strong`，选中项用胶囊底（`surface.glass-strong` = 浅 #FFFFFFDB / 深 #0C202CC7）（`docs/specs/02-advanced.md:1387`）

## 状态（来自正式规格 §5）

- 状态=未选; 视觉=图标与标签 `text.tertiary`; 动效=—（`docs/specs/02-advanced.md:1393`）
- 状态=选中; 视觉=图标与标签 `text.brand`，标签加粗，下方 4pt 圆点; 动效=200ms（`docs/specs/02-advanced.md:1394`）
- 状态=按下; 视觉=图标缩放 0.94; 动效=100ms（`docs/specs/02-advanced.md:1395`）
- 状态=带角标; 视觉=图标右上角计数徽标; 动效=—（`docs/specs/02-advanced.md:1396`）

## 布局（来自正式规格 §6）

- 浮在内容之上，内容底部需预留 58 + 8 + `space.5` = 82 的留白（`docs/specs/02-advanced.md:1400`）
- 项目等分，各占相同宽度（`docs/specs/02-advanced.md:1401`）
- 滚动时**可收缩为无标签的胶囊**，向上滚动立即展开（`docs/specs/02-advanced.md:1402`）
- **附属动作位**占据栏内**一个视觉格**（第 k 格，k = 左侧 Tab 数，0…n；缺省 n/2 向下取整）：Tab 仍是**单行**（指 Tab 行不拆成左右两组；标签行数按动态字体两行规则，见 `docs/15-tabbar-accessory.md` §7.6），动作位是**固定列**，其余 n 个 Tab 在剩余宽度里等分（不是 6 格等分）（`docs/specs/02-advanced.md:1403`）
- 动作位**叠加定位（overlay）到该间隔**、栏内垂直居中：不压缩胶囊、不改变栏高（**仅默认字号 + 单行标签**成立；AX3 / 两行时栏高可增长，见 `docs/15-tabbar-accessory.md` §7.6 / §12.4），也不把 Tab 视觉上拆成左右两组（`docs/specs/02-advanced.md:1404`）
- **第 k 槽位留 44（iOS）/ 48（Android）间隔**：槽位中心 = 左侧 k 个 Tab 的宽度 + 间隔的一半；动作位叠加在该间隔内，不改变 Tab 等分（该形态已在 iOS 语义容器原型验证，见 `docs/15-tabbar-accessory.md` §11.2）（`docs/specs/02-advanced.md:1405`）
- 槽位宽度：视觉圆 44（两端一致）；列宽 iOS 44 / Android 48（热区）。动作位不参与收缩：B15 收起/展开时位置、尺寸与圆底都不变（`docs/specs/02-advanced.md:1406`）
- 320 宽度下 5 Tab + 动作位仍满足每 Tab ≥ 44（iOS 余量 1.6pt）/ ≥ 48（Android 余量 4.8dp）；余量不足时不得截断标签或缩小热区（`docs/specs/02-advanced.md:1407`）

## 内容（来自正式规格 §7）

- 标签 ≤ 4 个汉字，用名词（"今天"、"家庭"）（`docs/specs/02-advanced.md:1411`）
- 不用图标代替标签（首次使用的用户认不出）（`docs/specs/02-advanced.md:1412`）
- 角标计数超 99 显示"99+"，为 0 时隐藏（`docs/specs/02-advanced.md:1413`）

## 交互（来自正式规格 §8）

- 操作=点击未选项; 结果=切换，重置该区域的导航栈（`docs/specs/02-advanced.md:1419`）
- 操作=点击已选项; 结果=该区域滚动到顶部（**不重置导航栈**）（`docs/specs/02-advanced.md:1420`）
- 操作=再次点击已选项且已在顶部; 结果=该区域滚动到顶部（无其他动作）（`docs/specs/02-advanced.md:1421`）
- 操作=左右滑动内容; 结果=若支持，与点击等效（`docs/specs/02-advanced.md:1422`）
- 操作=点击附属动作位; 结果=只执行调用方动作：**不切换页面**、不改变选中项、不重置导航栈、不滚动内容（`docs/specs/02-advanced.md:1423`）
- 操作=附属动作位（不可用）; 结果=**禁用而不是隐藏**：保留位置与可读性，读「<label>，不可用」，不触发动作（`docs/specs/02-advanced.md:1424`）

## 动效（来自正式规格 §9）

- 选中态 200ms 变色与字重过渡；收缩 / 展开 `motion.spring.gentle`；（`docs/specs/02-advanced.md:1428`）
- 切换区域时**不做横向滑动动画**（会让人以为是同一页面的分页）。（`docs/specs/02-advanced.md:1429`）
- 附属动作位：按下缩放 0.97 / 100ms；聚焦环 3pt / 32% / 160ms；减弱动态时取消缩放、改 150ms 亮度变化（不位移）。（`docs/specs/02-advanced.md:1431`）
- 动作位不参与收缩 / 展开动画，也不做“圆底放大成面板”的联动动画。（`docs/specs/02-advanced.md:1432`）

## 无障碍（来自正式规格 §10）

- 容器角色为 `tablist`，每项角色 `tab`（部分平台没有对应的 tab/tablist 语义角色，属已登记平台限制；见 `docs/15-tabbar-accessory.md` §3.1）（`docs/specs/02-advanced.md:1436`）
- 朗读"第 n 项，共 m 项"，选中项标注 `aria-selected`（`docs/specs/02-advanced.md:1437`）
- 触控热区：单项宽度足够，高度 58 已满足（`docs/specs/02-advanced.md:1438`）
- 选中态不依赖颜色：同时有圆点与字重变化（`docs/specs/02-advanced.md:1439`）
- 附属动作位与 tab 组是**同级**语义：胶囊容器下 = **一个 tab 组容器**（m 个 tab）+ **同级按钮**；动作位**不进** tab 组容器（`docs/specs/02-advanced.md:1440`）
- 动作位**不是 tab**：不计数（不读「第 n 项，共 m 项」）、不标选中；读「<label>，按钮」，禁用读「<label>，不可用」（`docs/specs/02-advanced.md:1441`）
- 读屏顺序 = tab 组（1…m）→ 动作位（与视觉中间位置不同）；键盘顺序仍按视觉序（`docs/specs/02-advanced.md:1442`）
- 动作位热区 iOS 44 / Android 48 宽 × 栏内高；聚焦环 3pt；关闭面板后焦点回到动作位；动作位 **label 必填**（2–6 字、动词短语，由调用方给；缺失即无名称按钮）（`docs/specs/02-advanced.md:1443`）

## 契约摘要（来自 YAML）

- params: 3
- slots: items, accessory
- enums: none

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 标签栏, 底部导航, 底部标签, tab bar
- combinesWith: none
- pageRegions: tab

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
