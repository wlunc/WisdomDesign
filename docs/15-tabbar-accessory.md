# 15 · Tab 栏附属动作（Tab Bar Accessory）—— 设计师规格

> 回复：`SkillFeedback/wisdom-ui-extension-proposals.md` **提案 2 · `WDTabActionSlot`** 与 `SkillFeedback/wisdom-ui-extension-proposals-review.md` **§3**
> 状态：**设计规格 v0.1（2026-11-29）**。**未实现、未进契约、未改公开 API、未编译**；`WDTabActionSlot` 在 `ai/skill/page-spec/extensions.json` 里**仍保持 `proposed`**（本文件不改登记）。
> 事实基线：iOS 当前工作树的 `iOS/Sources/WisdomUI/Components/Composites/WDTabBar/WDTabBar.swift`（220 行）、Android `WDTabBar.kt`（98 行）、设计 34（`docs/specs/02-advanced.md` #34）、`contracts/WDTabBar.yaml`。源码事实给 `文件:行`；设计口径给「设计 34 §n」。
> 范围：Tab 栏内的**附属动作位**。不含提案 3（时间线）/ 提案 4（图标选择），也不修 Tab 栏的既有欠账（Android 材质漂移、按下态、平台 trait 等）。
> 令牌纪律：本文只写令牌名；数值以 `node ai/skill/runtime/resolve-token.js --path <token>` 的解析结果为准（本文引用的令牌已逐一解析，复算见 §19）。

---

## 0. 一句话

把动作位设计成 **Tab 栏里的一个 44 实心品牌圆图标按钮**：它明确回答“我要记一下”，不回答“我在哪”；在无障碍树里它是 **tablist 的 sibling**，不计入「第 n 项，共 m 项」，视觉上**永不选中**，B15 收缩时**原样保留**。

本期只交付“怎么做才对”的设计判断，不交付实现：

| 项 | 本期状态 |
| --- | --- |
| 实现 | **无**。`WDTabBar` 仍只有 `items` + `selection`，iOS / Android 源码未改 |
| 契约 | **未进**。`contracts/WDTabBar.yaml` 仍是 2 个参数、`slots: [items]` |
| 公开 API | **未改**。不新增 `init` / 参数 / 类型，不追加默认参数 |
| 编译与验证 | **未编译**。本轮没有 `xcodebuild` / `gradle`，没有单测、快照、真机或读屏实测 |
| 扩展登记 | `WDTabActionSlot` **仍为 proposed**；本文件不把它改成 accepted |
| 生成物 | catalog 卡 / API 卡 / Page Spec 均未改；本文件**不在 skill 包内**，不会被提取器自动收录 |
| 文件 | 只新增本文件：`wisdomdesign/docs/15-tabbar-accessory.md` |

---

## 1. 结论先行

| # | 问题 | 结论 |
| --- | --- | --- |
| **C1** | 动作位的视觉身份是什么？ | **品牌实心圆图标按钮**：44 圆、实底 `text.brand`、24 图标（浅色 `text.on-dark` / 深色 `text.on-light-primary`），沿用 `WDIconButton.filled / .md / .circle` 的口径；**无可见文字、无选中圆点、无角标、无阴影、无 loading** |
| **C2** | 它看起来还像 Tab 吗？ | **不像**。Tab = 图标 + 标签 + 选中圆点（透明底）；动作位 = 实心圆 + 大一号图标 + 无标签。**去掉颜色也能区分**（形状/底座/标签三处不同） |
| **C3** | 放在哪里？ | 由 `slotIndex`（**动作位左侧的 Tab 数**，0…n）决定；默认 `floor(n / 2)`。4 个 Tab 时 = 第 3 格（HOH 的 5 格用例，**数学上正中**）；5 个 Tab 时 = 6 格中的第 3 格 |
| **C4** | 宽度怎么分？ | **Tab 仍等分剩余宽度**；动作位是固定列：iOS **44** / Android **48**（热区列宽）。**不是 6 格等分** |
| **C5** | 5 个 Tab + 动作位放得下吗？ | 放得下。320 宽时 iOS 每 Tab **45.6**（≥44）、Android **52.8**（≥48）。**320 是支持下限**；低于 iOS 312 / Android 296 不属验收矩阵 |
| **C6** | 动作位有可见文字或角标吗？ | **都没有**。加文字会退回“伪 Tab”并吃掉宽度；角标会把它重新变成“有未读的目的地”。读屏标签必填（调用方给） |
| **C7** | 它会被“选中”吗？ | **永不**。没有 selected / 持久按下 / “已打开”高亮；面板打开期间也不加任何选中态 |
| **C8** | B15 收缩时怎么变？ | **不变**：圆底与图标保留、不位移、不缩放、不淡出；只沿用现状把 Tab 标签行压到 0。栏高不变，**不新增 init 参数 / 环境键** |
| **C9** | 读屏怎么读？ | 「<label>，按钮」；禁用时「<label>，不可用」。**不读“已选中”**，**不计入「第 n 项，共 m 项」**（m = Tab 数），角色不是 tab |
| **C10** | 语义容器层级？ | 胶囊容器下**两个 sibling**：tab 组容器（tablist 的近似）+ 动作位按钮。动作位**不在** tab 组内。读屏顺序 = **Tab 组 → 动作位**（与视觉中间位置不同，见 §11.4） |
| **C11** | 两端一样吗？ | **语义 + 动作位视觉身份两端一致**；容器形态随平台（iOS 悬浮胶囊 / Android 贴底全宽），动作位列宽 44 / 48。建议按 U/F 拆分，但**本文不新增 U/F 编号** |
| **C12** | 现在能直接做吗？ | **不能**。未实现、未进契约、未改公开 API、未编译；扩展登记仍 proposed；未来 API 形态见 §15 的决策标准（本文不替契约拍板） |
| **C13** | 谁最该先看哪一节？ | 交互/无障碍：§11、§12；视觉：§5–§7；契约：§15；验收：§16；未决：§17–§18 |

---

## 2. 评审点名的问题 → 回答索引

评审 §3.3 要求下一份规格覆盖 **6 项**（视觉身份 / 位置 / 宽度 / B15 收缩 / 读屏容器 / 跨端差异）。逐条回答：

| # | 评审点名的问题 | 本文回答 | 状态 |
| --- | --- | --- | --- |
| Q1 | 视觉身份：动作位不能与 Tab 同样式且永不选中 | §5（C1/C2/C7） | **设计已定**；视觉证据为纸面，未截图验证 |
| Q2 | 位置：放哪、默认哪、能不能多放 | §6（C3） | **设计已定**；非默认位未验证 |
| Q3 | 宽度：5 个 Tab + 动作位是等分还是固定；动作位有没有文字 | §7、§14（C4/C5/C6） | **设计已定**；宽度为纸面计算 |
| Q4 | B15 收缩叠加：收缩时动作位怎么呈现 | §12（C8） | **设计已定**；真机未验证 |
| Q5 | 读屏容器：动作位必须是 tablist 的 sibling、不计数 | §11（C9/C10） | **设计已定**；iOS 平台限制已登记 |
| Q6 | 跨端：iOS 独有还是两端都有对应语义 | §13（C11） | **建议 U/F 拆分**；编号与登记待契约 owner |
| — | 评审 §3.2(2)(3)：闭包 Equatable、两个 optional 的非法状态 | §15.5 的“任何形态都必须满足”硬约束 | **契约范围**；本文只给约束，不写签名 |

评审 §3.2 的其余三条（(1) 容器、(4) 视觉、(5) 宽度/收缩、(6) 跨端）分别落到 §11、§5、§7 + §12、§13。

---

## 3. 事实基线（先复核，再设计）

### 3.1 iOS 现状（源码，2026-11-29 读取）

