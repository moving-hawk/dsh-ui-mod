# dsh-reading-surface

一个 DSH Web 界面的「阅读底色」插件。它做六件事：

1. **把页面从纯白挪到纸感暖白**，并给深色模式一套柔石墨底色。
2. **重配代码块的高对比度暖调语法高亮**，所有 token 均通过 WCAG AA 对比度验证。
3. **为非正文、非标题的 Markdown 结构元素（chrome）赋予分层着色**，并提供独立开关。
4. **为终端 bash 命令行提供 11 类语义词法着色**，命令名、子命令与参数一目了然，并支持独立开关。
5. **为代码块里的终端会话提供智能识别与输出降噪着色**，命令高亮、输出回归安静单色，并提供独立开关。
6. **让 Markdown 的 `**粗体**` 在中文里真的看得出来**，并把这些差异做成一页可微调的设置。

## 为什么需要它

原始界面存在四个具体问题。

**底色太亮。** `--dsw-alias-bg-base` 取到纯白 `#FFFFFF`，正文墨色 `#0F1115`，对比度 18.9:1。这个组合在纸上没问题，在自发光的屏幕上属于对比度过剩：长时间阅读时睫状肌一直处在高调节状态，主观感受就是「刺眼」。GitHub（15.80:1）、Wikipedia（16.13:1）、Notion（12.26:1）、iA Writer Light（16.43:1）都落在 12–16.5:1 这个区间，没有一个用 18.9:1。

**粗体看不出来。** 这一条和颜色无关，是字体匹配的结果。Blink 的 `font_cache_skia.cc` 里 `kBoldThreshold = 600`：请求字重 ≥600 时浏览器认为「已经是粗体」，不再做合成加粗。而 Microsoft YaHei、PingFang SC 这类中文字体只有 Regular 和 Bold 两档字面，600 和 700 会落到同一个 Bold 字面。实测（Firefox + Microsoft YaHei，24px `中文粗体测试ABC`）：

```
400 -> 192.00px   500 -> 192.00px   600 -> 194.62px   700 -> 194.62px   800 -> 194.62px
```

600 与 700 完全一致，500 与 400 完全一致。所以在中文里调字重数字本身不产生任何像素变化，除非字体家族真的提供 Medium/Semibold 字面（Noto Sans CJK SC 有：400=189.68 / 500=190.43 / 600=191.48）。结论是粗体必须再借一个独立通道。插件用的是「更深一档的墨色」：纸感暖白上 `#0B0E12`（18.4:1），柔石墨上 `#FFFFFF`（17.2:1）。相比正文的 14.3:1 / 13.1:1，这个差值在任何字体家族上都成立，不依赖字面档位。

**原版代码语法高亮在暖底上对比度严重不足。** shiki 原版语法高亮配色是为纯白背景设计的，直接移植到纸感底色上时，9 个 token 配色中有 7 个低于 WCAG AA 要求的 4.5:1，其中最差的注释灰色仅有 2.91:1。此外，原版采用的冷蓝色（`#1c7ed6`，色相 208°）落在色相为 45° 的暖色页面上，接近底色的互补色，在视觉上容易被识别为附着在纸面上的脏污色斑。

**非正文结构元素缺乏辨识度。** 原始界面的引用块（blockquote）引用线直接复用了禁用状态控件的浅灰色（`--dsw-alias-label-caption`），给读者传递的是「不可用」而非「引用」的语义；行内代码（inline code）没有独立的边框与文字墨色，仅凭一块浅灰底色在正文段落中难以形成鲜明实体；代码块顶部的语言标记与复制按钮继承正文墨色，使 11px 的小字视觉权重过重。

## 语法高亮机制与调色

代码块语法高亮基于 shiki 的机制实现，重调配色的依据与规则如下：

**基于 shiki 的 css-variables 主题机制。** 代码块采用 shiki 的 `css-variables` 主题渲染，输出的 HTML 中每个 span 标签均带有内联属性 `style="color:var(--shiki-token-xxx)"`。这项机制决定了我们只需要覆盖对应的 CSS 变量即可即时替换整套语法配色，完全不需要调用 shiki 重新解析语法树或重新生成 HTML。

**收入暖半区并按最亮底色反推明度。** 新配色将所有语法 token 的色相收拢进色轮的暖半区，消除冷蓝色在暖底上的脏污感。明度不是凭感觉调配，而是根据三套浅色方案中最亮的代码块底色（原版纯白 stock 预设的 `#F9FAFB`）严格反推，从而确保在 paper（`#F2F0E9`）、mist（`#F2F4F7`）与 stock（`#F9FAFB`）三种底色下，所有语法颜色均稳定超过 WCAG AA 的 4.5:1 阈值。实测的最差对比度出现在注释 token 上：浅色模式注释在 paper 底色上为 4.97:1，深色模式注释在 soft 底色上为 5.16:1。

**`--shiki-background` 采用 `var()` 动态引用。** 代码块背景色来自系统令牌 `--dsw-alias-markdown-code-block`。三套浅色方案的代码块底色各不相同（paper 为 `#F2F0E9`，mist 为 `#F2F4F7`，stock 为 `#F9FAFB`）。如果将 `--shiki-background` 硬编码为具体的十六进制颜色（例如 paper 的 `#F2F0E9`），在用户选择 mist 或 stock 方案时，代码块内容区域的背景色与外层容器就会露出一圈 1.04:1 对比度的色差接缝。声明为 `var(--dsw-alias-markdown-code-block)` 能保证代码块在任何预设下都与容器无缝衔接。

