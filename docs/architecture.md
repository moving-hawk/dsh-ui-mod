# 架构与开发

本页面向需要改动或排查 `dsh-ui-mod` 的开发者：源码模块划分、零打包构建、DSH 接入契约、样式与 DOM 约束，以及验证流程。配置项本身见[配置参考](configuration.md)。

## 源码模块职责

`src/` 共 14 个 `.ts` 文件，其中 12 个进入 Client 产物，`types.ts` 与 `host.ts` 只参与编译。

| 文件 | 职责 |
| :--- | :--- |
| [`types.ts`](../src/types.ts) | 全部共享类型：`Settings`、`TokenMap`、槽位与服务接口、`UiConversationService`、`UiComponents`。运行时无值 |
| [`schema.ts`](../src/schema.ts) | 唯一真相源：`DEFAULTS`、`FIELD_OPTIONS`、`readSettings`、`normalizeHiddenSidebarPanels`、`normalizeWorkspaceGroupsData`、`normalizeStringField`、`createConfig`（18 字段全部 `.default().volatile()`） |
| [`palettes.ts`](../src/palettes.ts) | 颜色表与 token：8 表面、6 强调、墨色五级、chrome/结构线、气泡、Shiki 语法色；`buildTokenMap()` 合成 `{light,dark}` 映射 |
| [`styles.ts`](../src/styles.ts) | `ATTR` / `CLASS` / `SB_CLASS` / `WG_CLASS` / `WH_CLASS` / `SP_CLASS` 与两张样式表：`buildSurfaceCss()`、`buildUiCss()` |
| [`ui.ts`](../src/ui.ts) | 全部设置页组件（`React.createElement`，无 JSX）：`FineTuneSection`、`QuickRow`、`ControlRow`、`SwitchRow`、`PanelHideRow`、`LivePreview`、`MainModelProviderLabel`、`DirectSettingsLauncher`、`HideNewSessionAction` |
| [`sidebar-panels.ts`](../src/sidebar-panels.ts) | 右侧栏 `设置` 标签页：注册 `sidebarRightTabs` 扩展 tab 与 `sidebar.right.pane.tab` 渲染体 |
| [`sidebar-cleanup.ts`](../src/sidebar-cleanup.ts) | `sidebar.panellist` 条目发现、`hiddenSidebarPanels` 解析与切换、非破坏式 DOM 隐藏 |
| [`step-accordion.ts`](../src/step-accordion.ts) | 渐进式步骤手风琴控制器 |
| [`workspace-hide.ts`](../src/workspace-hide.ts) | 工作区视觉隐藏控制器：唯一的顶层段发现逻辑（`collectWorkspaceSegments`）、官方图标 sprite 工具 `createSpriteIcon`、共享叠层定位 `positionPopover` 与单实例官方 Tooltip 控制器 `installOfficialTooltip`、`localStorage` 读写与 prune、隐藏属性打标、侧栏顶部可见性按钮、`ProjectRow` 行内隐藏按钮与浮动管理菜单、官方 `contextMenus` 贡献所需的句柄 |
| [`workspace-groups.ts`](../src/workspace-groups.ts) | 左侧栏工作区分组控制器：复用 `collectWorkspaceSegments` 与 `positionPopover`、排除隐藏成员的 Flex `order` 视觉分组（分组留在首个选中工作区原位置）、整组独立色条测量与动画、标题行三按钮（`···` / 管理隐藏 / 加入工作区，后者委托宿主目录选择器）与隐藏成员面板、分组卡片（6 色 + 改名 + 解散）、带图标的多选右键归组、拖拽调整归属/组内顺序/整组位置、`localStorage` 折叠记忆与无损清理；向宿主暴露 `addWorkspaceToGroup` 供创建工作区后复用同一套写入与展开逻辑 |
| [`system-prompt.ts`](../src/system-prompt.ts) | 会话开头系统提示词：两个 `uiConversation` 节点定义 + 折叠展示组件 + 槽位挂载 |
| [`hover-models.ts`](../src/hover-models.ts) | 按活动项的 `itemId` 读取子会话模型，在官方 HoverCard 正文槽位渲染只读模型行 |
| [`client-main.ts`](../src/client-main.ts) | Client 入口：注入声明、样式表、字典、store、设置写入/回滚、槽位注册与 teardown、`shell.overlay` 目录选择器状态控制器；导出 `api = { inject, apply, dictionaries }` |
| [`host.ts`](../src/host.ts) | Host 入口：`export const Config = createConfig(z)`，`apply()` 为空 |
| [`tools/build.mjs`](../tools/build.mjs) | 构建与 `--check` |
| [`tools/build-preview.mjs`](../tools/build-preview.mjs) | 离线静态预览 |

## 零打包构建

没有 bundler，也没有运行期构建步骤。[`tools/build.mjs`](../tools/build.mjs) 用 `ts.transpileModule` 只做类型擦除（不做类型检查，类型检查由 `npm run typecheck` 负责），再剥掉顶层 `import` 与 `export`，最后拼成单模块作用域：

