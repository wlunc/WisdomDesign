# Design

## Context

当前设计仓只有 `docs/09-layout.md` §5 的响应式文字规则；Page Spec 1.1 没有方向/视口/分栏字段，`render-spec` 固定 390px 竖屏手机框，iOS 与 Android 组件库均无容器尺寸类别判断（iOS Sources 0 处 `horizontalSizeClass`，Android `wisdom-ui/src` 0 处 size class）。38 个 canonical 组件与两端符号快照/测试门禁是既有约束。动机见 `proposal.md`。

## Goals / Non-Goals

**Goals:**

- 让横版可设计、可表达、可校验、可预览、可验收：手机横屏响应式变体 + 平板 list+detail 两栏。
- 以容器宽为唯一断点真源；Page Spec 1.2 全可选、1.1 零破坏。
- 两端只读 layout metrics；38 个 canonical 组件签名与符号快照不变。
- 新增独立只读分栏容器，把分栏语义收进令牌与 Page Spec，而不是散落在宿主代码。
- 给出 P1/P2/P3 可执行切片与每阶段验收证据。

**Non-Goals:**

- 导航轨/侧栏、多窗口/Stage Manager、折叠铰链、16:9 独立横向画布。
- ActionSheet→Popover、宽屏 Popover 形态、横屏键盘压缩策略。
- 让组件自行读取屏幕宽/设备方向/WindowSizeClass 做二次判断。
- 改写 38 个 canonical 组件的公开签名或默认参数。

## Decisions

### D1. 范围：两层 MVP，其余标【未验证】

手机横屏做响应式变体（09-layout §5.1 已有规则）；平板做 list+detail 两栏（§5.2 已有方向）。导航轨/侧栏、Stage Manager、多窗口、铰链、16:9 画布不进 MVP，统一标【未验证】。理由是这些场景缺少 golden page、真机矩阵和可验收证据；先做能出证据的两层。

### D2. 断点真源：容器宽，不是屏幕宽

Compact < 428、Regular 428–743、Expanded ≥ 744，全部按容器实际宽度计算。iOS 由 Foundation 用 `onGeometryChange(for: CGFloat.self)` 的单值重载读取容器宽（该重载自 iOS 16 起可用，包的最低 iOS 17 满足；双值重载是 iOS 18，不使用）。Android 由适配层用 `LocalConfiguration`/`BoxWithConstraints` 与 `WindowInfoTracker` 订阅更新 `LocalLayoutMetrics`。容器内不得再调 `WindowSizeClass`/`calculateWindowSizeClass` 做第二次判断，否则会出现两套宽度真源。

### D3. Page Spec 1.2：全可选根级 `layout`，显式退化

在根级新增可选 `layout`：`orientation`、`viewport.widthClass`、`viewport.breakpointSource=container`、`layoutVariant`、`panes[]`、`adaptiveRules[]`；`regions[].pane` 引用 pane id。`layout` 缺省 = 1.1 语义。`orientation`/`widthClass` 是设计期元数据，供校验与预览使用；运行时仍以 metrics 为准，不构成第二真源。

退化必须显式：`adaptiveRules[].set` 允许写入 `layoutVariant=single`；只允许单向（single、更窄 widthClass），不允许把 single 升级为 listDetail。容器不做隐式退化。

1.2 的 `panes[].role` 只接受 `list` 与 `detail`；轮桌提到的 `main` 预留、不进入本次 schema，避免“single 禁用 panes / main 无位置”的死角。

### D4. 令牌：U 与 F 分开，pane 宽拆三键

U（两端必须一致）：`breakpoint.compact.max=427`、`breakpoint.regular.min=428`、`breakpoint.expanded.min=744`、`content.maxWidth.compact=640`、`content.maxWidth.expanded=720`、`pane.listWidth.min/default/max=320/320/360`。Page Spec 只引符号名，不写数值。

F（各端自由、只登记不共享）：`nav.bar.height.landscape`、`tabBar.height.landscape`、`sheet.maxWidth`、`alert.maxWidth`、`insets.strategy.*`。理由是材质、物理切边与系统字号缩放不同；代价是跨端观感差 2–4dp，验收需每端各出一张图。

### D5. iOS：Foundation 写只读环境键，组件只读

