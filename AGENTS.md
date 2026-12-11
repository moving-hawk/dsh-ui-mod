# dsh-ui-mod 项目规范（AGENTS.md）

本文件是 `dsh-ui-mod` 仓库的独立工作契约，适用于所有参与本项目的 AI 代理与协作者。

`dsh-ui-mod` 是 DeepSeek Harness（DSH）Web 界面的原生增强插件（Host + Client 双半结构，基于 Cordis）。修改 `src/` 前必须先阅读 [`docs/architecture.md`](docs/architecture.md)；涉及配置项或预设改动时同步查阅 [`docs/configuration.md`](docs/configuration.md) 与 [`src/schema.ts`](src/schema.ts)。

---

## 仓库结构速览

| 路径 | 职责与约束 |
| :--- | :--- |
| `src/` | 源码目录（14 个 `.ts` 文件）。`types.ts` 与 `host.ts` 仅参与编译；其余 12 个模块按 [`tools/build.mjs`](tools/build.mjs) 固定顺序拼接进 Client |
| `src/schema.ts` | 全部配置字段、默认值与选项的唯一真相源；须保持无外部依赖 |
| `locale/` | `zh.json`、`en.json` 语言包，构建时原样内联为 Client 的 `LOCALE` |
| `tools/` | `build.mjs`（零打包构建与 `--check` 校验）与 `build-preview.mjs`（生成离线 `preview.html`） |
| `test/` | `harness.mjs` 与 `plugin.test.mjs`（`node --test` 契约、对比度与 DOM 行为测试） |
| `docs/` | `architecture.md`（架构与实现契约）、`configuration.md`（配置参考） |
| `cordis.patch.yml` | DSH bundle patch 默认配置行；默认值必须与 `src/schema.ts` 完全一致 |
| `index.js` / `client.js` | 由 `npm run build` 生成的 Host/Client 运行时产物，**严禁手改** |

---

## 1. 通用规则（General Rules）

### 1.1 协作角色与操作边界
- **单兵模式**：同一代理按「盘点澄清 → 隔离开发 → 构建与验证 → 文档同步」闭环推进，不得跳过校验直接交付。
- **多角色协作（Lead / Teammate）**：Lead 负责架构方案、接口契约、任务派发与验收，不直接改写业务代码；Teammate 严格在分配的 `write_scopes` 内修改，不附带修改无关模块，交付时须汇报修改文件、变更逻辑、实际执行的命令与真实输出、已知边界。

### 1.2 事实与不确定性处理
- 仅可陈述在本会话中直接读取的文件内容、符号名、配置值与命令输出；禁止凭记忆猜测或补全未输出的结果。
- 未在真实 DSH 宿主或浏览器中实测的运行表现（例如线上版 DOM 结构变更），必须明确标记为「未实测」或说明离线测试的模拟边界，严禁将离线单测等同于真机全链路通过。

### 1.3 工作区写入与环境隔离红线
- **唯一写入边界**：所有新建、修改、测试缓存与临时产物**只能**写入当前仓库目录及其子目录（临时目录统一置于 `./.tmp-test/`）；严禁向仓库外路径或 `/tmp` 写入，严禁读写或挂载用户生产配置（`~/.dsh/`）。
- **显示与进程隔离**：需要浏览器实测时，强制使用 headless 模式或独立虚拟显示（如 Xvfb），严禁接触真实桌面 `DISPLAY` 或触发原生文件选择器弹窗；验证结束后须关闭启动的后台进程并清理 `./.tmp-test/`（清理前校验路径严格位于工作区临时目录内）。
- **Git 忽略产物禁入库**：严禁提交 `preview.html`、`*.log`、`.tmp-test/` 与 `node_modules/`。