- **`index.js`（Host）**：`src/schema.ts` + `src/host.ts` 拼接，唯一运行期依赖是 `@deepseek-ai/schemastery`。安装插件不需要 TypeScript。
- **`client.js`（Client）**：按固定顺序拼接 `schema → palettes → styles → workspace-hide → hover-models → step-accordion → workspace-groups → sidebar-cleanup → ui → sidebar-panels → system-prompt → client-main`（`workspace-hide` 必须早于复用其段发现逻辑的 `workspace-groups`），并把 `locale/zh.json`、`locale/en.json` 原样内联为 `LOCALE` 常量。产物是一个 `window.__ModuleLoader__.load({ id: "dsh-ui-mod", factory(require) { … return api; } })` 工厂，`require` 只取 `react` 与 `@deepseek-ai/dsh-client-store`。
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
| `settings.section` | root | `FineTuneSection`（17 项可见设置 + 预览 + 恢复默认），`order 17` | 始终 |
| `settings.launcher` | root | `DirectSettingsLauncher`，`priority -10` | `sidebarDirectSettings` |
| `sidebar.session.action` | root | `HideNewSessionAction`，`id: "dsh-ui-mod"`，`priority -10` | `hideSidebarNewSession` |
| `conversation.input.model.label` | session | `MainModelProviderLabel`（模型名前的 Provider） | `showModelProvider` |
| `conversation.session.panel.activity.item.details` | session | `key: "subagents"`、`priority: -10`、`locale: "settings.uiMod"`，在官方标题、状态和说明之后追加模型行 | `subagentModel` |
| `conversation.chat.node` | session | `SystemPromptView`，`key: "ui-mod-system-prompt"` | `showSystemPrompt` 且宿主提供 `uiConversation` |
| `sidebar.right.pane.tab` | session | `SidebarSettingsTab`，`key: "dsh-ui-mod:settings"` | 宿主提供 `ctx.inject` 与 `sidebarRightTabs` |
| `shell.overlay` | root（list） | `GroupDirectoryPickerOverlay`（无 DOM，转发 `renderFactorySlot("directory.browser", …)`） | `workspaceGroups`；用 `ctx.slots.inject` 挂载，缺失时退化为直接 `register` |
| `contextMenu.icon` | root（keyed） | `eye-off-outline` / `eye-outline` 两个轻量 `<svg><use/></svg>`，`key` 分别为 `dsh-ui-mod.workspace-hide` / `dsh-ui-mod.workspace-unhide` | `hideWorkspaces` 且宿主提供 `contextMenus`；与菜单贡献同生共死 |

### `one handle, one scope`

DSH `SlotCore` 允许同一个 store 句柄挂在**恰好一个**作用域下。插件据此把设置 store 只交给两个 root 槽位（`settings.general.item`、`settings.section`），session 作用域的槽位一律不用 `store`，改由 `inject` 传入**只读**闭包：

- 子代理模型行以槽位提供的 `itemId` 为子会话 ID，直接读取会话投影，不传递设置 store，也不按卡片标题匹配。详情正文按 key 独占，实际注册优先级数值小者胜出，同 key 同优先级会冲突。插件声明 `-10`，但 Client Runner 可能改写该值。胜出组件即使没有模型也不会回退到其他同 key 条目。DSH 0.3.0-rc.1 官方未注册 `subagents` 详情正文；原生标题、状态与说明独立渲染，不参与竞争。
- `injectFace()` 只暴露 `choose`、`resetAll`，以及在 `settings.section` 上额外的 `getSidebarPanels` / `subscribeSidebarPanels`。

`ctx.slots.inject(owner, register)` 是挂载入口；插件用一层包装同时持有外层 inject 与内层 register 的 disposer，保证热切换（例如开关 `sidebarDirectSettings`）时不泄漏槽位。

### 可选注入与降级

| 缺失能力 | 实际表现 |
| :--- | :--- |
| `ctx.inject` | `registerSidebarPanels()` 与 `registerSystemPrompt()` 直接返回，其余功能不受影响 |
| `sidebarRightTabs` | 不注册右侧栏 `设置` 标签，`设置 → UI 修改` 仍可用 |
| `uiConversation` | 不注册系统提示词节点与 `conversation.chat.node` 槽位，开关仍可切换但无可见效果 |
| `uiConversation.inspectSystemPrompt` | 无法提取初始提示时，该轮不产出节点而不是渲染空行 |
| `uiSession.sessionStatus` / `sessions` / `workspaces` | 不显示折叠态工作区/分组状态指示器，其余分组功能不受影响；`workspaces` 缺失时可见性管理菜单改用 DOM 行文本 |
| `workspaces.create` | 分组标题行的 `project-add` 点击后无可用创建/复用通道，不打开目录选择器；其余分组功能不受影响 |
| `ctx.slots.inject` | `shell.overlay` 仍直接 `register` 一份 picker 组件，由插件自己的 disposer 负责注销 |
| `contextMenus` | 不注册官方 `···` 菜单两条互斥隐藏项，也不注册对应的两个 `contextMenu.icon` 键；侧栏顶部可见性按钮、行内隐藏按钮与分组恢复按钮仍可用 |
| 子会话缺少模型投影 | 不显示模型行，保留官方卡片内容 |

## 样式与 DOM 约束

### CSS token