插件注入的完整语法调色板配置如下：

```javascript
const SYNTAX = {
  light: {
    "--shiki-foreground": "#23272C",
    "--shiki-background": "var(--dsw-alias-markdown-code-block)",
    "--shiki-token-constant": "#1b696c",
    "--shiki-token-string": "#317033",
    "--shiki-token-string-expression": "#236d4b",
    "--shiki-token-comment": "#6e6659",
    "--shiki-token-keyword": "#a03f31",
    "--shiki-token-parameter": "#8b5722",
    "--shiki-token-function": "#7048a3",
    "--shiki-token-punctuation": "#5B6067",
    "--shiki-token-link": "var(--dsw-alias-link)",
  },
  dark: {
    "--shiki-foreground": "#DDE1E7",
    "--shiki-background": "var(--dsw-alias-markdown-code-block)",
    "--shiki-token-constant": "#5ebcc0",
    "--shiki-token-string": "#7ec081",
    "--shiki-token-string-expression": "#78c4a0",
    "--shiki-token-comment": "#949188",
    "--shiki-token-keyword": "#dc8372",
    "--shiki-token-parameter": "#d49d63",
    "--shiki-token-function": "#b299e0",
    "--shiki-token-punctuation": "#A7ADB6",
    "--shiki-token-link": "var(--dsw-alias-link)",
  },
};
```

## 非正文元素着色（chrome）

chrome 涵盖了除正文段落和各级标题之外的所有 Markdown 排版构件。设计方案将非正文元素明确分为两类并采用差异化着色策略：

**两类元素的分离设计逻辑。** 第一类是块级骨架元素（blockquote 引用线、列表符号 `li::marker`、表格表头下划线 `table th border`），它们共同使用单一的结构强调色（accent）。因为读者在扫描长文档排版时是将这些结构线条当成一组视觉锚点来浏览的，共用强调色能维持版面骨架的连贯性。第二类是行内代码（inline code），行内代码本质上是自然语言句子内部的微观排版打断，不承担排版骨架功能，因此不套用块级骨架的强调色。插件为行内代码配置独立的暖色底板（tinted plate）、发丝边框（hairline border）与专用文字墨色（`--dsh-rs-inline-ink`），使其成为边界清晰的行内实体，消除原版如同墨迹污渍般的模糊感。

**强调色选定赤陶（terracotta，19°）的原因。** 强调色选取 19° 赤陶色由两重设计约束共同决定：第一，19° 赤陶色与页面超链接使用的 220° 链接蓝（link blue）互为补色，在视觉上形成明确分工，使表达版面结构的线条与支持交互点击的链接在读者感知中绝不混淆；第二，赤陶色天然处于页面的暖色调色族内部，与纸感底色融为一体，读起来更接近传统印刷墨水本身，而不像浮在纸面上的突兀装饰。

**三种浅色方案与深色方案的调配考量。** 浅色方案各有一套对应的 chrome 配色。暖沙色的行内代码底板直接放到冷灰调的 `mist` 页面上会显现出明显的脏污感，因此 `mist` 预设采用了 213° 的冷调底板与 215° 的冷调强调色（`#456A9E`），而 `stock` 预设采用中性版本。深色模式下的强调色从浅色的 19° 顺时针旋转至 31° 烛光色（amber，`#CCA376`），明度 L* 从 45 提升至 70。这是因为在暗色背景下，低饱和度的红褐色会被人眼感知为干涸血迹般的污浊感，必须将色相偏向烛光色并大幅提高明度，结构强调色才能在暗底上清晰立住。两套深色表面（soft 与 stock）的底色明度仅相差 L* 3 且色相相同，因此共用同一套深色 chrome。

**中性线与次级文字的处理。** 中性线改用实色替代原版的半透明黑色，因为半透明会叠加背景色：在纸感底色上偏灰，在深色底色上更会衰减到几乎看不见。但这里分成两个令牌，因为它们是两类不同的东西。`--dsh-rs-rule` 只用于**代码块描边**——那是容器边界，WCAG 1.4.11 的 3:1 在这里真的适用：低于这个值，读者分不清「这是一块代码」和「这是一段正文」，实测 3.36:1（浅）/ 3.26:1（深）。`--dsh-rs-divider` 用于水平线 hr 和表格单元格底线——那是**分隔**而不是边界：表格本来就有斑马纹帮着横向追踪，hr 只是一个呼吸停顿，所以它落在 2.05:1 这一档。一开始这两个用途共用一个 3:1 的色值，结果是每条分隔线都比引用线还重，层级被倒过来了；拆开之后引用线重新成为最显眼的那条竖线。引用文字（`--dsh-rs-quote-ink`）比正文降低半档墨色，配合赤陶引用线确立引文层级，对比度达 7.38:1（浅）/ 8.43:1（深）。代码块 banner 标签（`--dsh-rs-banner-ink`）改为温和的棕褐色，避免 11px 小字因继承正文墨色而过度抢眼，对比度为 6.46:1（浅）/ 7.98:1（深）。

插件定义的 chrome 设计令牌包含以下八项：

