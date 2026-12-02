# page-spec-layout Specification

## Purpose

定义 Page Spec 1.2 对横版布局的可选表达与校验规则，使横版可被声明、校验和预览，同时保持 1.1 规格与 38 组件枚举不变。

## Requirements

### Requirement: Page Spec 1.2 可选布局对象

系统 SHALL 允许 Page Spec 1.2 在根级使用可选 `layout` 对象，包含 `orientation`、`viewport.widthClass`、`viewport.breakpointSource`、`layoutVariant`、`panes[]`、`adaptiveRules[]`，并允许 `regions[].pane`；省略 `layout` 时 MUST 按 1.1 语义处理。

#### Scenario: 1.1 兼容
- **WHEN** 现有 1.1 规格不含 `layout`
- **THEN** 校验 MUST 继续通过，行为 MUST 与 1.1 完全一致

#### Scenario: 1.2 可选
- **WHEN** 1.2 规格只声明 `layout.orientation=landscape`
- **THEN** 其余字段 MUST 使用缺省值，且不要求 `panes`

### Requirement: pane 完整性与引用

系统 SHALL 要求 `layoutVariant=listDetail` 时 `panes[]` 恰好包含一个 `list` 和一个 `detail`；任一 `regions[].pane` MUST 命中 `panes[].id`；`layoutVariant=single` 时 MUST NOT 出现 `panes` 或组件级 `pane`。

#### Scenario: 缺失 pane
- **WHEN** listDetail 规格只有 list pane
- **THEN** 校验 MUST 报错并指出缺少 detail

#### Scenario: 悬空引用
- **WHEN** 组件的 pane 引用不存在的 id
- **THEN** 校验 MUST 报错并指出未命中的引用

### Requirement: 横屏紧凑禁分栏

系统 SHALL 在 `orientation=landscape` 且 `widthClass=compact` 时禁止 `layoutVariant=listDetail`，除非 `adaptiveRules` 显式把该组合降级为 `single`。

#### Scenario: 手机横屏分栏
- **WHEN** 规格声明 landscape+compact+listDetail 且没有显式退化
- **THEN** 校验 MUST 报错

#### Scenario: 显式退化放行
- **WHEN** 同一组合声明 `adaptiveRules` 将 layoutVariant 设为 single
- **THEN** 校验 MUST 通过

### Requirement: 宽度必须引用令牌

系统 SHALL 要求 `panes[].width`、`maxContentWidth` 等布局宽度使用令牌引用（字符串路径），MUST NOT 接受数值字面量；校验器 MUST 拒绝字面量并提示可用令牌。

#### Scenario: 字面量
- **WHEN** pane width 写成 320
- **THEN** 校验 MUST 报错

#### Scenario: 令牌引用
- **WHEN** pane width 写成 `pane.listWidth.default`
- **THEN** 校验 MUST 通过

### Requirement: 单向降级

系统 SHALL 只允许 `adaptiveRules[].set.layoutVariant` 取 `single`，且只允许在比基础布局更窄的 widthClass 上出现；MUST NOT 允许把 single 升级为 listDetail。

#### Scenario: 向上升级
- **WHEN** 基础布局为 single，adaptiveRules 试图设为 listDetail
- **THEN** 校验 MUST 报错

#### Scenario: 向下降级
- **WHEN** 基础布局为 listDetail，adaptiveRules 在 compact 设为 single
- **THEN** 校验 MUST 通过
