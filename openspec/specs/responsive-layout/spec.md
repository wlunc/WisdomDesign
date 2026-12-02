# responsive-layout Specification

## Purpose

定义 WisdomDesign 在横版（landscape）下的布局行为：以容器宽为唯一断点真源，覆盖手机横屏响应式变体与平板 list+detail 两栏，并约束两端组件只读布局度量与验收证据。

## Requirements

### Requirement: 横版 MVP 范围

系统 SHALL 将横版 MVP 限定为手机横屏响应式变体与平板/iPad list+detail 两栏；导航轨/侧栏、多窗口/Stage Manager、折叠铰链、16:9 独立画布 MUST NOT 进入 MVP，并 MUST 记录为【未验证】。

#### Scenario: 范围判定
- **WHEN** 设计或实现提出一个横版需求
- **THEN** 该需求 MUST 被归入手机横屏、平板两栏或【未验证】三类之一

#### Scenario: 排除项
- **WHEN** 需求涉及导航轨、Stage Manager、折叠铰链或 16:9 画布
- **THEN** 该需求 MUST 标为【未验证】且不进入 MVP 验收

### Requirement: 容器宽断点

系统 SHALL 以容器宽（container width）作为 Compact/Regular/Expanded 的唯一断点来源：Compact < 428、Regular 428–743、Expanded ≥ 744；组件 MUST NOT 用屏幕宽、设备型号或第二次窗口 size class 判断覆盖该结果。

#### Scenario: 分屏宽度
- **WHEN** 页面处于 iPad 分屏且容器宽为 600
- **THEN** 系统 MUST 按 Regular 处理，而不是按设备型号或全屏宽处理

#### Scenario: 禁止二次判断
- **WHEN** 组件已从 layout metrics 收到 widthClass
- **THEN** 组件 MUST NOT 再调用 WindowSizeClass、窗口宽或设备方向做第二次判断

### Requirement: 手机横屏语法

系统 SHALL 在手机横屏保持单列：左右边距 20、内容最大宽 640 居中；MUST NOT 做双列；大标题导航 MUST 降级为内联标题；Tab 栏 MUST 保持底部等宽形态。

#### Scenario: 手机横屏一级页
- **WHEN** 容器为 Compact 且 orientation 为 landscape
- **THEN** 内容 MUST 单列、边距 20、最大宽 640，且导航标题为内联

#### Scenario: 禁止双列
- **WHEN** 手机横屏且每列无法达到 300 宽
- **THEN** 页面 MUST NOT 排成双列

### Requirement: 平板两栏与 pane 策略

系统 SHALL 在总宽 ≥ 840 时允许 list+detail 两栏：list pane 宽 320–360，detail pane 最小 480；列表选中 MUST 受控，空详情 MUST 有空状态，返回 MUST 清空选中；不足 840 时 MUST 退化为单列。

#### Scenario: 分栏阈值
- **WHEN** 容器总宽为 820
- **THEN** 页面 MUST 使用单列，而不是压缩成两栏

#### Scenario: 空详情
- **WHEN** 分栏已选中列表项但详情尚未加载
- **THEN** detail pane MUST 显示空状态，而不是空白或自动跳页

### Requirement: 显式退化

系统 SHALL 通过 `adaptiveRules` 的 `set.layoutVariant` 显式声明从 listDetail 到 single 的退化；退化 MUST 只允许取 single，且 MUST 只出现在更窄的 widthClass；容器 MUST NOT 隐式改变布局形态。

#### Scenario: 紧凑退化
- **WHEN** 规格声明 listDetail，但容器进入 Compact
- **THEN** 规格 MUST 显式声明 `layoutVariant=single`，否则校验失败

#### Scenario: 单向限制
- **WHEN** 规格试图在 adaptiveRules 中把 single 升为 listDetail
- **THEN** 校验 MUST 报错

### Requirement: 只读布局度量

系统 SHALL 由平台适配层提供只读布局度量：iOS 由 Foundation 写入 `WDSizeClass`/`WDLayoutMetrics`，Android 由适配层 provide `LocalLayoutMetrics`；38 个 canonical 组件 MUST 只读这些度量，MUST NOT 新增默认参数，MUST NOT 在组件内写 Environment。

#### Scenario: iOS 注入
- **WHEN** 设备旋转或分屏宽度变化
- **THEN** Foundation MUST 用容器实测更新 metrics，组件 MUST 在下一次渲染读到新值

#### Scenario: Android 注入
- **WHEN** 配置变更、分屏或折叠状态变化
- **THEN** 适配层 MUST 更新 `LocalLayoutMetrics`，组件 MUST 只读该值

### Requirement: 分栏容器边界

系统 SHALL 提供只读分栏容器原语（iOS `WDListDetailContainer`，Android 对应容器）：容器 MUST 以 layout metrics 为唯一宽度真源，MUST 以受控选中 + 回调暴露交互，MUST NOT 接管导航或状态恢复；容器 MUST 作为独立类型新增，不进 38 组件 enum，38 个既有签名与符号快照 MUST 保持不变。

#### Scenario: 宿主导航
- **WHEN** 用户在分栏中选中列表项
- **THEN** 容器 MUST 通过回调通知宿主，而不是自行 push 详情页

#### Scenario: 快照边界
- **WHEN** 新增分栏容器
- **THEN** 38 个 canonical 组件的符号快照 MUST 零变更，容器 MUST 单独建快照

### Requirement: 横版预览与验收

系统 SHALL 将预览设备框参数化为 `{orientation, widthClass, pane}`，并 MUST 提供横版单列、分栏、紧凑显式退化三档预览；每个 MVP 阶段 MUST 有对应截图、单测或并排比对证据；未执行项 MUST 标【未验证】。

#### Scenario: 预览参数
- **WHEN** 渲染一个含 `layout` 的 Page Spec
- **THEN** render-spec MUST 按规格声明的 orientation/widthClass/pane 渲染，而不是固定 390px 竖屏

#### Scenario: 验收证据
- **WHEN** 组件进入横版 MVP
- **THEN** 该组件 MUST 至少有横屏截图或断言之一，未覆盖项 MUST 标【未验证】