| # | 事实 | 证据 |
| --- | --- | --- |
| F1 | `WDTabBarItem` = `id / icon / label / badge`；`items` 2–5 项，越界只在 debug `assert` | `WDTabBar.swift:4-21`、`:79-83`、`:189-191` |
| F2 | `init(items:selection:)` **只有两个参数**，没有动作位 | `:50-53`；`contracts/WDTabBar.yaml:8-14` |
| F3 | 每个 item 都是 `Button`：点击改 `selection` + 触觉；点已选项不执行任何 action | `:91-95` |
| F4 | 容器是 `.accessibilityElement(children: .contain)`；每项挂 `.accessibilityLabel`、`.isSelected`、角标值 | `:77`、`:124-128` |
| F5 | **没有** `tab` / `tablist` trait（SwiftUI 无对应 trait，已登记平台限制） | `:37-38` 注释；`iOS/docs/M5-EXIT-REPORT.md` |
| F6 | B15：只读 `wdScrollOffsetY`；向下滚 > **17** 收起标签行，向上滚立即展开；**不新增 init** | `:32-35`、`:173-176`、`:178-180`、`:202` |
| F7 | 收起只压标签行（`maxHeight: 0` + `clipped`）；`minHeight` 与 `maxHeight` 都是 56 ⇒ **胶囊视觉高度不变** | `:63`、`:70-72`、`:110-113`、`:204` |
| F8 | 栏高 = 令牌 **56**（设计 58，2pt 已登记）；图标 **20**（设计 22，2pt 已登记）；标签 caption2 11（设计 10） | `:26-28`、`:63`、`:98`、`:105-109`；`WDSize.tabbarHeight` |
| F9 | 外边距 16（`space.5`）、内边距 8（`space.3`）、距底 8（`space.3`） | `:62`、`:74-75` |
| F10 | 选中标记 = `text.brand` 图标 + 加粗标签 + 4pt 圆点；**没有实心底** | `:108-116` |

### 3.2 Android 现状（源码，2026-11-29 读取）

| # | 事实 | 证据 |
| --- | --- | --- |
| F11 | 贴底全宽、高 56、内距 4（`space.2`）、`surface.card-solid` 底、圆角 `radius.lg`；每项 `weight(1f)` + `wdTouchTarget` + `Role.Tab` + `selected` + `contentDescription` | `WDTabBar.kt:52-96` |
| F12 | **没有**动作位、**没有**滚动收缩；角标字段存在但**未渲染**；选中项只有**文字变色**（图标未随选中着色），**没有**设计 34 §4 写的“选中项胶囊底” | `WDTabBar.kt:40-45`、`:73-95` |

### 3.3 设计 / 契约 / 登记 / 卡

| # | 事实 | 证据 |
| --- | --- | --- |
| F13 | 设计 34：2–5 项等分、标签 ≤4 字、滚动可收缩、容器角色 tablist、跨端形态见 §11 | `docs/specs/02-advanced.md` #34 §3–§11 |
| F14 | 契约：`WDTabBar` 只有 `items` / `selection` 两个参数，无枚举 | `contracts/WDTabBar.yaml` |
| F15 | 扩展登记：`WDTabActionSlot` = `proposed`，`basedOn: WDIconButton`，`reviewRef` 指 REFERENCES 的「UI 扩展提案裁定（截至 2026-11-29）」 | `ai/skill/page-spec/extensions.json:29-46`、`ai/skill/REFERENCES.md:55` |
| F16 | 当前 catalog 卡**已含** §6 布局 / §8 交互 / §9 动效（评审时 v1.0.0 卡缺行为段）；§11 仍不在卡内，由平台卡承载 | `ai/skill/core/catalog/components/WDTabBar.md` |
| F17 | `WDIconButton.filled` 用 **`text.brand` 实底** + `text.on-dark`（浅）/ `text.on-light-primary`（深）图标；**故意不用渐变**，因为“设计 02 的 gradient.mid + 白在浅端仅 2.51:1，不达 3:1” | `WDIconButton.swift:34-35`、`:139-143`、`:152`、`:168` |
| F18 | `WDIconButton` md：视觉 44（`size.control.md`）、热区 44、按下 0.97、禁用 40%、聚焦环 3pt/32% | `WDIconButton.swift:31-32`、`:188-193`、`:205-208`、`:236-241`、`:122-123` |

### 3.4 设计 34 与实现的已登记差异（不动，只作为底座）

| 项 | 设计 34 | 当前实现 | 处理 |
| --- | --- | --- | --- |
| 栏高 | 58 | **56**（令牌 `size.tabbar-height`） | 已登记 2pt 差；动作位按 56 设计 |
| 图标 | 22 | **20**（`size.icon.md`） | 已登记 2pt 差；动作位用 24（`size.icon.lg`）以形成身份差 |
| 标签 | 10 · 500 | caption2 11 / 13，500（选中 600） | 既有口径；不在本文改 |
| 按下 | 图标缩放 0.94 / 100ms | **未见**按下态实现 | 既有缺口；动作位按 `WDIconButton` 的 0.97 口径 |
| 选中 | 颜色 + 字重 + 4pt 圆点 | 一致 | — |
| 角色 | tablist / tab | `.contain` + `.isSelected`，**无 tab trait** | 平台限制（F5） |
| Android 选中 | 选中项胶囊底 | 只有文字/图标变色 | 既有漂移；不在本文修 |
| Android 材质 | `surface.glass-strong` | `surface.card-solid` | 既有漂移；不在本文修 |

### 3.5 三条既有偏差（本文明确不修，避免被误读为“本规格的新结论”）

1. **Tab 项按下态**：设计 34 §5 写 0.94 / 100ms，现实现没有。动作位改用 `WDIconButton` 的 0.97，不代 Tab 项补按下态。
2. **Android 选中标记/材质/角标**：设计 34 §4 与源码不一致（§3.4 末三行），属既有欠账。
3. **`WDFAB` 的浅色对比度**：FAB 用 `gradient.fill` + `text.on-dark`，浅色端图形对比 **1.73:1**（纸面实算）。本规格**不复刻**这一组合；FAB 自身是否修，另案登记。

---

## 4. 方案对比（含被否决方案）

| 方案 | 形态 | 判断 | 理由 |
| --- | --- | --- | --- |
| **A** | **品牌实心圆图标按钮**（44 圆、实底 `text.brand`、24 图标、无标签） | **采用** | 与 Tab 形状不同；`WDIconButton.filled` 已有现成口径与对比度账目；热区 = 视觉；不新增令牌 |
| B | 与 Tab 同样式（图标 + 标签），只是永不选中 | 否决 | 正是评审说的“视觉继续骗人”：用户会问“它为什么不选中” |
| C | 只用品牌色图标、不加底座 | 否决 | 与**选中 Tab** 同形（选中 Tab 就是 `text.brand` 图标 + 加粗标签），只剩文字差异 |
| D | 渐变填充圆（FAB 口径） | 否决 | 浅色端白图标在 `gradient.fill` 上 **1.73–2.21:1**，不到图形 3:1；`WDIconButton` 已因同类问题（2.51:1）改实底 |
| E | 40 小圆 / 48 大圆 | 否决为默认 | 40 无对应令牌槽、44 正好是 `size.control.md` 且 = iOS 热区；48 会把列宽推到 Android 尺寸，破坏“视觉 44 两端一致” |
| F | `WDFAB` 浮在 Tab 栏上方 | 否决 | HOH 已实测会压住列表行尾的「＋/−」操作区；还会多一层阴影/玻璃与关闭归还成本 |
| G | 独立一行“动作条”或 Tab 栏尾部第 6 格 | 否决为本期形态 | 独立一行割裂胶囊、拿不到 B15 联动；尾部第 6 格与 HOH 的“中间动作位”不符 |
| H | 长按 / 双击第 3 个 Tab 触发 | 否决 | 无可发现入口；与“点击已选中 Tab 回顶”冲突；读屏无对应手势 |
| I | 改 `selection` 的“伪 Tab”（点了不改页） | 否决 | 原缺陷本身：读屏报“已选中的 tab 却没反应” |
| J | 调用方在 Tab 栏外自叠按钮 | 否决 | 拿不到玻璃材质 / B15 联动，热区与视觉会错位（提案 §3.5 已列） |

### 4.1 为什么是 A（四条理由，按权重）

1. **语义正确优先**：A 是 button，不是 tab；它与 tab 组的差异是**物种差异**，不是“少一个选中态”。
2. **对比度可算**：实底 `text.brand` 与两种图标色的组合全部 ≥ 3:1（甚至 ≥ 4.5:1），见 §5.3；渐变方案在浅色端过不了。
3. **可复用**：`WDIconButton.filled / .md / .circle` 已有按下、禁用、聚焦环、热区口径；扩展登记 `basedOn: WDIconButton` 与之一致。
4. **不动既有结构**：44 圆 + 44 列不改栏高、不改 Tab 等分、不动 B15；未来无论走哪种 API 形态，这套视觉都可原样搬。

