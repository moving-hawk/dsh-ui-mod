/**
 * Build a static preview of the plugin's visual result.
 *
 * The script imports the real `src/` modules — the same palette, stylesheet and
 * components the bundle is generated from — and writes one self-contained HTML
 * file. Nothing here is a hand-written mock: the token values, the CSS and the
 * Settings markup all come from the plugin.
 *
 *   node tools/build-preview.mjs
 *   node tools/build-preview.mjs --accent=teal --dark=midnight --light=paper
 *
 * The shipped DSH stylesheet is located automatically (newest `index-*.css`);
 * override it with DSH_MARKDOWN_CSS when the installation lives elsewhere.
 */
import fs from "node:fs";
import path from "node:path";
import { buildTokenMap } from "../src/palettes.ts";
import { DEFAULTS, FIELD_OPTIONS, readSettings } from "../src/schema.ts";
import { ATTR, buildSurfaceCss, buildUiCss } from "../src/styles.ts";
import { createComponents } from "../src/ui.ts";

const ROOT = new URL("..", import.meta.url).pathname;
const OUT = process.env.PREVIEW_OUT ?? path.join(ROOT, "preview.html");
const DSH_ASSETS = "/usr/lib/deepseek-harness/node_modules/@deepseek-ai/dsh-web-frontend/dist/assets";

// ── 1. Settings from argv ───────────────────────────────────────────────────
const settings = { ...DEFAULTS };
for (const arg of process.argv.slice(2)) {
  const [key, raw] = arg.replace(/^--/, "").split("=");
  if (!(key in DEFAULTS)) throw new Error(`unknown flag --${key}; expected one of ${Object.keys(DEFAULTS).join(", ")}`);
  const current = DEFAULTS[key];
  if (typeof current === "boolean") {
    settings[key] = raw === undefined ? true : raw !== "false";
  } else if (FIELD_OPTIONS[key] === "string") {
    settings[key] = raw ?? "";
  } else {
    if (!FIELD_OPTIONS[key].includes(raw)) {
      throw new Error(`--${key}=${raw} is not one of ${FIELD_OPTIONS[key].join(", ")}`);
    }
    settings[key] = raw;
  }
}
const active = readSettings(settings);

// ── 2. The shipped Markdown stylesheet ──────────────────────────────────────
/**
 * Find the newest `index-*.css` in the installed frontend. The hash changes on
 * every DSH build, so a literal filename is stale by design; the env override
 * exists for other installations.
 */
function findShippedCss() {
  if (process.env.DSH_MARKDOWN_CSS) return process.env.DSH_MARKDOWN_CSS;
  try {
    const candidates = fs
      .readdirSync(DSH_ASSETS)
      .filter((name) => /^index-.*\.css$/.test(name))
      .map((name) => ({ file: path.join(DSH_ASSETS, name), mtime: fs.statSync(path.join(DSH_ASSETS, name)).mtimeMs }))
      .sort((a, b) => b.mtime - a.mtime);
    return candidates[0]?.file ?? null;
  } catch {
    return null;
  }
}

const SHIPPED_CSS = findShippedCss();
const shipped = SHIPPED_CSS && fs.existsSync(SHIPPED_CSS) ? fs.readFileSync(SHIPPED_CSS, "utf8") : "";
if (shipped === "") {
  console.warn("shipped Markdown CSS not found; the preview falls back to browser-default Markdown typography");
} else {
  console.log(`shipped CSS: ${SHIPPED_CSS}`);
}
/** Split on top-level `}` — the shipped sheet is flat for the rules we need. */
const shippedMarkdownCss = shipped
  .split("}")
  .map((chunk) => `${chunk}}`.trim())
  .filter((rule) => /_markdown_|_tableScroll_|_shiki_|\.md-code-block|\.md-table-wide|ansi-/.test(rule))
  .join("\n");

// ── 3. Tokens and stylesheets from the plugin ───────────────────────────────
const tokens = buildTokenMap(active);
const pluginCss = `${buildSurfaceCss()}\n\n${buildUiCss()}`;

