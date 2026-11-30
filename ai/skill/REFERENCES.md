<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign truth sources via tools/ai-skill/cli.js build. -->

# REFERENCES · 真源路径与冲突裁决（按需加载）

SKILL.md 只放路由；本文件放需要时才加载的路径清单与裁决顺序。

## 路径前缀

| 前缀 | 含义 | 能不能读 |
| --- | --- | --- |
| `package:` | 在本 skill 包内 | 能，直接用 |
| `source-repo:` | 只在 wisdomdesign 源码仓内 | 不能；这里给出它的角色和裁决优先级 |

## 路径清单

| 事实 | 真源 | 包内形态 |
| --- | --- | --- |
| 平台 API 签名 | 目标 Provider 包 | `package: platforms/<id>/api-cards/` |
| 参数 / 槽位 / 默认值 / 枚举 | `source-repo: contracts/WD*.yaml` | `package: catalog/contracts-digest.json`（去平台语法的派生视图） |
| 用途 / 反例 / 状态 / 内容 / 无障碍 | `source-repo: docs/specs/01-basic.md, 02-advanced.md, 03-patterns.md` | `package: catalog/components/WD*.md`（逐行 sourceRefs） |
| 视觉数值 | `source-repo: tokens/wisdom.tokens.json` | `package: tokens/wisdom.tokens.json`（逐字节副本，哈希锁定）+ `runtime/resolve-token.js` |
| 布局 / 无障碍 / 内容规则 | `source-repo: docs/09-layout.md, 06-accessibility.md, 07-content.md` | 摘要见各语义卡；规则原文仅在源码仓 |
| 页面结构契约 | `source-repo: ai/skill/page-spec/schema.json`（1.1 冻结 / 1.2 可选 `layout`） | `package: page-spec/schema.json` |
| 横版布局规则 | `source-repo: docs/09-layout.md §5.5`（断点、pane 宽、显式退化、F 键登记） | 规则原文仅在源码仓；U 令牌随 `package: tokens/wisdom.tokens.json` 分发 |
| 扩展登记 | `source-repo: ai/skill/page-spec/extensions.json` | `package: page-spec/extensions.json` |

## 冲突裁决顺序

1. 平台真实 API / 签名：以 Provider 的已编译符号与源码证据为准，YAML 不得覆盖。
2. 参数 / 槽位 / 默认值 / 枚举：以 `contracts/WD*.yaml` 为准（包内用 digest，二者同源派生）。
3. 用途 / 反例 / 状态 / 内容：以 `docs/specs/*.md` 为准。
4. 视觉数值：以 `tokens/wisdom.tokens.json` 为准 —— 但**先确认该值已被断言覆盖**（`tools/token-build/build.js` 的对比度与渐变断言）；已知未裁定项见源码仓 `KNOWN_GRADIENT_EXCEPTIONS`，不要当作正确值照抄。
5. 布局 / 无障碍 / 内容规则：以 `docs/09`、`06`、`07` 为准。
6. 验证状态：以报告证据为准，不以后填的状态字段为准。

## 扩展登记的持久化模型

| 层 | 角色 | 能不能改 |
| --- | --- | --- |
| 本包 `page-spec/extensions.json` | **构建产物**，随每次 `cli.js build` 从源仓整目录覆盖 | **不能**：手改会在下次重建时消失 |
| wisdomdesign 源仓 `ai/skill/page-spec/extensions.json` | **唯一真源** | 通过 PR 修改 |
| 使用者（产品仓） | 提案方 | 向源仓提 PR；产品仓内可自行存档一份副本仅供留证，**不能让校验通过** |

- 校验器读的是包内副本。包内副本缺失/损坏会报 `REGISTRY_MISSING` / `REGISTRY_CORRUPT`，**这是安装或构建链路的问题，不要去改 Page Spec**。
- 构建时会断言：登记文件存在且合法、id 唯一、`basedOn`/`status` 齐全、`reviewRef` 能在包内解析（或显式标为外部 URL）。任一条不满足即构建失败，所以「登记曾经存在但没提交」这类问题在 CI 就会死掉。
- `reviewRef` 是**包内**相对路径；要引用提案方仓里的评审，用 `proposalSource: { repo, path, anchors }` 显式声明，不要把别的仓的相对路径写进 `reviewRef`。

## 已知未裁定项（截至 2026-11-28）

| 项 | 现状 | 影响 |
| --- | --- | --- |
| `semantic.dark.text.on-fill` = `#DCEEF4` | 在 `gradient.fill` 起点 `#1677B3` 上 4.07:1，低于规格 §10 的 4.5 | 深色 filled 按钮的白色系文字；WCAG 大字 3:1 达标，内部 4.5 未达标。设计侧裁定前**不要**引用 gallery 的 `#FFFFFF` 当规范，也不要宣称已通过 |
| `design/gallery/**` | 已与令牌对账（0 漂移，1 例外），但仍是**手写**副本 | 视觉参考可以看，规范值一律用 `runtime/resolve-token.js` |

## UI 扩展提案裁定（截至 2026-11-29）

四条 WisdomUI 扩展提案（提出方为外部仓 `HOH`）在本轮的处置。评审原文在提出方仓，不随包发布；这里只留包内可解析的结论与迁移路径。

| 扩展 | 裁定 | 怎么用 / 不要怎么用 |
| --- | --- | --- |
| `WDStateSegment` | **已交付**为 canonical `WDStatusSelector`（38） | 用 `catalog/components/WDStatusSelector.md`；不要再把 `WDStateSegment` 当扩展使用 |
| `WDTabActionSlot` | 设计规格已签发（`source-repo: docs/15-tabbar-accessory.md`），**未实现**，等 `WDTabBarAccessory` 契约 | 登记保持 `proposed`；**不要自建** Tab 动作位，也不要把它写成普通 tab（动作按钮是 tablist 的 sibling，不参与「第 n 项，共 m 项」） |
| `WDTimeline` | 转为 R6 `Timeline` 配方（`source-repo: docs/specs/03-patterns.md`），**不新增组件** | 用 `WDListSection` + `WDListRow` + `WDToastAction` 的补充事件撤销；默认无连接线；不承诺行内撤销按钮 |