```
--dsh-rs-accent         结构强调色（引用线 / 列表符号 / 表头线）
--dsh-rs-rule           容器边界（代码块描边，3:1）
--dsh-rs-divider       分隔线（hr / 单元格线，2:1）
--dsh-rs-quote-ink      引用文字
--dsh-rs-inline-ink     行内代码文字
--dsh-rs-inline-border  行内代码边框
--dsh-rs-banner-ink     代码块 banner 文字
--dsh-rs-stripe         表格斑马纹
```

## bash 命令行着色

终端代码块（terminal block）展示 `$ <command>` 及其输出。本插件为命令行的不同部分赋予词法着色，使命令名、子命令、选项、路径与参数在视觉上能够一眼区分，同时避免与代码块的语法高亮发生混淆。

**基于 DOM 重写的分词机制。** 终端输出块由宿主的 `TerminalBlock` 组件渲染。在 React 的实现中，命令部分是 `<span data-command-text>` 下挂载的单一纯文本节点（`#text`），并不存在细分的语法节点结构。因为纯 CSS 无法跨越单个文本节点进行局部样式切分，插件必须在客户端借助 JavaScript 将完整的命令行字符串切分为语义 token，并将切分后的文本包裹为带有语义类名的 `<span>` 元素挂回 DOM。

**11 类 token 的划分依据。** 命令行是微型的 shell 解释执行单元，插件内联的纯 bash 分词器将命令行切分为 11 类语义 token，并赋予明确的职责分工：
- **命令名（`cmd`）**：标识主执行程序（如 `dsh`、`git`、`systemctl`、`npm`、`cargo`）。分词器内置了包装命令前缀识别能力，能够穿透 `sudo`、`env`、`nohup`、`time`、`exec`、`xargs` 等前置命令，准确识别紧随其后的真实主命令。
- **子命令（`sub`）**：标识紧随主命令之后、且不以 hyphen 开头的第二位置单词（如 `plugin`、`commit`、`run`、`install`），代表具体调度执行的二级动作。
- **选项（`flag`）**：标识以单个或连续短横线开头的控制开关（如 `--message`、`-f`、`--`、`-la`）。
- **选项取值（`flag-value`）**：标识选项接收的对应取值（例如 `--message` 后的说明文字、`-m` 后的提交信息，或者 `--profile=web` 中等号右侧的 `web`），在语法结构上与前驱选项构成一个绑定的参数对。
- **普通参数（`arg`）**：标识除路径与选项取值之外的位置参数与操作数（如 `restart nginx` 中的 `nginx`）。
- **路径（`path`）**：标识文件或目录路径（包含正斜杠 `/`、以波浪号 `~` 或句点 `.` 开头，或带有 `.js`、`.md`、`.json`、`.yml` 等常见扩展名的参数）。
- **字符串（`str`）**：标识由单引号 `'...'`、双引号 `"..."` 或 ANSI C 引号 `$'...'` 完整包裹的文本字面量。
- **变量与展开（`var`）**：标识环境变量及命令替换展开（如 `$VAR`、`${VAR}`、`$(cmd)` 与反引号包裹的内联命令）。
- **控制操作符（`op`）**：标识命令之间的管道与控制流连接符（如 `|`、`||`、`&&`、`;`、`&`），并在分词状态机中重置命令识别状态，使连接符后的新命令能被重新识别为 `cmd`。
- **重定向（`redirect`）**：标识标准输入输出流的重定向符号（如 `>`、`>>`、`<`、`2>&1`、`&>`）。
- **注释（`comment`）**：标识以井号 `#` 开始直至行末的说明文字。

**`cmd` 故意不上彩色的理由。** 在视觉设计中，命令名（`cmd`）直接复用了正文墨色（浅色 `#23272C`，深色 `#DDE1E7`），刻意不上彩色。因为命令名是整条命令的核心主语。一旦为主语施加彩色，它在读者的感知中就会退化为某种「类型标注」或次级标记，削弱句子的主干感。保持最高对比度的正文墨色（在 paper 底色上达到 13.17:1），能够让整条命令的视觉锚点最为稳定突出。

**三层注意力的明度与层级安排。** 色彩配置严格遵循三层视觉注意力阶梯：
- **第一层（核心主语）**：`cmd` 拥有最高对比度（13.17:1），以正文全墨色主导整条命令的视觉重心。
- **第二层（动作与关键修饰）**：子命令 `sub`（8.95:1）与选项 `flag`（6.26:1）采用鲜明的高辨识度色彩，作为决定命令行为的关键语义，引导视线快速扫描。
- **第三层（填充层与弱化层）**：普通参数与字面量（`arg`、`path`、`str`、`var` 对比度在 5.9:1 至 8.6:1 之间）退入填充层；注释 `comment` 采用对比度 4.82:1 的微暖泥灰，视觉权重降到最低，保证界面层次清晰而不杂乱。

**`flag` 与 `flag-value` 的同色相处理及避免斜体。** 选项 `flag`（冷杉青绿 `#1f6257`，色相 170°）与选项取值 `flag-value`（`#3a7268`，色相 169°）共享同一个青绿色相。`flag` 采用较高饱和度，而 `flag-value` 降低饱和度并退入填充层。因为选项与选项值在语义上是同一个语法单元的前后两半，共用色相能让读者一眼看出其从属与绑定关系。同时，方案严格禁止对参数使用斜体：在中文字体环境（如 Microsoft YaHei、PingFang SC）下，等宽字体渲染合成斜体时会导致笔画粘连与边缘发糊，破坏字形边缘锐度，因此所有 token 均保持正体，纯靠色彩明度与饱和度建立区分。