---

## 5. 视觉身份

### 5.1 解剖

```text
胶囊（surface.glass-strong / 深色 surface.card-solid + border.hairline + elevation.2）
├─ Tab 组：n 个等分单元（图标 20 + 标签 + 选中圆点）      ← tablist 近似
└─ 动作位：固定列（iOS 44 / Android 48）
             └─ 44 实心圆（text.brand）+ 24 图标（text.on-dark / text.on-light-primary）
```

HOH 用例（4 个 Tab + 1 个动作位 = 5 格）：

```text
┌─ 胶囊 ────────────────────────────────────────────┐
│  首页     库存     (记一下)     方案     采购       │
│   ▣        ▣          ●          ▣        ▣        │
│  Tab       Tab       动作位      Tab      Tab       │
└───────────────────────────────────────────────────┘
   Tab 等分剩余宽度；动作位 44/48 固定列，无文字
```

### 5.2 视觉口径

| 项 | 值 | 令牌 / 依据 |
| --- | --- | --- |
| 动作位视觉直径 | **44** | `size.control.md`（与 `WDIconButton` md 同值） |
| 圆底填充 | **`text.brand` 实底** | 沿用 `WDIconButton.filled`（F17）；浅色为品牌蓝，深色为浅青 |
| 图标 | **24** | `size.icon.lg`（`WDIconButton` md 的图标档）；**两端钉死 24** |
| 图标色（浅色） | **`text.on-dark`** | 白；对 `text.brand` 实底 4.86:1 |
| 图标色（深色） | **`text.on-light-primary`** | 深色墨；对深色端 `text.brand` 8.94:1 |
| 形状 | **圆形**（`radius.full`） | 与 Tab 的“无底座”形成物种差 |
| 阴影 | **无** | 不叠 `elevation.brand`；理由见 §5.5 |
| 可见文字 | **无** | L-B：库内零文案；读屏标签由调用方给 |
| 角标 | **无** | 见 §5.5 |
| 选中圆点 | **无** | 动作位永不选中 |
| 视觉热区 | **44 × 栏内高**（iOS）/ **48 × 栏内高**（Android） | `size.touch-target-min-ios/android`；列宽 = 热区宽 |

> 为什么图标钉 24 而不是沿用各端 `WDIconButton` 的档位：iOS `WDIconButton.md` 图标是 24（`WDIconSize.lg`），Android 是 20（`WDIconSize.Md`），这是既有漂移。动作位要求两端**视觉一致**，所以显式钉 24；该漂移不在本文修。

### 5.3 对比度实算（纸面，WCAG 2.1 相对亮度 + sRGB alpha 合成，与 `docs/14` §1.2 同法）

| 组合 | 令牌 | 比值 | 门槛 | 结论 |
| --- | --- | --- | --- | --- |
| 浅色图标 on 圆底 | `text.on-dark` on `text.brand` | **4.86:1** | 图形 3:1（文字 4.5） | ✅ |
| 深色图标 on 圆底 | `text.on-light-primary` on `text.brand` | **8.94:1** | 同上 | ✅ |
| 圆底 vs 浅色栏（最不利：`surface.glass-strong` 叠最深内容） | `text.brand` vs 合成色 | **≥ 3.5:1** | 控件边界 3:1 | ✅ |
| 圆底 vs 深色栏（O-13 不透明 `surface.card-solid`） | `text.brand` vs `surface.card-solid` | **8.41:1** | 3:1 | ✅ |
| 圆底 vs 深色玻璃（若采用 `surface.glass-strong`，最不利叠白） | `text.brand` vs 合成色 | **≥ 4.1:1** | 3:1 | ✅ |
| 聚焦光环 | `state.focus.ring-width` 3 / `state.focus.ring-alpha` 32 | — | 对相邻色 3:1 | **【未验证】**（沿用系统光环，未实测） |
| 禁用 | `state.disabled.alpha` 40 | — | 不适用（可辨识即可） | ✅（不适用） |

**取色方法**：浅色端按 06 §5.2 规则 6，取“玻璃最不利合成”，即 `surface.glass-strong` 叠最深内容（以深色 `bg.canvas` 作最不利代理，并核算纯黑）；深色端以 O-13 的不透明 `surface.card-solid` 为准，另核算“若用深色玻璃叠白”。所有令牌值由 `resolve-token.js` 解析，复算命令见 §19。

### 5.4 为什么不是渐变圆（与 FAB 口径的区别）

- `WDIconButton` 的 doc 已写：**“设计 02 的 `gradient.mid` + 白在浅端仅 2.51:1，不达 3:1”**，所以 `filled` 改成实底（F17）。
- 若动作位照 `WDFAB` 用 `gradient.fill` + `text.on-dark`：浅色端白图标在渐变两端只有 **1.73 / 2.21:1**，同样不到图形 3:1。
- 用深色 `text.on-fill` 深墨虽能过图标 3:1（浅色端 6.92 / 5.40），但深色端 `text.on-fill` 在渐变起点只有 **4.07:1**（`REFERENCES.md` 已登记），且“深墨图标 + 柔和渐变”与 `WDIconButton.filled` 的实底语言分裂。**不采用。**

### 5.5 五条“不做”

| 不做 | 理由 |
| --- | --- |
| **不加可见文字** | 6 格布局下写不下；写了就像 Tab；文字会把 “永不选中” 的视觉谎言换个地方重演。识别由图标语义 + 打开后的面板标题承担 |
| **不加角标** | 角标是“目的地的未读数”语言；动作位不是目的地。加了会立刻被读成“第 6 个 Tab 有未读” |
| **不做选中/按下持久态** | 动作是瞬时的；没有 selected，也没有“已打开”高亮。面板打开期间由面板承担视觉状态 |
| **不加阴影** | 实底对栏的边界对比已 ≥ 3.5:1；再叠 `elevation.brand` 只会在玻璃栏里多一层阴影（效果配额与 B19 裁切教训都不划算） |
| **不做 loading** | 动作只负责“打开面板/立即动作”，不是异步提交；转圈会把它变成按钮形态的进度条，且 44 圆里放 spinner 尺寸不足 |

---

## 6. 位置

### 6.1 `slotIndex` 的语义

`slotIndex` = **动作位左侧的 Tab 数**（插入边界，0-based，取值 0…n）。它不是“视觉格序号”，也不是“第几个 Tab”。

- `0` = 动作位在最前；`n` = 在最后；`k` = 左 k 个 Tab、右 n−k 个 Tab。
- **RTL 下仍按逻辑顺序**（leading → trailing）计数；镜像由布局方向负责，不把 `slotIndex` 的解释翻过来。
- 有效域 0…n；越界 = 调用方错误，**渲染必须夹取到 0…n**（不崩溃、不静默产生第二个动作位）。实现用 assert 还是 clamp 由平台定，但落位必须确定。

### 6.2 默认值与各 n 的落位

默认 `slotIndex = floor(n / 2)`：

| Tab 数 n | 默认 slotIndex | 视觉落位（左→右） | 说明 |
| --- | --- | --- | --- |
| 2 | 1 | T **A** T | 正中 |
| 3 | 1 | T **A** T T | 第 2 格（左右各 1/2 个 Tab 的差） |
| 4 | 2 | T T **A** T T | **正中；HOH 的 5 格第 3 格** |
| 5 | 2 | T T **A** T T T | 6 格中的第 3 格（左 2 右 3，最接近中心） |

> 4 个 Tab + 动作位时，动作位中心与胶囊内容区中心**数学上重合**（内容宽 `W−48`，两侧各 2 个等分 Tab）。这也是默认值取 `floor(n/2)` 的原因：HOH 的 5 格用例不需要手动指定 index。

### 6.3 位置约束