### 1.4 架构与工程不变量（Standing Orders）
- **Pre-stable 演进原则（Foundation over Compatibility）**：本项目处于 Pre-stable 快速演进阶段，优先保证架构与数据模型正确，不保留无意义的兼容垫片或死代码。允许重命名内部模块、调整配置键名或清理历史兼容逻辑，但**必须在同一次变更内原子更新全部引用**（`src/schema.ts`、`cordis.patch.yml`、`locale/*.json`、`test/`、`docs/`、`README.md`）。
- **零打包构建约束**：[`tools/build.mjs`](tools/build.mjs) 仅擦除类型并剥离顶层单行 `import`/`export`。`src/*.ts` 中的 `import` **必须为顶层单行**且显式保留 `.ts` 后缀（禁止多行 import、动态 import 或在函数体内写 import）；仅 `host.ts` 允许运行时依赖 `@deepseek-ai/schemastery`。Client 产物运行时**必需**的宿主模块只有 `react` 与 `@deepseek-ai/dsh-client-store`；**可选**模块只有 `react-dom/client` 与 `@deepseek-ai/dsh-client-ui-primitives/client`，且只能在生成工厂的 prelude 里 `try/catch` 加载，任一缺失必须静默降级、不得抛错。
- **静态检查底线**：遵守 [`tsconfig.json`](tsconfig.json)（`strict`、`noUncheckedIndexedAccess`、`verbatimModuleSyntax`）与 [`eslint.config.mjs`](eslint.config.mjs)（禁用 `any`、强制 `consistent-type-imports`、`eqeqeq`、`prefer-const`），零错误零警告。
- **构建产物同步**：严禁手改 `client.js` 或 `index.js`。凡修改 `src/` 或 `locale/`，提交前必须执行 `npm run build`，并将重新生成的 `client.js` / `index.js` 与源码一并提交。
- **DSH 槽位与样式/DOM 约束**：
  - **`one handle, one scope`**：settings store 句柄仅可挂载于 root 槽位（`settings.general.item`、`settings.section`）；session 作用域槽位严禁传入 store，须通过只读 `inject` 闭包提供读取与操作通道；热开关槽位必须同时持有并释放外层 `inject` 与内层 `register` 的 disposer。
  - **CSS Token 与作用域**：颜色统一走 `ctx.theme.overrideTokens("dsh-ui-mod", ...)`；自定样式落在 `<style data-plugin="dsh-ui-mod">` 并限定作用域；不重写官方 React 拥有的 DOM 节点。
  - **滚动条协议**：只使用官方 `--dsh-scrollbar-*` CSS 变量，**严禁**出现原生 `scrollbar-width` 或 `scrollbar-color`（会导致 Chromium 丢弃 `::-webkit-scrollbar` 皮肤）。
  - **可逆清理与焦点保护**：自动化 DOM 控制（如 `step-accordion`、`workspace-groups`）不得抢占输入框焦点与选区；插件 `dispose()` 时须彻底移除 token 层、样式表、事件定义与所有 `data-ui-mod-*` 属性。

### 1.5 Git 版本管理规范
- **分支与工作树**：新功能与修复必须在独立特性分支或工作区内 `./.worktrees/<branch>` 进行，禁止直接在 `master` 上开发；任务合入后及时清理 worktree。
- **默认不自动 commit / 不自动合入 `master`**：完成代码修改并跑通 `npm run build && npm run verify` 后，默认停在工作区或特性分支等待用户验收；**未经用户明确同意，严禁擅自 `git commit` 或合入 `master`**，UI 样式、笔宽、间距、动效等需人眼验收的修改一律适用。
- **迭代微调严禁堆叠碎片 commit**：同一项 UI 或功能的多轮微调期间，优先直接留在工作区继续改；若已在特性分支建 commit，后续微调用 `git commit --amend` 覆盖同一条，或合入前 `squash` 为 1 条。
- **`master` 只收验收通过的完整逻辑单元**：每条合入 `master` 的 commit 必须是用户确认达标的独立功能或修复，标题 ≤ 72 字符、`<type>(<scope>): <summary>` 格式，默认仅 1 行无正文；禁用 `update`、`wip`、`fix bug` 等模糊描述。
- **提交正文**：默认只写 1 行标题、不写正文，适用于文案、样式微调与自解释的小改动；仅在存在非显而易见的根因、架构取舍或破坏性边界时，补 1–3 句精炼正文说明「为什么（Why）」与约束边界；**禁止**在正文中逐文件罗列改动清单、贴测试通过条数、构建字节数或命令输出。
- **合入与历史重写**：阶段功能稳定并通过全量验证后，将零散小 commit 整理压缩（`squash` / `fixup`）并基于最新 `master` `rebase` 复验后线性合入；**严禁对 `master` 或共享分支强推重写历史**。