/** The presenter writes each token's active-scheme value as a custom property. */
function tokenBlock(scheme) {
  return Object.entries(tokens)
    .map(([name, pair]) => `  ${name}: ${pair[scheme]};`)
    .join("\n");
}

/** Root attributes the plugin would set for these settings. */
const rootAttributes = [
  `${ATTR.reasoningScroll}="${active.reasoningScroll}"`,
]
  .filter(Boolean)
  .join(" ");

// ── 4. Render the real Settings components to static HTML ───────────────────
const h = (type, props, ...children) => ({ type, props, children });
const ESCAPE = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const esc = (value) => String(value).replace(/[&<>"]/g, (character) => ESCAPE[character]);

function render(node) {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map(render).join("");
  if (typeof node === "string" || typeof node === "number") return esc(node);
  const { type, props, children } = node;
  if (typeof type === "function") {
    return render(type({ ...props, children: children && children.length === 1 ? children[0] : children }));
  }
  const attributes = Object.entries(props ?? {})
    // The preview is static; event handlers become noise when serialized.
    .filter(([name, value]) => name !== "key" && typeof value !== "function")
    .map(([name, value]) => {
      if (value === undefined || value === null || value === false) return "";
      if (name === "className") return ` class="${esc(value)}"`;
      if (value === true) return ` ${name}`;
      return ` ${name}="${esc(value)}"`;
    })
    .join("");
  return `<${type}${attributes}>${(children ?? []).map(render).join("")}</${type}>`;
}

const zh = JSON.parse(fs.readFileSync(path.join(ROOT, "locale/zh.json"), "utf8")).settings;
const t = (key) => zh[key] ?? key;
const components = createComponents(h);
const state = { ...active, status: "ready", writable: true, atDefaults: false, notice: null };
const face = { choose() {}, resetAll() {} };
const useStore = (selector) => selector(state);
const previewSession = { subagent: { id: "sa-preview" } };
const previewSelection = { next: { provider: "openai", model: "gpt-6.1-sol", reasoningEffort: "high" } };
const badge = render(
  components.SubagentModelBadge({
    t,
    getEnabled: () => true,
    subscribeEnabled: () => () => {},
    useSession: (selector) => selector(previewSession),
    useProjection: (name) => (name === "modelSelection" ? previewSelection : undefined),
  }),
);

const quickRow = render(components.QuickRow({ t, useStore, ...face }));
const fineTune = render(components.FineTuneSection({ t, useStore, ...face }));

// ── 5. Code sample ────────────────────────────────────────────────────────
function codeBlock(lang, body) {
  return `<div class="md-code-block">
  <div class="md-code-block-banner" data-code-block-banner><span>${esc(lang)}</span><span class="copy">复制</span></div>
  <pre><code>${body}</code></pre>
</div>`;
}

/** A syntax-highlighted block; colours come from `--shiki-token-*`. */
const syntaxBlock = codeBlock(
  "ts",
  [
    `<span class="line"><span style="color:var(--shiki-token-comment)">// colours come from the token layer</span></span>`,
    `<span class="line"><span style="color:var(--shiki-token-keyword)">const</span> <span style="color:var(--shiki-foreground)">surface</span> <span style="color:var(--shiki-token-punctuation)">=</span> <span style="color:var(--shiki-token-string)">"${esc(active.light)}"</span><span style="color:var(--shiki-token-punctuation)">;</span></span>`,
    `<span class="line"><span style="color:var(--shiki-token-keyword)">function</span> <span style="color:var(--shiki-token-function)">paint</span><span style="color:var(--shiki-token-punctuation)">(</span><span style="color:var(--shiki-token-parameter)">settings</span><span style="color:var(--shiki-token-punctuation)">)</span> <span style="color:var(--shiki-token-punctuation)">{</span></span>`,
    `<span class="line">  <span style="color:var(--shiki-token-keyword)">return</span> <span style="color:var(--shiki-token-function)">buildTokenMap</span><span style="color:var(--shiki-token-punctuation)">(</span><span style="color:var(--shiki-token-parameter)">settings</span><span style="color:var(--shiki-token-punctuation)">);</span></span>`,
    `<span class="line"><span style="color:var(--shiki-token-punctuation)">}</span></span>`,
  ].join("\n"),
);

// ── 6. Static host chrome, just enough to see the surface in context ─────────
const BASE_CSS = `
:root {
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
  --dsw-alias-state-business-primary:#4176e6; --dsw-alias-state-business-tertiary:#dce8ff;
  --dsw-radius-xs:4px; --dsw-radius-sm:8px; --dsw-radius-md:12px;
  --dsw-font-family:"Microsoft YaHei", system-ui, sans-serif;
  --dsh-content-font-size:14px; --dsh-content-font-delta:0px;
  --dsw-font-markdown-base:14px / 24px var(--dsw-font-family);
  --dsw-font-xs-13:400 12px / 18px var(--dsw-font-family);
  --dsw-font-markdown-h1:700 21px / 30px var(--dsw-font-family);
  --dsw-font-markdown-h2:700 19px / 28px var(--dsw-font-family);
  --dsw-font-markdown-h3:700 18px / 26px var(--dsw-font-family);
  --dsw-static-neutral-bluish-00:#fff; --dsw-static-neutral-bluish-50:#f9fafb;
  --dsw-static-neutral-bluish-60:#f5f6f8; --dsw-static-neutral-bluish-75:#eff1f4;
  --dsw-static-neutral-bluish-100:#e9ecf0; --dsw-static-neutral-bluish-150:#e1e5ea;
  --dsw-static-neutral-bluish-700:#3a3d42; --dsw-static-neutral-bluish-800:#2e3035;
  --dsw-static-neutral-bluish-850:#26282c; --dsw-static-neutral-bluish-875:#202226;
  --dsw-static-neutral-bluish-900:#1b1d20; --dsw-static-neutral-bluish-950:#151517;
  --dsw-static-neutral-50:#fafafa; --dsw-static-neutral-800:#292929;
  --dsw-static-deepseek-500:#4176e6; --dsw-static-deepseek-400:#8ab4ff;
  --dsw-alias-hovercard-label-primary:#f2f4f8;
  --dsw-alias-hovercard-label-secondary:#b6bcc4;
  --dsw-alias-hovercard-label-tertiary:#8b9199;
  --dsw-alias-scrollbar-bg-l2:#c2c8d1; --dsw-alias-scrollbar-hover-l2:#9aa2ad;
  --ds-font-family-code:"JetBrainsMono Nerd Font Mono", monospace;
  margin:0; font-family:var(--dsw-font-family); color:var(--dsw-alias-label-primary);
  background:var(--dsw-alias-bg-base);
}
body[data-ds-dark-theme] {
  --dsw-alias-bg-base:#151517; --dsw-alias-bg-layer-1:#232324; --dsw-alias-bg-layer-2:#2c2c2e;
  --dsw-alias-bg-module-platform:#353638; --dsw-specific-sidebar-fill:#1b1b1c;
  --dsw-alias-label-primary:#f9fafb; --dsw-alias-label-primary-dimmed:#fff;
  --dsw-alias-label-secondary:#cfd3d6; --dsw-alias-label-tertiary:#adb2b8;
  --dsw-alias-label-caption:#85898e; --dsw-alias-link:#7aaaff;
  --dsw-alias-markdown-code-block:#1b1b1c; --dsw-alias-markdown-inline-code:#292929;
  --dsw-alias-markdown-code-block-banner:#232324;
  --dsw-alias-border-l1:#ffffff0f; --dsw-alias-border-l2:#ffffff1f;
  --dsw-alias-border-l3:#ffffff29; --dsw-alias-border-l4:#fff3;
  --dsw-alias-scrollbar-bg-l2:#4a505a; --dsw-alias-scrollbar-hover-l2:#6b7480;
  --dsw-alias-interactive-bg-hover:#ffffff14;
  --dsw-alias-state-business-primary:#7aaaff; --dsw-alias-state-business-tertiary:#263148;
  color:var(--dsw-alias-label-primary);
  background:var(--dsw-alias-bg-base);
}
.bar{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:8px;align-items:center;
  padding:8px 16px;background:var(--dsw-alias-bg-layer-1);
  border-bottom:.5px solid var(--dsw-alias-border-l2)}
.bar button{font:inherit;font-size:12px;padding:4px 10px;border-radius:7px;cursor:pointer;
  border:.5px solid var(--dsw-alias-border-l2);background:transparent;
  color:var(--dsw-alias-label-secondary)}
.bar button.on{background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary)}
.bar .status{font-size:12px;color:var(--dsw-alias-label-tertiary);margin-left:auto}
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
.header .ui-mod-subagentBadge{margin-left:auto}
.column{width:680px;max-width:calc(100% - 48px);margin:0 auto;padding:24px 0 32px}
.user{display:flex;justify-content:flex-end;margin:0 0 18px}
.bubble{max-width:78%;padding:10px 14px;border-radius:16px;
  background:var(--dsw-specific-bubble);border:.5px solid var(--dsw-alias-border-l2);
  font-size:14px;line-height:22px}
.settings{border-top:.5px solid var(--dsw-alias-border-l3);padding:20px 32px 40px}
.settings h2{font-size:16px;line-height:24px;font-weight:600;margin:0 0 4px}
.settings .kicker{font-size:12px;color:var(--dsw-alias-label-tertiary);margin-bottom:12px}
.settings .col{max-width:660px}
.md-code-block{background:var(--dsw-alias-markdown-code-block);border-radius:var(--dsw-radius-sm);overflow:hidden;margin:10px 0}
.md-code-block-banner{display:flex;justify-content:space-between;align-items:center;
  padding:0 10px;min-height:26px;font-size:11px;color:var(--dsw-alias-label-tertiary);
  border-bottom:.5px solid var(--dsw-alias-border-l2)}
.md-code-block pre{margin:0;padding:10px 12px;overflow:auto;
  font:12px/19px var(--ds-font-family-code)}
.md-code-block .line{display:block;min-height:19px}
.ui-mod-previewBody .line{display:block}
.previewInputBar{display:flex;align-items:center;gap:8px;max-width:660px;padding:6px 10px;
  border:.5px solid var(--dsw-alias-border-l2);border-radius:10px;
  background:var(--dsw-specific-input-major)}
.previewInputText{flex:1;font-size:14px;color:var(--dsw-alias-label-tertiary)}
.previewSend{font-size:13px;padding:4px 10px;border-radius:7px;background:var(--dsw-alias-state-business-primary);
  color:#fff;cursor:default}
.previewHoverCard{display:flex;flex-direction:column;gap:8px;max-width:340px;padding:10px 12px;
  border-radius:10px;background:#2a2d33;box-shadow:0 8px 24px #0006}
.previewHoverTitle{font-size:14px;line-height:20px;color:var(--dsw-alias-hovercard-label-primary);overflow-wrap:anywhere}
.previewHoverLine,.previewHoverStatus,.previewHoverFacts{font-size:12px;line-height:16px;
  color:var(--dsw-alias-hovercard-label-secondary);overflow-wrap:anywhere}
.previewHoverStatus,.previewHoverFacts{color:var(--dsw-alias-hovercard-label-tertiary)}
.previewHoverFacts{line-height:20px}
.previewReasoning{padding:10px 12px;border:.5px solid var(--dsw-alias-border-l2);
  border-radius:10px;background:var(--dsw-alias-bg-module-platform);
  font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.previewReasoning p{margin:0 0 8px}
.previewReasoning p:last-child{margin-bottom:0}
.previewProcess{max-height:min(400px,50vh);overflow-y:auto;scrollbar-gutter:stable;
  padding:8px 4px 8px 10px;border:.5px solid var(--dsw-alias-border-l2);border-radius:12px;
  background:var(--dsw-alias-bg-base)}
.previewStep{padding:6px 10px;margin-bottom:6px;border-radius:8px;
  background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary);
  font:12px/18px var(--ds-font-family-code)}
/* Preview-only approximation of the official scrollbar skin, keyed by the same
   custom properties the plugin sets. */
.previewProcess::-webkit-scrollbar,.previewReasoning::-webkit-scrollbar{width:var(--dsh-scrollbar-width,8px)}
.previewProcess::-webkit-scrollbar-thumb,.previewReasoning::-webkit-scrollbar-thumb{background:var(--dsh-scrollbar-thumb);
  border:var(--dsh-scrollbar-thumb-border,0) solid transparent;border-radius:999px}
.previewProcess::-webkit-scrollbar-track,.previewReasoning::-webkit-scrollbar-track{margin-block:var(--dsh-scrollbar-track-margin,0)}
@supports not selector(::-webkit-scrollbar){
  /* Firefox has no per-element width knob; match the official thin path. */
  .previewProcess,.previewReasoning{scrollbar-width:thin;
    scrollbar-color:var(--dsh-scrollbar-thumb) transparent}
}
`;

const html = `<!doctype html>
<html lang="zh-CN" ${rootAttributes}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>dsh-ui-mod — preview</title>
<style>${BASE_CSS}</style>
<style id="presenter-light">body:not([data-ds-dark-theme]) {
${tokenBlock("light")}
}</style>
<style id="presenter-dark">body[data-ds-dark-theme] {
${tokenBlock("dark")}
}</style>
<style id="shipped">${shippedMarkdownCss}</style>
<style id="plugin">${pluginCss}</style>
</head>
<body>
<div class="bar">
  <button id="mode">浅色 / 深色</button>
  <button id="panel">显示 / 隐藏设置</button>
  <span class="status">${esc(
    `${active.light} · ${active.dark} · ${active.accent} · ${active.ink} · ${active.leading}`,
  )}</span>
</div>
<div class="frame">
  <div class="sidebar">
    <div class="brand">DeepSeek Harness</div>
    <div class="navitem on">UI 修改</div>
    <div class="navitem">外观与主题</div>
    <div class="navitem">字体匹配规则</div>
    <div class="navitem">Markdown 渲染</div>
  </div>
  <div class="main">
    <div class="header">UI 修改 · 设置预览</div>
    <div class="column">
      <div class="user"><div class="bubble">现在的白色有点太亮，粗体和正文也区分不开。</div></div>
      <div class="_markdown_1ypvv_5">
        <p>这里先说结论：<strong>白色太亮</strong>和<strong>粗体看不出来</strong>是两件独立的事。前者是页面底色，后者是中文在两档字重下的必然结果。当前组合为 <code>${esc(active.light)} · ${esc(active.dark)} · ${esc(active.accent)} · ${esc(active.ink)}</code>。</p>
        <h2>一、底色与引用</h2>
        <p>正文墨色与页面底色一起决定阅读时的对比度。行内代码 <code>dsh --profile web</code> 带有独立底板、发丝边框与强调墨色，链接 <a href="#">这个链接</a> 始终保持可点击的蓝色。</p>
        <blockquote>引用段落保持安静：一条点缀色的左边线标记边界，文字墨色比正文略淡。</blockquote>
        <hr>
        <h2>二、结构与列表</h2>
        <p>引用线、列表符号与表头分割线共享同一套点缀色，形成统一的视觉骨架：</p>
        <ul>
          <li>引用左边线、列表符号、表格表头下边线统一点缀色。</li>
          <li>代码块完全沿用官方样式（描边、圆角、底板都不由插件改写）；分隔线更浅，避免抢注意力。</li>
        </ul>
        <ol>
          <li>读取持久化的设置并校验。</li>
          <li>合成表面、墨色、点缀色与语法高亮 token。</li>
          <li>写入主题层并切换规则属性。</li>
        </ol>
        <h2>三、代码块与语法高亮</h2>
        <p>代码块带横幅与底板，结构与描边保持官方原样，内部代码使用 <code>--shiki-token-*</code> 着色：</p>
        ${syntaxBlock}
        <h2>四、表格</h2>
        <table>
          <thead><tr><th>元素</th><th>变量</th><th>作用</th></tr></thead>
          <tbody>
            <tr><td>点缀线</td><td><code>--dsh-ui-mod-accent</code></td><td>引用、列表与表头</td></tr>
            <tr><td>行内代码</td><td><code>--dsh-ui-mod-inline-ink</code></td><td>可读的强调墨色</td></tr>
            <tr><td>斑马纹</td><td><code>--dsh-ui-mod-stripe</code></td><td>偶数行底色</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>
<div class="settings">
  <div class="col">
    <h2>UI 修改</h2>
    <div class="kicker">设置 → 常规（快捷入口）</div>
    ${quickRow}
    <div class="kicker" style="margin-top:24px">设置 → UI 修改（完整设置）</div>
    ${fineTune}
    <div class="kicker" style="margin-top:24px">子代理会话输入栏（只读模型位于官方模型原位）</div>
    <div class="previewInputBar">
      <span class="previewInputText">回复…</span>
      ${badge}
      <span class="previewSend">发送</span>
    </div>
    <div class="kicker" style="margin-top:24px">子智能体悬浮卡片（追加只读模型行）</div>
    <div class="previewHoverCard" data-session-panel-details>
      <div class="previewHoverTitle">代码审查</div>
      <div class="previewHoverLine">负责人：reviewer</div>
      <div class="ui-mod-hoverModel" data-ui-mod-hover-model=""><span class="ui-mod-hoverModelLabel">${zh["subagentModel.hoverLabel"]}</span><span class="ui-mod-hoverModelValue">opencode-go/deepseek-v4.1-flash · high</span></div>
      <div class="previewHoverStatus">运行中 · 可继续</div>
      <div class="previewHoverFacts">12.4k tokens · 1m 02s</div>
    </div>
    <div class="kicker" style="margin-top:24px">展开的思考链（内层 4px 轻滚轴 / 外层 6px 稳滚轴）</div>
    <div class="previewProcess" data-step-process-body>
      <div class="previewStep">工具调用 1 · read_file styles.ts</div>
      <div class="previewStep">工具调用 2 · rg "reasoning.body"</div>
      <div data-variant="think" data-expanded>
        <div data-slot="conversation.chat.reasoning.body" class="previewReasoning">
          ${[
            "先确认用户真正想解决的是阅读疲劳，而不是单纯换一个背景色。",
            "底色、墨色、结构强调是三条独立通道，需要分别标定对比度。",
            "结构线只要 3:1 即可，但正文与行内代码必须稳定在 4.5:1 以上。",
            "点缀色如果同时作用于链接，会让可点击与非可点击的语义混在一起。",
            "因此链接保持蓝色，点缀色只负责引用线、列表符号与表头。",
            "深色表面需要单独的浮层阶梯，否则卡片会与页面糊在一起。",
            "暖炭灰与深蓝夜提供两种不同的夜间情绪，但不改变墨色语义。",
            "行高与字号联动，避免用户改字号后比例失衡。",
            "最后用真实 DOM 验证思考链滚轴不会破坏官方展开/收起。",
            "内层滚动条必须交给官方 --dsh-scrollbar-* 协议。",
            "直接写 scrollbar-width 会让 Chromium 丢弃 WebKit 皮肤。",
            "外层步骤组单独使用 6px 滚动条，并与内层留出间距。",
            "两层滚动条同时出现时，颜色与粗细要能一眼区分。",
            "预览容器模拟官方 max-height 与 scrollbar-gutter。",
            "真实界面仍由官方容器负责滚动，插件只提供变量。",
          ]
            .map((line) => `<p>${line}</p>`)
            .join("\n          ")}
        </div>
      </div>
      <div class="previewStep">工具调用 3 · apply_patch</div>
      <div class="previewStep">工具调用 4 · npm run verify</div>
    </div>
  </div>
</div>
<script>
  const root = document.documentElement;
  const body = document.body;
  document.getElementById("mode").addEventListener("click", () => {
    body.toggleAttribute("data-ds-dark-theme");
  });
  const panel = document.querySelector(".settings");
  document.getElementById("panel").addEventListener("click", () => {
    panel.style.display = panel.style.display === "none" ? "" : "none";
  });
</script>
</body>
</html>
`;

fs.writeFileSync(OUT, html);
console.log(`wrote ${path.relative(ROOT, OUT)} (${html.length} bytes, ${Object.keys(tokens).length} tokens)`);