1. **最多一个**动作位。两个动作位 = 把 Tab 栏变成 Toolbar，语义与视觉都崩。
2. **Tab 数仍 2–5**。动作位**不计入**这个上限，也不计入「第 n 项，共 m 项」的 m。
3. **动作位必须是全局的**：不得随选中 Tab 改变图标、文案、启用态或位置。若某动作只在某个区域成立，它属于 Toolbar，不属于 Tab 栏。
4. **允许边缘位（0 或 n）**，但**只验收默认中间位**；边缘位属于【未验证】矩阵（见 §17 Q3）。
5. **动作位依附于 Tab 栏**：不允许“只有动作位、没有 Tab”的形态。

### 6.4 HOH 用例落位

| 视觉格 | 内容 | 角色 | 点击结果 |
| --- | --- | --- | --- |
| 1 | 首页 | tab | 切到首页 |
| 2 | 库存 | tab | 切到库存 |
| 3 | **记一下** | **动作位（button）** | **只打开输入面板；`selection` 不变** |
| 4 | 方案 | tab | 切到方案 |
| 5 | 采购 | tab | 切到采购 |

对应参数：`items.count = 4`、`slotIndex = 2`（左侧 2 个 Tab）、视觉 5 格；读屏计数 m = **4**，动作位不在其中。

---

## 7. 尺寸与宽度

### 7.1 尺寸表

| 项 | iOS | Android | 令牌 / 说明 |
| --- | --- | --- | --- |
| 动作位列宽（热区宽） | **44** | **48** | `size.touch-target-min-ios / -android` |
| 视觉圆直径 | **44** | **44** | `size.control.md`；两端一致 |
| 圆底左右余量 | 0（列 = 圆） | 2（(48−44)/2） | Android 由 `wdTouchTarget` 补宽 |
| 图标 | **24** | **24** | `size.icon.lg`；两端钉死 |
| 圆底垂直位置 | 栏内垂直居中 | 同左 | 56 高时上下各 6 |
| 栏高 | 56（设计 58，已登记） | 56 | `size.tabbar-height` |
| 胶囊内边距 | 8 | 4 | `space.3` / `space.2`（现状） |
| 胶囊外边距（左右 / 底） | 16 / 8 | 0 / 0（全宽） | `space.5` / `space.3` |
| 圆角 | `radius.full` | `radius.full` | 圆 |
| 阴影 | 无 | 无 | §5.5 |
| 内容底部预留 | ≥ 82（设计 34 §6） | 沿用全宽栏 | 动作位不增加该值 |

### 7.2 宽度公式

```text
iOS：  内容宽 = W − 2×space.5 − 2×space.3 = W − 48
       每个 Tab 宽 = (内容宽 − 44) / n
Android：内容宽 = W − 2×space.2 = W − 8
       每个 Tab 宽 = (内容宽 − 48) / n
```

**硬规则**：动作位是固定列，Tab 在**剩余宽度里等分**；左右两组 Tab 不因被动作位分开而出现两套宽度。实现可用“左组按 k 份、右组按 n−k 份”分宽，或自定义 Layout，但结果必须等于上式。

### 7.3 宽度矩阵（单位 pt/dp；动作位列宽按各端）

| 宽度 | iOS 5 Tab | iOS 4 Tab | Android 5 Tab | Android 4 Tab |
| --- | --- | --- | --- | --- |
| **320** | **45.6** | **57.0** | **52.8** | **66.0** |
| 360 | 53.6 | 67.0 | 60.8 | 76.0 |
| 375 | 56.6 | 70.8 | 63.8 | 79.8 |
| 390 | 59.6 | 74.5 | 66.8 | 83.5 |
| 414 | 64.4 | 80.5 | 71.6 | 89.5 |

### 7.4 最小 Tab 宽与 320 行为

- **最小 Tab 宽 = 本端触控下限**：iOS 44 / Android 48。
- 5 个 Tab + 动作位时的**理论下限**：iOS `48 + 44 + 5×44 = 312`；Android `8 + 48 + 5×48 = 296`。
- **本规格的验收下限 = 320**（Compact 最小宽度；iPad 分屏也能到 320）。320 时两端都过线（45.6 ≥ 44；52.8 ≥ 48）。
- **低于 320**：不属本规格验收矩阵。调用方必须减到 ≤4 个 Tab，或移除动作位；**不允许**靠截断标签、缩小热区或叠字硬塞。
- 320 时 iOS 4 字标签（caption2，11pt）纸面宽约 44，单行可放进 45.6 的 Tab；两行是兜底。此结论**【未验证】**（真机字宽/字距未测）。

### 7.5 栏高、留白与更宽屏

- 动作位不增加栏高：44 圆在 56 栏内垂直居中（上下各 6）；设计 58 时上下各 7。
- 内容底部预留沿用设计 34 §6 的 **82**（58 + 8 + 16）；动作位不改变。
- **iPad / Regular 宽度**：设计 34 没有定义 Tab 栏的最大宽/居中规则，本文**不发明**；动作位列宽不变（44/48），Tab 变宽。列入 §17 Q4。
- 横屏/分屏：沿用 09 §5；Tab 栏不因横屏改形态（设计 34 未给）。

### 7.6 动态字体（AX3 / fontScale 1.3）

- 动作位**没有可见文字**：图标锁死 24、圆锁死 44（06 §4.2“图标锁死”）。
- Tab 标签按 06 §4.3-4 降级：允许 2 行，超过则只留图标 + 无障碍标签；动作位不受影响。
- 栏高可随标签行盒增长；圆底始终在栏内垂直居中，不跟随文字基线。
- 动作位不得因为字号放大而换行、缩放或改变热区。

### 7.7 热区 ≠ 视觉

- iOS：视觉 44 = 热区 44 宽 × 栏内高；Android：视觉 44、热区 48 宽（列宽）。
- 热区不得侵入相邻 Tab 的点击区域（Android 的 2dp 余量在列内消化，不越界）。
- 热区高度 = 栏内高（≥56），不需要额外扩展。

---

## 8. 状态

| 状态 | 视觉 | 动效 | 其他 |
| --- | --- | --- | --- |
| **默认（可用）** | 44 实心圆 `text.brand` + 24 图标（浅 `text.on-dark` / 深 `text.on-light-primary`）；无文字/角标/选中点 | — | 可聚焦、可激活 |
| **按下** | 整体缩放 **0.97** | 100ms（`motion.duration.instant`，easeOut） | 触觉 `.press` **一次**；不改布局 |
| **读屏/键盘聚焦** | 外扩 **3pt** `text.brand` **32%** 光环 | 160ms（`motion.duration.fast`）；Reduce Motion 直出 | 光环不参与布局、不吞触摸 |
| **禁用** | 整体 **40%**（`state.disabled.alpha`） | 无 | 仍在无障碍树，读「不可用」；不执行、无触觉 |
| **面板已呈现** | **无持久视觉态**（不加高亮/选中环） | 由面板负责 | 关闭后焦点回动作位 |
| **深色** | 圆底 `text.brand`（深色端是浅青）+ `text.on-light-primary` 图标 | 同默认 | 边界 8.41:1 |
| **高对比度** | 栏走不透明（O-13）；动作位不变 | — | 不依赖阴影 |
| **减弱动态** | 取消缩放，改 **150ms** 亮度 96%（`state.pressed.brightness`） | `motion.duration.reduced` | 不位移 |
| **悬停** | **不新增自定义态** | — | 指针设备交给系统指针效果（与 Tab 项一致） |
| **加载** | **不存在** | — | 见 §5.5 |
| **选中** | **不存在** | — | 永不选中 |

---

## 9. 交互

| 操作 | 结果 |
| --- | --- |
| 轻点 / VoiceOver 激活 / 键盘 Return·Space | 执行调用方的**单一动作**（打开面板或即时动作）；**`selection` 不变**；当前页不变；不重置导航栈；不滚动内容；触觉一次 |
| 连点（面板出现前） | 只执行一次；**同一时刻最多一个面板**，不得叠层 |
| 长按 | 无额外行为（不做 context menu / tooltip） |
| 双击 / 三击 | 无 |
| 滑动 / 拖拽 | 无 |
| 禁用时点击 | 无响应、无触觉 |
| 滚动 | 只触发 B15 收起/展开；不触发动作 |
| 关闭面板 | 焦点**归还动作位**（不是归还选中 Tab） |
| Escape | 由面板处理；动作位不接收 |
| Switch Control | 单次激活；无手势依赖 |