**与代码块语法高亮的色相避让。** 代码块语法高亮使用了 8° 赭红（keyword）、122° 鼠尾草绿（string）与 182° 孔雀青（constant）。终端命令行的调色板刻意避开了这些色相：子命令 `sub` 选用 221° 靛蓝、选项 `flag` 选用 170° 青绿、字符串 `str` 选用 37° 金琥珀。这种色相隔离保证了当 Markdown 页面中同时出现代码块与终端命令行时，两者的语法单元不会在感知上相互冒充。

**MutationObserver 监听与防死循环机制。** 在 React 的实际渲染机制下，当终端组件重新渲染但命令文本未变时，React 会保留已有的手写 DOM 子节点；但一旦命令文本发生变动（例如流式输出更新或命令输入），React 会用新的单一文本节点抹掉此前包裹的所有 `<span>`。因此插件必须使用 `MutationObserver` 监听 `document.body` 的 `childList` 与 `subtree`，捕获 DOM 替换并自动重新分词包裹。在防死循环设计上，由于分词重写只是把单一文本切分为多个子 span，子节点文本内容之和严格等于原始命令字符串（`el.textContent` 保持守恒），函数在改写 DOM 时会记录 `data-rs-sh-source` 属性为原始文本。当重写自身引发 MutationObserver 的后续回调时，首行的 `data-rs-sh-source === el.textContent` 条件立即命中，处理函数瞬间退出，从根本上杜绝了循环自激。

**DOM 安全构造与样式作用域。** 分词后的 DOM 节点全部使用 `document.createTextNode` 与 `document.createElement("span")` 构造，并通过 `textContent` 写入内容，严禁使用 `innerHTML`，彻底规避了命令行中常见的 `<`、`>`、`&` 等字符带来的 XSS 隐患与 HTML 解析错误。由于终端头部容器位于 Markdown 容器外部，其 CSS 选择器为 `html[data-rs-shell] [data-command-text] .rs-sh-*`，不依赖 `_markdown_` 作用域。当用户在设置中关闭命令行着色时，根节点仅移除 `data-rs-shell` 属性，选择器立即失效，DOM 结构无需繁琐回退即可让文字颜色自然回落到继承的正文墨色。

**输出部分不做启发式上色的原因。** 终端块的输出部分（`[data-body]`）在 DSH 架构中由 ANSI 解析器接管。对于程序自身通过 ANSI 转义码输出的彩色日志，界面已能原生展示色彩；而对于纯文本输出，由于缺少确定性的语法与语义信息，任何基于启发式正则的猜测（例如猜测 URL、JSON 键名或错误等级）都会引发误判，在开发者阅读排查命令行日志时，猜错上色带来的误导远比无色彩的纯文本更危险，因此输出部分坚持保持原样，不做任何臆测性着色。

**对比度数据验证。** 命令行调色板的 11 类语义 token 全部通过 WCAG 2.1 AA 级（≥4.5:1）对比度检验：
- 浅色模式最差对比度为注释 `comment`（`#70685c` 在 paper 底 `#F2F0E9` 上测得 4.82:1）与选项取值 `flag-value`（`#3a7268` 测得 4.86:1）。
- 深色模式最差对比度为注释 `comment`（`#8e8b82` 在 soft 底 `#1F2026` 上测得 4.77:1）与选项取值 `flag-value`（`#5a998c` 测得 4.93:1）。

完整的 11 类 token 浅色与深色设计令牌配置如下：

```javascript
const SH_TOKENS = {
  light: {
    "--dsh-rs-sh-cmd": "#23272C",
    "--dsh-rs-sh-sub": "#2c406c",
    "--dsh-rs-sh-flag": "#1f6257",
    "--dsh-rs-sh-flag-value": "#3a7268",
    "--dsh-rs-sh-arg": "#565c64",
    "--dsh-rs-sh-path": "#3e444b",
    "--dsh-rs-sh-str": "#765218",
    "--dsh-rs-sh-var": "#18647a",
    "--dsh-rs-sh-op": "#535b67",
    "--dsh-rs-sh-redirect": "#8d4634",
    "--dsh-rs-sh-comment": "#70685c",
  },
  dark: {
    "--dsh-rs-sh-cmd": "#DDE1E7",
    "--dsh-rs-sh-sub": "#9cb5ed",
    "--dsh-rs-sh-flag": "#5ebaa8",
    "--dsh-rs-sh-flag-value": "#5a998c",
    "--dsh-rs-sh-arg": "#9da3ae",
    "--dsh-rs-sh-path": "#c1c6ce",
    "--dsh-rs-sh-str": "#cda057",
    "--dsh-rs-sh-var": "#5ab9d4",
    "--dsh-rs-sh-op": "#97a0ac",
    "--dsh-rs-sh-redirect": "#d6836f",
    "--dsh-rs-sh-comment": "#8e8b82",
  },
};
```

## 代码块里的终端会话

Markdown 围栏代码块（fenced code block）中经常出现包含「提示符 + 命令 + 执行输出」的终端会话内容。本插件为判定为终端会话的代码块提供提示符淡化、命令行着色与输出单色化，使命令骨架清晰突出，输出回归安静易读。

