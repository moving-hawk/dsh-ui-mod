# 架构与开发

本页面向需要改动或排查 `dsh-ui-mod` 的开发者：源码模块划分、零打包构建、DSH 接入契约、样式与 DOM 约束，以及验证流程。配置项本身见[配置参考](configuration.md)。

## 源码模块职责

`src/` 共 14 个 `.ts` 文件，其中 12 个进入 Client 产物，`types.ts` 与 `host.ts` 只参与编译。

| 文件 | 职责 |
| :--- | :--- |
| [`types.ts`](../src/types.ts) | 全部共享类型：`Settings`、`TokenMap`、槽位与服务接口、`UiConversationService`、`UiComponents`。运行时无值 |
| [`schema.ts`](../src/schema.ts) | 唯一真相源：`DEFAULTS`、`FIELD_OPTIONS`、`readSettings`、`normalizeHiddenSidebarPanels`、`normalizeWorkspaceGroupsData`、`normalizeStringField`、`createConfig`（17 字段全部 `.default().volatile()`） |
| [`palettes.ts`](../src/palettes.ts) | 颜色表与 token：8 表面、6 强调、墨色五级、chrome/结构线、气泡、Shiki 语法色；`buildTokenMap()` 合成 `{light,dark}` 映射 |
| [`styles.ts`](../src/styles.ts) | `ATTR` / `CLASS` / `SB_CLASS` / `SP_CLASS` 与两张样式表：`buildSurfaceCss()`、`buildUiCss()` |
| [`ui.ts`](../src/ui.ts) | 全部设置页组件（`React.createElement`，无 JSX）：`FineTuneSection`、`QuickRow`、`ControlRow`、`SwitchRow`、`PanelHideRow`、`LivePreview`、`SubagentModelBadge`、`SubagentModelBridge`、`MainModelProviderLabel`、`DirectSettingsLauncher`、`HideNewSessionAction` |
| [`sidebar-panels.ts`](../src/sidebar-panels.ts) | 右侧栏 `设置` 标签页：注册 `sidebarRightTabs` 扩展 tab 与 `sidebar.right.pane.tab` 渲染体 |
| [`sidebar-cleanup.ts`](../src/sidebar-cleanup.ts) | `sidebar.panellist` 条目发现、`hiddenSidebarPanels` 解析与切换、非破坏式 DOM 隐藏 |
| [`step-accordion.ts`](../src/step-accordion.ts) | 渐进式步骤手风琴控制器 |
| [`workspace-scroll.ts`](../src/workspace-scroll.ts) | 工作目录会话自动展开 + 左沟槽滚动条轨道 |
| [`workspace-groups.ts`](../src/workspace-groups.ts) | 左侧栏工作区分组控制器：Flex `order` 视觉分组、标题行折叠/重命名/删除、行内「归入分组」浮动菜单、`localStorage` 折叠记忆与无损清理 |
| [`system-prompt.ts`](../src/system-prompt.ts) | 会话开头系统提示词：两个 `uiConversation` 节点定义 + 折叠展示组件 + 槽位挂载 |
| [`hover-models.ts`](../src/hover-models.ts) | 唯一的通用 DOM 增强：官方子代理 HoverCard 内追加只读模型行 |
| [`client-main.ts`](../src/client-main.ts) | Client 入口：注入声明、样式表、字典、store、设置写入/回滚、槽位注册与 teardown；导出 `api = { inject, apply, dictionaries }` |
| [`host.ts`](../src/host.ts) | Host 入口：`export const Config = createConfig(z)`，`apply()` 为空 |
| [`tools/build.mjs`](../tools/build.mjs) | 构建与 `--check` |
| [`tools/build-preview.mjs`](../tools/build-preview.mjs) | 离线静态预览 |

## 零打包构建

没有 bundler，也没有运行期构建步骤。[`tools/build.mjs`](../tools/build.mjs) 用 `ts.transpileModule` 只做类型擦除（不做类型检查，类型检查由 `npm run typecheck` 负责），再剥掉顶层 `import` 与 `export`，最后拼成单模块作用域：

- **`index.js`（Host）**：`src/schema.ts` + `src/host.ts` 拼接，唯一运行期依赖是 `@deepseek-ai/schemastery`。安装插件不需要 TypeScript。
- **`client.js`（Client）**：按固定顺序拼接 `schema → palettes → styles → hover-models → step-accordion → workspace-scroll → workspace-groups → sidebar-cleanup → ui → sidebar-panels → system-prompt → client-main`，并把 `locale/zh.json`、`locale/en.json` 原样内联为 `LOCALE` 常量。产物是一个 `window.__ModuleLoader__.load({ id: "dsh-ui-mod", factory(require) { … return api; } })` 工厂，`require` 只取 `react` 与 `@deepseek-ai/dsh-client-store`。
- **自检**：两个产物都会先经 `new Function()` 解析校验，再与磁盘内容比对。`node tools/build.mjs --check` 在产物过期时以非零状态退出，并打印期望与实际字节数。