### 9.1 硬规则

1. **永不改变 `selection`**；永不切页、永不重置导航栈、永不滚动内容。
2. 只允许“打开面板 / 即时动作”；**不得 push 新页面或切换主区域**——那会让“当前 Tab = 当前区域”撒谎。
3. **全局唯一、全局可用**：不随选中 Tab 换图标/文案/启用态；否则它是 Toolbar，不是 Tab 栏附属动作。
4. **配置后常驻**：业务不可用时**禁用而不是隐藏**（隐藏会让 5 格变 4 格，左右跳动 + 入口消失）。
5. 同一时刻最多一个面板；重复点击去重。
6. 动作位不是 toggle，**没有持久状态**；“已打开”也不高亮。
7. 不新增任何手势；所有功能**一次点击可达**（06 §9）。
8. 一次操作**只给一次触觉**（06 §7 / DF-03 第 7 条）。

---

## 10. 动效

| 过渡 | 规格 | 依据 |
| --- | --- | --- |
| 按下 / 抬起 | 缩放 0.97 ↔ 1.0，100ms easeOut | `WDIconButton` 口径（`motion.duration.instant`） |
| 聚焦环 | 3pt / 32%，160ms；Reduce Motion 直出 | `state.focus.*`、`motion.duration.fast` |
| 面板出现 / 消失 | 由面板组件负责；**动作位不做联动动画**；禁止 `matchedGeometryEffect`、禁止“圆底放大成面板” | iOS SPEC 禁则；设计 34 §9 |
| B15 收起 / 展开 | 沿用 `motion.spring.gentle`；**动作位不参与** | 设计 34 §9；源码 `:76` |
| 减弱动态 | 取消缩放，150ms 亮度变化；不位移 | 06 §6 |
| 旋转 / 分屏 | 无动作位专属动画 | 09 §5 |

**效果面**：动作位新增 **0** 个模糊面、**0** 层阴影、**0** 个循环动画；只多一个静态实底圆与按下缩放。不触及同屏 ≤1 模糊面的配额。

---

## 11. 无障碍

### 11.1 目标结构（跨端语义）

```text
胶囊容器（contain，不可聚焦，无名称）
├─ tab 组容器（tablist 近似；n 个 tab）
│   ├─ tab 1 … tab n
└─ 动作位（button；label + role；无 selected、无 position）
```

三条硬要求：

1. **动作位与 tab 组是两个 sibling 容器**；动作位**不得**放进 tab 组容器。
2. **动作位不计入 tab 计数**：m = Tab 数；动作位不读“第 n 项，共 m 项”。
3. **动作位不是 tab**：不挂 selected / tab 角色；读作「<label>，按钮」。

### 11.2 iOS 映射（含平台限制）

- 现状：整个 HStack 一个 `.accessibilityElement(children: .contain)`，每个 Tab 是 `Button` + `.isSelected`；**没有 tab/tablist trait**（F5，已登记平台限制）。
- 目标：在胶囊容器下新增 **tab 组容器**（`.contain` 包住 n 个 Tab），动作位作为**同级的 `Button`**。动作位保留 `WDIconButton` 的按钮角色、`.accessibilityLabel`，**不加** `.isSelected`。
- 顺序：在语义树里把**动作位固定在 tab 组之后**（可用 `accessibilitySortPriority`、虚拟无障碍子元素或等价手段；不依赖视觉视图顺序，见 §11.4）。
- 若 SwiftUI 因“动作位把 Tab 视觉分隔开”而无法用一个连续容器表达 tab 组：允许用虚拟无障碍子元素（`accessibilityChildren` 等）表达；**如果仍无法表达，登记平台限制并由契约 owner 决定**——**绝不能**退回“把动作位算进 tab 组”的旧方案。
- 禁用：动作位必须让读屏读到「不可用」并不可激活；不能只改透明度（现 `WDIconButton` 的禁用是 40% + 内部 guard，是否暴露 disabled 语义**【未验证】**）。

### 11.3 Android 映射

- Tab 组：`Modifier.selectableGroup()`（或等价语义组）+ 每个 Tab `Role.Tab` + `selected` + `contentDescription`；**不要拆成两个 tab 组**（会把「共 m 项」拆坏）。
- 动作位：`Role.Button` + `contentDescription`；**不加 `selected`**；禁用用可点击禁用语义（保留在树里），不用 loading 表达。
- 焦点顺序：树序 = Tab 组 → 动作位；必要时用 `traversalIndex` 固定。
- Android 现状（F11）没有 tab 组容器，只有逐项 `Role.Tab`；加组是未来实现项，不在本文。

### 11.4 读屏顺序 vs 键盘顺序（明示分歧）

| 输入方式 | 顺序 | 依据 |
| --- | --- | --- |
| 读屏（VoiceOver / TalkBack） | **Tab 组（1…n）→ 动作位** | 一个 tablist 必须连续；动作位是 sibling，不能插进 tab 组内部。视觉中间 ≠ 语义中间 |
| 键盘（Tab 键） | **视觉顺序**（左→右，动作位在视觉中间） | 06 §11：键盘顺序与视觉一致 |

- 这是**刻意取舍**，不是遗漏：把 tab 组拆成两半去对齐视觉顺序，会产生两个 tablist / 两套「共 m 项」，比“动作位读在最后”更糟。
- 两种顺序都保证动作位**可达**；键盘用 Return/Space，读屏用激活手势。
- 此分歧登记为已知项；真机读屏顺序**【未验证】**（06 §11 已把人工读屏验证从流程移除）。

### 11.5 计数与朗读文本

| 对象 | 朗读 | 说明 |
| --- | --- | --- |
| Tab 项（目标） | 「今天，已选中，第 1 项，共 4 项」 | m = Tab 数，**不含动作位**；iOS 因无 trait，可能读不成该句式（平台限制） |
| 动作位（可用） | 「记一下，按钮」 | 不读位置、不读“已选中”、不读角标 |
| 动作位（禁用） | 「记一下，不可用」 | 06 §3.2 的“禁用元素”句式 |
| 动作位（执行后） | 不额外播报 | 面板自行播报标题；动作位不报“已打开” |
| Tab 角标 | 并入宿主（现状 B18） | 动作位没有角标 |

### 11.6 焦点、归还与热区

- 热区：iOS ≥44×44；Android ≥48×48；实际 44/48 宽 × 栏内高。
- 聚焦：读屏/键盘聚焦有 3pt 光环；光环不参与布局、不吞触摸。
- 归还：动作位打开的面板关闭后，焦点**回到动作位**（06 §3.4）。
- 禁用：仍在树中可被读到，但不可激活；不触发触觉。
- 键盘：Tab 可达；Return/Space 与轻点等价；禁用时 Return 无效果。
- 语音控制 / Switch Control：label 必须全页唯一、可读；动作位只接受单次激活。

### 11.7 RTL

- 整条 Tab 栏镜像；`slotIndex` 仍按**逻辑顺序**解释（HOH 的 5 格在 RTL 下仍是“从右数第 3 格”）。
- 图标按 `WDIconName.mirrorsInRTL` 决定是否镜像；动作位不额外翻转。
- 动作位的 label 不因 RTL 改变；验收需 RTL 截图（未验证）。

### 11.8 对比度 / 减弱动态 / 高对比度 / 降低透明度

- 对比度：见 §5.3；图标 ≥4.86:1，圆底边界 ≥3.5:1（最不利）。
- 减弱动态：去缩放、150ms 亮度；无位移（06 §6）。
- 高对比度：栏不透明（O-13 既有）；动作位不依赖阴影识别。
- 降低透明度：栏降为不透明（06 §6）；动作位不变。
- 不依赖颜色：动作位的“实心底座 + 无标签 + 大一号图标”是形状差异，不只是颜色差异（06 §8）。

### 11.9 验证边界

06 §11 已把**人工读屏验证**从发布/验收流程移除；本文的读屏语义是**设计约束**，不是验证结论。任何“读屏会读成…”都标【未验证】，需要真机 + 读屏走查才能改口。

---

## 12. B15 收缩行为

### 12.1 现状（不改）