- 颜色只走 `ctx.theme.overrideTokens("dsh-ui-mod", tokenMap)`，每个 token 都是 `{ light, dark }`。插件自有的结构 token 统一用 `--dsh-ui-mod-*` 前缀：`accent`、`accent-wash`、`divider`、`stripe`、`inline-ink`、`inline-border`、`quote-ink`、`banner-ink`、`heading-ink`、`strong-ink`。
- 官方 token 只读消费：`--dsw-alias-*`、`--dsh-content-font-size` / `--dsh-content-font-delta`、`--dsw-specific-bubble` / `--dsw-specific-bubble-highlight`（用户气泡）、`--dsh-composer-text-max-height`（输入卡，声明在 `[data-composer-seat]` 上，需更高特异性覆盖）。
- 非 token 化的少量规则（粗体字重、标题墨色、表格斑马纹、行内代码发丝描边）由带 `data-plugin="dsh-ui-mod"` 的 `<style>` 提供；卸载即移除。代码块整体不设规则，描边、圆角与底板完全沿用官方样式。
- Markdown 正文只在 `[data-slot="conversation.chat.flow"]` 内按 CSS Modules 类名的 `_markdown` 后缀匹配（含多类名），另保留插件预览 `.ui-mod-previewBody`。不对计划、提问或文档预览中的同名组件应用正文样式。

### 滚动条协议

- 一切滚动条外观都通过官方 `--dsh-scrollbar-*` 变量声明：`--dsh-scrollbar-width`、`--dsh-scrollbar-thumb-border`、`--dsh-scrollbar-track-margin`、`--dsh-scrollbar-thumb`、`--dsh-scrollbar-thumb-hover`。
- **禁止**写原生 `scrollbar-width` / `scrollbar-color`：一旦出现，Chromium 会丢弃官方 `::-webkit-scrollbar` 皮肤，整块样式失效。测试对此有显式断言。
- 思考链内层正文 4px、外层步骤组 `[data-step-process-body]` 6px。`conversation.chat.reasoning.body` 锚点是 `display: contents`，限高和滚动应作用于直接包裹它的正文容器。输入框滚轴只在 `compact/medium/tall` 输出规则。
- `reasoningScroll: "off"` 只停用内层单条思考正文的限高（不输出 `max-height` 规则）；外层步骤组的 6px 官方协议滚动条皮肤仍保留，这是有意设计，不是遗漏。

### `step-accordion`

- **统一发现**：主选择器 `[data-chat-flow-kind="tool-call"], [data-variant="think"]` 覆盖官方工具调用与思考；再以 `[data-variant][data-state]`、`[data-tool][data-state]`、`[data-inspect-scope][data-state]`、`[data-program-call][data-state]` 作属性兜底，因此新工具无需逐个适配。
- 外层步骤组是 `[data-step-process]`，折叠入口为其中的 `button[aria-expanded][aria-controls]`；`NON_STEP_FLOW_KINDS` 明确排除 `ui-mod-system-prompt`、`system-prompt`、`turn-process`、`turn-tail`、`user`，避免把手风琴作用到非步骤节点上。
- 同一时刻只展开一个进行中的步骤；前一步骤在执行推进、正文开始流式输出或 `[data-shimmer="true"]` 结束时折叠；外层组折叠有 150ms 延迟，避免闪烁。
- **不抢焦点、不改结构**：只点击既有 disclosure 按钮或改 `aria-expanded` 相关状态，不包裹、不重排 React 拥有的节点。点击前保存 `document.activeElement` 与输入框的选区（`selectionStart/End/Direction`）或 DOM Range，点击时临时把目标按钮的 `focus` 方法遮蔽为空操作，点击后按需恢复焦点与光标，因此正在输入的 composing 内容与选区不会被夺走。

### `instantSidebarToggle`

- **属性开关**：`client-main.ts` 的 `syncInstantSidebarToggle()` 随配置在 `<html>` 上写入或移除 `data-ui-mod-instant-sidebar-toggle="on"`，`dispose()` 时一并移除，不依赖 DOM 监听器。
- **过渡与动画关闭**：`buildSurfaceCss()` 在 `html[data-ui-mod-instant-sidebar-toggle="on"]` 作用域下对 `[data-animating]:has(> [data-rightbar-col])`、其 `> [data-side]`、`[data-sidebar-animating]` 以及 `[data-sidebar-right-panel]` 内的 `[data-dockkit-host="dock"]` / `[data-dockkit-empty]` / `[data-dockkit-divider]` 统一输出 `transition: none !important`。同一作用域仅对 `[data-sidebar-animating]` 及其子树输出 `animation: none !important`，在宿主标记动画期间压掉 `.wide` 的 200ms `wide-in` 与 `.railIn` 的 150ms `rail-in` / `rail-fade-in`；不覆盖常驻的 `[data-slot="sidebar"]` 锚点，避免平时误伤左侧栏运行中会话的 spinner/loader 与设置弹窗动画。
- **屏外消息懒渲染**：同一作用域对 `[data-slot="conversation.chat.flow"]` 的直接 `[data-chat-flow-key]` 子行输出 `content-visibility: auto` 与 `contain-intrinsic-size: auto 120px`，让屏外 `assistant-step` / `turn-process` 等消息跳过 KaTeX 公式布局重排，仅保留 120px 估算行高。选择器显式排除 `[hidden]`（不干扰 `hidden="until-found"` 行的浏览器查找与 reveal）、`turn-tail` / `user` / `steering`（这些行内 `MessageIconActions` 的 Tooltip 非 Portal，气泡随行渲染）、`:empty` 行以及含空 `conversation.chat.node` 槽锚点的行（空 Seat 不得按 120px 占位）。
- **块级公式布局隔离**：同一作用域下对 `[data-slot="conversation.chat.flow"] .katex-display` 输出 `contain: layout style`，避免侧栏切换时公式密集会话反复触发整段重排。