因此规则很明确：改 `src/` 或 `locale/` 之后必须 `npm run build`，否则 `npm run check` 与 `npm test` 都会失败（测试会逐字比对 `buildClient()` / `buildIndex()` 的输出）。

## DSH 接入契约

`package.json` 声明了两半：

```json
"dsh": {
  "bundle": { "patch": "./cordis.patch.yml" },
  "client": {
    "platform": "web",
    "immediately": true,
    "inject": [
      "@deepseek-ai/dsh-client-locale",
      "@deepseek-ai/dsh-client-ui-theme",
      "@deepseek-ai/dsh-client-ui-settings"
    ]
  }
}
```

Client 入口声明 `export const inject = ["slots", "locale", "theme", "configForms"]`，四个服务是硬依赖；`ctx.inject` / `sidebarRightTabs` / `uiConversation` 则是**可选**能力，缺失时对应功能静默不注册，插件仍正常启动。

### 槽位清单

| 槽位 | 作用域 | 注册内容 | 条件 |
| :--- | :--- | :--- | :--- |
| `settings.general.item` | root | `QuickRow`（浅/深/强调三组快捷选择），`id: "dsh-ui-mod"`，`order 10.8` | 始终 |
| `settings.section` | root | `FineTuneSection`（16 项可见设置 + 预览 + 恢复默认），`order 17` | 始终 |
| `settings.launcher` | root | `DirectSettingsLauncher`，`priority -10` | `sidebarDirectSettings` |
| `sidebar.session.action` | root | `HideNewSessionAction`，`id: "dsh-ui-mod"`，`priority -10` | `hideSidebarNewSession` |
| `conversation.input.right` | session | `SubagentModelBadge`（原位只读 `provider/model` + effort），`order 100` | 始终 |
| `conversation.input.model.label` | session | `MainModelProviderLabel`（模型名前的 Provider） | `showModelProvider` |
| `conversation.session.panel.section` | session | `SubagentModelBridge`（不可见的中转，把路由发布给 HoverCard 观察器），`order 205` | 始终 |
| `conversation.chat.node` | session | `SystemPromptView`，`key: "rs-system-prompt"` | `showSystemPrompt` 且宿主提供 `uiConversation` |
| `sidebar.right.pane.tab` | session | `SidebarSettingsTab`，`key: "dsh-ui-mod:settings"` | 宿主提供 `ctx.inject` 与 `sidebarRightTabs` |

### `one handle, one scope`

DSH `SlotCore` 允许同一个 store 句柄挂在**恰好一个**作用域下。插件据此把设置 store 只交给两个 root 槽位（`settings.general.item`、`settings.section`），session 作用域的槽位一律不用 `store`，改由 `inject` 传入**只读**闭包：

- `injectSubagentModel()` 返回 `{ getEnabled, subscribeEnabled, setSubagentRoutes }`，没有写入通道。
- `injectFace()` 只暴露 `choose`、`resetAll`，以及在 `settings.section` 上额外的 `getSidebarPanels` / `subscribeSidebarPanels`。

`ctx.slots.inject(owner, register)` 是挂载入口；插件用一层包装同时持有外层 inject 与内层 register 的 disposer，保证热切换（例如开关 `sidebarDirectSettings`）时不泄漏槽位。

### 可选注入与降级

| 缺失能力 | 实际表现 |
| :--- | :--- |
| `ctx.inject` | `registerSidebarPanels()` 与 `registerSystemPrompt()` 直接返回，其余功能不受影响 |
| `sidebarRightTabs` | 不注册右侧栏 `设置` 标签，`设置 → UI 修改` 仍可用 |
| `uiConversation` | 不注册系统提示词节点与 `conversation.chat.node` 槽位，开关仍可切换但无可见效果 |
| `uiConversation.inspectSystemPrompt` | 无法提取初始提示时，该轮不产出节点而不是渲染空行 |
| 官方 HoverCard 缺少 `data-session-panel-details` | 只退化为不显示模型行，其余 UI 正常 |

## 样式与 DOM 约束

### CSS token

