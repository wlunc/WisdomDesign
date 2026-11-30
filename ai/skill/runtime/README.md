# AI Skill 运行时工具

本目录是 Core Skill 的确定性运行时脚本；只读按需加载，不猜测平台 API。
本文件随包分发，命令按**包根目录**书写；在 wisdomdesign 源码仓中运行时给路径加 `ai/skill/` 前缀即可。

## validate_spec

```bash
node runtime/validate-spec.js --file page-spec/examples/task-list.valid.json --json
```

- 读取 `page-spec/schema.json` 执行结构校验（`schemaVersion` 接受 1.1 / 1.2），并补充语义规则：
  - 1.1：emphasis 由 `variant` + 契约默认值推导（一屏最多一个 primary）、`variant` 必须存在于契约枚举、`primaryAction` 必须被某 region 的 `action` 承接、`tabRoot` 不得用 `WDNavigationBar`、`extension.id` 必须已登记。
  - 1.2 布局（docs/09-layout.md §5.5）：`LAYOUT_PANE_INCOMPLETE`（listDetail 必须恰好一个 list + 一个 detail）、`LAYOUT_PANE_REFERENCE`（`regions[].pane` 必须命中 `panes[].id`；single 不得出现 panes / 组件级 pane）、`LAYOUT_LANDSCAPE_COMPACT_SPLIT`（横屏 compact 禁分栏，除非 `adaptiveRules` 显式降级为 single）、`LAYOUT_WIDTH_NOT_TOKEN`（布局宽度只能是令牌路径，数值字面量报错）、`LAYOUT_ADAPTIVE_DIRECTION`（只能 `listDetail → single` 单向降级，且只写在更窄或同档的 widthClass）。
  - 结构层：`layout` 是 1.2 字段；1.1 文档携带 `layout` 会报 `LAYOUT_REQUIRES_SCHEMA_1_2`，省略 `layout` 的 1.1 规格行为与旧版逐字节一致。
- 错误对象固定为 `{ code, jsonPath, message, suggestion }`；另有 `warnings` 通道（如 `PROPOSED_EXTENSION`、`STATE_INCOMPLETE`），**warning 不阻断**，但会打印出来供评审。
- 报告分开给出 `structureValid` 与 `semanticValid`（以及 `gates.structure` / `gates.semantics`）：结构通过只代表结构，原生编译、快照/UI、设计评审与宿主加载均为 `not-evaluated`。
- 退出码：0 通过；1 校验失败（结构或语义）；2 用法 / IO / JSON 解析错误。

## get_component

```bash
node runtime/get-component.js --id WDButton --json
node runtime/get-component.js --query 搜索 --limit 8 --json
```

- `--id` 做 canonical 精确查询，只返回一张语义卡摘要。
- `--query` 搜索用途、alias 与组合语义，默认最多 8 条，硬上限 20 条；返回 `totalCandidates` 与 `truncated`。
- 未知 ID 返回可操作建议与少量真实 sampleIds，不编造相近组件或平台 API。
- catalog / overlay / card 路径均检查边界，拒绝逃逸 Skill 包；默认 catalog 同时适配源码布局（`core/catalog`）与打包布局（`catalog`）。
- 退出码：0 命中；2 用法 / 路径错误；3 未找到。

## resolve_token

```bash
node runtime/resolve-token.js --path text.tertiary
node runtime/resolve-token.js --path text.on-fill --scheme dark --json
```

- 读包内 `tokens/wisdom.tokens.json`，解析一个 DTCG 叶子路径，返回 `value` / `description` / `source` / 令牌文件 `sha256`。
- 无 scheme 的简写（`text.tertiary`）按 `semantic.light.*` 解析；`type.*` 映射到 `typography.*`，`derived.*` 映射到 `color.derived.*`。
- 解析不到返回 `found:false`，提示「不要自造数值」，绝不猜相近令牌。
- 路径只允许点分令牌名，`..` 等一律用法错误。
- 退出码：0 命中；2 用法 / 路径错误；3 未找到。

## render_spec

```bash
node runtime/render-spec.js --file page-spec/examples/task-list.valid.json --out task-list.preview.html
node runtime/render-spec.js --file my-spec.json --scheme dark --out preview-dark.html
node runtime/render-spec.js --file my-spec.json --out preview.html --png preview.png
node runtime/render-spec.js --file my-spec.json --annotate --out preview-annotated.html
# 设备框参数化：{orientation, widthClass, pane} 四档
node runtime/render-spec.js --file page-spec/examples/ipad-split.valid.json --frame split --out split.html
node runtime/render-spec.js --file page-spec/examples/ipad-split.valid.json --frame landscape --out landscape.html
node runtime/render-spec.js --file page-spec/examples/ipad-split.valid.json --frame degraded --out degraded.html
```

- 默认输出**给人看的页面预览**：每个 scheme 一块手机屏幕，按 region 组合成页面（导航栏、列表、卡片、表单、FAB、Tab 栏等），浅 / 深色并排；占位文案取自 region 的 `intent`，不伪装成最终内容。人可以直接打开 HTML 读布局与层级。
- 设备框按 `{orientation, widthClass, pane}` 参数化，默认 `--frame auto` 按 Page Spec 的 `layout` 取档：1.1（无 `layout`）仍只输出 **390px 竖屏单列**；1.2 横屏单列追加 `landscape`（844 × 390，内容最大宽取 `content.maxWidth.compact`）；`listDetail` 追加 `split`（list pane 宽取 `pane.listWidth.default`，detail ≥ 480）；有显式 `adaptiveRules → single` 时再追加 `degraded`。
- `--frame portrait|landscape|split|degraded` 强制单档，便于同一份 1.2 规格输出四档对照；`split` 需要规格声明 `layout.panes`（缺 panes 以退出码 2 报错，不猜分栏）。
- 设备框尺寸、机身与屏幕圆角是呈现几何，不是设计令牌；内容最大宽、pane 宽、间距、颜色仍全部在运行时从 `tokens/wisdom.tokens.json` 读取。
- `--annotate` 在同一页面上叠加 component / kind / variant / action 标签与页面事实表，供评审取证；默认预览不带这些调试标记。
- 所有**应用内视觉数值在运行时从 `tokens/wisdom.tokens.json` 派生**（语义色槽、间距、圆角、字阶、阴影各生成一条 CSS 变量）。包内没有第二份配色，因此不存在「预览与令牌不一致」这种漂移。机身、屏幕圆角是呈现画布常量，不属于设计令牌。
- 输出确定性：同一 spec 逐字节相同，无时间戳、无绝对路径、无脚本、无外链，可直接进 CI diff。
- `--png <file>` 可选：用本机 headless Chrome/Chromium 把同一份 HTML 栅格化，方便在聊天 / 工单里直接看；找不到浏览器时 HTML 仍然写出，命令以 2 退出并提示 `CHROME_PATH`。HTML 是正式产物，PNG 只是渲染。
- 报表的 `gates` 与 `validate_spec` 口径一致：`structure=passed`，而 `nativeCompile / snapshotUi / visualDesignReview / hostLoad` 全部 `not-evaluated`。页面顶部同样写明「结构预览，非最终视觉」。
- 退出码：0 成功；2 用法 / IO / JSON 解析 / PNG 渲染错误。

测试（仅源码仓，不在包内）：`node tools/ai-skill/tests/runtime.test.js`。