- 触发：`wdScrollOffsetY > 17` 收起；`nil` 不联动（默认路径像素不变）。
- 动作：只把**标签行**压到 `maxHeight: 0` + `clipped()`；胶囊 `minHeight`/`maxHeight` 都是 56 ⇒ **视觉高度不变**。
- 动画：`motion.spring.gentle`；向上滚立即展开。
- **不新增 init 参数 / 环境键**（F6/F7）。

### 12.2 动作位在各阶段的行为

| 阶段 | Tab 组 | 动作位 | 胶囊 / 栏高 |
| --- | --- | --- | --- |
| 未滚动（展开） | 图标 + 标签 + 圆点 | 44 实心圆 + 24 图标 | 56 |
| 向下滚过阈值（收起） | 标签行压到 0，图标与圆点保留 | **完全不变**（不位移、不缩放、不淡出） | 56（不变） |
| 继续滚动 | 同上 | 同上 | 同上 |
| 向上滚 / 回顶 | 立即展开标签行 | 完全不变 | 56 |
| `wdScrollOffsetY == nil` | 永不收起 | 完全不变 | 56（默认路径） |

### 12.3 硬规则

1. 动作位**不读取**滚动 offset，不新增环境键，不新增 init 参数。
2. 动作位不参与标签行压缩：**始终** 44 圆 + 24 图标 + 44/48 热区。
3. 不因收起而缩小、变色、加边框、加阴影或改图标。
4. 不为了“对齐图标轴”做位移补偿；Tab 图标轴随标签行消失上移是现有行为，动作位保持栏内居中。
5. 收起态下动作位的 label / role / 禁用态**逐字不变**；不重新播报。
6. 收起/展开的阈值与高度**沿用现状**（17 / 56，实现值；设计 34 未给具体数），本文不定义新阈值。
7. 不得因动作位的加入而在胶囊容器上重新引入 `.clipped()`（B19 教训：会裁掉胶囊阴影）。

### 12.4 验收要点

- 收起前后：动作位中心坐标不变（±1pt）；圆底不被裁；热区不变。
- 收起态截图：动作位仍是唯一的实心圆；Tab 只剩图标 + 选中圆点。
- 向上滚：标签行立即展开，动作位不闪、不缩放。

---

## 13. 跨端差异（建议 U/F 拆分，不新增编号）

| 维度 | iOS | Android | 建议归属 |
| --- | --- | --- | --- |
| 容器形态 | 悬浮胶囊（左右 16 / 底 8） | 贴底全宽 | **F**（各端形态） |
| 栏高 | 56（设计 58，已登记） | 56 | 既有口径 |
| 材质 | 浅色 `surface.glass-strong`；深色不透明 `surface.card-solid`（O-13） | 设计 34 §4 写 `surface.glass-strong`；**现状** `surface.card-solid` | F + 既有漂移（§3.5） |
| 选中标记 | `text.brand` + 加粗 + 4pt 圆点 | 设计：选中胶囊底；**现状**：文字/图标变色 | F + 既有漂移 |
| **动作位视觉身份** | 44 实心品牌圆 + 24 图标 | **同左**（视觉 44） | **U（必须一致）** |
| **动作位列宽 / 热区** | 44 | 48 | F（触控双键） |
| **位置语义与默认** | `slotIndex` 0…n，默认 `floor(n/2)` | 同左 | **U** |
| **语义容器** | tab 组（近似）+ sibling button；不计数；不选中 | tab 组 + `Role.Button`；不计数；不选中 | **U** |
| **角标 / 可见文字 / 选中态** | 无 / 无 / 无 | 同左 | **U** |
| **焦点归还** | 面板关闭回动作位 | 同左 | **U** |
| 收缩 | B15 收起标签行 | 默认不收缩（设计 34 §11） | F |
| 读屏实现 | `.contain` 近似；无 tab trait（平台限制） | `selectableGroup` + `Role.Tab` + `Role.Button` | F（实现），U（语义） |
| RTL | 整栏镜像；`slotIndex` 逻辑序；图标按 `mirrorsInRTL` | 同左 | **U** |
| 动态字体 | 动作位锁死；Tab 2 行→纯图标 | 同左 | **U（动作位）** / F（Tab 细节） |

**契约含义**（不替契约拍板）：

- 若未来进 core：至少需要“动作位视觉身份、位置语义、语义容器、不计数、无选中”作为**两端必须一致**项登记；容器形态、列宽、选中标记、收缩与否可各端自由。
- 本文**不新增 U/F 编号**；编号、槽位词表（21 名）、C-15 命名由契约 owner 登记。
- 动作位是**参数/值**，不是槽位：不新增 21 名槽位词（F-15 不动）。

---

## 14. 内容

### 14.1 读屏标签（必填）

| 项 | 规则 | 依据 |
| --- | --- | --- |
| 必填 | 调用方必须给 `accessibilityLabel`；库内零文案 | F-08 / L-B |
| 字数 | **2–6 个汉字**（与按钮文案同档） | 07 §5.1 |
| 写法 | 动词（+ 对象）：「记一下」「快速记录」「新建任务」 | 07 §5.1、§5.4 |
| 唯一性 | 同一页面内唯一、可读；不出现两个「记一下」 | 06 §9 |
| 禁止 | 图标名（「加号」）、位置词（「第 3 个」）、「更多」「确定」 | 06 §3.1 |
| 禁用时 | **标签不变**，读「<label>，不可用」；不要把标签改成“不可用” | 06 §3.2 |

### 14.2 图标

- 必填，来自 `WDIconName`（语义名集合以 `contracts/icons.json` 为准）。
- 语义必须是“创建 / 记录 / 捕捉”类，不是“目的地”类。
- **不得与同一栏里任何 Tab 的图标重复**（否则唯一性/可辨识性都受损）。
- 镜像：按图标的 `mirrorsInRTL` 元数据，不在组件里手翻。

### 14.3 面板标题（调用方责任）

动作位打开的面板，标题应重复动作动词（如「记一下」），让“图标猜不出”的首次用户得到解释；库不提供文案。

### 14.4 禁止的内容

- 可见文字、副标题、计数、角标、红点。
- 长按提示 / tooltip（库内零文案；提示是 `WDToolbar` 的能力）。
- 动态文案（如显示待办数）——它会变成“目的地”，语义重新变成 Tab。

---

## 15. API 形态决策标准（本文不拍板）

### 15.1 前置门（未过不谈 API）

1. 本文件 §16.1 的设计交付清单全勾。
2. HOH 用例（4 Tab + 动作位、5 格第 3 格）在 320 / 375 两种宽度上通过设计走查。
3. 语义容器方案在 iOS / Android 都能表达（或平台限制被明确接受）。
4. 至少一个**第二个产品**提出同一需求，或 HOH 上线后有真实使用证据（当前只有 HOH 一个产品，提案 §7 已自认）。

### 15.2 两种候选形态

| 形态 | 是什么 | 代价 |
| --- | --- | --- |
| **A. 新 init（additive）** | 在 `WDTabBar` 上追加一个可选值（含 icon / label / slotIndex / action），默认 `nil`；或新增重载 | iOS 追加默认参数 = 源码兼容但**破坏符号快照连续性**（需基线更新）；Android 追加默认参数会改变 `$default` 合成方法，**二进制不兼容**（`android/AGENTS.md` §9.4），可能必须新增重载；契约要加参数/类型/枚举 |
| **B. 独立 composite** | 新公开类型（如 `WDTabBarAccessory`），不改 `WDTabBar` | 拿不到栏内第 k 格：外部拼装无法与 B15 标签压缩、胶囊材质、热区对齐同步；若独立成一行则**改变 HOH 的设计**（不再在栏内） |

### 15.3 决策树

```text
设计验收通过？
  否 → 停；不进入 API 讨论。
  是 → 动作位是否必须占据 Tab 栏内的第 k 格（HOH = 是）？
        否 → 独立 composite / 独立一行可满足 → 走 B（不进 WDTabBar）
        是 → 能否不改 WDTabBar 就实现栏内第 k 格 + B15 联动 + 胶囊材质？
              能 → 走 B
              不能（现状：外部叠加拿不到内部布局与收缩）→ 走 A
```

### 15.4 兼容成本与口径张力（必须由契约 owner 裁决）

