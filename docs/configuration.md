# 配置参考

`dsh-ui-mod` 的全部配置都由 Host 侧的 Schemastery schema 持久化，共 18 个字段。本页是键名、取值、默认值与效果的唯一参考，默认值以 [`src/schema.ts`](../src/schema.ts) 的 `DEFAULTS` 为准。

## 配置命名空间

| 项 | 值 |
| :--- | :--- |
| 包名 / 目录名 | `dsh-ui-mod` |
| 界面名称 | `UI 修改`（zh）/ `UI Mod`（en） |
| Cordis 行 ID / 配置命名空间 | `ui-mod` |
| 右侧栏标签类型 | `ui-mod-settings` |
| locale 命名空间 | `settings.uiMod` |
| Host 入口 | `index.js`（由 `src/host.ts` + `src/schema.ts` 生成） |
| Client 入口 | `client.js`（由 `src/*.ts` + `locale/*.json` 生成） |

行 ID 遵循已安装 bundle 的官方约定：`cordis.patch.yml` 的 `id` 取包名去掉 `dsh-` 前缀的短名（对照官方 `@deepseek-ai/dsh-text-to-speech` → `text-to-speech`、`@deepseek-ai/dsh-client-ui-connectors` → `client-ui-connectors`），同一行的 `name` 取完整包名。Client 侧在 [`src/client-main.ts`](../src/client-main.ts) 中以同一常量读取 `ctx.configForms.get("ui-mod")`，因此 Host schema、bundle patch 与设置页三者不会漂移；设置文案走 `settings.<domain>` 形式的 locale 命名空间 `settings.uiMod`，右侧栏标签类型为 `ui-mod-settings`。

## 热生效机制

`src/schema.ts` 的 `createConfig()` 为**每一个字段**都附加 `.default(DEFAULTS[field]).volatile()`。`.volatile()` 让配置变更在不重挂载插件行的前提下立即生效：

- Client 订阅 `form.subscribe()`，收到快照后 `readSettings()` 重新校验并重绘（[`src/client-main.ts`](../src/client-main.ts)）。
- 调色板走 `ctx.theme.overrideTokens("dsh-ui-mod", …)`；每次变更重建 token 映射并替换上一层。
- 纯 CSS 的开关以 `<html data-ui-mod-*>` 属性驱动，属性写入或移除即生效。
- 乐观写入：点击后先本地生效，再提交给 `form.set()`；被拒绝或失败时回滚到上次已接受的值，并显示「保存失败，已退回上次生效的设置」。

## 最小完整示例

插件自带的 [`cordis.patch.yml`](../cordis.patch.yml)（默认值全集）：

```yaml
- insert:
    - id: ui-mod
      name: "dsh-ui-mod"
      config:
        light: mist
        dark: soft
        accent: blue
        ink: soft
        leading: normal
        reasoningScroll: medium
        composerHeight: default
        subagentModel: true
        showModelProvider: true
        stepAutoAccordion: true
        showSystemPrompt: true
        workspaceGroups: true
        workspaceGroupsData: ""
        sidebarDirectSettings: true
        hideSidebarNewSession: true
        hiddenSidebarPanels: ""
        hideWorkspaces: true
        instantSidebarToggle: true
```

`schema` 已为每个字段提供默认值，因此只写想改的字段即可：

```yaml
- insert:
    - id: ui-mod
      name: "dsh-ui-mod"
      config:
        accent: teal
```

## 设置分组与 17 项可见设置

设置页按界面顺序分为 **外观 / 阅读 / 增强 / 侧边栏** 四组，共 17 个可交互设置；第 18 个字段 `workspaceGroupsData` 是控制器自动维护的持久化数据，不出现在设置页。

### 外观（3 项）

| 键名 | 类型 / 取值 | 默认 | 效果 |
| :--- | :--- | :--- | :--- |
| `light` | `mist` \| `paper` \| `sage` \| `stock` | `mist` | 浅色主题页面底色；同时作用于页面、侧边栏、菜单与输入卡层次 |
| `dark` | `soft` \| `midnight` \| `dusk` \| `stock` | `soft` | 深色主题页面底色 |
| `accent` | `blue` \| `teal` \| `emerald` \| `amber` \| `plum` \| `neutral` | `blue` | 结构强调色：引用线、列表符号、表头分割线、行内代码与用户气泡染色；`neutral` 全部退回中性灰 |

`stock` 表示「原版」：不发布自定义表面预设，交回 DSH 自带值。但仍有两处必要校正：链接色（官方值在纯白上只有 4.23:1，被校正为 `#2F5FD0` / `#8AB4FF`），以及显式发布 `--dsw-specific-input-major` 以维持输入卡浮起层深（见 [`src/palettes.ts`](../src/palettes.ts)）。