### `workspace-groups`

- **只认语义结构**：作用对象是「直接子节点里含 `[data-row-key^="workspace:"]` 的 `[role="tree"]`」。平铺列表与搜索树同样是 `role="tree"`，但其直接子节点只有会话行，因此被自动排除；嵌套子工作区位于段内的 `div[role="group"]`，查找顶层工作区行时显式跳过，不会被重排或加按钮。
- **视觉分组而非结构改动**：树元素标 `data-ui-mod-workspace-group-tree="true"` 并在插件样式表里改为 `display: flex; flex-direction: column; position: relative`。控制器按原树索引 `0, 1, 2, …` 建立「槽位空间」：每个非空分组锚定在一个槽位 `slot`（`WorkspaceGroupDef.slot`，缺省时取 `workspaces[0]` 的原始树索引，即「工作区原本所在的位置」），插入的标题行 `[data-ui-mod-workspace-group-header="<groupId>"]` 与组内工作区段 `data-ui-mod-workspace-group-member="<groupId>"` 依次占据连续 `order`：标题行/未分组行为 `base`、组成员为 `base + 组内序号 + 1`，`base` 为按 `(slot, 分组定义顺序)` 排序后该块的序号 `× 1000`；同一槽位的多个分组靠定义顺序决胜负。未分组工作区按其原始树索引参与同一排序，因此分组可以落在列表任意位置而不是被统一吸到顶部或底部。DOM 顺序与 React 的 children 从不改动，只改 `order` 与属性；**分组控制器不向任何工作区行注入节点**。行内按钮属于隐藏控制器：它在顶层 `rowActions` 内、`···`（及其 `span[data-slot-factory="contextMenu.button"][style="display:contents"]` 锚点）之后插入一枚自有的隐藏按钮，官方 `···` 菜单与「新建会话」节点本身保持原样。
- **层级靠色条与留白，不靠缩进**：每个可见分组拥有一根独立的绝对定位色条 `[data-ui-mod-workspace-group-rail="<groupId>"]`（`position: absolute; left: 2px; width: 2.5px; border-radius: 999px`），颜色来自同节点上的 `data-ui-mod-workspace-group-color`（映射到 `--dsh-ui-mod-workspace-group-bar` / `--dsh-ui-mod-workspace-group-tint`，6 套 accent 主色与 wash）。位置由真实布局测量：折叠态 `top = header.offsetTop + 5`、`height = max(8, header.offsetHeight - 10)`，圆角收在标题行内侧；展开态 `top = header.offsetTop + 4`、`bottom = lastMember.offsetTop + lastMember.offsetHeight - 4`。测量在 `requestAnimationFrame` 中批量执行，`ResizeObserver`（存在时）同时监听树、标题行与每个成员的尺寸变化。整组折叠/展开期间树挂 `data-ui-mod-workspace-group-animating="true"`，样式表对该树下色条关闭 `top`/`height` 的 180ms `transition`（否则逐帧覆写会不断重启过渡，产生成员已收完而色条仍在缓动的拖尾），控制器用独立的 `requestAnimationFrame` 循环逐帧测量全部色条：正在折叠的分组按最后一名成员的**实时** `offsetTop + offsetHeight` 取值（折叠态虽已提交，但不能立刻按标题行高度算），下方分组的 `top` 也随布局逐帧跟进；最后一名成员的 `max-height` 过渡结束（或有 `transitionend` 缺失时的兜底计时器）后清除该属性并做一次最终测量，使色条回到折叠态的标题行内嵌药丸。`dispose()` 同时清掉该属性、逐帧测量循环与兜底计时器。组尾（展开态最后一项或折叠态标题行）只标 `data-ui-mod-workspace-group-end="true"` 并给 `margin-bottom: 6px` 的纯留白，**不再画 `border-bottom` 细线**，避免与圆角、色条冲突；组内工作区没有任何水平右移。
- **一键折叠与状态指示**：折叠状态存 `localStorage["dsh-ui-mod:workspace-groups-collapsed:v1"]`（分组 id 数组，读写均 `try/catch` 且存储不可用时静默降级）。折叠时组内段标 `data-ui-mod-workspace-group-collapsed="true"`，标题行 `aria-expanded="false"`、官方 `chevron-right-outline` sprite `rotate(0deg)` 并在尾行接管 `data-ui-mod-workspace-group-end`；标题行始终显示组内工作区数量徽标。当宿主提供可选服务 `uiSession.sessionStatus`、`sessions`、`workspaces` 时，控制器严格按真实 `WorkspaceSnapshot` / `WorkspaceView`（主路径 `workspaceId` + `sessionIds`，未归属顶层会话再以 `path === summary.cwd` 兜底）与 `SessionStatus`（`running ?? summary.running`、`pendingInteraction.kind` 仅认 `approval` / `plan-review` / `question` 白名单）聚合，按 `warning > ongoing > error > done` 优先级冒泡（对齐官方 `Rows.tsx` `sessionStatuses()` 的主状态序 `pending > running > unread`：审批/提问这类阻塞式交互期间 Agent 仍处于 `running` 阶段，若先判运行态会把唯一需要用户动手的信号吞掉；跳过 `archived`/`blank` 会话，运行中子代理向上冒泡**仅走 `sessions.list.byId` 的 `parentId` 扫描**，不读取 `projectionsBySession` 的 `subagentCatalog`）：仅在折叠态（`aria-expanded="false"`）为分组标题行与官方工作区行 `[data-row-key^="workspace:"]` 打标 `data-ui-mod-workspace-group-status`，完全通过伪元素渲染（不向官方行注入子 DOM），展开态或 `dispose()` 时自动移除。实心圆点锚在文件夹 glyph 右上角凹口（`top: 2px` / `right: -1px`，7px）；运行态圆环按官方 `StateDot` 的 `OngoingLoader` 几何复刻：14px 座位、环径 `edge - 2 × edge/16`、描边 1.05px（官方为 `edge/12`，但掩膜渐变环比同宽边框更「实」，实测 2x 下 1.05px 的有效笔宽 1.03px 与官方 1.04px 一致）、`::before` 为 25% 不透明度的完整轨道、`::after` 用 `conic-gradient` 配合 `mask-image`（同时输出 `-webkit-` 前缀 longhand）裁出 124° 亮弧并以 `1.5s linear` 旋转，因此折叠行与 session 行的运行态观感一致，颜色随 `--dsw-alias-label-tertiary` 自动跟随主题；`prefers-reduced-motion` 下只保留静态弧。
- **可选原生 loader**：构建时在工厂 prelude 里 `try/catch` 加载 `react-dom/client` 与 `@deepseek-ai/dsh-client-ui-primitives/client`，两者都在时才提供 `mountNativeOngoingLoader(container)`，用 `createRoot` 渲染官方 `StateDot`（`state: "ongoing", size: 14`），与 session 行像素级及相位级一致；任一缺失返回 `null`，样式表继续用上面的纯 CSS 圆环。启用时树打 `data-ui-mod-workspace-group-native-loader="true"`，CSS 降级规则全部挂在 `:not([data-ui-mod-workspace-group-native-loader="true"])` 之下，避免双环重影；分组标题行在自建的 `.ui-mod-workspace-group-arrow` 内挂 `.ui-mod-workspace-group-loader`（`:hover` / `:focus-visible` 隐藏并让位 chevron），工作区行则在树上挂绝对定位的 `[data-ui-mod-workspace-group-loader="<key>"]` overlay（`pointer-events: none`，绝不给官方行加子节点）， coordinates 走与色条相同的 `rAF` + `ResizeObserver` 测量链路，按行首图标槽的 `getBoundingClientRect()` 差值与 `tree` 对齐（假 DOM 回退 `offsetLeft/offsetTop`）。指针进入某行时 `mouseover` 给对应 overlay 打 `data-ui-mod-workspace-group-hidden="true"`，移出恢复；状态离开 `ongoing`、行展开、组折叠、节点移除或 `dispose()` 时立即 `root.unmount()` 并删节点，同时清掉 `data-ui-mod-workspace-group-native-loader`。
- **多选与右键归组**：`Shift` / `Ctrl` / `Meta` 单击顶层工作区行会拦截官方展开并切换选中态（段上标 `data-ui-mod-workspace-group-selected="true"`，样式复用官方 `--dsw-alias-interactive-bg-hover` 柔和底色 + 1px `--dsw-alias-border-l2` 边线，无勾选图标、无底部操作条）；`Esc`、点击外部或再次 `Shift` 单击清空。右键顶层工作区行（官方工作区行本身没有 `contextmenu` 处理）弹出 `[data-ui-mod-workspace-group-menu]` 极简菜单：`新建分组…`（`plus-outline`）/ `加入分组`（逐条在 14×14 图标槽内放 8px 组色点 + 组名）/ `隐藏工作区`（`eye-off-outline`）/ `移出分组`（`close-outline`，官方 artwork 没有 `minus-outline` / `folder-remove`）；所有行文字左缘对齐。右键未选中行时先把该行设为唯一选中项。
- **标题行三按钮**：hover 时右侧动作簇按官方 `ProjectRow` 顺序显示 `···`（编辑分组，固定最左）、`eye-off`（仅在该组有隐藏成员时出现，管理本组隐藏项）、`project-add-outline`（加入工作区，固定最右）。三者全部使用 ui-theme 预置的官方 sprite，不再手绘图标或写文字符号；`···` 按官方惯例只有 `aria-label`，不挂 Tooltip，另外两个按钮的原生 `title` 已换成委托式 `data-ui-mod-tooltip`。行内按钮为 24×24px、`margin: -4px`，hover 只改 `color: var(--dsw-alias-label-primary)`，没有背景底块；`.actions` 容器 `gap: 12px`。折叠箭头改为官方 `chevron-right-outline` 14px sprite，沿用 `rotate(90deg)` / `rotate(0deg)` 过渡。`project-add-outline` 不再弹出成员下拉面板（无 `aria-haspopup`），而是先把 groupId 交给 `client-main` 的极薄 picker 状态控制器，由唯一一份 `shell.overlay` 组件调用 `renderFactorySlot("directory.browser", { open, busy, onPicked, onCancel, onError }, { fallback: null })` 拉起官方目录选择器；选中路径后经 `workspaces.create({ path })` 创建/复用工作区，把返回的 `workspaceId`（`workspaceKeyOf` 归一化）写进该组（若原属其他组则迁移、若组折叠则展开、若已隐藏则取消隐藏），然后关闭 picker；busy 通过 `try/finally` 保证复位。眼睛按钮打开 `[data-ui-mod-workspace-group-panel="hidden"]`，逐项恢复本组隐藏成员，底部 `.separator` + 带 `eye-outline` 的「全部显示」，面板同样保持展开；组被删除或解散时面板关闭。`workspaceGroups` 关闭或插件卸载时注销 `shell.overlay` 并重置 picker 状态。
- **分组卡片**：右键标题行或点击 hover 出现的 `···` 打开 `[data-ui-mod-workspace-group-card]`：沿用菜单的 `MenuSurface` 令牌与浮起层级，但改为紧凑对话框节奏（`width: 248px; padding: 12px; gap: 10px`）。`.card` 的四个直接子级依次为：`.cardHeader`（标题 13px/20px/500/`--dsw-alias-label-primary`，编辑态右侧再放一枚 24×24 的 `trash-outline` 删除图标按钮，hover 时切 error 色、无原生 title 而走 `data-ui-mod-tooltip`）、32px 透明输入框（`--dsw-alias-border-l4`、focus 只换 border-color）、6 个 14px 色点（22px 座位、`gap: 8px`，选中态用 `bg-layer-2` + 强调色紧致双环）、单行右对齐的 `Button.sm`「取消 / 完成」（28px 高、`0 12px` 内边距、8px gap）。底部不再有分隔线与整行危险菜单，`新建分组` 复用同一张卡片但不渲染右上角删除图标；`Enter` 提交，事件统一在 `body` 捕获阶段分发。
- **共享菜单皮肤与叠层**：可见性菜单、分组右键菜单、唯一的隐藏成员面板与分组卡片共用 `WG_CLASS.panel/item/label/primary/separator/itemIcon`，数值对齐官方 `ViewOptionsMenu` 的 dense 档 / `Menu.module.css` / `MenuSurface.module.css`（4px padding、13px/20px、30px 行高 + `4px 8px`、标签 `3px 8px`、`--dsw-menu-surface-fill`、`--dsw-elevation-prominent`、`--dsw-alias-menu-icon`）；行首图标为 `folder-close`，行尾勾选为 `check-outline`，两者都引用官方 sprite 且不写死 `fill`。隐藏列表区复用 `WH_CLASS.list`（`max-height: 260px; overflow-y: auto` + 官方 `--dsh-scrollbar-*`），底部「全部显示」留在滚动区外。所有按钮锚定的浮层统一调用 `positionPopover`（实测宽高、12px 视口安全边距、4px 间距、空间不足时向上翻转）：`eye-off` 面板仍为 `"end"`（右缘对齐按钮）；`···` 编辑卡片锚在被点按钮本身并改用 `"start"`（左缘对齐，与官方 `ContextMenuButton` 一致，避免窄侧栏右缘夹紧造成图标错位）；右键菜单按指针位置左对齐，同样用实测宽高防溢出。
- **拖拽工作区**：沿用上下落点指示线风格，并按三段式命中区分「加入分组」与「顶层插入」：拖到标题行中间区（或展开组的下边缘）→ 追加进该组（`data-ui-mod-workspace-group-drop="into"`）；拖到标题行上边缘、折叠组标题行下边缘或两个顶层块之间的空白间隙 → 顶层插入（`before` / `after`，2px 指示线由 `::after` 绘制），释放后将其移出原分组并停在目标顶层位置（如两个分组之间）；拖到组内工作区上/下半区 → 组内排序；拖到未分组工作区上/下半区 → 移出原分组并精准停在该行的上方/下方。顶层插入不改写任何无关分组的 `slot`（也不给无 `slot` 分组钉死槽位），而是把当前视觉顺序的块 token（`group:<id>` / `ws:<key>`）写入 `localStorage["dsh-ui-mod:workspace-groups-top-order:v1"]`：`applyTree` 先按 `(slot, rank, tie)` 排出基线块，再只把 `topOrder` 中已知的块按存储顺序填回其原下标，未记录的新块保持基线位置；`topOrder` 为空时完全沿用原排序。目标锚点在剔除被拖行/解散分组的 token 之前解析，因此拖到自身原缝隙是空操作、单成员分组解散后成员停在原分组位置，都不会掉到列表末尾。整组拖拽、把工作区移入分组（`moveWorkspace` / `assignKeysToGroup` / `addWorkspaceToGroup`）会同步维护这份顺序。插件在接管 `dragover` 时同时调用 `preventDefault()` 与 `stopPropagation()`（整组拖拽的合法落点分支同样如此），避免宿主原生蓝色插入线与分组高亮叠加；离开列表范围时自动清除落点标记。`dragstart` / `dragover` / `drop` / `dragend` 均在 `body` 捕获阶段处理，只认控制器登记过的顶层段，嵌套子工作区不受影响。
- **拖拽整组**：标题行自带 `draggable="true"`，`dragstart` 时以「命中标题行」区分拖拽源（整组 vs 单个工作区），因此两条拖拽路径互不干扰。悬停其他分组的上/下半区（标题行或任意成员）时，上半区在目标标题行上画 `before` 指示线、下半区在目标最后可见成员下方画 `after` 指示线；悬停未分组工作区时把该行的原始树索引当作插入点。释放后把被拖分组挪到目标分组之后（或采用目标槽位）并将其 `slot` 写回 `workspaceGroupsData`，整组即可停在列表任意位置（含未分组工作区之间）。
- **联动与无损清理**：分组、折叠、选择、拖拽或重排导致属性变化后调用 `onLayoutChange`（`client-main.ts` 中联动 `workspaceScroll.refresh()`）；`dispose()` 或关闭开关时移除全部标题行、色条、浮动面板与 `data-ui-mod-workspace-group-*` 属性（含 `selected` / `drop` / `end` / `color` / `rail`），取消待执行的测量帧、断开 `ResizeObserver`，并清空所有内联 `style.order` 与色条的内联 `top` / `height` / `opacity`，官方 DOM 复原如初。
- **离线测试边界**：单元测试用 `installWorkspaceGroupsDom()` 的假 DOM 校验排序、槽位锚定、属性、折叠与顶层顺序持久化、多选、右键菜单、卡片、色条测量（假 `offsetTop` / `offsetHeight` + 手工帧/`ResizeObserver` 触发）与两条拖拽分支；真实布局（Flex `order` 是否真的改变绘制位置、色条动画是否与官方 FLIP 完全同步、`:hover` 显现、浮动面板定位）仍需在隔离 headless Firefox 中实测，尚未在真实 DSH 会话中联合验证。