### 1.6 规则冲突优先级（由高到低）
1. **安全与隔离红线**：不向仓库外写入、不污染 `~/.dsh/` 与真实 `DISPLAY`、不强推重写 `master`。
2. **架构与契约不变量**：零打包语法约束、`one handle, one scope`、禁止原生 `scrollbar-width/color`、Pre-stable 原子一致性。
3. **验证门禁与产物同步**：`src/`/`locale/` 变更必重构建并随同提交，`npm run verify` 全过；按变更风险决定是否补充预览/无头浏览器实测。
4. **文档同步要求**：对外契约、配置项、槽位或架构职责变更时，同步更新 `README.md` 与 `docs/`。

---

## 2. 项目流程（Project Workflow）

### 阶段一：现状盘点与需求澄清
- **输入**：用户需求或故障描述。
- **动作**：
  1. 阅读受影响模块源码、[`docs/architecture.md`](docs/architecture.md) 及相关测试。
  2. 若需求涉及影响重大的未决分歧（如移除/重构既有用户配置键、改动默认预设值、引入新宿主能力依赖、改变交互预期），先向用户提出 3–5 个精炼问题并附推荐默认项，确认后再动工。
- **出口条件**：目标范围、受影响模块及破坏性边界已明确。

### 阶段二：隔离实现与跨文件对齐
- **输入**：确认后的实施方案与写入范围。
- **动作**：
  1. 在特性分支或 `./.worktrees/<branch>` 中实现变更。
  2. 涉及配置项增删改时，同步更新 `src/schema.ts`、`cordis.patch.yml`、`locale/zh.json`、`locale/en.json` 与对应测试，保持五者严格一致。
  3. 为新增或修改的行为编写或更新 `test/plugin.test.mjs` 用例（含对比度、契约与回归断言）。
- **出口条件**：源码、配置、语言包与测试完成对齐。

### 阶段三：同步构建与分级验收
- **必过基线（所有代码/配置/语言包变更）**：
  1. 执行 `npm run build` 重新生成 `client.js` 与 `index.js`。
  2. 执行 `npm run verify`（依次运行 `tsc --noEmit`、`eslint .`、`node tools/build.mjs --check`、`node --test test/plugin.test.mjs`），要求 **0 错误、0 警告、产物同步、全部测试通过且无跳过断言**。
- **分级补充验证（按变更性质触发）**：
  - **免浏览器重复实测**：纯调色板数值调整、文案/翻译修订、类型收紧或内部纯重构，未改动交互链路与 DOM 结构时，以 `npm run verify`（及必要时的计算核验）为准，不重复跑整套浏览器回归。
  - **必做预览或隔离实测**：改动涉及交互链路、DOM 时序（`step-accordion`、`workspace-groups`、`hover-models`、`system-prompt`）或样式/布局兼容性时，须执行 `npm run preview` 检查 `preview.html` 渲染结果，或在隔离 headless 浏览器中实测验证后清理临时产物。
- **出口条件**：`npm run verify` 全过，且高风险 DOM/交互变更已完成对应实测记录。

### 阶段四：文档同步与提交交付
- **动作**：
  1. 若变更了配置项、预设、槽位契约、模块职责或测试规模，同步更新 `README.md`、`docs/configuration.md`、`docs/architecture.md`，并核对链接、命令与数值与实现一致；纯内部重构无对外契约变化时，须在交付说明中确认既有文档仍准确。
  2. **提交门禁**：仅在用户明确确认验收或明确指令提交时，才执行 `git commit` 与合入 `master`；否则只停在工作区汇报，等用户确认后再统一提交。
  3. 检查 `git status`，确认 `client.js` / `index.js` 已随 `src/`/`locale/` 一并暂存，且未混入 `preview.html` 或 `.tmp-test/`。
  4. 整理提交并输出交付摘要（修改文件、核心逻辑、实际命令与结果、已知边界）。

### 异常升级与熔断机制
- **单次就地纠偏**：验收失败时，允许针对根因进行 1 次集中排查与修复并重跑 `npm run verify`。
- **升级与止损触发**：若连续 2 次纠偏仍失败，或发现问题根源在于 DSH 宿主接口缺失/上游变更导致现有契约无法成立，**立即停止继续尝试与拆解**，向用户/Lead 汇报已定位事实、失败命令输出与可选处理方案，严禁通过放宽测试断言、关闭 lint 规则或跳过 `--check` 强行通过验收。