- **iOS**：给既有 `init` 追加带默认值参数 = 源码兼容，但**破坏符号快照连续性**（`iOS/docs/SPEC.md` §2.9；需显式基线更新 + CHANGELOG）。仍可按 minor 走，但“零 diff”不再成立。
- **Android**：给既有 public 函数加带默认值参数 = **二进制不兼容**（`$default` 合成方法签名变化 → 老消费方 `NoSuchMethodError`；`android/AGENTS.md` §9.4），必须新增重载或 major。
- **口径张力**：`contracts/README.md` §7.2 写“新增带默认值参数或新增重载 = 源码/二进制兼容”，与 `android/AGENTS.md` §9.4 的“二进制不兼容”不一致。**本文不裁决**，只登记：在契约 owner 给出统一口径前，不应把 additive init 当作“两端零成本”。
- **结论**：跨端“additive”成本不对称，这是选择 composite 的一个合理理由；但 composite 又满足不了 HOH 的“第 3 格”。两者不可兼得，必须由契约 owner 拍板。

### 15.5 无论 A 还是 B，都必须满足的硬约束

1. 动作位是 **tablist 的 sibling**；不得放进 tab 组。
2. **不计入** tab 计数；**无 selected**；读「<label>，按钮」。
3. **单一可选值**：不要两个 optional（`actionSlot` + `actionSlotIndex`）产生“有 slot 没 index / 有 index 没 slot”的非法状态。
4. **闭包不入 `Equatable` / `Sendable` 值**：参照 `WDFABAction` / `WDListRowSwipeAction` 的 `@MainActor`、`Identifiable`、不声明 `Equatable`。
5. `slotIndex` 默认 `floor(n/2)`；越界夹取；默认 nil 时**像素与行为逐帧不变**。
6. `items` 仍 2–5、动作位不占名额；B15 行为与 `wdScrollOffsetY` 语义不变。
7. 视觉身份（44 实心品牌圆 + 24 图标 + 无文字/角标/选中）两端一致。
8. 不新增 21 名槽位词；命名走 C-15；Android 类型与 iOS 名称的差异登记。
9. 热区 44 / 48；禁用语义可读；焦点归还。
10. 不碰 `WDTabBarItem` 的既有字段与默认路径。

### 15.6 谁拍板、需要什么证据

- **拍板**：契约 owner（架构）+ `ios-lead` + `android-lead` + 设计；不是本文件。
- **需要的证据**：§16 验收清单、真机读屏语义树/容器层级、iOS 符号快照方案、Android 重载方案、Page Spec 扩展登记方案、第二产品信号。
- **本期结论**：**不做 A 也不做 B**；保持 `WDTabActionSlot = proposed`，不新增组件编号，不改契约。若未来独立成组件，编号会落在 38 之后（`WDStatusSelector` 已占 38），具体编号由契约 owner 定。

---

## 16. 验收清单

### 16.1 设计交付（本文件可判定，实现前就能勾）

- [ ] 视觉身份是“品牌实心圆 + 大一号图标 + 无标签”，不是“Tab 减选中态”
- [ ] 方案对比覆盖 B–J 的否决理由，且 A 的四条理由成立
- [ ] 位置语义 `slotIndex` 定义为“左侧 Tab 数”，默认 `floor(n/2)`，HOH 5 格落在第 3 格
- [ ] Tab 仍等分剩余宽度；动作位固定列 44/48；不是 6 格等分
- [ ] 320 宽度下 5 Tab + 动作位两端都 ≥ 最小 Tab 宽；下限与不支持行为写清
- [ ] 动作位没有可见文字、角标、选中态、阴影、loading
- [ ] 读屏容器层级写成“tab 组 + sibling button”，且明确不计数、不选中
- [ ] 读屏顺序与键盘顺序的差异被明示（不假装一致）
- [ ] B15 收缩时动作位不变、无 reflow、无新 init 参数
- [ ] 禁用 / 聚焦 / 按下 / 减弱动态 / 高对比度都有口径
- [ ] 跨端差异表能回答“iOS 独有还是两端都有”；U/F 建议不新增编号
- [ ] API 决策标准给出决策树与兼容成本，但没有替契约选 A 或 B
- [ ] 所有未验证项在 §18 列出，且全文没有把未验证写成“已通过”

### 16.2 实现验收（未来实现后勾；本轮全部未做）

- [ ] 动作位是 44 圆（Android 视觉 44 / 热区 48），图标 24，圆内无标签
- [ ] 圆底填充 `text.brand`；图标浅色 `text.on-dark` / 深色 `text.on-light-primary`
- [ ] 点击只执行调用方动作；`selection` 不变；不切页；不重置导航栈；不滚动
- [ ] 同一时刻最多一个面板；连点不叠层
- [ ] 关闭面板后焦点回到动作位
- [ ] 动作位读「<label>，按钮」；禁用读「<label>，不可用」；不读“已选中”
- [ ] tab 计数 m = Tab 数；动作位不计入
- [ ] 动作位不在 tab 组容器内；tab 组与动作位是 sibling
- [ ] 读屏顺序 = Tab 组 → 动作位（与视觉中间位置不同）
- [ ] 键盘 Tab 顺序 = 视觉顺序；Return/Space 可激活；焦点环 3pt/32%
- [ ] 320 / 360 / 375 / 390 / 414 宽度下无截断、无重叠、Tab 等分正确
- [ ] 5 Tab + 动作位在 320 下每 Tab ≥ 44（Android ≥48）
- [ ] AX3 / fontScale 1.3：动作位不放大、不换行；Tab 2 行→纯图标
- [ ] RTL：整栏镜像，动作位逻辑位置不变，图标按 mirrorsInRTL
- [ ] 深色：圆底 `text.brand`、图标 `text.on-light-primary`；边界 ≥3:1
- [ ] 高对比度 / 降低透明度：栏不透明，动作位仍可辨
- [ ] 减弱动态：无缩放位移，150ms 亮度变化
- [ ] B15 收起/展开：动作位坐标不变（±1pt）、不被裁、热区不变
- [ ] 胶囊 `elevation.2` 与圆底都不被 `.clipped()` 裁掉
- [ ] 动作位不新增模糊面/阴影层/循环动画
- [ ] 禁用不隐藏、不位移；不触觉
- [ ] 不随选中 Tab 改变图标/文案/启用态

### 16.3 跨端与契约（未来）

- [ ] iOS 符号快照：若走 additive，显式基线更新并记录；不静默 diff
- [ ] Android：若走 additive，用新重载（不改旧签名的 `$default`），或按契约 owner 的统一口径执行
- [ ] 契约：`contracts/WDTabBar.yaml` 的参数/类型/默认值变更与 README 注册表同批
- [ ] 扩展登记：若仍为扩展，`status` 与 `reviewRef` 的包内可解析性由集成侧处理（§18.3）
- [ ] Page Spec：动作位若需要 spec 表达，不靠 `kind: "custom"` 绕过语义规则

### 16.4 典型“不通过”形态（评审可直接打回）

- 动作位与 Tab 同款图标 + 标签，只是不选中。
- 动作位塞进 tab 组容器，读屏报“第 3 项，共 5 项”。
- 动作位参与 `selection`（伪 Tab）。
- 5 个 Tab + 动作位按 6 格等分（动作位变宽成“第 6 个 Tab”）。
- 动作位带角标 / 可见文字 / loading。
- 用 `WDFAB` 或自叠按钮替代，导致遮挡列表行尾或热区错位。

---

## 17. 未决项（设计侧，不阻塞本文件成立）