### `workspace-hide`

- **唯一的段发现**：`collectWorkspaceSegments(tree)` 是顶层工作区段（`{ el, key, row, index }`）的唯一实现，`workspace-groups` 直接复用；平铺列表、搜索树与 `workspace-tree` 的嵌套子工作区（`div[role="group"]` 内的行）都不是可隐藏对象。对嵌套 key 调 `hide()` 会静默无效。
- **纯视觉隐藏**：隐藏 key 存在 `localStorage["dsh-ui-mod:workspace-hidden:v1"]`（工作区 key 的 JSON 数组，读写 `try/catch`；存储不可用静默降级）。控制器只给匹配段打 `data-ui-mod-hidden-workspace="true"`，样式表用 `display: none !important` 收起；官方数据、当前会话、搜索结果与状态聚合不读写。prune 以可选服务 `workspaces.list` 的快照为权威：仅当快照 `phase === "ready"` 且无错误时才按官方全集剔除已不存在的 key（`only` 归档视图或未渲染段不再误删）；初始 `pending`/`loading`、`error` 或服务缺失时完全不 prune，宁可留陈旧 key。
- **入口**：官方 `contextMenus` 的两条互斥 `target: "workspace"` 贡献（`order 150`，`resolve` 按状态只返回其中一条：未隐藏→「隐藏工作区」+ `eye-off-outline`，已隐藏→「取消隐藏工作区」+ `eye-outline`；图标 key 走 keyed `contextMenu.icon` 槽，缺失时静默跳过）、插件右键菜单在 `remove` 之前追加的隐藏项（多选文案「隐藏 N 个工作区」，关闭开关时该项消失）、`[data-sidebar-workspace-header]` 官方动作簇内与官方 28px iconButton 同尺寸的可见性按钮（`16px` 眼睛 sprite、位于「视图选项」与「添加工作区」之间、原生 `title` 改为 `data-ui-mod-tooltip`），每个可隐藏的顶层 `[data-row-key="workspace:<id>"]` 行还会在官方 `span.rowActions` 内、`button[data-context-menu-trigger]`（若被 `span[data-slot-factory="contextMenu.button"][style="display:contents"]` 包裹则取该外层锚点）之后插入一枚 `[data-ui-mod-workspace-hide-row-button="true"]`（14px `eye-off-outline`、`data-ui-mod-tooltip`、无原生 `title`），每次同步都二次校验锚点并在官方节点重排后复位，行内顺序恒为 `··· → 隐藏 → 新建会话`，点击只隐藏该行并阻止冒泡；嵌套子工作区不插入，以及分组开启时标题行 hover 出现的「管理已隐藏 (N)」眼睛按钮。顶部菜单列出**可隐藏的顶层段**（段文本兜底标题）以及**已隐藏但当前不在树上的工作区**（取官方 title，供 flat / `only` 归档视图恢复）；未隐藏又不在段上的工作区不列出。逐项为 `role="menuitemcheckbox"` + `aria-checked`（可见项在行尾显示官方 `check-outline` sprite），行首为官方 `folder-close` sprite；底部 `.separator` 与带 `eye-outline` 的「全部显示」在无隐藏项时禁用；菜单有意保持展开，点击外部或 `Esc` 才关闭。菜单项为空时不渲染按钮；`flat` 视图只有存在已隐藏项时才出现按钮用于恢复。官方 `.headerActions` 原本 60px 上限容不下第三个按钮，插件给识别出的动作簇打 `data-ui-mod-workspace-hide-cluster="true"` 并在样式表中放宽到 96px，且显式让位于官方 `headerActionsHidden` 的收起状态。
- **与分组联动**：隐藏段不进入分组可见成员、可见计数、色条测量、状态冒泡与拖拽落点；组内成员全被隐藏时仍保留标题行（色条按只剩标题行的高度绘制，徽标 0，hover 显示恢复按钮）。`subscribeHidden` 在隐藏状态变化时驱动分组重排，`unhideWorkspaces` 由标题行恢复按钮与目录选择器创建路径共同调用。
- **生命周期与清理**：`MutationObserver(document.body, childList + subtree)` + `queueMicrotask` 防抖在 React 重渲染后重新打标并重新挂载顶部按钮与行内隐藏按钮；不再是顶层行的残留行按钮会在下一次同步中删除，失活锚点按钮会一并关闭浮动菜单。`hideWorkspaces` 关闭或插件卸载时 `dispose()` 移除全部隐藏属性、动作簇标记、按钮、浮动菜单、监听器与 observer，并清空插件节点的内联样式。热开关通过 client-main 的 `syncWorkspaceHider()` 创建/销毁句柄，同时注册/注销 `contextMenus` 贡献与两个 keyed `contextMenu.icon`。所有浮层（顶部菜单、标题行面板、`···` 卡片、分组右键菜单）统一经 `positionPopover()` 以实测宽高定位；插件级单实例 Tooltip 由 `installOfficialTooltip()` 委托 500ms 显示、指针/Escape/scroll 立即隐藏，卸载时移除气泡与全部监听器。
- **离线测试边界**：单元测试用假 DOM 校验本地存储、按服务全集 prune、打标/清理、顶部按钮与菜单、`positionPopover` 的实测宽度右缘对齐/夹紧与翻转、委托 Tooltip 的延迟/隐藏/清理、两条贡献的 label/icon/run、分组排除隐藏成员与恢复按钮、`dispose()` 还原；真实几何（第三个按钮的 `getBoundingClientRect().width > 0`、`elementFromPoint` 命中）、DSH 宿主中的 React 重渲染时序、视觉动画与原生右键菜单外观尚未实测。