Foundation 新增只读 `WDSizeClass` 与 `WDLayoutMetrics`（widthClass、orientation、contentMaxWidth、paneWidth、navTitleMode、tabBarLayout、sheetMaxWidth、alertMaxWidth、safeAreaHorizontal、safeAreaBottom、containerWidth）。写入入口只在 Foundation 的适配层，组件只读，不写 Environment、不新增默认参数。UIKit 方向与组件直读 size class 被否：分屏/多窗口下语义不可靠，也拿不到 pane 宽度。

### D6. Android：适配层 provide 只读 `LocalLayoutMetrics`

适配层订阅 `WindowInfoTracker` 与 `LocalConfiguration`，把同一组 metrics 通过 CompositionLocal 下发；组件只读。新增 `androidx.window` 只用于订阅与 `DisplayFeature` 铰链，不参与断点。`ListDetailPaneScaffold` 只作为容器内部实现参考，不原样透出 API。

### D7. 分栏容器：库提供只读原语，宿主负责导航

iOS `WDListDetailContainer`、Android 对应容器负责：唯一宽度真源、pane 布局、受控选中 + 回调、空详情插槽；不负责导航、push、状态恢复。容器是独立类型，不进 38 组件 enum、不新增默认参数，38 个签名与符号快照零变更，容器单独建快照。这样 Page Spec 的 `panes` 有承载者，同时不破坏既有快照连续性。

### D8. 预览：设备框参数化

`render-spec` 与画廊的设备框由固定 390px 竖屏改为 `{orientation, widthClass, pane}` 三元组，取值来自 Page Spec 的 `layout`；新增「横版·单列」「分栏」「compact 显式退化」三档缩略图。否则 5 条校验规则和 4 档截图没有可视载体。

### D9. 校验：5 条可判定规则

1. `layoutVariant=listDetail` 时 `panes` 恰好一个 `list` + 一个 `detail`。
2. 组件 `pane` 必须命中 `panes[].id`；`single` 时禁止 `panes` 与组件 `pane`。
3. `orientation=landscape` 且 `widthClass=compact` 时禁止 listDetail，除非 `adaptiveRules` 显式设 `layoutVariant=single`。
4. 所有布局宽度必须是令牌引用，数值字面量报错。
5. `adaptiveRules[].set.layoutVariant` 只能取 `single`，只能出现在更窄的 widthClass。

### D10. 默认采纳的待确认项

以下沿用轮桌默认方案，落地时若用户/产品另选，P2/P3 相应调整：

- Tab 栏横屏锁「底部等宽不变形」，侧轨标【未验证】。
- 横屏内边距按尺寸类别保留 20/24，不新增令牌。
- 允许新增 `androidx.window`，只订阅/铰链，不参与断点。
- 横屏键盘走系统默认上推，标【未验证】。
- 接受「新增独立容器类型、38 签名不变、容器单独快照」的快照放宽口径。

## Component Adaptation Matrices

### iOS（MVP 8 组件 + 新容器）

> 当前 iOS 源码 0 处 size class 判断；下表是设计目标，不是已验证代码。验收证据在 P2/P3 产出。

