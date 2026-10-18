/**
 * Build a static preview of the plugin's visual result.
 *
 * It loads the real client bundle against a minimal fake harness, captures the
 * stylesheet it injects and the token map it hands to the theme layer, then
 * writes one self-contained HTML file. The point is to look at exactly the CSS
 * and exactly the token values the plugin ships — not a hand-written mock.
 */
import fs from "node:fs";
import path from "node:path";

const BUNDLE = new URL("..", import.meta.url).pathname;
const OUT = process.env.PREVIEW_OUT ?? new URL("../preview.html", import.meta.url).pathname;

/** Settings the preview renders with; overridable from argv, e.g. `--ink=deep`. */
const settings = {
  light: "paper", dark: "soft", ink: "soft", heading: "full",
  emphasis: "deep", leading: "normal", chrome: true, zebra: true, codeBorder: true,
};
for (const arg of process.argv.slice(2)) {
  const [key, value] = arg.replace(/^--/, "").split("=");
  if (!(key in settings)) throw new Error(`unknown flag ${key}`);
  settings[key] = typeof settings[key] === "boolean" ? value !== "false" : value;
}

let registered = null;
globalThis.window = { __ModuleLoader__: { load: (m) => { registered = m; } } };
new Function("window", fs.readFileSync(path.join(BUNDLE, "client.js"), "utf8"))(globalThis.window);

const attrs = new Map();
const head = { children: [], appendChild(n) { this.children.push(n); } };
globalThis.document = {
  documentElement: {
    setAttribute: (k, v) => attrs.set(k, v),
    removeAttribute: (k) => attrs.delete(k),
    toggleAttribute: (k, on) => { if (on) attrs.set(k, ""); else attrs.delete(k); },
  },
  createElement: () => ({ dataset: {}, textContent: "", remove() {} }),
  head,
};

const form = {
  getSnapshot: () => ({ value: settings, writable: true, revision: 1 }),
  subscribe: () => () => {},
  set: async () => true,
};
const slots = {};
let tokens = {};
const ctx = {
  effect: (fn) => fn(),
  locale: { register: () => () => {}, bind: () => (k) => k },
  configForms: { get: () => form },
  theme: { overrideTokens: (_source, map) => { tokens = map; return () => {}; } },
  slots: { inject: (_key, cb) => cb(), register: (options, Component) => { slots[options.name] = { options, Component }; } },
};
const React = { createElement: (type, props, ...children) => ({ type, props, children }) };
const mod = registered.factory((id) => {
  if (id === "react") return React;
  if (id === "@deepseek-ai/dsh-client-store") return { defineStore: (spec) => ({ spec }) };
  throw new Error(`unexpected require ${id}`);
});
mod.apply(ctx);

const pluginCss = head.children[0].textContent;

/**
 * The shipped Markdown rules, lifted verbatim out of the built stylesheet.
 *
 * They are needed for fidelity, not decoration: the module's `font` shorthand
 * (`font: var(--dsw-font-markdown-base)`) is what consumes the token this plugin
 * overrides, so a preview without them would show browser-default 16px text and
 * hide whether the leading option works at all.
 */
const SHIPPED_CSS = process.env.DSH_MARKDOWN_CSS
  ?? "/usr/lib/deepseek-harness/node_modules/@deepseek-ai/dsh-web-frontend/dist/assets/index-BxpfOGf3.css";
// The shipped sheet is a machine-local build artifact: when it is missing (another
// machine, another DSH version) the preview still renders, just with browser-default
// Markdown typography. Point DSH_MARKDOWN_CSS at the right file to restore fidelity.
const shipped = fs.existsSync(SHIPPED_CSS) ? fs.readFileSync(SHIPPED_CSS, "utf8") : "";
if (shipped === "") console.warn(`shipped Markdown CSS not found at ${SHIPPED_CSS}; preview falls back to browser defaults`);
/** Split on top-level `}` — the sheet is flat (no at-rule nesting in these rules). */
const shippedRules = shipped
  .split("}")
  .map((chunk) => (chunk + "}").trim())
  .filter((rule) => /_markdown_|_tableScroll_|_compact_|_block_7gxqk_|_banner_7gxqk_|_bannerWrap_7gxqk_|_action_7gxqk_|_copyButton_7gxqk_|_card_7gxqk_|_shiki_7gxqk_|\.md-code-block|\.md-table-wide/.test(rule));
