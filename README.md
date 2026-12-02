# dsh-ui-mod

`dsh-ui-mod` 是 DeepSeek Harness（DSH）Web 界面的一套原生增强插件：不重写官方 DOM，只通过官方 design token 与既有槽位调整底色景深、阅读排版、思考链与输入框滚轴、步骤展开、系统提示词展示，以及左侧栏和右侧栏的结构。

**文档入口**：[配置参考](docs/configuration.md) · [架构与开发](docs/architecture.md)

> 包名与目录名是 `dsh-ui-mod`，界面上显示为「UI 修改」/「UI Mod」；Cordis 配置命名空间为保持向后兼容，仍沿用 `reading-surface`。

## 设计原则

- **只走官方出口**：颜色一律发布为 design token，结构色与排版落在作用域限定的样式表，关闭或卸载插件即完整还原官方外观。
- **几乎不碰 DOM**：槽位外主动插入的节点只有插件自建的三类（HoverCard 只读模型行、工作区左沟槽滚动条轨道、工作区分组标题行及其归组按钮与浮动菜单），另注入一份作用域 `<style>`；不包裹、不重排任何 React 拥有的节点，其余 UI 均通过官方槽位与 design token 接入。
- **默认即最佳**：没有零碎开关，17 项设置彼此正交；`4 浅 × 4 深 × 6 强调 × 3 墨色 = 288` 组组合在页面底色上的 ink/link、气泡/输入卡浮起层与代码语法/结构线基线上均通过 WCAG 对比度校验。

## 核心特性

- **底色与景深**：8 种表面（浅色 `mist`（默认）/`paper`/`sage`/`stock`，深色 `soft`（默认）/`midnight`/`dusk`/`stock`）。全部经 `ctx.theme.overrideTokens` 建立 `bg-base → layer-1/2/3 → 输入卡/气泡` 的层次，卸载插件即整体移除。
- **点缀色**：`blue`（默认）、`teal`、`emerald`、`amber`、`plum`，以及取代旧 `chrome`/`tint` 开关的 `neutral`（素雅无色，结构线退回中性灰）。
- **阅读排版**：标题恒定最深墨色、粗体统一 700 并配深墨色、表格轻斑马纹、代码块发丝描边与协调的 Shiki 语法色；正文墨色 `soft/medium/deep`、行高 `compact/normal/loose` 独立可调。
- **渐进式步骤手风琴**：自动展开当前进行中的思考或工具调用，完成后折叠，进入正文本或下一步骤时收起外层步骤组；尊重所有手动点击，不抢焦点、不改写 React 拥有的 DOM。
- **会话开头系统提示词**：在 Turn 1 之前以默认折叠行展示初始完整系统提示，可展开查看并复制；`uiConversation` 缺失时自动不注册。
- **模型信息**：主会话输入框可显示 Provider；子代理会话在官方模型选择器原位只读显示 `provider/model` 与 `reasoningEffort`，并在官方 HoverCard 追加一行只读模型。
- **右侧栏设置页**：注册右侧栏「设置」标签页，内嵌全部设置分组，对照当前对话即时生效。
- **左侧栏精简**：底部「更多」菜单可换成直达设置按钮；可隐藏「新会话」大按钮；可按面板 ID 隐藏顶部功能项。
- **工作区左沟槽滚动条**：自动展开官方超过 5 条的折叠按钮，并在直接会话超过 8 条时显示 8 行并在左沟槽挂载独立滚动条轨道，不劫持标题区域的滚轮事件。
- **工作区分组与一键折叠**：把左侧栏工作目录按自定义分组重新排列（CSS Flex `order`，不改 DOM 顺序），每组插入可折叠标题行，标题右侧显示组内工作区数量；工作区行悬停出现「归入分组」按钮，可切换归属、移出分组、内联新建分组，标题行可重命名与删除分组（只解散分组，不删工作区）。
- **全部设置热生效**：17 项配置均为 `.volatile()`，改动无需重启或重挂载。

## 预设速览

| 类别 | 选项 | 色值 |
| :--- | :--- | :--- |
| 浅色底色 | `mist`（默认）/ `paper` / `sage` / `stock` | `#F4F6FA` / `#F9F7F2` / `#F3F6F4` / `#FFFFFF` |
| 深色底色 | `soft`（默认）/ `midnight` / `dusk` / `stock` | `#1A1D23` / `#141923` / `#1C1A19` / `#151517` |
| 强调色 | `blue`（默认）/ `teal` / `emerald` / `amber` / `plum` / `neutral` | `#4176E6` / `#146F76` / `#2F6F4E` / `#9A5B0A` / `#6E4FA8` / `#6B7280`（浅色值） |

深色主题使用同一批色相的另一组值，完整对照与全部键名见[配置参考](docs/configuration.md)。

## 安装与快速开始

前置：可用的 DSH 安装（Web 端），以及 Node.js 与仓库内 `node_modules`（仅在本地构建或校验时需要）。

在 DSH 侧边栏 **插件 → 添加插件** 输入本目录绝对路径：

```text
/path/to/dsh-ui-mod
```

包内的 `cordis.patch.yml` 会自动插入插件行。下面是**最小配置示例**（完整 17 项默认值见包内 `cordis.patch.yml`）：

```yaml
- insert:
    - id: reading-surface
      name: "dsh-ui-mod"
      config:
        accent: teal
        reasoningScroll: tall
```

`config` 中未写出的字段使用 schema 默认值，因此上面的最小示例开箱即可用。

安装后有两种设置入口：

1. `设置 → UI 修改`：完整四组设置、实时预览与「恢复默认」。
2. 右侧栏「设置」标签页：同一套设置分组，可边看对话边调。

`设置 → 常规` 另有一个精简入口，只提供浅色/深色底色与点缀色三项快捷选择。

开发校验：

```bash
npm run verify    # typecheck → lint → build --check → test
npm run build     # 重新生成 client.js 与 index.js
npm run preview   # 生成静态预览 preview.html
```

## 文档导航

| 文档 | 内容 |
| :--- | :--- |
| [配置参考](docs/configuration.md) | 17 个配置项的键名、取值、默认值与效果；预设速查表；旧键迁移；离线预览参数 |
| [架构与开发](docs/architecture.md) | 源码模块职责、零打包构建、SlotCore 槽位契约、样式/DOM 约束、排错要点 |

## 测试状态

- `npm run verify`：`tsc --noEmit` 0 错误、`eslint .` 0 警告、`build --check` 与 `src/` 同步、`node --test` 92 项全过。
- 覆盖 288 组页面底色/浮层/代码基线对比度、17 项 schema/patch/locale 一致性、旧配置映射，以及每个运行时功能的行为测试（含工作区分组的 Flex 排序、折叠持久化、归组/新建/重命名/删除与无损清理）。
- 已知边界：HoverCard 模型行依赖官方 `data-session-panel-details`；宿主缺少 `uiConversation` 时不显示系统提示词。两者都只降级，不报错。

## 版本

当前 `0.6.0`。Host 半提供设置 schema，Client 半通过 Client HMR 生效；构建产物 `client.js` / `index.js` 属于生成文件，请勿手改。