### 阅读（2 项）

| 键名 | 类型 / 取值 | 默认 | 效果 |
| :--- | :--- | :--- | :--- |
| `ink` | `soft` \| `medium` \| `deep` | `soft` | 正文与次要文字深浅（primary / primary-dimmed / secondary / tertiary / caption 五级同步）；标题恒定最深墨色，不受影响 |
| `leading` | `compact` \| `normal` \| `loose` | `normal` | Markdown 正文行高，`calc(21px + delta)` / `calc(24px + delta)` / `calc(28px + delta)`，随内容字号变化等比跟随 |

### 增强（6 项）

| 键名 | 类型 / 取值 | 默认 | 效果 |
| :--- | :--- | :--- | :--- |
| `reasoningScroll` | `off` \| `compact` \| `medium` \| `tall` | `medium` | 展开的思考正文最大高度 240 / 360 / 520px；`off` 仅关闭内层单条思考正文限高，外层步骤组仍保留 6px 官方协议滚动条皮肤 |
| `composerHeight` | `compact` \| `medium` \| `default` \| `tall` | `default` | 输入框文本区最大高度 144 / 240 / 480px；`default` 不输出规则，保持官方 336px（14 行 × 24px） |
| `subagentModel` | 布尔 | `true` | 按子会话 ID 在官方 HoverCard 追加只读模型行（`provider/model` 与 effort），同名子代理互不影响；输入栏沿用官方模型选择器 |
| `showModelProvider` | 布尔 | `true` | 主会话输入框模型名称前显示 Provider |
| `stepAutoAccordion` | 布尔 | `true` | 渐进式步骤手风琴：自动展开当前步骤、折叠已完成步骤 |
| `showSystemPrompt` | 布尔 | `true` | 在 Turn 1 之前展示初始完整系统提示词（默认折叠，可展开与复制） |

### 侧边栏（7 项）

| 键名 | 类型 / 取值 | 默认 | 效果 |
| :--- | :--- | :--- | :--- |
| `sidebarDirectSettings` | 布尔 | `true` | 左侧栏底部「更多」菜单替换为直达设置按钮 |
| `hideSidebarNewSession` | 布尔 | `true` | 隐藏左侧栏顶部「新会话」大按钮区域，不留空白间距 |
| `hiddenSidebarPanels` | 字符串（逗号分隔面板 ID） | `""` | 隐藏左侧栏顶部功能项；空字符串表示不隐藏任何项 |
| `workspaceGroups` | 布尔 | `true` | 左侧栏工作区分组：按槽位重排工作区段落、插入可折叠标题行与每组的独立色条；通过多选右键或拖拽归组、拖动整组换位，不在工作区行插入按钮 |
| `workspaceGroupsData` | 字符串（JSON） | `""` | 分组数据，由左侧栏分组操作自动维护，不提供手动编辑入口；结构见下节 |
| `hideWorkspaces` | 布尔 | `true` | 允许把单个工作区连同其下会话从左侧栏视觉隐藏；入口为工作区 `···` 菜单、原生右键菜单、侧栏顶部可见性按钮；分组开启时标题行另有「加入工作区」与「管理已隐藏 (N)」两个入口，可在当前分组内增删成员或恢复隐藏项。官方数据、当前会话与搜索结果不受影响 |
| `instantSidebarToggle` | 布尔 | `true` | 关闭左右侧栏展开/收起的过渡动画（含右栏 `[data-animating]` / `[data-side]`、侧栏动画与 dockkit 容器），并对聊天气泡流中的块级 KaTeX 公式做 `contain: layout style` 布局隔离，消除公式密集会话中切换侧栏的卡顿 |

## `workspaceGroupsData` 的数据结构

取值是 JSON 序列化的分组数组，默认 `""`（表示没有任何分组）。Host schema 只把它当字符串保存，Client 在每次读取与写入时都经 `normalizeWorkspaceGroupsData()` 收敛：

```json
[
  { "id": "g1", "name": "前端组", "color": "teal", "workspaces": ["api-server", "web-console"] },
  { "id": "g2", "name": "后端组", "color": "blue", "workspaces": ["gateway"] }
]
```