**与 TerminalBlock 终端块的关系。** 上一节的「bash 命令行着色」作用于宿主界面中的 `TerminalBlock` 组件（由 DSH 的 `bash` 工具调用渲染，命令位于 `<span data-command-text>`，输出由宿主 ANSI 解析器处理）。本节处理的则是 Markdown 正文内的围栏代码块（外层容器为 `.md-code-block`，内部由 `pre.shiki > code` 渲染）。两者在分词机制上共享同一套纯 bash 分词器与相同的 11 类语义 token（`cmd`、`sub`、`flag`、`flag-value`、`arg`、`path`、`str`、`var`、`op`、`redirect`、`comment`），但在 DOM 渲染路径、上下文判定逻辑与样式选择器（`html[data-rs-term] .md-code-block pre`）上各自独立。

**问题：shiki 将终端会话误判为完整 shell 脚本与真实证据。** 在原生界面中，Markdown 围栏代码块通过 shiki（`codeToHtml(code, {lang:'shellscript', theme:'css-variables'})`）静态渲染。shiki 基于静态 shellscript 语法树解析，缺乏终端交互上下文感知，会将整块代码块完全当成一段持续执行的 shell 脚本进行高亮。以真实的终端会话代码块为例：

```bash
$ bash -c 'echo "参数个数=$#; $1 与 $2"' name 'a b' c
参数个数=2; a b 与 c
```

实测 shiki 生成的真实 HTML 节点树如下：

```html
<span class="line">
  <span style="color:var(--shiki-token-function)">$</span>
  <span style="color:var(--shiki-token-string)"> bash</span>
  <span style="color:var(--shiki-token-string)"> -c</span>
  <span style="color:var(--shiki-token-string-expression)"> 'echo "参数个数=$#; $1 与 $2"'</span>
  <span style="color:var(--shiki-token-string)"> name</span>
  <span style="color:var(--shiki-token-string-expression)"> 'a b'</span>
  <span style="color:var(--shiki-token-string)"> c</span>
</span>
<span class="line">
  <span style="color:var(--shiki-token-function)">参数个数</span>
  <span style="color:var(--shiki-token-string)">=2</span>
  <span style="color:var(--shiki-foreground)">; </span>
  <span style="color:var(--shiki-token-function)">a</span>
  <span style="color:var(--shiki-token-string)"> b</span>
  <span style="color:var(--shiki-token-string)"> 与</span>
  <span style="color:var(--shiki-token-string)"> c</span>
</span>
```

这段真实的 shiki 输出暴露出两处严重失真：
- 命令行染色完全错位：shiki 把行首提示符 `$` 当作命令名染为釉紫色（`--shiki-token-function`），随后的 `bash`、`-c`、`name`、`c` 被全部判定为字符串染为绿色（`--shiki-token-string`），丢失了真实的 shell 语法结构。
- 输出行被当成代码强行拆解染色：输出行的 `参数个数=2; a b 与 c` 被切分成 6 个语法 token，其中 `参数个数` 被误判为变量名或函数名染成釉紫（`--shiki-token-function`），`=2` 被误判为字符串染成绿色（`--shiki-token-string`），分号 `;` 被当作控制流分隔符，后续字符继续被染为紫色与绿色。输出行沦为紫绿交织的视觉噪音，而终端输出的真实语义是平实沉静的纯文本。

**判定规则与阈值设计。** 纯函数 `parseTerminalSession(code, lang)` 通过三道逻辑闸门判定一个代码块是否属于终端会话：
- 语言闸门（Language Gate）：代码块顶部 banner 中的语言标识必须属于指定的白名单集合，包括 `bash`、`sh`、`shell`、`zsh`、`fish`、`shellscript`、`console`、`shell-session`、`sh-session`、`terminal`、`term` 以及 `bash-session`。非白名单语言（如 Python、JavaScript、JSON）直接返回 `null`，保持 shiki 原样，不产生任何介入。
- 提示符与有效命令识别：代码块中必须至少存在一行以提示符开头的命令，且去除提示符后命令正文非空。强提示符包括 `$`、`❯`、`➜` 以及 `%`。
- 命令行占比阈值：代码块的非空总行数 `total` 与识别出的命令行数 `cmdLines` 必须同时满足 `cmdLines >= 1`、至少包含一行输出（`total - cmdLines >= 1`），且命令行占比不得超过 80%（`cmdLines / total <= 0.8`）。

这一阈值选取的因果依据在于：第一，单行命令代码块（`total === cmdLines === 1`）通常是文档作者给出的单条命令调用语法示例，此时没有输出行的干扰，保留 shiki 原生的高亮能力更加合适；第二，纯命令列表（例如连续多行以 `$` 开头的安装部署步骤）的命令行占比达到 100%，属于操作清单而非交互式终端会话；第三，真实终端会话中命令通常只有 1 至 2 行，而输出通常包含多行，0.8 的上限既能容纳紧凑的会话（例如 1 行命令加 1 行输出占比 50%、2 行命令加 1 行输出占比 66.7%、4 行命令加 1 行输出占比 80%），又能稳定剔除缺乏输出的命令清单。唯一的例外是 `console` 语言标记：当作者显式声明 `console` 且包含 2 行以上纯命令时（`cmdLines === total && total >= 2`），由于 `console` 的语境本身明确指向终端控制台，解析器予以放行。

