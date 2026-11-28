<!-- GENERATED FILE - DO NOT EDIT. -->
<!-- Source: wisdomdesign design truth sources via tools/ai-skill/lib/extract-design.js. -->
<!-- Regenerate with: node tools/ai-skill/lib/extract-design.js | node tools/ai-skill/lib/generate-core-catalog.js --out <dir> -->
<!-- No platform API claims are included. -->

# WDSwitch 语义卡

Component: `WDSwitch`
Spec: `docs/specs/01-basic.md` (number 5)
Contract: `contracts-digest.json#WDSwitch` (source `contracts/WDSwitch.yaml`, sha256 `7189a1ea57fc81d37f96b4658482df32bddc2b82c7b88a72ccc7606289413719`)

## 用途（来自正式规格 §1）

**即时生效**的布尔开关。拨动即写入，没有确认按钮。

- **用**：共享给家人、每日提醒、免打扰
- **不要用**：需要点"保存"才生效的设置（用 `WDCheckbox`）；二选一（用 `WDSegmentedControl` 或 Radio）；会触发不可逆操作的开关

## 来源追溯

- `docs/specs/01-basic.md:444,446,448,449,451,453,455,457,461,462,464,466,470,471,473,475,479,480,481,482,484,486,487,488,490,492,493,495,499,500,501,502,504,508,509,510,512,514,516,517,518,519,520`

## 设计者摘要

圆角 `radius.full`。

## 解剖（来自正式规格 §2）

- 轨道 + 滑块两段。轨道承担状态色，滑块承担位置。整行可点时，标签在左、开关在右。（`docs/specs/01-basic.md:455`）

## 尺寸（来自正式规格 §3）

- 档=标准; 轨道=51×31; 圆角=`radius.full`; 滑块直径=27（轨道高 − 4）; 行程=20（`radius.full` = 999）（`docs/specs/01-basic.md:461`）
- 档=紧凑; 轨道=40×24; 圆角=`radius.full`; 滑块直径=20; 行程=16（`radius.full` = 999）（`docs/specs/01-basic.md:462`）
- 滑块上下左右各留 2 的内边距。（`docs/specs/01-basic.md:464`）

## 变体（来自正式规格 §4）

- 变体=标准; 说明=只有标签（`docs/specs/01-basic.md:470`）
- 变体=带描述; 说明=标签下方一行 `type.footnote` 用 `text.secondary`，说明开关的后果（"关闭后不再收到推送"）（`type.footnote` = 13/18 · 400；`text.secondary` = 浅 #3E5764 / 深 #A4BCCB）（`docs/specs/01-basic.md:471`）
- 描述只在"用户不看清后果就会误操作"时使用，不是默认。（`docs/specs/01-basic.md:473`）

## 状态（来自正式规格 §5）

- 状态=关; 视觉=轨道 `border.hairline-strong`，滑块白; 动效=—; 触觉=—（`docs/specs/01-basic.md:479`）
- 状态=开; 视觉=轨道 `gradient.mid`，滑块白; 动效=轨道 260ms，滑块 300ms; 触觉=轻（`docs/specs/01-basic.md:480`）
- 状态=按下; 视觉=滑块临时放大到 1.06; 动效=100ms; 触觉=—（`docs/specs/01-basic.md:481`）
- 状态=禁用; 视觉=整体 40%，不响应; 动效=无; 触觉=无（`docs/specs/01-basic.md:482`）

## 布局（来自正式规格 §6）

- 开关固定在行右侧，与右边缘间距 `space.5`（16）（`docs/specs/01-basic.md:486`）
- 整行可点：点击标签区域同样切换，热区不小于 `size.touch-target-min-ios`（Android 用 `size.touch-target-min-android`）（`docs/specs/01-basic.md:487`）
- 与上一行的间距 `space.4`（12）（`docs/specs/01-basic.md:488`）

## 内容（来自正式规格 §7）

- 标签 4–10 个汉字，动词或名词短语，不用疑问句（`docs/specs/01-basic.md:492`）
- 描述一行，最多 18 个汉字，超过换成两行说明文字而不是截断（`docs/specs/01-basic.md:493`）

## 交互（来自正式规格 §8）

- 操作=点击轨道; 结果=切换，立即写入（`docs/specs/01-basic.md:499`）
- 操作=拖动滑块; 结果=实时跟随手指，松手按位置吸附到最近的一端（`docs/specs/01-basic.md:500`）
- 操作=点击标签区域; 结果=同点击轨道（`docs/specs/01-basic.md:501`）
- 操作=写入失败; 结果=轨道回弹到原位置 + `WDBanner` 说明原因，**不做静默失败**（`docs/specs/01-basic.md:502`）

## 动效（来自正式规格 §9）

- 过渡=滑块位移; 令牌=`motion.component.switch-knob` 300ms，`cubic-bezier(.2, 1.5, .45, 1)`（`docs/specs/01-basic.md:508`）
- 过渡=轨道变色; 令牌=`motion.component.switch-track` 260ms 线性（`docs/specs/01-basic.md:509`）
- 过渡=按下放大; 令牌=`motion.duration.instant` 100ms（`docs/specs/01-basic.md:510`）
- 滑块用弹性曲线，轨道用线性——两者时长不同步是刻意的，视觉上滑块"甩"到位、底色随后跟上。（`docs/specs/01-basic.md:512`）

## 无障碍（来自正式规格 §10）

- 角色为 `switch`，状态为"开"/"关"，读屏读"共享给家人，开，开关"（`docs/specs/01-basic.md:516`）
- 带描述时，描述并入朗读内容（`docs/specs/01-basic.md:517`）
- 触控热区 ≥ 44×44（`docs/specs/01-basic.md:518`）
- 开关状态**不能只靠颜色**表达，滑块位置是主要信号，颜色是辅助（`docs/specs/01-basic.md:519`）
- 禁用态标注为不可用，不可从无障碍树中移除（`docs/specs/01-basic.md:520`）

## 契约摘要（来自 YAML）

- params: 4
- slots: label
- enums: WDSwitchSize

## 检索与组合 overlay（不得覆盖真源）

- searchAliases: 开关, 拨动开关, toggle, switch
- combinesWith: none
- pageRegions: form, collection-item

## 平台说明

本卡不包含任何 Swift / Kotlin 平台 API 猜测，也不转载正式规格 §11 的平台差异结论：
Core 只发布设计语义；§11 由对应平台 Provider 的 API 卡承载。平台实现与证据只由 Provider 提供。
