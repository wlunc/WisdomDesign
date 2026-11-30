# Proposal

## Why

横版（landscape）目前只有 `docs/09-layout.md` §5 的零散响应式规则：Page Spec 1.1 无法表达方向、视口或分栏，预览固定 390px 竖屏，iOS/Android 组件库均无容器尺寸类别判断。结果是横版设计不可表达、不可校验、不可预览，也无法用同一套证据验收。圆桌结论：能力可实施，但必须先锁定「手机横屏响应式变体 + iPad/平板 list+detail 两栏」两层 MVP。

## What Changes

- 在 `docs/09-layout.md` 增加横版设计语法与分栏 pane 策略（阈值、pane 宽、空详情、显式退化、Tab 栏/弹层/安全区边界），并更新 §9 验收清单。
- Page Spec 新增 1.2 版本与可选根级 `layout` 对象（orientation、viewport、layoutVariant、panes、adaptiveRules、regions[].pane）；省略时保持 1.1 语义。
- `validate-spec` 增加 5 条可判定规则：pane 完整性、pane 引用、landscape+compact 禁分栏、宽度必须引用令牌、单向降级。
- 令牌新增 U 键：断点 428/744/427、内容最大宽 640/720、`pane.listWidth` 的 min/default/max = 320/320/360；F 键只登记、不进入共享令牌。
- `render-spec` 与画廊设备框参数化为 `{orientation, widthClass, pane}`，新增「横版单列 / 分栏 / compact 显式退化」三档预览。
- 两端组件契约增加只读 layout metrics：iOS 由 Foundation 写 `WDSizeClass`/`WDLayoutMetrics`，Android 由适配层 provide `LocalLayoutMetrics`；38 个 canonical 组件签名不变。
- 新增独立只读分栏容器（iOS `WDListDetailContainer`，Android 对应容器）：不进 38 组件 enum、不新增默认参数、单独建快照；导航与状态恢复仍归宿主。
- 明确不进 MVP 并标【未验证】：导航轨/侧栏、多窗口/Stage Manager、折叠铰链、16:9 独立画布、ActionSheet→Popover、宽屏 Popover 形态。

## Capabilities

### New Capabilities
- `responsive-layout`: 横版范围、容器宽断点、分栏 pane 语义、安全区与栏形态、组件只读 metrics 契约、预览与验收。
- `page-spec-layout`: Page Spec 1.2 的布局表达、向后兼容与校验规则。

### Modified Capabilities
<!-- 无：本仓此前没有 OpenSpec 主规格，本次两个能力均为新增。 -->

## Impact

- 设计仓：`docs/09-layout.md`、`ai/skill/page-spec/schema.json`、`ai/skill/runtime/validate-spec.js`、`ai/skill/runtime/render-spec.js`、`tokens/wisdom.tokens.json`、`design/preview`、`design/gallery`、`design/pwa`、AI skill core dist。
- iOS：`Foundation` 的 metrics 环境键、8 个组件（WDNavigationBar / WDTabBar / WDBottomSheet / WDAlert / WDListSection+WDListRow / WDFormRow / WDCard / WDEmptyState）、新容器、快照与 UI 测试；38 组件 API 与符号快照不变。
- Android：`wisdom-ui` 的 `LocalLayoutMetrics`、8 个同名组件、新容器、Compose 与 screenshot 测试；新增 `androidx.window`，仅用于订阅/铰链，不参与断点。
- 跨仓：U/F 契约、令牌版本、Page Spec 1.2 与 1.1 双版本兼容；无 38 组件 breaking change。
