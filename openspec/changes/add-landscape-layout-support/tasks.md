# Tasks

## 1. P1 规范与 Schema

- [x] 1.1 在 `docs/09-layout.md` 增加横版设计语法与 pane 策略（手机横屏单列、平板两栏、≥840 阈值、pane 320–360/≥480、空详情、显式退化、Tab 栏/弹层/安全区边界），并更新 §9 验收清单；验证：`grep -n '^### 5.5' docs/09-layout.md` 命中且文档评审通过。
- [x] 1.2 在 `ai/skill/page-spec/schema.json` 增加 1.2 根级 `layout` 对象、`panes[]`、`adaptiveRules[]`、`regions[].pane`，并让 `schemaVersion` 同时接受 1.1/1.2；验证：schema 可被 JSON 解析，1.1 的三个 examples 全部 validate 通过。
- [x] 1.3 在 `ai/skill/runtime/validate-spec.js` 增加 5 条语义规则（pane 完整性、pane 引用、landscape+compact 禁分栏、宽度令牌引用、单向降级）；验证：每条规则各 1 正 1 反 fixture，`node ai/skill/runtime/validate-spec.js --file <fixture> --json` 的 valid/errors 符合预期。
- [x] 1.4 在 `tokens/wisdom.tokens.json` 增加 U 令牌（3 个断点、2 个内容最大宽、`pane.listWidth` 的 min/default/max），把 F 键写进 09-layout/平台文档而不进共享令牌；验证：`node tools/token-build/build.js --check` 通过，DTCG diff 只有新增键。
- [x] 1.5 新增 3 个 1.2 Page Spec 模板（横屏一级页、iPad 分栏、compact 显式退化）；验证：三个模板 `validate-spec` 均通过，1.1 模板输出与改动前一致。
- [x] 1.6 更新 AI skill 的 schema/validator/renderer 说明与 truth-source 引用，重新生成 core dist；验证：`node tools/ai-skill/cli.js build` 通过，生成物与源文件一致。
- [ ] 1.7 扩展 `tools/token-build/build.js`，把 `breakpoint.*`、`content.maxWidth.*`、`pane.listWidth.*` 真正 emit 到两端生成物；验证：`WDTokens.swift`/`WDTokens.kt` 出现 428/744/640/720/320/360 常量，`node tools/token-build/build.js --check` 通过，两端删除手写镜像常量后编译/单测通过。

## 2. P2 预览与两端底座

- [x] 2.1 把 `ai/skill/runtime/render-spec.js` 的设备框参数化为 `{orientation, widthClass, pane}`，按 Page Spec 的 `layout` 渲染；验证：同一 1.2 spec 输出竖屏/横屏/分栏/退化 4 档 HTML，1.1 spec 仍为 390px 竖屏。
- [x] 2.2 更新 `design/preview`、`design/gallery` 与 PWA 构建，新增「横版·单列 / 分栏 / compact 显式退化」三档缩略图；验证：`node tools/pwa/build.js --check` 通过，三档缩略图可见。
- [x] 2.3 在 iOS Foundation 实现 `WDSizeClass`/`WDLayoutMetrics` 与 `onGeometryChange` 单值重载注入（不使用 iOS 18 双值重载）；验证：注入单测覆盖竖屏/横屏/分屏，iOS 17 模拟器编译通过，未注入时默认竖屏 Compact。
- [x] 2.4 在 Android 适配层实现 `LocalLayoutMetrics` 与 `WindowInfoTracker`/`LocalConfiguration` 订阅；验证：旋转、分屏、折叠三类配置变更测试中 metrics 不陈旧，且容器内不再调用 `WindowSizeClass`。
- [x] 2.5 新增 iOS `WDListDetailContainer`（独立类型、受控选中、回调、空详情插槽、唯一宽度真源）；验证：3 档宽 × 字体 100%/200% 快照入库，`Scripts/dump-api.sh` 显示 38 组件零 diff，容器单独基线。
- [x] 2.6 新增 Android 分栏容器（薄适配 `ListDetailPaneScaffold`，不原样透出 API）；验证：3 档宽 screenshot 入库，38 组件公开 API 不变。
- [ ] 2.7 在两端 capabilities/verification 文档登记 metrics 契约、容器边界与【未验证】项；验证：文档只写已跑通项，Stage Manager/铰链/侧向安全区/键盘仍标【未验证】。

## 3. P3 组件落地

- [x] 3.1 iOS 按 design.md 的 8 组件矩阵适配（WDNavigationBar / WDTabBar / WDBottomSheet / WDAlert / WDListSection+WDListRow / WDFormRow / WDCard / WDEmptyState）；验证：每组件至少一条快照或断言（inline 44、底部等宽、sheet ≤480、alert 270、list pane 限宽、form ≤720、card 列数、empty ≤240）。
- [x] 3.2 Android 按 design.md 的 8 组件矩阵适配；验证：每组件至少一条 screenshot 或 UI 断言，且组件只读 `LocalLayoutMetrics`。
- [ ] 3.3 产出 2 张 golden page（横屏一级页、iPad 分栏）；验证：两端并排截图，选中/空详情/返回清空选中的 UI 测试通过。
- [ ] 3.4 抽检横屏 × 分屏 × AX 字号 × RTL 组合矩阵；验证：通过项进报告，未跑项标【未验证】，不写成“已验证”。

## 4. 跨端验收与文档

- [ ] 4.1 更新 iOS/Android 两端规格与差异登记（F 键、快照口径、metrics 契约、Page Spec 1.2 承接方式）；验证：文档与实现一致，C-15 命名表无未登记差异。
- [ ] 4.2 跑全量门禁：`node tools/token-build/build.js --check`、`node tools/pwa/build.js --check`、`validate-spec` 正反例、iOS `Scripts/ci.sh pr`、Android `./gradlew test`；验证：命令 exit 0，未跑项列入【未验证】。
- [ ] 4.3 检查 1.1 回归：1.1 模板校验、竖屏快照、38 组件符号快照与改动前一致；验证：diff 为空或仅新增容器基线。

## Workflow follow-up

- 在用户/产品确认 5 个默认项后，按本 change 的 P1 → P2 → P3 顺序 apply。
- 全部任务完成并评审通过后，再 archive 本 change，同步 `openspec/specs/` 主规格。