| # | 项 | 现状 / 建议 | 影响 |
| --- | --- | --- | --- |
| TB-Q1 | 是否要可见文字 | **不要**。只有可用性测试证明“认不出”时才重开；届时应改面板标题/首用引导，而不是加 Tab 式标签 | 身份、宽度、深色对比 |
| TB-Q2 | 是否要角标 | **不要**。若产品需要提醒，用 Tab 角标 / Banner；动作位角标会让它变回“目的地” | 语义、视觉 |
| TB-Q3 | 边缘位（slotIndex 0 / n） | 允许，但**只验收默认中间位**；边缘位未验证 | 视觉平衡、RTL |
| TB-Q4 | iPad / Regular 宽度 | 设计 34 未定义 Tab 栏最大宽/居中；本文不发明；动作位列宽不变 | 验收矩阵 |
| TB-Q5 | B15 阈值 / 收起高度 | 设计 34 未给具体数；源码是 17 / 56。动作位不依赖它们；是否补设计值另案 | 行为验收 |
| TB-Q6 | 渐变圆是否可能回归 | 需先解决浅色端白图标 1.73:1 与深色 `text.on-fill` 4.07:1；否则维持实底 | 品牌视觉 |
| TB-Q7 | 5 Tab + 动作位（6 视觉格）是否允许 | **允许**（320 下过线），但是最密形态；建议默认 ≤4 Tab + 动作位 | 信息架构、密度 |
| TB-Q8 | API 形态（A / B） | 见 §15；本期不选；需第二产品信号与契约 owner 拍板 | 所有下游 |

---

## 18. 未验证与交付边界

### 18.1 未验证清单（不得写成“已通过”）

| # | 未验证项 | 原因 | 回填责任 / 时点 |
| --- | --- | --- | --- |
| U1 | 动作位**未实现**（iOS/Android 均无） | 本期是设计规格 | 实现方 / 立项后 |
| U2 | **未进契约**、**未改公开 API**、**未编译** | 同上 | 契约 owner / 实现批 |
| U3 | 真机 / 模拟器读屏顺序、容器层级、「第 n 项，共 m 项」 | 06 §11 已移除人工读屏验证；本轮无设备 | 发布前层 + 读屏走查 |
| U4 | 320 / 375 / 390 / 414 真机宽度与 4 字标签单行 | 纸面字宽计算，未截图 | 实现后 UI 矩阵 |
| U5 | AX3 / fontScale 1.3 的栏高增长与圆底居中 | 未跑动态字体 | 实现后 UI 矩阵 |
| U6 | B15 收起/展开时动作位坐标与热区 | 未实现 | 实现后快照/单测 |
| U7 | 聚焦环在玻璃栏上的 3:1 | 未实测；沿用系统光环 | 无障碍审计 |
| U8 | 深色 `text.on-light-primary` 在 `text.brand` 上的实际渲染 | 纸面 8.94:1，未截图 | 实现后快照/审计 |
| U9 | Android 等价形态（tab 组 + Role.Button） | 未实现；现状无动作位 | android-lead |
| U10 | 扩展登记 / catalog / 生成物 | 本文件未改；仍 proposed | 集成侧（t4） |
| U11 | 动作位与系统“切换控制”/语音控制的真实行为 | 未跑 | 无障碍回归 |
| U12 | 面板关闭后的焦点归还 | 未实现 | 实现后 demo/单测 |

### 18.2 本文件**不做**什么

- 不改 `iOS/**`、`android/**` 任何源码；不改 `contracts/**`；不改 `ai/skill/**` 的登记/生成物；不改 `docs/specs/02-advanced.md`。
- 不新增组件编号；不把 `WDTabActionSlot` 改成 accepted；不新增 U/F 编号；不新增槽位词。
- 不给出最终 API 签名（§15 只给决策标准与硬约束）。
- 不替实现选 assert 还是 clamp 之外的细节；不替契约 owner 裁决 §15.4 的口径张力。

### 18.3 集成注意（交给 t4 / 契约侧）

1. **`reviewRef` 的包内解析**：本文件在 `wisdomdesign/docs/`，不在 skill 包内；`reviewRef` 必须是包内相对路径（`REFERENCES.md` 的登记规则）。**不能**直接把 `docs/15-tabbar-accessory.md` 写进 `reviewRef` 而不做包内收录；要么把摘要纳入包内文件，要么用 `proposalSource` 指向外部并保留现有 REFERENCES 锚点。
2. **`basedOn`**：当前登记 `basedOn: WDIconButton`，与 §5 的视觉复用一致；但动作位的行为是 `WDTabBar` 的附属，不是图标按钮本身。若未来独立成 composite，应复核 `basedOn` 与命名（`WDTabActionSlot` 是扩展 id，不一定是最终 API 名）。
3. **状态**：本文件不构成 accepted 证据；改状态前必须先过 §16.1 + §15.1。
4. **catalog / API 卡**：本文不进 catalog（不在 `docs/specs/`）；若未来进 core，才需要 catalog 行为段 + iOS/Android API 卡。
5. **编号**：当前 38 = `WDStatusSelector`；38 之后的下一个编号由契约 owner 分配，本文不占号。

---

## 19. 复算命令与参考

**令牌解析**（在 `wisdomdesign/` 下；本文引用的令牌均已解析）：

```bash
node ai/skill/runtime/resolve-token.js --path text.brand --scheme light
node ai/skill/runtime/resolve-token.js --path text.brand --scheme dark
node ai/skill/runtime/resolve-token.js --path text.on-dark
node ai/skill/runtime/resolve-token.js --path text.on-light-primary
node ai/skill/runtime/resolve-token.js --path size.control.md
node ai/skill/runtime/resolve-token.js --path size.icon.lg
node ai/skill/runtime/resolve-token.js --path size.tabbar-height
node ai/skill/runtime/resolve-token.js --path size.touch-target-min-ios
node ai/skill/runtime/resolve-token.js --path size.touch-target-min-android
node ai/skill/runtime/resolve-token.js --path space.2
node ai/skill/runtime/resolve-token.js --path space.3
node ai/skill/runtime/resolve-token.js --path space.5
node ai/skill/runtime/resolve-token.js --path radius.full
node ai/skill/runtime/resolve-token.js --path surface.glass-strong --scheme light
node ai/skill/runtime/resolve-token.js --path surface.glass-strong --scheme dark
node ai/skill/runtime/resolve-token.js --path surface.card-solid --scheme dark
node ai/skill/runtime/resolve-token.js --path state.disabled.alpha
node ai/skill/runtime/resolve-token.js --path state.focus.ring-width
node ai/skill/runtime/resolve-token.js --path state.focus.ring-alpha
node ai/skill/runtime/resolve-token.js --path motion.duration.instant
node ai/skill/runtime/resolve-token.js --path motion.duration.fast
node ai/skill/runtime/resolve-token.js --path motion.duration.reduced
node ai/skill/runtime/resolve-token.js --path motion.spring.gentle
node ai/skill/runtime/resolve-token.js --path elevation.2
node ai/skill/runtime/resolve-token.js --path border.hairline
node ai/skill/runtime/resolve-token.js --path gradient.fill --scheme light
```

**对比度方法**：WCAG 2.1 相对亮度 + sRGB alpha 合成（与 `14-member-tones-media-tooltip.md` §1.2 同法）。浅色端玻璃取“最不利合成”（`surface.glass-strong` 叠最深内容；以深色 `bg.canvas` 为代理并核算纯黑）；深色端取 O-13 的不透明 `surface.card-solid`，另核算深色玻璃叠白。

**依据**：

- 设计 34：[`02-advanced.md`](specs/02-advanced.md) §34（用途/尺寸/状态/布局/动效/无障碍/平台差异）
- 无障碍：[06-accessibility.md](06-accessibility.md) §3 / §4 / §5 / §6 / §8 / §9 / §11
- 布局：[09-layout.md](09-layout.md) §1 / §3 / §7
- 内容：[07-content.md](07-content.md) §5.1 / §8
- iOS 源码：`iOS/Sources/WisdomUI/Components/Composites/WDTabBar/WDTabBar.swift`、`.../Primitives/WDIconButton/WDIconButton.swift`、`iOS/Sources/WisdomUI/Internal/A11y/WDFocusRing.swift`
- Android 源码：`android/.../components/composites/WDTabBar/WDTabBar.kt`、`.../primitives/WDIconButton/WDIconButton.kt`
- 契约：`contracts/WDTabBar.yaml`、`contracts/README.md` §3–§7
- 扩展登记：`ai/skill/page-spec/extensions.json`、`ai/skill/REFERENCES.md`
- 提案与评审：`SkillFeedback/wisdom-ui-extension-proposals.md` 提案 2、`SkillFeedback/wisdom-ui-extension-proposals-review.md` §3

---

← 返回：[设计基础](01-foundation.md) ｜ [组件规格索引](specs/README.md) ｜ [无障碍](06-accessibility.md) ｜ [布局](09-layout.md)