| 组件 | 读取的 metrics 键 | Foundation 写入 / 计算 | 适配行为 | 验收证据 |
| --- | --- | --- | --- | --- |
| WDNavigationBar | `widthClass`、`orientation`、`navTitleMode` | 横屏或 widthClass ≥ regular 时写 `navTitleMode=.inline`；否则沿用调用方 mode | 大标题只在竖屏 compact 保留；横屏/regular+ 强制内联 44；滚动折叠逻辑不变；不新增 init 参数 | 快照 `NavBar_iPhoneLandscape_inline`、`NavBar_iPadLandscape_inline`；断言 mode=.inline 且高 44 |
| WDTabBar | `tabBarLayout`、`safeAreaBottom` | MVP 恒写 `tabBarLayout=.bottomEqualWidth`（不产出侧轨） | 底部悬浮玻璃胶囊保持；2–5 项等分；横屏底部安全区由 metrics 承担；不转侧轨 | 快照 `TabBar_iPhoneLandscape_bottom`；点击命中测试；断言无 sidebar 布局 |
| WDBottomSheet | `widthClass`、`sheetMaxWidth` | `sheetMaxWidth` 取 480 令牌；widthClass 由容器给出 | Compact：底部全宽；Regular/Expanded：居中卡片，maxWidth 480；档位/圆角/把手不变 | 快照 `Sheet_iPhoneLandscape`、`Sheet_iPadLandscape_centered`；断言宽 ≤ 480 |
| WDAlert | `alertMaxWidth` | 平台常量 270（F 键，不进共享 U 令牌） | 居中定宽，不随容器拉伸；横屏与竖屏同宽 | 两档宽度快照；断言宽 = 270 ± 1 |
| WDListSection / WDListRow | `paneWidth`、`contentMaxWidth`、`widthClass` | 分栏时 paneWidth 由容器给（320–360）；单列时 contentMaxWidth 640/720 | 分栏时列表按 list pane 限宽，不套整版 640；行高/密度不变；选中态受控 | 快照 `ListPane_320`、`ListPane_360`；UI 测试选中、空详情、返回清空；断言行宽 ≤ pane |
| WDFormRow | `contentMaxWidth`、`widthClass` | 640/720 | 表单仍单列居中；Regular+ 标签/控件同一行；AX 字号自动上下；不做双列表单 | 快照 `Form_iPadLandscape_720` 字体 100%/200%；断言宽 ≤ 720 且单列 |
| WDCard | `contentMaxWidth`、`widthClass` | 640/720 | 列宽由容器宽计算，不硬编码列数；Regular+ 且每列 ≥ 300 才两列；同行等高；媒体最小高 96 | 三档 widthClass 快照；断言列数与等高 |
| WDEmptyState | `widthClass`、`contentMaxWidth` | 640/720；文本最大宽 240 不变 | 居中限宽，不做全宽拉伸；用作 detail 空详情态 | 快照 `EmptyState_iPadLandscape`；断言文本宽 ≤ 240 |

**新增容器（非 38 canonical 组件）**

| 类型 | 读取 | 行为 | 验收 |
| --- | --- | --- | --- |
| `WDListDetailContainer`（新） | `containerWidth`、`widthClass`、`paneWidth` | 唯一宽度真源；≥840 两栏，<840 按显式退化单列；受控选中 + 回调；空详情插槽；不接管导航/状态恢复 | 3 档宽 × 字体 100%/200% 快照；38 组件符号快照零变更；容器单独快照 |

### Android（MVP 8 组件 + 新容器）

| 组件 | 读取的 metrics 键 | 适配层写入 | 适配行为 | 验收证据 |
| --- | --- | --- | --- | --- |
| WDNavigationBar | `widthClass`、`orientation`、`navTitleMode` | 横屏或 ≥ regular 写 inline | 大标题降级内联；栏高取令牌 | screenshot `NavBar_landscape_compact` + 内联断言 |
| WDTabBar | `tabBarLayout`、`safeAreaBottom` | bottomEqualWidth | 底部等宽、不转侧轨；标签不被压缩 | screenshot + Compose 点击命中测试 |
| WDBottomSheet | `widthClass`、`sheet.maxWidth` | 480 | Expanded 居中卡片 `widthIn(max=token)`；compact 底部 | screenshot + `assertWidthIsAtMost` |
| WDAlert | `alert.maxWidth` | 平台常量 | 居中定宽，不随容器拉伸 | 两档宽度 screenshot |
| WDListSection / WDListRow | `paneWidth`、`content.maxWidth` | pane 宽 / 640/720 | 分栏按 pane 限宽；选中态受控 | screenshot + UI 测试（选中、空详情、返回清空） |
| WDFormRow | `content.maxWidth` | 640/720 | 表单限宽居中；标签与输入同一行 | 字体 100%/200% screenshot |
| WDCard | `content.maxWidth` | 640/720 | 列宽由容器计算，不硬编码列数 | 三档 widthClass screenshot |
| WDEmptyState | `widthClass`、`content.maxWidth` | 640/720 | 限宽居中，不做全宽拉伸 | screenshot |

**新增容器（非 38 canonical 组件）**

| 类型 | 读取 | 行为 | 验收 |
| --- | --- | --- | --- |
| `WdListDetailContainer`（新，命名以 Android 契约为准） | `LocalLayoutMetrics.containerWidth/widthClass/paneWidth` | 唯一宽度真源；≥840 两栏；受控选中 + 回调；不接管导航/状态恢复；内部只薄适配 `ListDetailPaneScaffold`，不原样透出 | 3 档宽 × 字体 100%/200% screenshot；38 组件签名/快照不变 |