- 扩展登记的唯一真源仍是源仓 `ai/skill/page-spec/extensions.json`；本节的锚点供登记条目的 `reviewRef` 使用。
- `WDGridPicker`（图标网格）**从未登记**，按「暂不做组件」处理；需求记录为 `docs/specs/03-patterns.md` 的候选配方 C1（观察中），不是扩展。

### Page Spec 表达（C3，2026-11-29 裁定：0.2.0 不做正式表达）

动作位**不进 Page Spec schema**：`regions[]` 只有 `component`（38 闭集）/ `variant` / `action` / `extension`（`id` / `basedOn` / `status` / `note`）/ `itemPattern`，没有组件参数位。0.2.0 仍只经 `regions[].extension`（`id: WDTabActionSlot`，`status: proposed`）登记 —— 校验器给 `VALID` + `PROPOSED_EXTENSION` warning；写 `accessory` / `slotIndex` 会 `UNKNOWN_FIELD`，`kind: "custom"` 在 1.1 已删除。

- **怎么写**：图标 / 文案 / 第 k 格 / 语义容器 / B15 的交接写进页面交接正文（`source-repo: docs/15-tabbar-accessory.md` §5 / §6 / §11 / §12），可判定性放 `acceptance` 文案。
- **重开条件（四条同时满足才动 schema）**：① 动作位过转正门（登记不再是 `proposed`）；② `contracts/WDTabBar.yaml` 已落 `accessory` 参数、digest 能给出参数形状（Page Spec 不得先于契约）；③ 至少一个页面/宿主工单需要 spec 级表达（不是「想知道怎么做」）；④ 按 Page Spec minor（1.2）走 `schemaVersion` + examples/invalid-cases/tests + 重生成包，与 `CHANGELOG` / `UPGRADING` 同批。

### Page Spec 1.2 布局表达（2026-11-30）

1.2 只为**横版布局**开了一次 minor：根级可选 `layout`（`orientation`、`viewport.widthClass`、`viewport.breakpointSource=container`、`layoutVariant`、`maxContentWidth`、`panes[]`、`adaptiveRules[]`）加 `regions[].pane`。

- 真源：结构以 `source-repo: ai/skill/page-spec/schema.json` 为准，规则原文以 `source-repo: docs/09-layout.md §5.5` 为准；U 令牌（`breakpoint.*` / `content.maxWidth.*` / `pane.listWidth.*`）以 `source-repo: tokens/wisdom.tokens.json` 为准。
- 布局宽度**只写令牌路径**（`panes[].width`、`panes[].minWidth`、`layout.maxContentWidth`）；数值字面量会被 `LAYOUT_WIDTH_NOT_TOKEN` 拒绝，不要用「先写数字再补令牌」的写法。
- 退化必须显式：`adaptiveRules[].set.layoutVariant` 只能取 `single`，只能写在更窄或同档的 `widthClass`；`single` 不能升级为 `listDetail`。
- `layout` 是 1.2 字段：1.1 文档携带它会报 `LAYOUT_REQUIRES_SCHEMA_1_2`；省略 `layout` 时 1.1 语义完全不变。
- F 键（`nav.bar.height.landscape`、`tabBar.height.landscape`、`sheet.maxWidth`、`alert.maxWidth`、`insets.strategy.*`）**只登记在各端文档**，不进共享令牌；不要拿设计仓的 U 令牌去断言两端像素一致。
- 预览：`runtime/render-spec.js` 的设备框按 `{orientation, widthClass, pane}` 取档（`--frame auto|portrait|landscape|split|degraded`）；1.1 规格仍只出 390px 竖屏，分栏预览的 list pane 宽取 `pane.listWidth.default`，不做第二份宽度真源。
- 1.2 **没有**组件参数位（如 Tab 动作位的 `accessory`）：上一节 C3 的四条重开条件仍未满足，布局字段不是打开组件参数位的先例。

## 实现超前于契约（截至 2026-11-29）

`contracts/*.yaml` 还没有跟上 B10–B17 / A-11 的公开增量（`source-repo: iOS/docs/DEBT-LEDGER.md` B-1）。**按 `contracts-digest.json` 判断「库里有没有这个能力」会误判**；下列组件以源码与平台 API 卡为准，契约落库前不要把 digest 当完整能力清单：

| 组件 | 实现有、契约缺 | 证据 |
| --- | --- | --- |
| `WDPullRefresh` | `onRefreshError` | B-1 |
| `WDSlider` | `showsValueLabel`、`rangeText` | B-1 |
| `WDSearchField` | `resultCount` | B-1 |
| `WDFAB` | `showsScrimWhenExpanded` | B-1 |
| `WDNavigationBar` | `followsScroll` | B-1 |
| `WDDatePicker` | `onClear` | B-1 |
| `WDAvatar` | `hostColor`、`WDAvatarImage`、照片 `init(image:)` 签名 | `source-repo: iOS/CHANGELOG.md` A-11 条目 |

## 不要做的事

- 不要重抄令牌数值到 spec 或代码里；用 `runtime/resolve-token.js --path <token>`。
- 不要把 `design/gallery/**` 当规范源；它是展示物，且历史上落后令牌两轮。
- 不要用 `kind: "custom"` 绕开语义规则 —— 1.1 已删除该值；产品特有组合请走 `page-spec/extensions.json`。