- 颜色只走 `ctx.theme.overrideTokens("dsh-ui-mod", tokenMap)`，每个 token 都是 `{ light, dark }`。插件自有的结构 token 统一用 `--dsh-rs-*` 前缀：`accent`、`accent-wash`、`rule`、`divider`、`stripe`、`inline-ink`、`inline-border`、`quote-ink`、`banner-ink`、`heading-ink`、`strong-ink`。
- 官方 token 只读消费：`--dsw-alias-*`、`--dsh-content-font-size` / `--dsh-content-font-delta`、`--dsw-specific-bubble` / `--dsw-specific-bubble-highlight`（用户气泡）、`--dsh-composer-text-max-height`（输入卡，声明在 `[data-composer-seat]` 上，需更高特异性覆盖）。
- 非 token 化的少量规则（粗体字重、标题墨色、表格斑马纹、发丝描边）由带 `data-plugin="dsh-ui-mod"` 的 `<style>` 提供；卸载即移除。
- Markdown 作用域限定为 `:is([class*="_markdown_"], [data-markdown-variant], .rs-previewBody)`，不触碰非正文结构。

### 滚动条协议

- 一切滚动条外观都通过官方 `--dsh-scrollbar-*` 变量声明：`--dsh-scrollbar-width`、`--dsh-scrollbar-thumb-border`、`--dsh-scrollbar-track-margin`、`--dsh-scrollbar-thumb`、`--dsh-scrollbar-thumb-hover`。
- **禁止**写原生 `scrollbar-width` / `scrollbar-color`：一旦出现，Chromium 会丢弃官方 `::-webkit-scrollbar` 皮肤，整块样式失效。测试对此有显式断言。
- 思考链内层正文 4px、外层步骤组 `[data-step-process-body]` 6px，两级视觉可区分；输入框滚轴只在 `compact/medium/tall` 输出规则。
- `reasoningScroll: "off"` 只停用内层单条思考正文的限高（不输出 `max-height` 规则）；外层步骤组的 6px 官方协议滚动条皮肤仍保留，这是有意设计，不是遗漏。

### `step-accordion`

- **统一发现**：主选择器 `[data-chat-flow-kind="tool-call"], [data-variant="think"]` 覆盖官方工具调用与思考；再以 `[data-variant][data-state]`、`[data-tool][data-state]`、`[data-inspect-scope][data-state]`、`[data-program-call][data-state]` 作属性兜底，因此新工具无需逐个适配。
- 外层步骤组是 `[data-step-process]`，折叠入口为其中的 `button[aria-expanded][aria-controls]`；`NON_STEP_FLOW_KINDS` 明确排除 `rs-system-prompt`、`system-prompt`、`turn-process`、`turn-tail`、`user`，避免把手风琴作用到非步骤节点上。
- 同一时刻只展开一个进行中的步骤；前一步骤在执行推进、正文开始流式输出或 `[data-shimmer="true"]` 结束时折叠；外层组折叠有 150ms 延迟，避免闪烁。
- **不抢焦点、不改结构**：只点击既有 disclosure 按钮或改 `aria-expanded` 相关状态，不包裹、不重排 React 拥有的节点。点击前保存 `document.activeElement` 与输入框的选区（`selectionStart/End/Direction`）或 DOM Range，点击时临时把目标按钮的 `focus` 方法遮蔽为空操作，点击后按需恢复焦点与光标，因此正在输入的 composing 内容与选区不会被夺走。

### `workspace-scroll`