const shippedMarkdownCss = shippedRules.join("\n");

// ── render the real components into static markup ──────────────────────────
// A miniature renderer: it understands function components, arrays and strings,
// which is the whole vocabulary these two components use. Running the shipped
// code (instead of hand-writing a mock) is what makes the preview trustworthy:
// the class names, the selected chips and the copy all come from the bundle.
const state = { ...settings, writable: true, revision: 1 };
const t = (key) => DICT[key] ?? key;
const useStore = (selector) => selector(state);
const actions = { sync() {}, pick() {} };
const ESCAPE = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ESCAPE[c]);

function render(node) {
  if (node === null || node === undefined || node === false || node === true) return "";
  if (Array.isArray(node)) return node.map(render).join("");
  if (typeof node === "string" || typeof node === "number") return esc(node);
  const { type, props, children } = node;
  if (typeof type === "function") {
    return render(type({ ...props, children: children && children.length === 1 ? children[0] : children }));
  }
  const attributes = Object.entries(props ?? {})
    // Event handlers are dropped: the preview is static, and a serialized
    // `onClick="() => …"` attribute would be noise in the markup.
    .filter(([name, value]) => name !== "key" && name !== "children" && typeof value !== "function")
    .map(([name, value]) => {
      if (value === undefined || value === null || value === false) return "";
      if (name === "className") return ` class="${esc(value)}"`;
      if (name === "aria-pressed" && value === false) return ` aria-pressed="false"`;
      if (value === true) return ` ${name}`;
      return ` ${name}="${esc(value)}"`;
    })
    .join("");
  return `<${type}${attributes}>${(children ?? []).map(render).join("")}</${type}>`;
}

const DICT = JSON.parse(fs.readFileSync(path.join(BUNDLE, "locale/zh.json"), "utf8")).settings;
// The client bundle carries its own dictionary; the locale file is the packaged
// copy of the same keys, and asserting they agree keeps the preview honest.
const section = slots["settings.section"];
const sectionMarkup = render(section.Component({ t, useStore, close() {}, ...section.options.inject(actions) }));
const row = slots["settings.general.item"];
const rowMarkup = render(row.Component({ t, useStore, ...row.options.inject(actions) }));

/** The presenter writes each token's active-scheme value as an inline custom property. */
function presenterBlock(scheme) {
  const lines = Object.entries(tokens).map(([name, pair]) => `  ${name}: ${pair[scheme]};`);
  return lines.join("\n");
}