**`#` 歧义与 `> ` 续行的上下文处理。** 
在 shell 语法中，井号 `#` 既是超级用户（root）的终端提示符，又是脚本中的行注释符号。解析器采取互斥的双路径处理：在 `bash`、`sh` 等常规语言下，若代码块中仅包含 `# ` 开头的行，一律视为普通代码注释，不识别为提示符，判定为普通脚本并返回 `null`；只有当代码块内已经出现了强提示符（`$`、`❯`、`➜`、`%`）时，行首的 `# ` 才会被放行识别为 root 提示符，从而支持从普通用户提权为 root 的混合会话；而在 `console` 语言下，由于控制台语境天然包含纯 root 运维操作，纯 `# ` 提示符无条件放行。
对于次级提示符（PS2，如 `> `、`... `、`.. `），由于大于号 `>` 既是 shell 的重定向符号，又常见于输出文本（如 diff 结果的 `> line` 或文本邮件引文），解析器在单趟扫描中维护 `lastWasCommand` 状态：只有当紧邻前一行是命令行时（`lastWasCommand === true`），`> ` 才被判定为多行命令的续行；若前一行是输出行（`lastWasCommand === false`），以 `> ` 开头的行严格作为普通输出行处理，防止输出内容被误判为命令。

**保留 `.line` 元素数量与行号守恒。** 
当代码块启用行号功能时（带有 `data-line-numbers` 属性），DSH 宿主界面的行号由 CSS counter 机制实现：
```css
._numbered_* :where(pre) code>.line{counter-increment:source-line}
._numbered_* :where(pre) code>.line:before{content:counter(source-line)}
```
该机制要求行号与 `code > span.line` 元素的数量一一对应。如果重写过程销毁重建 `<code>` 的子节点，或者合并、增删了 `.line` 元素，行号计数器就会产生错乱或断号。因此，重写函数严格保留已有的所有 `span.line` 元素，先校验解析得到的行数与 DOM 中的 `.line` 数量完全一致（不一致则立即安全放弃），随后通过 `line.replaceChildren(...)` 仅替换每一行内部的子节点，确保 `.line` 数量守恒与行号正确。

**防死循环的文本守恒依据。** 
DOM 重写仅改变文本节点的切分方式并为命令部分包裹 span 元素，提示符、命令文本与输出文本逆向拼接后与原始代码完全相等。因此 `pre code` 节点的总体文本内容 `code.textContent` 在重写前后严格守恒。重写完成后，代码块上被赋予 `data-rs-term-source = code.textContent` 属性。当重写操作自身引发 MutationObserver 的后续回调时，函数首部的 `block.dataset.rsTermSource === code.textContent` 条件立即命中为真，处理流程瞬间退出，从根本上杜绝了循环自激。

**流式渲染块的 300ms debounce 防抖。** 
在对话生成过程中，流式渲染的代码块会被 React 持续高频追加新行与字符。如果每次微小变更都执行全局解析与 DOM 重构，会导致巨大的 CPU 计算浪费并引起界面抖动。插件在 MutationObserver 回调中引入了 300ms 的 debounce 防抖机制：所有检测到变更的代码块暂存在 `Set` 集合中并重置计时器，仅在 DOM 树停止变动 300ms 文本趋于稳定后，才统一批量执行重写。

**三层明度层级与输出色设计依据。** 
色彩配置遵循清晰的视觉注意力阶梯，在浅色最严苛背景 paper（`#F2F0E9`）与深色最严苛背景 soft（`#1F2026`）上测得的对比度层级如下：
- 主命令（`cmd`）：浅色对比度 13.17:1（色值 `#23272C`），深色对比度 12.37:1（色值 `#DDE1E7`），享有全块最高的视觉对比度，主导整条命令的视觉重心。
- 输出行（`output`）：浅色对比度 7.84:1（色值 `#444A53`），深色对比度 8.15:1（色值 `#B3B8C0`），跨越 WCAG AAA 级增强对比度门槛（≥7.0:1）。
- 提示符（`prompt`）：浅色对比度 4.64:1（色值 `#666C75`），深色对比度 4.85:1（色值 `#868D96`），满足 WCAG AA 级要求（≥4.5:1），充当行首脚手架。
- 说明注释（`comment`）：浅色对比度 4.82:1（色值 `#70685c`），深色对比度 4.77:1（色值 `#8e8b82`），视觉权重降到最低。

输出色严格落在主命令 `cmd` 与说明注释 `comment` 之间，具有三重原因：
第一，输出行不能采用主命令的纯正墨色。终端会话中命令通常仅有 1 至 2 行，而输出往往长达数十行。若大面积输出直接采用 13:1 的全墨色，深重的字符块会形成视觉压迫感并反向吞没单行命令中的彩色语法标记；将输出对比度设在 8:1 左右，为命令保留了约 40% 的统治级明度落差，确立了清晰的强弱主次。
第二，输出行不能降级到注释的浅灰阶。注释是读者在扫视时可以跳过的辅助说明，对比度被压制在 4.8:1 附近；而输出行是用户执行命令的目标产物与数据载荷，是终端会话的核心价值所在。若将输出降为注释灰，长时间审阅会产生眼部疲劳，且会向读者传递内容无关紧要的错误心理暗号。因此输出行对比度必须比注释高出 60% 以上。
第三，根据韦伯-费希纳定律（Weber-Fechner Law），人眼对对比度的主观感知呈对数分布。在浅色背景上，主命令（13.17:1）与注释（4.82:1）在对数空间的几何平均值为根号下 13.17 乘以 4.82，结果为 7.97:1，与实测选定的输出对比度 7.84:1 高度吻合；深色模式下的几何平均值 7.68:1 与实测选定值 8.15:1 同样紧密契合。这表明该输出色在人眼直觉感受上处于平衡中心。