> MVP 之外的其余 30 个 canonical 组件不读取新 metrics、不改变横版行为；其公开签名与符号快照必须保持不变。

## Phasing and Acceptance

| 阶段 | 交付物 | 验收证据 | 标【未验证】 |
| --- | --- | --- | --- |
| P1 规范与 Schema | 09-layout 横版语法与 pane 策略；Page Spec 1.2 字段；validate-spec 5 条规则；U 令牌；3 个 1.2 模板 | 令牌 DTCG diff；1.1 存量模板全过；5 条规则各 1 正 1 反；3 个模板 validate 通过 | — |
| P2 预览与两端底座 | render-spec/画廊参数化；iOS Foundation metrics + onGeometryChange；Android LocalLayoutMetrics + WindowInfoTracker；两端分栏容器 | 同一 Spec 渲染竖/横/分栏/退化 4 档截图；metrics 注入单测；容器 3 档 × 字体 100%/200% 基线；38 组件符号快照零变更 | Stage Manager/多窗口、折叠铰链、侧向安全区与键盘联动 |
| P3 组件落地 | 两端 8 组件适配；2 张 golden page（横屏一级页、iPad 分栏） | 每组件截图基线 + 两端并排、点击命中、选中/空详情/返回清空 | 导航轨/侧栏、ActionSheet→Popover、宽屏 Popover 形态 |

## Risks / Trade-offs

- **iOS 17 可用性** → 单值 `onGeometryChange` 自 iOS 16 可用，最低 iOS 17 满足；双值重载是 iOS 18，禁止使用。P2 在 iOS 17 模拟器跑一次 metrics 注入测试。
- **metrics 注入缺失** → 默认值 = 竖屏 Compact，旧 1.1 页面像素不变；宿主未安装适配层时不会误触发横版。
- **Android 配置变更/分屏滞后** → `WindowInfoTracker` 订阅 + `LocalConfiguration` 变化重组；P2 加旋转/分屏/折叠的 metrics 陈旧测试。
- **Page Spec 1.2 兼容性** → `schemaVersion` 同时接受 1.1/1.2；1.2 字段全可选；1.1 模板与 38 组件 enum 零变更；validate-spec 对 1.1 不新增错误。
- **快照连续性** → 只新增独立容器类型，不改 38 个签名/默认参数；容器单独基线；P2 用 `dump-api` 证明零 diff。
- **跨端观感差异** → 栏高/弹层/安全区归 F，接受 2–4dp 差异；每端各出一张图，不承诺像素一致。
- **矩阵是设计目标而非已验证实现** → iOS 当前 0 处 size class；矩阵行必须在 P2/P3 用快照/UI 测试回填，未跑项标【未验证】。
- **Tab 栏侧轨缺失** → MVP 锁底部等宽；侧轨要求会改变布局语法与导航结构，留待后续 change。

## Migration Plan

1. **P1 只改规范与 Schema**：1.1 页面完全不变；新增 1.2 字段全可选；令牌只增不改；validate-spec 对 1.1 保持原结果。
2. **P2 底座先于组件**：metrics 默认竖屏 Compact；分栏容器是新增类型；预览先支持 1.2，1.1 仍按 390px 竖屏渲染。
3. **P3 组件按 metrics 渐进生效**：只有 1.2 规格声明横版/分栏时，组件才走新路径；竖屏路径逐像素保持。
4. **回滚**：删除/停用 1.2 `layout` 即回到 1.1 语义；无需数据迁移；令牌与容器可保留但不被引用。
5. **发布顺序**：设计仓 P1 合入并冻结令牌 → iOS/Android P2/P3 分别合入 → 双端 golden page 并排验收 → 才允许在报告里写“已验证”。

## Pending Confirmation

轮桌的 5 个默认项（Tab 栏底部等宽、20/24 内边距、`androidx.window` 依赖、键盘上推、容器快照放宽）已按 D10 采纳为本次设计前提；若用户/产品另选，先改 `proposal.md` 与本节的默认，再调整 P2/P3 任务，不在实现中临时改口径。