- `id`：分组唯一标识，非空且不含空白；重复 `id` 的条目丢弃（先出现者生效）。
- `name`：分组显示名，首尾空白被裁剪；空名回退为 `id`。
- `color`：可选的强调色，取值 `blue` / `teal` / `emerald` / `amber` / `plum` / `neutral`（即与「点缀色系」同一套 `palettes.ts` 值）；缺省或非法值一律回退 `blue`，序列化时总是写出。
- `workspaces`：工作区 key（即 `data-row-key="workspace:<key>"` 去掉前缀）数组，**顺序即组内显示顺序**；逐项 `trim`、丢弃空串与含空白项、组内去重；若某个 key 同时出现在多个分组，只保留**首个**分组中的那份。
- `slot`：可选的非负整数，表示该分组锚定的槽位（顶部工作区层的原始树索引，`0` 表示排在最前）。缺省时按 `workspaces[0]` 的原始树位置锚定，因此新建分组会留在首个被选中工作区的原位置而不是跳到顶部；拖动分组标题行到其他分组或未分组工作区的上/下半区会更新该值。非法值（负数、小数、非数字）在归一化时丢弃。
- 最终没有任何工作区的分组会被丢弃；全部为空时回退为 `""`。序列化后的键序固定（`id` → `name` → `color` → `workspaces` → 可选的 `slot`），因此归一化是幂等的。

折叠状态不写入配置，而是保存在浏览器 `localStorage` 的 `dsh-ui-mod:workspace-groups-collapsed:v1`（分组 `id` 的 JSON 数组，读写均带 `try/catch`，存储不可用时仅失去记忆能力）。解散分组只移除分组定义，不会删除任何工作区或会话；分组归属与组内顺序只能通过左侧栏的多选右键菜单、分组卡片或拖拽修改。

## `hideWorkspaces` 的本地隐藏状态

隐藏的工作区 key 不写入配置，而是保存在浏览器 `localStorage` 的 `dsh-ui-mod:workspace-hidden:v1`（工作区 key 的 JSON 字符串数组；key 即 `data-row-key="workspace:<key>"` 去掉前缀，等于官方 `workspaceId`）。读写均带 `try/catch`，存储不可用时只失去记忆能力，隐藏效果本身仍然生效。prune 以官方 `workspaces.list` 快照为权威：只有快照 `phase === "ready"` 且无错误时才认定服务可用并剔除快照里已不存在的 key（`only` 归档视图下未渲染的工作区仍会被保留）；初始 `pending`/`loading`、`error` 或服务缺失时完全不 prune，宁可保留陈旧 key。

隐藏只作用于**顶层工作区段**：匹配段被打上 `data-ui-mod-hidden-workspace="true"`，由插件样式表以 `display: none !important` 收起，工作区行本身与官方菜单保持原样。`workspace-tree` 的嵌套子工作区（`role="group"` 内的行）不支持隐藏；`flat` 视图只有会话行、没有可隐藏段，因此按钮默认不出现，但存在已隐藏工作区时仍会出现，用于从官方标题恢复。侧栏顶部的可见性菜单列出「当前可隐藏的顶层段」与「已隐藏但不在树上的工作区」，未隐藏又不在树上的工作区不列出。官方 `.headerActions` 动作簇 60px 上限容不下第三个按钮，插件只给识别出的簇加 `data-ui-mod-workspace-hide-cluster="true"` 并在样式表放宽到 96px，同时让位于官方搜索展开时的 `headerActionsHidden` 收起状态。

恢复入口有三处：官方 `···` 菜单 / 原生右键菜单的「取消隐藏工作区」、侧栏顶部的可见性管理菜单（逐项开关 + 「全部显示」），以及分组开启时标题行 hover 出现的「管理已隐藏 (N)」眼睛按钮（同时还有「加入工作区」按钮）。隐藏的段不参与分组成员、可见计数、色条测量、状态冒泡与拖拽落点；分组全部成员被隐藏时仍保留标题行以便恢复。关闭 `hideWorkspaces` 会立即移除全部隐藏效果、卸载按钮与菜单、移除动作簇标记并注销 `contextMenus` 贡献，重新打开后按本地存储恢复。

## `hiddenSidebarPanels` 的面板 ID

取值是**逗号分隔的面板 ID 列表**，例如 `more`（只隐藏顶部导航「更多」菜单项）或 `some-panel,another-panel`。规则：

1. 写入前统一归一化：按 `,` 切分、逐项 `trim`、丢弃空串与含空白的非法 token、去重，再以 `,` 重新拼接（`normalizeHiddenSidebarPanels`）。
2. 设置页不要求手写：`PanelHideRow` 会调用 `discoverSidebarPanels()`，从 `sidebar.panellist` 槽位当前注册的条目动态列出可隐藏项（按 `order` 排序，标签优先取 `label`），并在末尾追加一个合成项 `more` 代表「更多」按钮。
3. 提交时通过 `toggleHiddenSidebarPanel()` 增删单个 ID，因此配置值始终是合法 ID 的集合。
4. 生效方式是纯 DOM 标记：匹配到的条目（以及全部条目都隐藏时的 `<nav>` 容器）被加上 `data-ui-mod-hidden-panel="true"`，具体样式见插件自带样式表；`more` 匹配 `[data-slot="sidebar"] nav` 中的**顶部导航「更多」菜单项**，不是底部入口——底部入口由 `sidebarDirectSettings` / `settings.launcher` 控制。