### `system-prompt`

- DSH 的 `isVisibleChatNode` 有意隐藏非分节的 `system-prompt` 节点，因此插件注册两个 `target: "chat"` 的定义（`ui-mod-system-prompt-msg`、`ui-mod-system-prompt-req`），把**初始**系统提示投影为 `kind: "ui-mod-system-prompt"`、`groupTree: "turn"`，`anchorSeq` 取 Turn 1 首个用户消息的 `seq - 0.5`。
- 渲染体通过 `conversation.chat.node`（`key: "ui-mod-system-prompt"`）挂载；默认折叠，展开显示全文，附字符数与复制按钮。
- **注入与清理顺序**：卸载时先释放两个事件定义，再释放渲染槽位，保证 Chat 流不会回退到 `JsonBlock`；关闭开关时同样先卸事件再卸槽位。

## 开发与验证

```bash
npm run typecheck   # tsc --noEmit，严格模式
npm run lint        # eslint .（flat config + typescript-eslint，0 警告）
npm run check       # 两个构建产物是否与 src/ + locale/ 同步
npm test            # node --test test/plugin.test.mjs
npm run verify      # 以上四步串联：typecheck → lint → check → test
```

当前测试套件共 **142** 项、0 失败，覆盖：

- 契约：模块形状与默认启用的 7 个槽位（3 个常驻 + 3 个默认开启 + `workspaceGroups` 的 `shell.overlay`）及随工作区隐藏开关注册/注销的 2 个 keyed `contextMenu.icon`、`one handle, one scope`、18 项 schema / patch / locale 一致性、版本与 `files` 元数据，以及配置命名空间 / locale 命名空间 / 右侧栏标签类型与包名的一致性。
- 对比度：`4 浅 × 4 深 × 6 强调 × 3 墨色 = 288` 组在页面底色上的 ink/link、气泡/输入卡浮起层与代码语法/结构线基线上通过校验（正文类 ≥ 4.5:1，结构线 ≥ 3:1），不泛称所有衍生组合均满足 WCAG。
- 行为：设置写入与回滚、旧键映射、思考链三档 CSS、输入框滚轴覆盖、滚动条协议、HoverCard 按子会话 ID 取模型及缺失降级、右栏设置页、侧边栏瞬切的 DOM 属性热切换/清理与生成 CSS 选择器、工作区分组的排序/色条/折叠/多选/右键归组/紧凑卡片表单与右上角删除图标及 `···` 起始对齐/标题行三按钮与隐藏面板/官方 sprite 图标与 dense 行高/拖拽与清理、`shell.overlay` 目录选择器的 `directory.browser` 转发与 `workspaces.create` 归组（迁移/展开/取消隐藏）/缺少 factory 时哨兵占位并同步关闭/取消/错误/reject 复位与热开关注销、工作区隐藏的存储读写与服务全集 prune/段打标/顶部按钮顺序/行内隐藏按钮的插入顺序与清理/浮层定位/官方菜单 icon 槽/分组联动/flat 恢复/嵌套子工作区忽略/全量清理、委托 Tooltip 的延迟显示/卸载触发器的延迟期保护/立即隐藏、步骤手风琴的聚焦保护与未知工具兼容、系统提示词提取与热切换、原生运行态 loader 的挂载与降级。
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
| 右键菜单没有归组项 | 选中集合为空（先 `Shift` 单击工作区行）或当前还没有任何分组 |
| 折叠状态没记住 | 浏览器禁用了 `localStorage`；折叠状态存在本地而非配置里 |
| 子代理 HoverCard 没有模型行 | 检查 `subagentModel`、`subagents` 详情槽位及对应 `itemId` 的 `modelSelection` 是否有 provider/model |
