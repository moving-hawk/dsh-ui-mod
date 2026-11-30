# dsh-ui-mod

`dsh-ui-mod` 为 DeepSeek Harness（DSH）Web 界面提供一套顺势而为的阅读底色与右侧栏扩展：基于官方 design token 的四层景深、8 种表面、6 种点缀色（含素雅无色）、可调思考链滚轴、输入框滚轴高度、子代理模型只读显示，以及右侧 Sidebar「设置」与「插件」Tab。

## 核心特性

- **官方 token 景深**：不重写官方 DOM，只通过 `ctx.theme.overrideTokens` 建立 `bg-base → layer-1/2/3 → 输入卡/气泡` 的层次；底部输入卡在浅色为纯白、深色比底板亮一阶。
- **8 种表面**：浅色 `mist #F4F6FA`（默认）/ `paper #F9F7F2` / `sage #F3F6F4` / `stock`；深色 `soft #1A1D23`（默认）/ `midnight #141923` / `dusk #1C1A19` / `stock`。
- **6 种点缀色**：`blue`（默认）、`teal`、`emerald`、`amber`、`plum`、`neutral`（素雅无色）。`neutral` 直接取代旧 `chrome` / `tint` 开关：结构线与行内代码退回中性灰，零彩色干扰。
- **用户消息气泡**：`--dsw-specific-bubble` / `--dsw-specific-bubble-highlight` 随点缀色轻微染色（中性时为灰色），用户消息与助手回答一眼可分，深色模式同样克制。
- **默认即最佳排版**：标题始终最深墨色、中文粗体 700 + 深墨色双通道、表格轻斑马纹、代码块发丝描边、协调的 Shiki 语法色，无需零碎开关。
- **输入框滚轴高度**：`compact 144px / medium 240px / default 336px（官方默认）/ tall 480px`，直接覆盖官方 `[data-composer-seat]` 上的 `--dsh-composer-text-max-height`；`default` 不输出规则，保持官方 14 行原样。
- **思考链滚轴**：`off / compact(240px) / medium(360px，默认) / tall(520px)`，纯 CSS 作用于官方展开容器，不改 DOM；内层思考正文用 4px 轻滚轴，外层工具步骤组用 6px 稳滚轴，全部通过官方 `--dsh-scrollbar-*` 变量驱动，不覆盖原生 `scrollbar-width`/`scrollbar-color`，`off` 恢复官方不限高。
- **子代理模型只读显示**：子代理会话在官方模型选择器原位显示 `provider/model` 与 `reasoningEffort`；官方 HoverCard 追加一行只读模型，不新增重复面板，官方原生展示后自动跳过。
- **实时预览 / 恢复默认 / WCAG**：设置页实时预览；顶部一键恢复默认；全部 `4 浅 × 4 深 × 6 点缀 × 3 墨色 = 288` 组合通过对比度校验（正文/链接/行内代码/语法 ≥ 4.5:1，结构线 ≥ 3:1，气泡上正文 ≥ 4.5:1）。

## 预设一览

| 类别 | 选项 | 浅色值 | 深色值 |
| :--- | :--- | :--- | :--- |
| 浅色表面 | `mist`（默认）/ `paper` / `sage` / `stock` | `#F4F6FA` / `#F9F7F2` / `#F3F6F4` / 原版纯白 | — |
| 深色表面 | `soft`（默认）/ `midnight` / `dusk` / `stock` | — | `#1A1D23` / `#141923` / `#1C1A19` / 原版近黑 |
| 点缀色 | `blue`（默认） | `#4176E6` | `#7AA6FF` |
|  | `teal` | `#146F76` | `#5FC7C0` |
|  | `emerald` | `#2F6F4E` | `#72C290` |
|  | `amber` | `#9A5B0A` | `#D9A45F` |
|  | `plum` | `#6E4FA8` | `#B9A0E8` |
|  | `neutral` | `#6B7280` | `#9AA1AC` |

## 八项核心设置