> 面板 ID 由宿主与其它插件注册，不是固定枚举。发现结果随 `sidebar.panellist` 槽位和语言变化自动刷新（`ctx.slots.subscribe("sidebar.panellist")` 与 `ctx.locale.subscribe`）。

## 预设速查表

### 底色

| 方案 | 选项 | 底色 |
| :--- | :--- | :--- |
| 浅色 `light` | `mist`（默认） | `#F4F6FA` |
|  | `paper` | `#F9F7F2` |
|  | `sage` | `#F3F6F4` |
|  | `stock` | `#FFFFFF`（官方纯白） |
| 深色 `dark` | `soft`（默认） | `#1A1D23` |
|  | `midnight` | `#141923` |
|  | `dusk` | `#1C1A19` |
|  | `stock` | `#151517`（官方近黑） |

### 强调色

| 选项 | 色标点 | 浅色 `accent` | 深色 `accent` |
| :--- | :--- | :--- | :--- |
| `blue`（默认） | `#4F7FE0` | `#4176E6` | `#7AA6FF` |
| `teal` | `#2A8F92` | `#146F76` | `#5FC7C0` |
| `emerald` | `#3E8B64` | `#2F6F4E` | `#72C290` |
| `amber` | `#B06B1E` | `#9A5B0A` | `#D9A45F` |
| `plum` | `#7E5BAE` | `#6E4FA8` | `#B9A0E8` |
| `neutral` | `#7C828C` | `#6B7280` | `#9AA1AC` |

色标点取自 `ACCENT_SWATCHES`，是两种主题下都可辨识的中间亮度；真正的强调色随主题切换。完整 token 表（含行内代码墨色、描边与气泡 wash）见 [`src/palettes.ts`](../src/palettes.ts) 的 `ACCENTS`。

### 其它

| 键名 | 选项 → 值 |
| :--- | :--- |
| `ink` | `soft` → `#23272C`（深色 `#DDE1E7`）；`medium` → `#1B1F24`（`#E9ECF1`）；`deep` → `#0F1115`（`#F9FAFB`） |
| `leading` | `compact` 21px / `normal` 24px / `loose` 28px（均加 `--dsh-content-font-delta`） |
| `reasoningScroll` | `off` 内层不限高 / `compact` 240px / `medium` 360px / `tall` 520px |
| `composerHeight` | `compact` 144px / `medium` 240px / `default` 336px / `tall` 480px |

## 兼容与迁移

- **旧颜色开关**：`chrome: false` 与 `tint: "off"` 在 0.6 之前表示「结构不要彩色」。`readLegacyAccent()` 在 `accent` **缺失**时把二者映射为 `accent: "neutral"`；显式写了 `accent` 的值永远优先，不会被旧键覆盖。
- **已删除字段**：其余历史字段不再被读取，`readSettings()` 静默忽略，无需手动清理配置。
- **行 ID 不再兼容旧名**：配置命名空间现为 `ui-mod`（包名去掉 `dsh-` 前缀），旧 `reading-surface` 行不再被读取。已安装旧版本时需在插件页移除旧行再重新插入本插件，配置回到默认值。
- **移除即还原**：所有颜色通过 `theme.overrideTokens` 发布，样式通过带 `data-plugin="dsh-ui-mod"` 的 `<style>` 注入；插件卸载时会移除 token 层、样式表与全部 `data-ui-mod-*` 属性。

## 离线预览

[`tools/build-preview.mjs`](../tools/build-preview.mjs) 直接 import 真实的 `src/` 模块（同一份 palette、stylesheet 与设置组件）生成单文件 HTML，可用于在浏览器里离线核对任意组合。

```bash
npm run preview
node tools/build-preview.mjs --accent=neutral --dark=dusk --light=sage --leading=loose
```

- 可用参数与 18 个配置键一致，写法为 `--key=value`；布尔字段写 `--stepAutoAccordion=false` 即关闭，`--stepAutoAccordion` 等价于开启。
- 默认输出 `preview.html`；用 `PREVIEW_OUT` 指定其它路径。
- 脚本会自动定位已安装前端的 `index-*.css`；如安装在别处，用 `DSH_MARKDOWN_CSS` 指向该文件。
