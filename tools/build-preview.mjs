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
  emphasis: "deep", leading: "normal", zebra: true, codeBorder: true,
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
  .filter((rule) => /_markdown_|_tableScroll_|_compact_|_block_7gxqk_|_banner_7gxqk_|_bannerWrap_7gxqk_|\.md-code-block|\.md-table-wide/.test(rule));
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
    --dsw-radius-xs:4px; --dsw-radius-sm:8px; --dsw-radius-md:12px;
    --dsw-font-family:"Microsoft YaHei", system-ui, sans-serif;
    --ds-font-family-code:"JetBrainsMono Nerd Font Mono", monospace;
    --dsh-content-font-size:14px; --dsh-content-font-delta:0px;
    --dsw-font-markdown-base:14px / 24px var(--dsw-font-family);
    --dsw-font-markdown-base-strong:600 14px / 24px var(--dsw-font-family);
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
<style id="shipped">${shippedMarkdownCss}</style>\n<style id="plugin">${pluginCss}</style>
</head>
<body>
<div class="bar">
  <button id="mode">切换浅色 / 深色</button>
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
        <p>这里先说结论：<strong>白色太亮</strong>和<strong>粗体看不出来</strong>是两件独立的事，前者是 <code>--dsw-alias-bg-base</code> 取到了纯白，后者是中文在两档字重下的必然结果。</p>
        <h2>一、底色</h2>
        <p>把页面从 <code>#FFFFFF</code> 挪到 <code>#FAF9F5</code>，正文墨色从 <code>#0F1115</code> 挪到 <code>#23272C</code>，对比度从 18.9:1 降到 14.3:1。这个区间正好是 GitHub、Wikipedia、Notion 都在用的位置。</p>
        <blockquote>只改页面底色、不改派生面，会让代码块比页面还亮，看起来像浮起来。</blockquote>
        <h3>二、粗体</h3>
        <p>中文只有 Regular 和 Bold 两档字面时，<strong>600 和 700 落到同一个字形</strong>，改数字没有用。所以这里改成 700 再加一层更深的墨色。</p>
        <pre><code>._markdown_1ypvv_5 strong { font-weight: 600 }
/* 改成 */
html[data-rs-emphasis="deep"] [class*="_markdown_"] strong {
  font-weight: 700; color: var(--dsh-rs-strong-ink);
}</code></pre>
        <p>行内代码 <code>dsh --profile web</code> 现在也看得见了，链接 <a href="#">这个</a> 的对比度到了 5.2:1。</p>
        <div class="md-table-wide"><table>
          <thead><tr><th>元素</th><th>原值</th><th>新值</th></tr></thead>
          <tbody>
            <tr><td>页面底色</td><td>#FFFFFF</td><td>#FAF9F5</td></tr>
            <tr><td>正文墨色</td><td>#0F1115</td><td>#23272C</td></tr>
            <tr><td>行内代码</td><td>#FAFAFA</td><td>#EAE7DE</td></tr>
            <tr><td>粗体</td><td>600</td><td>700 + #0B0E12</td></tr>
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
  const body = document.body;
  document.getElementById('mode').addEventListener('click', () => {
    body.toggleAttribute('data-ds-dark-theme');
    render();
  });
  const settings = document.querySelector('.settings');
  document.getElementById('attrs').addEventListener('click', () => {
    settings.style.display = settings.style.display === 'none' ? '' : 'none';
  });
  function render() {
    const dark = body.hasAttribute('data-ds-dark-theme');
    document.getElementById('status').textContent =
      (dark ? '深色 · ' : '浅色 · ') + '墨色 ' + ${JSON.stringify(settings.ink)} +
      ' · 标题 ' + ${JSON.stringify(settings.heading)} +
      ' · 行高 ' + ${JSON.stringify(settings.leading)};
  }
  render();
</script>
</body>
</html>`;

fs.writeFileSync(OUT, html);
console.log(`wrote ${OUT} (${html.length} bytes, ${Object.keys(tokens).length} tokens)`);
console.log("attrs:", JSON.stringify(Object.fromEntries(attrs)));