- 触发条件拆成两条互不耦合的路径：左沟槽 rail 挂载只看该工作目录下的**直接会话 `> 8` 条**（固定展示 8 个可见行；`≤ 8` 条完整展开且不挂载滚动条）；自动展开仍由官方超过 5 条生成的折叠态 `button[data-row-key^="overflow:"][aria-expanded="false"]` 触发。因此没有折叠按钮但有超过 8 条会话时，轨道仍会挂载。
- 自动点击该 overflow 按钮展开（每组上限 30 次，约 155 条会话），随后在超过 8 条直接会话的工作区左沟槽挂载 `[data-rs-ws-rail]` 与 `[data-rs-ws-thumb]`，组上标 `data-rs-ws-group="scrollable"`，头部标 `data-rs-ws-header="true"` 以保持 sticky。
- 达到 30 次上限后若按钮仍是折叠态，给它打 `data-rs-ws-overflow-visible="true"`，豁免常规隐藏规则，让用户仍可手动继续展开；按钮展开或未达上限时移除该属性，`dispose()` 时统一清除所有标记。
- 常规 `Show more / Show less`（`button[data-row-key^="overflow:"]`）在 `workspaceSessionScroll` 开启时有意 `display: none`，只有上述逃生门例外。
- 左沟槽是**非对称 14px 拖拽区**（位于 `+4..+18px`，即 `left: calc(var(--dsh-workspace-indent, 0px) + 4px); width: 14px`）：视觉条默认 `left: 9px; width: 2px`（绝对位置 `+13..+15px`，从文件夹图标左侧竖直向下对齐），悬停、靠近唤醒或拖拽时平滑加粗到 `left: 8.5px; width: 3px`（绝对位置 `+12.5..+15.5px`），14px 轨道内左侧留出 `8.5px`、右侧留出 `2.5px` 抓握余量，并在 `+18px` 处（`+19px` 可见气泡前 1px）结束。可滚动工作区内的直接会话行通过 `margin-inline-start: calc(var(--dsh-workspace-indent, 0px) + 16px)` 与 `padding-inline-start: 4px` 向右让位，配合官方 `border-inline: 3px`（`background-clip: padding-box`），使悬停/选中气泡从 `+19px` 起算（与展开态轨道 `+15.5px` 右缘保持紧凑的 `3.5px` 间隔）、leading `.slot` 位于 `+23..+39px`（状态点中心 `+31px`）、标题从 `+45px` 起算，轨道与气泡、leading 槽、状态点及会话拖拽完全互不遮挡，也不会被 `overflow-x: hidden` 裁切。
- 指针进入可滚动工作区容器即 `:hover` 微显（`opacity: 0.45`），用户不必盲找；轨道 `:hover`、靠近唤醒、滚动活跃（700ms 后自动熄灭）与拖拽时提升到 `opacity: 1`。
- `groupEl` 上另有**非阻塞的 `0..44px` 左沟槽带**（以 `groupLeft + indent` 为起点，一直覆盖到 `+45px` 会话标题前）：`pointermove`/`pointerleave` 维护 `data-rs-ws-proximity="true"`，同一带内的 `wheel` 以 `preventDefault + stopPropagation` 接管。`+18..+44px` 区间没有任何覆盖元素，点击与会话拖拽照常落到会话气泡、leading 槽与状态点，滚轮也能直接拨动工作区；`>44px` 的会话标题与粘性标题行滚轮仍冒泡给外层侧边栏。
- 纵向命中只认会话可视区：`railRect` 上下各放宽 `6px`；轨道尚未布局时回退到 `groupRect.top + sessionsTop` 起 `visibleSessionsHeight` 的范围，因此在粘性工作区标题行上不会误劫持滚轮。
- **FLIP 兼容**：纵向位置一律用直接子元素的布局属性 `offsetTop` 计算，再减去 `matrix/matrix3d` 的 translateY；`offsetTop` 不受 CSS transform 影响，因此 AnimatedRows 的 FLIP `translateY` 不会让轨道漂移。
- 滚轮与拖拽由轨道直接处理，`0..44px` 带只做转发与唤醒，不新增可点击元素；`overflow-y` 交给轨道而不是标题容器。

### `workspace-groups`

- **只认语义结构**：作用对象是「直接子节点里含 `[data-row-key^="workspace:"]` 的 `[role="tree"]`」。平铺列表与搜索树同样是 `role="tree"`，但其直接子节点只有会话行，因此被自动排除；嵌套子工作区位于段内的 `div[role="group"]`，查找顶层工作区行时显式跳过，不会被重排或加按钮。
- **视觉分组而非结构改动**：树元素标 `data-rs-wsg-tree="true"` 并在插件样式表里改为 `display: flex; flex-direction: column`；对第 `i` 个非空分组，插入插件自建的标题行 `[data-rs-wsg-header="<groupId>"]`（`order = i * 2`），组内工作区段标 `data-rs-wsg-member="<groupId>"`（`order = i * 2 + 1`），未分组工作区与其它非段落子节点保持 `order = 10000` 置底。DOM 顺序与 React 的 children 从不改动，只改 `order` 与属性。
- **一键折叠**：折叠状态存 `localStorage["dsh-ui-mod:workspace-groups-collapsed:v1"]`（分组 id 数组，读写均 `try/catch` 且存储不可用时静默降级）。折叠时组内段标 `data-rs-wsg-collapsed="true"`（`display: none !important`），标题行 `aria-expanded="false"` 并把箭头转为向右；标题行始终显示组内工作区数量徽标。
- **左侧栏轻量交互**：每个顶层工作区行末尾挂载插件自建按钮 `[data-rs-wsg-assign-btn]`（默认 `display: none`，行 `:hover` / `:focus-within` 时显现），`document.body` 上只存在一个浮动菜单 `[data-rs-wsg-popover]`，支持切换归属、移出分组、内联新建分组；标题行支持点击（或聚焦后 `Enter` / `Space`）折叠、悬停出现重命名与删除（删除只解散分组，不删工作区）。所有事件都由 `body` 上的一个捕获阶段 `click` / `keydown` 监听统一分发，命中插件节点时 `stopPropagation()`，因此不会触发行自身的展开/折叠，也不会抢走输入框焦点；`Esc` 与点击外部关闭菜单，重命名输入框失焦即提交。
- **联动与无损清理**：分组、折叠或重排后调用 `onLayoutChange`（`client-main.ts` 中联动 `workspaceScroll.refresh()`）；`dispose()` 或关闭开关时移除全部标题行、按钮、菜单与 `data-rs-wsg-*` 属性，并清空所有内联 `style.order`，官方 DOM 复原如初。
- **离线测试边界**：单元测试用 `installWorkspaceGroupsDom()` 的假 DOM 校验排序、属性、折叠持久化和交互分支；真实布局（Flex `order` 是否真的改变绘制位置、`:hover` 显现、浮动菜单位置）以隔离 headless Firefox 静态页实测，尚未在真实 DSH 会话中与官方 `AnimatedRows` 的 FLIP 动画、拖拽排序联合验证。