**为什么输出行不包含任何子 span 标签。** 
对于判定为输出的行（`row.kind === "output"`），重写逻辑直接构造单一文本节点 `document.createTextNode(row.text)` 挂载至 `span.line`，并在行元素上添加 `rs-term-output` 类名，行内不包含任何嵌套的 `<span>` 元素。输出行的语义是安静的纯文本，不加任何子 span 能保持 DOM 树轻量，同时保证输出呈现为彻底无干扰的单色文本。

**对比度数据验证与设计令牌配置。** 
终端会话设计令牌在全部 5 种实际运行背景下均通过了严苛的 WCAG 对比度验证：
- 浅色模式最差工况位于 paper（`#F2F0E9`）背景：提示符 `--dsh-rs-term-prompt` 测得 4.64:1（高于 WCAG AA 的 4.5:1）；输出文本 `--dsh-rs-term-output` 测得 7.84:1（高于 WCAG AAA 的 7.0:1）。在 mist（`#F2F4F7`）背景上分别测得 4.80:1 与 8.11:1；在 stock（`#F9FAFB`）背景上分别测得 5.07:1 与 8.55:1。
- 深色模式最差工况位于 soft（`#1F2026`）背景：提示符 `--dsh-rs-term-prompt` 测得 4.85:1（高于 WCAG AA 的 4.5:1）；输出文本 `--dsh-rs-term-output` 测得 8.15:1（高于 WCAG AAA 的 7.0:1）。在 stock（`#1B1B1C`）背景上分别测得 5.13:1 与 8.63:1。

终端会话的两项语义设计令牌配置如下：

```javascript
const TERM_TOKENS = {
  light: {
    "--dsh-rs-term-prompt": "#666C75",
    "--dsh-rs-term-output": "#444A53",
  },
  dark: {
    "--dsh-rs-term-prompt": "#868D96",
    "--dsh-rs-term-output": "#B3B8C0",
  },
};
```

## 两种机制，各用在该用的地方

**颜色走 token 层。** 所有背景底色、正文墨色、语法高亮 `--shiki-*` 变量、上述 `--dsh-rs-*` 设计令牌、终端命令行 `--dsh-rs-sh-*` 令牌以及终端会话 `--dsh-rs-term-*` 令牌，统一通过 `ctx.theme.overrideTokens(source, {token: {light, dark}})` 注入主题层。这样能自动与其它插件（例如 `dsh-theme-tuner`）组合，卸载插件时立即还原，并且完全由框架的 presenter 挂载到 `<body>`，插件自身不直接操作宿主 DOM。切换浅色或深色表面预设时，各组件会自动重绘而无需重新构建样式表。

**规则与开关走样式表。** 未被设计令牌化的排版属性由插件维护的单一内部样式表接管：`strong` 是 Markdown 模块 hashed CSS 里写死的 `font-weight: 600`；标题墨色因继承正文墨色而容易随正文一同变淡；此外还有表格斑马纹、代码块发丝描边、受 `html[data-rs-chrome]` 属性开关控制的 8 条非正文元素规则、受 `html[data-rs-shell]` 属性开关控制的终端命令行着色规则，以及受 `html[data-rs-term]` 属性开关控制的终端会话代码块着色规则。样式表借助稳定的 `[class*="_markdown_"]` 选择器匹配 Markdown 容器、通过 `[data-command-text]` 匹配终端块，或者通过 `html[data-rs-term] .md-code-block pre` 匹配终端会话，并且内部只消费 `--dsh-rs-*`、`--dsh-rs-sh-*` 与 `--dsh-rs-term-*` 等 CSS 变量，不硬编码任何十六进制颜色值。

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
- **非正文着色**：开 / 关（控制行内代码、引用线、列表符号、分隔线、表格线与代码块标题条上色。正文与标题不受影响。默认开启，因为为页面建立清晰的色彩层级是插件的核心目标；提供开关是为了满足偏好纯净单色界面的读者，允许其在保留底色、墨色与粗体增强的同时关闭彩色 chrome，交互模式与斑马纹、代码块描边一致）
- **命令行着色**：开 / 关（给终端块里的命令、子命令、选项、路径与参数分别上色，输出内容保持原样。默认开启；关闭时移除根节点的 `data-rs-shell` 属性，选择器失效后颜色自然回落至正文墨色，DOM 结构保持守恒）
- **终端会话块**：开 / 关（控制 Markdown 围栏代码块中终端交互会话的智能识别、提示符淡化、命令行着色与输出单色化。默认开启；关闭时移除根节点的 `data-rs-term` 属性，选择器失效后代码块自然恢复为 shiki 原生渲染风格，DOM 结构保持守恒）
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

插件通过契约测试、静态视觉预览以及无障碍对比度基线三条路径进行验证。

