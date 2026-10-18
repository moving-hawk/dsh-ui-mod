# dsh-reading-surface

一个 DSH Web 界面的「阅读底色」插件。它做两件事：

1. **把页面从纯白挪到纸感暖白**，并给深色模式一套柔石墨底色。
2. **让 Markdown 的 `**粗体**` 在中文里真的看得出来**，并把这些差异做成一页可微调的设置。

## 为什么需要它

原始界面有两个具体问题。

**底色太亮。** `--dsw-alias-bg-base` 取到纯白 `#FFFFFF`，正文墨色 `#0F1115`，对比度 18.9:1。这个组合在纸上没问题，在自发光的屏幕上属于对比度过剩：长时间阅读时睫状肌一直处在高调节状态，主观感受就是「刺眼」。GitHub（15.80:1）、Wikipedia（16.13:1）、Notion（12.26:1）、iA Writer Light（16.43:1）都落在 12–16.5:1 这个区间，没有一个用 18.9:1。

**粗体看不出来。** 这一条和颜色无关，是字体匹配的结果。Blink 的 `font_cache_skia.cc` 里 `kBoldThreshold = 600`：请求字重 ≥600 时浏览器认为「已经是粗体」，不再做合成加粗。而 Microsoft YaHei、PingFang SC 这类中文字体只有 Regular 和 Bold 两档字面，600 和 700 会落到同一个 Bold 字面。实测（Firefox + Microsoft YaHei，24px `中文粗体测试ABC`）：

```
400 -> 192.00px   500 -> 192.00px   600 -> 194.62px   700 -> 194.62px   800 -> 194.62px
```

600 与 700 完全一致，500 与 400 完全一致。所以在中文里**调字重数字本身不产生任何像素变化**，除非字体家族真的提供 Medium/Semibold 字面（Noto Sans CJK SC 有：400=189.68 / 500=190.43 / 600=191.48）。

结论是粗体必须再借一个独立通道。插件用的是「更深一档的墨色」：纸感暖白上 `#0B0E12`（18.4:1），柔石墨上 `#FFFFFF`（17.2:1）。相比正文的 14.3:1 / 13.1:1，这个差值在任何字体家族上都成立，不依赖字面档位。

## 两种机制，各用在该用的地方

**颜色走 token 层。** 所有颜色都是 `--dsw-alias-*` 设计令牌，通过 `ctx.theme.overrideTokens(source, {token: {light, dark}})` 叠加。好处是自动和其他层（例如 `dsh-theme-tuner` 的取色器）组合，卸载即还原，而且由框架的 presenter 写到 `<body>` 上，插件不碰 DOM。

**字重、标题墨色、斑马纹、代码块描边走样式表。** 这几样没有被令牌化：`strong` 是 Markdown 模块 hashed CSS 里写死的 `font-weight: 600`；标题从容器继承 `--dsw-alias-label-primary`，所以「正文变淡」会连带把标题一起变淡。两者都必须用真规则，而规则需要稳定的选择器。这个构建的 CSS modules 输出 `_<name>_<hash>_<line>` 形式，所以 `[class*="_markdown_"]` 能在不依赖 hash 的情况下命中 Markdown 容器；构建另外还输出两个全局类 `.md-code-block` / `.md-table-wide`，能用的地方就用它们。如果未来构建改了模块名，选择器不再命中，界面退回原版样式——是降级，不是崩坏。

## 标题为什么单独一个选项

默认 `heading: "full"`，标题永远是 `#0F1115`（纸感上 17.9:1）/ `#F9FAFB`（柔石墨上 16.5:1），也就是**保持原版最深的那一档**。正文降到 14.3:1，标题不动。

这是刻意的：标题是文档的骨架，正文是内容。两者一起变淡，层级就塌了，读起来像整页蒙了一层灰。`heading: "body"` 保留给想要单一墨色的人，但不是默认。

## 设置项

设置 → 常规 里有一条快捷行（浅色底色 / 深色底色 / 粗体强调），设置 → 阅读底色 是一整页微调：

- **浅色底色**：纸感暖白 `#FAF9F5` / 中性浅灰 `#F6F7F9` / 原版纯白
- **深色底色**：柔石墨 `#1A1B1F` / 原版近黑 `#151517`
- **正文墨色**：柔和 / 标准 / 浓黑（三档，只动正文与次要文字）
- **标题颜色**：保持最深 / 跟随正文
- **粗体强调**：加粗 + 加深 / 只加粗 / 原样
- **行高**：紧凑 21px / 标准 24px / 宽松 28px（随字号设置等比缩放）
- **表格斑马纹**：开 / 关
- **代码块描边**：开 / 关

页面顶部有一块**实时预览**，用的是同一套令牌和同一套属性开关，所以每个选项的效果当场可见，不是示意。

## 安装

```bash
# 在 profile 里注册为 link 依赖，然后启用
dsh plugin install /path/to/dsh-reading-surface
```

或者手工在 `~/.dsh/profiles/<profile>/package.json` 的 `dependencies` 里加
`"dsh-reading-surface": "link:/path/to/dsh-reading-surface"`，并把它加进 `dsh.profile.bundles`。

`index.js` 从 `@deepseek-ai/schemastery` 取 `z`，link 安装时 pnpm 不会为链接包准备 node_modules，所以需要一层软链：

```bash
mkdir -p node_modules/@deepseek-ai
ln -sfn /usr/lib/deepseek-harness/node_modules/@deepseek-ai/schemastery node_modules/@deepseek-ai/schemastery
```

## 验证

两条路径。

**契约测试**跑真实的 `client.js` / `index.js`，配一个只实现 slots / locale / theme / configForms 四个服务的假运行时。它会在插件伸手拿第五个服务时直接失败，所以「依赖了不该依赖的东西」这类问题不会漏到浏览器里：

```bash
npm test        # node --test test/plugin.test.mjs
```

17 条断言覆盖：模块形状、两个 slot 的注册参数、快捷行与微调页的字段齐全、选中态、默认 palette 与三个属性开关、标题墨色与正文墨色互不影响、两个 stock 时不发任何 palette token、行高改写 markdown 简写、写回 `configForms` 并重新发布、布尔值往返、非法值不写入、teardown 清干净、Host schema 默认值与 Client 兜底一致、patch 覆盖所有字段、两份 locale 键一致。

**视觉预览**加载真实 bundle，抓出它注入的样式表与交给 token 层的映射，再渲染真实的设置组件，输出自包含 HTML：

```bash
node tools/build-preview.mjs                 # 默认：paper / soft / ink=soft / heading=full
node tools/build-preview.mjs --ink=deep --leading=loose
```

预览页顶部可以切换浅色/深色，因为它把两套 palette 都按 presenter 的方式写进了页面。它还会内联 DSH 构建产物里的 Markdown 规则——没有那些规则，`font: var(--dsw-font-markdown-base)` 这条简写不存在，行高选项就看不出来。构建产物路径不同时用 `DSH_MARKDOWN_CSS` 指定。

**在线确认**：插件装上后，`cordis_inspect_query` 的 Theme provider 会列出 `--dsh-rs-stripe`——这个 token 只有本插件注册，出现即说明 token 层已经挂上。

## 目录

```
index.js           Host 半：设置 schema（全部 .volatile()，改完即时生效）
client.js          Client 半：token 层 + 样式表 + 快捷行 + 微调页
cordis.patch.yml   bundle patch，插入 reading-surface 条目
locale/{zh,en}.json 插件元数据（名称、描述）
tools/build-preview.mjs  静态预览构建脚本
```