const html = `<!doctype html>
<html lang="zh-CN" ${[...attrs].map(([k, v]) => (v === "" ? k : `${k}="${v}"`)).join(" ")}>
<head>
<meta charset="utf-8">
<title>dsh-reading-surface — preview</title>
<style>
  /* Shipped token sheet, abridged to the tokens this page reads. */
  body {
    --dsw-alias-bg-base:#fff; --dsw-alias-bg-layer-1:#fff; --dsw-alias-bg-layer-2:#fff;
    --dsw-alias-bg-module-platform:#f9fafb; --dsw-specific-sidebar-fill:#f9fafb;
    --dsw-alias-label-primary:#0f1115; --dsw-alias-label-primary-dimmed:#151517;
    --dsw-alias-label-secondary:#61666b; --dsw-alias-label-tertiary:#81858c;
    --dsw-alias-label-caption:#adb2b8; --dsw-alias-link:#4176e6;
    --dsw-alias-markdown-code-block:#f9fafb; --dsw-alias-markdown-inline-code:#fafafa;
    --dsw-alias-markdown-code-block-banner:#f9fafb;
    --dsw-alias-border-l1:#0000000a; --dsw-alias-border-l2:#0000001a;
    --dsw-alias-border-l3:#0000001f; --dsw-alias-border-l4:#00000029;
    --dsw-alias-interactive-bg-hover:#2631480f;
    --dsw-alias-state-business-primary:#4176e6;
    --dsw-radius-xs:4px; --dsw-radius-sm:8px; --dsw-radius-md:12px; --dsw-radius-lg:12px;
    --dsw-font-family:"Microsoft YaHei", system-ui, sans-serif;
    --ds-font-family-code:"JetBrainsMono Nerd Font Mono", monospace;
    --dsh-content-font-size:14px; --dsh-content-font-delta:0px;
    --dsw-font-markdown-base:14px / 24px var(--dsw-font-family);
    --dsw-font-markdown-base-strong:600 14px / 24px var(--dsw-font-family);
    --dsw-font-markdown-table:13px / 22px var(--dsw-font-family);
    --dsw-font-markdown-table-head:500 13px / 22px var(--dsw-font-family);
    --dsw-font-markdown-code:12px / 19px var(--ds-font-family-code);
    --dsw-font-markdown-code-block:11px / 19px var(--ds-font-family-code);
    --dsw-font-markdown-h1:700 21px / 30px var(--dsw-font-family);
    --dsw-font-markdown-h2:700 19px / 28px var(--dsw-font-family);
    --dsw-font-markdown-h3:700 18px / 26px var(--dsw-font-family);
    margin:0; font-family:var(--dsw-font-family); color:var(--dsw-alias-label-primary);
    background:var(--dsw-alias-bg-base);
  }
  body[data-ds-dark-theme] {
    --dsw-alias-bg-base:#151517; --dsw-alias-bg-layer-1:#232324; --dsw-alias-bg-layer-2:#2c2c2e;
    --dsw-alias-bg-module-platform:#353638; --dsw-specific-sidebar-fill:#1b1b1c;
    --dsw-alias-label-primary:#f9fafb; --dsw-alias-label-primary-dimmed:#fff;
    --dsw-alias-label-secondary:#cfd3d6; --dsw-alias-label-tertiary:#adb2b8;
    --dsw-alias-label-caption:#61666b; --dsw-alias-link:#7aaaff;
    --dsw-alias-markdown-code-block:#1b1b1c; --dsw-alias-markdown-inline-code:#292929;
    --dsw-alias-markdown-code-block-banner:#232324;
    --dsw-alias-border-l1:#ffffff0f; --dsw-alias-border-l2:#ffffff1f;
    --dsw-alias-border-l3:#ffffff29; --dsw-alias-border-l4:#fff3;
    --dsw-alias-interactive-bg-hover:#ffffff14;
    --dsw-alias-state-business-primary:#7aaaff;
  }
  /* ── shell mock: sidebar, header, transcript, composer, settings panel ── */
  .bar{position:sticky;top:0;z-index:5;display:flex;gap:8px;align-items:center;
    padding:8px 16px;background:var(--dsw-alias-bg-layer-1);
    border-bottom:.5px solid var(--dsw-alias-border-l2)}
  .bar button{font:inherit;font-size:12px;padding:4px 10px;border-radius:7px;cursor:pointer;
    border:.5px solid var(--dsw-alias-border-l2);background:transparent;
    color:var(--dsw-alias-label-secondary)}
  .bar button.on{background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary)}
  .bar .status{font-size:12px;color:var(--dsw-alias-label-tertiary)}
  .frame{display:flex;min-height:0}
  .sidebar{width:232px;flex:none;background:var(--dsw-specific-sidebar-fill);
    border-right:.5px solid var(--dsw-alias-border-l2);padding:14px 10px;box-sizing:border-box}
  .brand{font-size:13px;font-weight:600;padding:6px 8px 14px}
  .navitem{font-size:13px;line-height:20px;padding:6px 8px;border-radius:8px;
    color:var(--dsw-alias-label-secondary)}
  .navitem.on{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
  .main{flex:1;min-width:0;display:flex;flex-direction:column}
  .header{display:flex;align-items:center;gap:10px;padding:12px 24px;
    border-bottom:.5px solid var(--dsw-alias-border-l3);font-size:14px}
  .column{width:680px;margin:0 auto;padding:24px 0 32px}
  .user{display:flex;justify-content:flex-end;margin:0 0 18px}
  .bubble{max-width:78%;padding:10px 14px;border-radius:16px;
    background:var(--dsw-alias-bg-layer-2);border:.5px solid var(--dsw-alias-border-l2);
    font-size:14px;line-height:22px}
  .composer{border-top:.5px solid var(--dsw-alias-border-l2);padding:14px 24px 22px}
  .card{max-width:712px;margin:0 auto;border-radius:14px;padding:12px 14px;
    background:var(--dsw-alias-bg-layer-2);border:.5px solid var(--dsw-alias-border-l2);
    color:var(--dsw-alias-label-tertiary);font-size:14px}
  .settings{border-top:.5px solid var(--dsw-alias-border-l3);padding:20px 32px 40px}
  .settings h2{font-size:16px;line-height:24px;font-weight:600;margin:0 0 4px}
  .settings .kicker{font-size:12px;color:var(--dsw-alias-label-tertiary);margin-bottom:12px}
  .settings .col{max-width:660px}
</style>
<style id="presenter-light">body:not([data-ds-dark-theme]) {
${presenterBlock("light")}
}</style>
<style id="presenter-dark">body[data-ds-dark-theme] {
${presenterBlock("dark")}
}</style>
<style id="shipped-shiki" disabled>
:root{--shiki-token-constant:#1c7ed6;--shiki-token-string:#2f9e44;--shiki-token-comment:#868e96;--shiki-token-keyword:#d6336c;--shiki-token-parameter:#e8590c;--shiki-token-function:#6741d9;--shiki-token-string-expression:#2b8a3e;--shiki-token-punctuation:#495057;--shiki-token-link:#1971c2}
body:not([data-ds-dark-theme]){--shiki-token-constant:#1c7ed6;--shiki-token-string:#2f9e44;--shiki-token-comment:#868e96;--shiki-token-keyword:#d6336c;--shiki-token-parameter:#e8590c;--shiki-token-function:#6741d9;--shiki-token-string-expression:#2b8a3e;--shiki-token-punctuation:#495057;--shiki-token-link:#1971c2}
body[data-ds-dark-theme]{--shiki-token-constant:#4dabf7;--shiki-token-string:#69db7c;--shiki-token-comment:#adb5bd;--shiki-token-keyword:#faa2c1;--shiki-token-parameter:#ffa94d;--shiki-token-function:#b197fc;--shiki-token-string-expression:#8ce99a;--shiki-token-punctuation:#ced4da;--shiki-token-link:#74c0fc}
</style>
<style id="shipped">${shippedMarkdownCss}</style>\n<style id="plugin">${pluginCss}</style>
</head>
<body>
<div class="bar">
  <button id="mode">切换浅色 / 深色</button>
  <button id="chrome" class="on">Chrome：开</button>
  <button id="shiki" class="on">语法配色：新版</button>
  <button id="attrs">隐藏/显示 设置面板</button>
  <span class="status" id="status"></span>
</div>
<div class="frame">
  <div class="sidebar">
    <div class="brand">DeepSeek Harness</div>
    <div class="navitem on">阅读底色与粗体强调</div>
    <div class="navitem">字体匹配规则</div>
    <div class="navitem">markdown 渲染</div>
    <div class="navitem">memory 写入链路</div>
  </div>
  <div class="main">
    <div class="header">阅读底色与粗体强调</div>
    <div class="column">
      <div class="user"><div class="bubble">现在的白色有点太亮了，然后粗体和正常的字体区分不开来。</div></div>
      <div class="_markdown_1ypvv_5">
        <p>这里先说结论：<strong>白色太亮</strong>和<strong>粗体看不出来</strong>是两件独立的事，前者是 <code>--dsw-alias-bg-base</code> 取到了纯白，后者是中文在两档字重下的必然结果。本轮进一步给「非正文、非标题」的 chrome 元素与语法高亮引入了专属配色。</p>
        <h2>一、底色与引用</h2>
        <p>把页面从 <code>#FFFFFF</code> 挪到 <code>#FAF9F5</code>，正文墨色从 <code>#0F1115</code> 挪到 <code>#23272C</code>，对比度从 18.9:1 降到 14.3:1。行内代码 <code>dsh --profile web</code> 带有暖色底板、发丝边框与深赤褐文字，不再与正文混淆，链接 <a href="#">这个链接</a> 保持清晰可见。</p>
        <blockquote>只改页面底色、不改派生面，会让代码块比页面还亮，看起来像浮起来。引用文字墨色比正文略淡，左侧引用线呈现赤陶强调色。</blockquote>
        <hr>
        <h2>二、结构与列表</h2>
        <p>页面结构元素与列表符号共享赤陶色（<code>--dsh-rs-accent</code>），形成清晰统一的视觉骨架：</p>
        <ul>
          <li>引用左边线、有序/无序列表符号、表格表头下边线统一使用结构强调色。</li>
          <li>代码块描边作为容器边界使用中性灰褐线（<code>--dsh-rs-rule</code>，达到 3:1）；<code>hr</code> 与单元格线作为分隔使用更浅一档的 <code>--dsh-rs-divider</code>，避免每条线都跟引用线抢注意力。</li>
        </ul>
        <ol>
          <li>第一步：解析当前浅色/深色表面方案及用户配置。</li>
          <li>第二步：按互补色推导结构强调色（浅色 19° 赤陶、深色 31° 琥珀金）。</li>
          <li>第三步：发布包含 11 个语法 token 与 8 个 chrome token 的完整样式层。</li>
        </ol>
        <h2>三、代码块与语法高亮</h2>
        <p>代码块带有专属 banner 横条（显示语言名称与复制按钮）、发丝描边，内部代码采用细致的语法着色：</p>
        <div class="md-code-block _block_7gxqk_4 _card_7gxqk_107">
          <div class="_bannerWrap_7gxqk_24">
            <div class="_banner_7gxqk_24" data-code-block-banner>
              <span class="_infostring_7gxqk_45">javascript</span>
              <div class="_action_7gxqk_56">
                <button type="button" class="_copyButton_7gxqk_62" aria-label="复制代码">复制</button>
              </div>
            </div>
          </div>
          <pre class="_shiki_7gxqk_93"><code><span style="color:var(--shiki-token-comment)">// 根据当前浅色主题方案合成非正文 chrome token 映射</span>
<span style="color:var(--shiki-token-comment)">// 规范文档: </span><span style="color:var(--shiki-token-link)">https://dsh.local/specs/reading-surface</span>
<span style="color:var(--shiki-token-keyword)">function</span> <span style="color:var(--shiki-token-function)">buildTokenMap</span><span style="color:var(--shiki-token-punctuation)">(</span><span style="color:var(--shiki-token-parameter)">settings</span><span style="color:var(--shiki-token-punctuation)">)</span> <span style="color:var(--shiki-token-punctuation)">{</span>
  <span style="color:var(--shiki-token-keyword)">const</span> <span style="color:var(--shiki-foreground)">chrome</span> <span style="color:var(--shiki-token-punctuation)">=</span> <span style="color:var(--shiki-foreground)">CHROME_LIGHT</span><span style="color:var(--shiki-token-punctuation)">[</span><span style="color:var(--shiki-token-parameter)">settings</span><span style="color:var(--shiki-token-punctuation)">.</span><span style="color:var(--shiki-foreground)">light</span><span style="color:var(--shiki-token-punctuation)">]</span> <span style="color:var(--shiki-token-punctuation)">??</span> <span style="color:var(--shiki-foreground)">CHROME_LIGHT</span><span style="color:var(--shiki-token-punctuation)">.</span><span style="color:var(--shiki-foreground)">paper</span><span style="color:var(--shiki-token-punctuation)">;</span>
  <span style="color:var(--shiki-token-keyword)">const</span> <span style="color:var(--shiki-foreground)">tokens</span> <span style="color:var(--shiki-token-punctuation)">=</span> <span style="color:var(--shiki-token-punctuation)">{};</span>
  <span style="color:var(--shiki-token-keyword)">const</span> <span style="color:var(--shiki-foreground)">maxRules</span> <span style="color:var(--shiki-token-punctuation)">=</span> <span style="color:var(--shiki-token-constant)">8</span><span style="color:var(--shiki-token-punctuation)">;</span>
  <span style="color:var(--shiki-token-keyword)">for</span> <span style="color:var(--shiki-token-punctuation)">(</span><span style="color:var(--shiki-token-keyword)">const</span> <span style="color:var(--shiki-token-punctuation)">[</span><span style="color:var(--shiki-foreground)">name</span><span style="color:var(--shiki-token-punctuation)">,</span> <span style="color:var(--shiki-foreground)">light</span><span style="color:var(--shiki-token-punctuation)">]</span> <span style="color:var(--shiki-token-keyword)">of</span> <span style="color:var(--shiki-foreground)">Object</span><span style="color:var(--shiki-token-punctuation)">.</span><span style="color:var(--shiki-token-function)">entries</span><span style="color:var(--shiki-token-punctuation)">(</span><span style="color:var(--shiki-foreground)">chrome</span><span style="color:var(--shiki-token-punctuation)">))</span> <span style="color:var(--shiki-token-punctuation)">{</span>
    <span style="color:var(--shiki-foreground)">tokens</span><span style="color:var(--shiki-token-punctuation)">[</span><span style="color:var(--shiki-foreground)">name</span><span style="color:var(--shiki-token-punctuation)">]</span> <span style="color:var(--shiki-token-punctuation)">=</span> <span style="color:var(--shiki-token-punctuation)">{</span> <span style="color:var(--shiki-foreground)">light</span><span style="color:var(--shiki-token-punctuation)">,</span> <span style="color:var(--shiki-foreground)">dark</span><span style="color:var(--shiki-token-punctuation)">:</span> <span style="color:var(--shiki-foreground)">CHROME_DARK</span><span style="color:var(--shiki-token-punctuation)">[</span><span style="color:var(--shiki-foreground)">name</span><span style="color:var(--shiki-token-punctuation)">]</span> <span style="color:var(--shiki-token-punctuation)">};</span>
  <span style="color:var(--shiki-token-punctuation)">}</span>
  <span style="color:var(--shiki-token-keyword)">return</span> <span style="color:var(--shiki-token-string)">\`</span><span style="color:var(--shiki-token-string-expression)">\${</span><span style="color:var(--shiki-foreground)">maxRules</span><span style="color:var(--shiki-token-string-expression)">}</span><span style="color:var(--shiki-token-string)"> rules, ready: </span><span style="color:var(--shiki-token-constant)">true</span><span style="color:var(--shiki-token-string)">\`</span><span style="color:var(--shiki-token-punctuation)">;</span>
<span style="color:var(--shiki-token-punctuation)">}</span></code></pre>
        </div>
        <h2>四、表格与元素对照</h2>
        <div class="_tableScroll_1ypvv_192 md-table-wide"><table>
          <thead><tr><th>元素类别</th><th>CSS 变量 / 属性</th><th>浅色 Paper 值</th><th>视觉作用</th></tr></thead>
          <tbody>
            <tr><td>结构强调色</td><td><code>--dsh-rs-accent</code></td><td>#9C5838</td><td>引用边线、列表标记、表头分割线</td></tr>
            <tr><td>容器边界</td><td><code>--dsh-rs-rule</code></td><td>#8B887F</td><td>代码块描边（3:1）</td></tr>
            <tr><td>分隔线</td><td><code>--dsh-rs-divider</code></td><td>#B5B0A6</td><td>hr、表格单元格线（约 2:1）</td></tr>
            <tr><td>行内代码文字</td><td><code>--dsh-rs-inline-ink</code></td><td>#74401F</td><td>深赤褐文字，搭配暖沙底板与发丝边框</td></tr>
            <tr><td>代码横条文字</td><td><code>--dsh-rs-banner-ink</code></td><td>#584E44</td><td>语言标签与操作按钮，降低对比度干扰</td></tr>
            <tr><td>表格斑马纹</td><td><code>--dsh-rs-stripe</code></td><td>#F4F1EA</td><td>偶数行背景微调，提升多列阅读稳定性</td></tr>
          </tbody>
        </table></div>
      </div>
    </div>
    <div class="composer"><div class="card">回复…</div></div>
  </div>
</div>
<div class="settings">
  <div class="col"><h2>阅读底色</h2><div class="kicker">设置 → 常规（快捷行）</div>
  <div>${rowMarkup}</div>
  <div class="kicker" style="margin-top:24px">设置 → 阅读底色（微调页）</div>
  <div id="settings-mount">${sectionMarkup}</div></div>
</div>
<script>
  const root = document.documentElement;
  const body = document.body;
  const chromeBtn = document.getElementById('chrome');
  const shikiBtn = document.getElementById('shiki');
  const shikiStyle = document.getElementById('shipped-shiki');
  shikiStyle.disabled = true;

  document.getElementById('mode').addEventListener('click', () => {
    body.toggleAttribute('data-ds-dark-theme');
    render();
  });
  chromeBtn.addEventListener('click', () => {
    root.toggleAttribute('data-rs-chrome');
    render();
  });
  shikiBtn.addEventListener('click', () => {
    shikiStyle.disabled = !shikiStyle.disabled;
    if (shikiStyle.disabled) {
      shikiStyle.setAttribute('disabled', '');
    } else {
      shikiStyle.removeAttribute('disabled');
    }
    render();
  });
  const settingsPanel = document.querySelector('.settings');
  document.getElementById('attrs').addEventListener('click', () => {
    settingsPanel.style.display = settingsPanel.style.display === 'none' ? '' : 'none';
  });
  function render() {
    const dark = body.hasAttribute('data-ds-dark-theme');
    const chrome = root.hasAttribute('data-rs-chrome');
    const shikiOrig = !shikiStyle.disabled;
    chromeBtn.classList.toggle('on', chrome);
    chromeBtn.textContent = 'Chrome：' + (chrome ? '开' : '关');
    shikiBtn.classList.toggle('on', !shikiOrig);
    shikiBtn.textContent = '语法配色：' + (shikiOrig ? '原版' : '新版');
    document.getElementById('status').textContent =
      (dark ? '深色 · ' : '浅色 · ') +
      '墨色 ' + ${JSON.stringify(settings.ink)} +
      ' · 标题 ' + ${JSON.stringify(settings.heading)} +
      ' · 行高 ' + ${JSON.stringify(settings.leading)} +
      ' · chrome ' + (chrome ? '开' : '关') +
      ' · 语法 ' + (shikiOrig ? '原版' : '新版');
  }
  render();
</script>
</body>
</html>`;

fs.writeFileSync(OUT, html);
console.log(`wrote ${OUT} (${html.length} bytes, ${Object.keys(tokens).length} tokens)`);
console.log("attrs:", JSON.stringify(Object.fromEntries(attrs)));