**契约测试**跑真实的 `client.js` / `index.js`，配一个只实现 slots / locale / theme / configForms 四个服务的假运行时。它会在插件伸手拿第五个服务时直接失败，所以「依赖了不该依赖的东西」这类问题不会漏到浏览器里：

```bash
npm test        # node --test test/plugin.test.mjs
```

17 条断言覆盖：模块形状、两个 slot 的注册参数、快捷行与微调页的字段齐全、选中态、默认 palette 与三个属性开关、标题墨色与正文墨色互不影响、两个 stock 时不发任何 palette token、行高改写 markdown 简写、写回 `configForms` 并重新发布、布尔值往返、非法值不写入、teardown 清干净、Host schema 默认值与 Client 兜底一致、patch 覆盖所有字段、两份 locale 键一致。

**对比度基线验证（WCAG AA）**。所有色彩搭配均经过 WCAG 2.1 相对亮度与对比度公式的精确数值计算，覆盖浅色代码块底（paper `#F2F0E9` / mist `#F2F4F7` / stock `#F9FAFB`）与深色代码块底（soft `#1F2026` / stock `#1B1B1C`）的所有预设场景，最差基线均达到或超过无障碍标准：

- **语法高亮 token 最差对比度**：
  - 浅色模式最差值为注释 token（`--shiki-token-comment` 为 `#6e6659`），在最暗的 paper 代码块底 `#F2F0E9` 上测得 4.97:1（原版注释仅为 2.91:1）。
  - 深色模式最差值为注释 token（`--shiki-token-comment` 为 `#949188`），在 soft 代码块底 `#1F2026` 上测得 5.16:1。两者均高于 WCAG AA 文本要求的 4.5:1。
- **非正文 chrome 元素实测对比度**：
  - 引用文字（`--dsh-rs-quote-ink`）：浅色模式为 7.38:1，深色模式为 8.43:1。
  - 代码块 banner 文字（`--dsh-rs-banner-ink`）：浅色模式为 6.46:1，深色模式为 7.98:1。
  - 行内代码文字（`--dsh-rs-inline-ink`）：浅色模式为 7.02:1，深色模式为 8.07:1。
  - 结构强调色（`--dsh-rs-accent`）：浅色模式为 5.16:1，深色模式为 7.43:1，大幅超越图形组件要求的 3.0:1。
  - 中性分割线（`--dsh-rs-rule`）：浅色模式为 3.36:1，深色模式为 3.26:1，满足图形分隔线 ≥3.0:1 的要求。
- **bash 命令行 token 最差对比度**：
  - 浅色模式最差值为注释 token（`--dsh-rs-sh-comment` 为 `#70685c`），在 paper 代码块底 `#F2F0E9` 上测得 4.82:1；选项取值（`--dsh-rs-sh-flag-value` 为 `#3a7268`）测得 4.86:1。
  - 深色模式最差值为注释 token（`--dsh-rs-sh-comment` 为 `#8e8b82`），在 soft 代码块底 `#1F2026` 上测得 4.77:1；选项取值（`--dsh-rs-sh-flag-value` 为 `#5a998c`）测得 4.93:1。所有 token 均高于 WCAG AA 文本要求的 4.5:1。
- **终端会话 token 最差对比度**：
  - 浅色模式最差工况位于 paper 代码块底 `#F2F0E9`：提示符 token（`--dsh-rs-term-prompt` 为 `#666C75`）测得 4.64:1，高于 WCAG AA 的 4.5:1；输出内容 token（`--dsh-rs-term-output` 为 `#444A53`）测得 7.84:1，超越 WCAG AAA 的 7.0:1。
  - 深色模式最差工况位于 soft 代码块底 `#1F2026`：提示符 token（`--dsh-rs-term-prompt` 为 `#868D96`）测得 4.85:1，高于 WCAG AA 的 4.5:1；输出内容 token（`--dsh-rs-term-output` 为 `#B3B8C0`）测得 8.15:1，超越 WCAG AAA 的 7.0:1。所有 token 均稳定达到无障碍标准。

**视觉预览**加载真实 bundle，抓出它注入的样式表与交给 token 层的映射，再渲染真实的设置组件，输出自包含 HTML：

```bash
node tools/build-preview.mjs                 # 默认：paper / soft / ink=soft / heading=full
node tools/build-preview.mjs --ink=deep --leading=loose
```

预览页顶部可以切换浅色/深色，因为它把两套 palette 都按 presenter 的方式写进了页面。它还会内联 DSH 构建产物里的 Markdown 规则——没有那些规则，`font: var(--dsw-font-markdown-base)` 这条简写不存在，行高选项就看不出来。构建产物路径不同时用 `DSH_MARKDOWN_CSS` 指定。

**在线确认**：插件装上后，`cordis_inspect_query` 的 Theme provider 会列出 `--dsh-rs-stripe` 与 `--dsh-rs-accent` 等 token——这些 token 只有本插件注册，出现即说明 token 层已经挂上。

## 目录

```
index.js           Host 半：设置 schema（全部 .volatile()，改完即时生效）
client.js          Client 半：token 层 + 样式表 + 快捷行 + 微调页
cordis.patch.yml   bundle patch，插入 reading-surface 条目
locale/{zh,en}.json 插件元数据（名称、描述）与多语言字典
tools/build-preview.mjs  静态预览构建脚本
```