| 分组 | 设置 | 取值 |
| :--- | :--- | :--- |
| 外观 | 浅色表面 / 深色表面 / 点缀色 | 上表 4 / 4 / 6 项，均带 8px 色标圆点 |
| 阅读 | 正文墨色 / 正文行高 | `soft/medium/deep`、`compact/normal/loose` |
| 增强 | 思考链滚轴 / 输入框滚轴高度 / 子代理模型显示 | `off/compact/medium/tall`、`compact/medium/default/tall`、开/关 |

设置入口：`设置 → 常规` 提供浅/深/点缀三项快捷选择；`设置 → 阅读底色` 提供完整三组设置、实时预览与「恢复默认」。旧配置 `chrome: false` 或 `tint: "off"` 自动映射为 `accent: "neutral"`，其余已删除字段静默忽略。

## 目录结构

```text
dsh-ui-mod/
├── src/
│   ├── types.ts            # 共享类型（Settings、TokenMap、ModelRoute、ClientContext 等）
│   ├── schema.ts           # 唯一真相源：DEFAULTS、FIELD_OPTIONS、readSettings、createConfig
│   ├── palettes.ts         # 8 表面 / 6 点缀 / 气泡与输入卡 token / 语法色
│   ├── styles.ts           # 官方 token 之上的排版、结构色、思考链滚轴与设置页样式
│   ├── hover-models.ts     # 唯一的 DOM 增强：官方子代理 HoverCard 只读模型行
│   ├── ui.ts               # React.createElement 组件（无 JSX）
│   ├── client-main.ts      # apply(ctx)、乐观写入、恢复默认、teardown
│   └── host.ts             # Host 入口：Config schema 与空 apply
├── locale/                 # zh.json / en.json（唯一界面文案来源）
├── tools/
│   ├── build.mjs           # tsc 转译：src/*.ts → index.js 与 client.js
│   └── build-preview.mjs   # 静态预览
├── test/
│   ├── harness.mjs         # 最小 Client 运行时与 HoverCard 夹具
│   └── plugin.test.mjs     # 契约、288 组对比度、设置/Rollback/HoverCard
├── tsconfig.json           # 严格 TypeScript（noEmit）
├── eslint.config.mjs       # ESLint v10 flat config + typescript-eslint
├── index.js                # Host 构建产物（请勿手改）
├── cordis.patch.yml        # 插件行与 8 项默认值
├── client.js               # Client 构建产物（请勿手改）
└── icon.svg
```

## 开发

```bash
npm run build     # src/*.ts + locale/*.json → client.js 与 index.js
npm run typecheck # tsc --noEmit
npm run lint      # eslint .（0 错误 / 0 警告）
npm run check     # 校验两个构建产物与 src/ 同步
npm test          # 39 项单测（含 288 组对比度）
npm run verify    # typecheck → lint → check → test
npm run preview   # 生成 preview.html
```

预览示例：

```bash
node tools/build-preview.mjs --accent=neutral --dark=dusk --light=sage --reasoningScroll=tall
```

构建期使用 TypeScript（devDependency）；运行期只依赖 DSH 的 React / Client Store 与 Host 的 Schemastery。

## 安装

在 DSH 侧边栏 **插件 → 添加插件** 输入本目录绝对路径：

```text
/home/zjh/Code/agent/dsh-ui-mod
```

当前版本 `0.6.0`。Host 行提供设置 schema，Client 半通过 Client HMR 生效。

## 测试状态

- **本地门禁**：`npm run verify`（`tsc --noEmit` 0 错误、`eslint .` 0 错误/0 警告、`build --check` 同步）通过；`npm test` 39 项、0 失败。
- **覆盖**：288 组表面/点缀/墨色对比度（含用户气泡与 accent wash 上的正文）、8 项 schema/patch/locale 一致性、旧配置映射、思考链三档 CSS、子代理输入栏/HoverCard/防重复/one-handle-one-scope。
- **隔离 DSH profile 实测**：v0.6.0 已完成实机浏览器复验，Check 1–4 全部通过，控制台 0 报错。
- **边界**：HoverCard 注入依赖官方 `data-session-panel-details`，结构改名后只会退化为不显示模型行；真实模型调用与长时间流式输出不在验收范围内。
- **0.6.0 精简**：移除手写 Bash 分词器、终端代码块 DOM 改写及 6 个零碎开关，源码总量较 0.5.0 显著下降（构建产物 159,046 → 106,001 字符）。