### `system-prompt`

- DSH 的 `isVisibleChatNode` 有意隐藏非分节的 `system-prompt` 节点，因此插件注册两个 `target: "chat"` 的定义（`rs-system-prompt-msg`、`rs-system-prompt-req`），把**初始**系统提示投影为 `kind: "rs-system-prompt"`、`groupTree: "turn"`，`anchorSeq` 取 Turn 1 首个用户消息的 `seq - 0.5`。
- 渲染体通过 `conversation.chat.node`（`key: "rs-system-prompt"`）挂载；默认折叠，展开显示全文，附字符数与复制按钮。
- **注入与清理顺序**：卸载时先释放两个事件定义，再释放渲染槽位，保证 Chat 流不会回退到 `JsonBlock`；关闭开关时同样先卸事件再卸槽位。

## 开发与验证

```bash
npm run typecheck   # tsc --noEmit，严格模式
npm run lint        # eslint .（flat config + typescript-eslint，0 警告）
npm run check       # 两个构建产物是否与 src/ + locale/ 同步
npm test            # node --test test/plugin.test.mjs
npm run verify      # 以上四步串联：typecheck → lint → check → test
```

当前测试套件共 **92** 项、0 失败，覆盖：

- 契约：模块形状与默认启用的 7 个槽位（4 个常驻 + 3 个默认开启）、`one handle, one scope`、17 项 schema / patch / locale 一致性、版本与 `files` 元数据。
- 对比度：`4 浅 × 4 深 × 6 强调 × 3 墨色 = 288` 组在页面底色上的 ink/link、气泡/输入卡浮起层与代码语法/结构线基线上通过校验（正文类 ≥ 4.5:1，结构线 ≥ 3:1），不泛称所有衍生组合均满足 WCAG。
- 行为：设置写入与回滚、旧键映射、思考链三档 CSS、输入框滚轴覆盖、滚动条协议、HoverCard 注入与去重、右栏设置页、工作区滚动、工作区分组的排序/折叠/归组与清理、步骤手风琴的聚焦保护与未知工具兼容、系统提示词提取与热切换。
- 产物：`client.js` / `index.js` 与构建函数逐字一致，内联字典与 `locale/*.json` 相等。

### 常见排错

| 现象 | 原因与处理 |
| :--- | :--- |
| `client.js is stale` / `index.js is stale` | 改了 `src/` 或 `locale/` 未重建，`npm run build` |
| `unsupported module syntax left after stripping` | 在 `src/*.ts` 里用了多行或非顶层 import，构建只支持顶层单行 import |
| 测试报槽位 store 冲突 | session 槽位误传了 root 的 store 句柄，用 `inject` 传只读闭包 |
| 测试报滚动条断言失败 | 样式里出现了原生 `scrollbar-width` / `scrollbar-color`，改回 `--dsh-scrollbar-*` |
| 设置改了但界面不动 | 字段没用 `.volatile()`，或 Client 侧未走 `readSettings()` 重新发布 |
| 系统提示词不出现 | 宿主未提供 `uiConversation`，或该轮拿不到初始提示 |
| 分组标题行不出现 | 左侧栏使用了平铺列表/搜索视图（无顶层工作区段），或 `workspaceGroups` 关闭 |
| 折叠状态没记住 | 浏览器禁用了 `localStorage`；折叠状态存在本地而非配置里 |
| 子代理模型不显示 | 会话不是子代理、路由不完整，或 `subagentModel` 关闭 |
