/**
 * Contract tests for dsh-reading-surface.
 *
 * These run the shipped `client.js` and `index.js` — not a copy — against the
 * fake runtime in ./harness.mjs, so a change that breaks the slot contract, the
 * token map or the settings round-trip fails here rather than in the browser.
 *
 *   node --test test/
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { loadClient, materialize, createRuntime, renderSlot } from "./harness.mjs";

const BUNDLE = new URL("..", import.meta.url).pathname;
const registered = loadClient();
const client = materialize(registered);

/** Boot the plugin and return the runtime it populated. */
function boot(overrides) {
  const runtime = createRuntime(overrides);
  client.apply(runtime.ctx);
  return runtime;
}

test("module shape", () => {
  assert.equal(registered.id, "dsh-reading-surface");
  assert.deepEqual(client.inject, ["slots", "locale", "theme", "configForms"]);
  assert.equal(typeof client.apply, "function");
});

test("requires nothing outside the documented seeds", () => {
  // materialize() throws on any other require, so reaching this line is the test.
  assert.ok(materialize(registered).apply);
});

test("registers the quick row and the fine-tune page", () => {
  const runtime = boot();
  assert.deepEqual(Object.keys(runtime.slots).sort(), ["settings.general.item", "settings.section"]);
  const row = runtime.slots["settings.general.item"].options;
  const section = runtime.slots["settings.section"].options;
  assert.equal(row.id, "dsh-reading-surface");
  assert.equal(row.order, 10.8);
  assert.equal(section.order, 17);
  assert.equal(typeof section.label, "function");
  assert.equal(section.label(), "settings.readingSurface:title");
});

test("quick row offers the three one-click choices", () => {
  const { html } = renderSlot(boot(), "settings.general.item");
  assert.equal((html.match(/rs-group"/g) ?? []).length, 3);
  for (const key of ["light", "dark", "emphasis"]) assert.ok(html.includes(`>${key}<`), `missing ${key} row`);
});

test("fine-tune page offers every field in the schema", () => {
  const { html } = renderSlot(boot(), "settings.section");
  for (const key of ["light", "dark", "ink", "heading", "emphasis", "chrome", "shellColors", "sessionBlocks", "leading", "zebra", "codeBorder"]) {
    assert.ok(html.includes(`>${key}<`), `missing ${key} row`);
  }
  assert.ok(html.includes("rs-preview"), "missing live preview");
});

test("selected chip reflects the persisted value", () => {
  const { html } = renderSlot(boot({ ink: "deep" }), "settings.section");
  const match = /class="rs-segBtn rs-segBtnOn"[^>]*>([^<]+)</.exec(html.slice(html.indexOf(">ink<")));
  assert.equal(match?.[1], "ink.deep");
});

test("default settings publish the paper palette and the emphasis rules", () => {
  const runtime = boot();
  const layer = runtime.tokenLayers.at(-1);
  assert.equal(layer.source, "dsh-reading-surface");
  assert.equal(layer.tokens["--dsw-alias-bg-base"].light, "#FAF9F5");
  assert.equal(layer.tokens["--dsw-alias-bg-base"].dark, "#1A1B1F");
  assert.equal(layer.tokens["--dsw-alias-label-primary"].light, "#23272C");
  assert.equal(runtime.attributes.get("data-rs-emphasis"), "deep");
  assert.equal(runtime.attributes.get("data-rs-heading"), "full");
  assert.ok(runtime.attributes.has("data-rs-chrome"));
  assert.ok(runtime.attributes.has("data-rs-shell"));
  assert.ok(runtime.attributes.has("data-rs-term"));
  assert.ok(runtime.attributes.has("data-rs-zebra"));
  assert.ok(runtime.attributes.has("data-rs-code-border"));
});

test("heading ink is independent of body ink", () => {
  // The whole point of the option: body drops, headings do not.
  const soft = boot({ ink: "soft", heading: "full" }).tokenLayers.at(-1).tokens;
  const deep = boot({ ink: "deep", heading: "full" }).tokenLayers.at(-1).tokens;
  assert.notEqual(soft["--dsw-alias-label-primary"].light, deep["--dsw-alias-label-primary"].light);
  const css = fs.readFileSync(path.join(BUNDLE, "client.js"), "utf8");
  // The heading rule uses a dedicated variable, never the body label token.
  assert.match(css, /--dsh-rs-heading-ink/);
  assert.ok(!/h1,h2,h3,h4,h5,h6\)\{\\n" \+\s*"  color:var\(--dsw-alias-label-primary\)/.test(css));
});

test("both surfaces stock emits no palette tokens at all", () => {
  const tokens = boot({ light: "stock", dark: "stock" }).tokenLayers.at(-1).tokens;
  assert.ok(!("--dsw-alias-bg-base" in tokens), "stock must not pin bg-base");
  // Ink and leading are still published — they are independent of the surface.
  assert.ok("--dsw-alias-label-primary" in tokens);
  assert.ok("--dsw-font-markdown-base" in tokens);
});

test("leading option rewrites the markdown shorthand", () => {
  const loose = boot({ leading: "loose" }).tokenLayers.at(-1).tokens["--dsw-font-markdown-base"].light;
  const compact = boot({ leading: "compact" }).tokenLayers.at(-1).tokens["--dsw-font-markdown-base"].light;
  assert.match(loose, /28px/);
  assert.match(compact, /21px/);
  // The size tracks the user's font-size setting, so the ratio survives a change.
  assert.match(loose, /--dsh-content-font-size/);
});

test("choosing a value writes through configForms and republishes", async () => {
  const runtime = boot();
  const before = runtime.tokenLayers.length;
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("ink", "deep");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(runtime.writes.at(-1), ["ink", "deep"]);
  assert.ok(runtime.tokenLayers.length > before, "token layer was not republished");
  assert.equal(runtime.tokenLayers.at(-1).tokens["--dsw-alias-label-primary"].light, "#0F1115");
});

test("boolean fields round-trip as booleans", async () => {
  const runtime = boot();
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("zebra", false);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(runtime.writes.at(-1), ["zebra", false]);
  assert.ok(!runtime.attributes.has("data-rs-zebra"));
  face.choose("chrome", false);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(runtime.writes.at(-1), ["chrome", false]);
  assert.ok(!runtime.attributes.has("data-rs-chrome"));
});

test("an unknown value is rejected without a write", async () => {
  const runtime = boot();
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("light", "chartreuse");
  face.choose("zebra", "maybe");
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(runtime.writes.length, 0);
});

test("teardown removes every attribute the plugin set", () => {
  const runtime = boot();
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  for (const name of ["data-rs-emphasis", "data-rs-heading", "data-rs-chrome", "data-rs-shell", "data-rs-term", "data-rs-zebra", "data-rs-code-border"]) {
    assert.ok(!runtime.attributes.has(name), `${name} survived teardown`);
  }
});

test("host schema defaults match the client fallbacks", async () => {
  const { Config } = await import(path.join(BUNDLE, "index.js"));
  const unwrap = (value) => (value && typeof value.get === "function" ? value.get() : value);
  const parsed = Config({});
  assert.equal(unwrap(parsed.light), "paper");
  assert.equal(unwrap(parsed.dark), "soft");
  assert.equal(unwrap(parsed.ink), "soft");
  assert.equal(unwrap(parsed.heading), "full");
  assert.equal(unwrap(parsed.emphasis), "deep");
  assert.equal(unwrap(parsed.leading), "normal");
  assert.equal(unwrap(parsed.chrome), true);
  assert.equal(unwrap(parsed.shellColors), true);
  assert.equal(unwrap(parsed.sessionBlocks), true);
  assert.equal(unwrap(parsed.zebra), true);
  assert.equal(unwrap(parsed.codeBorder), true);
  assert.throws(() => Config({ light: "chartreuse" }));
});

test("bundle patch config covers every schema field", () => {
  const patch = fs.readFileSync(path.join(BUNDLE, "cordis.patch.yml"), "utf8");
  for (const key of ["light", "dark", "ink", "heading", "emphasis", "leading", "chrome", "shellColors", "sessionBlocks", "zebra", "codeBorder"]) {
    assert.ok(patch.includes(`${key}:`), `cordis.patch.yml is missing ${key}`);
  }
});

test("locale files carry the same keys as the client dictionary", () => {
  const zh = JSON.parse(fs.readFileSync(path.join(BUNDLE, "locale/zh.json"), "utf8"));
  const en = JSON.parse(fs.readFileSync(path.join(BUNDLE, "locale/en.json"), "utf8"));
  assert.deepEqual(Object.keys(zh.settings).sort(), Object.keys(en.settings).sort());
  for (const key of ["title", "light", "light.desc", "light.paper", "ink", "heading", "leading", "zebra", "codeBorder"]) {
    assert.ok(key in zh.settings, `zh missing ${key}`);
  }
});

// ── Syntax highlighting and chrome palette ───────────────────────────────────

test("syntax palette tokens are published to the token layer", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const shikiKeys = [
    "--shiki-foreground",
    "--shiki-background",
    "--shiki-token-constant",
    "--shiki-token-string",
    "--shiki-token-string-expression",
    "--shiki-token-comment",
    "--shiki-token-keyword",
    "--shiki-token-parameter",
    "--shiki-token-function",
    "--shiki-token-punctuation",
    "--shiki-token-link",
  ];
  const presentShikiKeys = Object.keys(tokens).filter((k) => k.startsWith("--shiki-"));
  assert.equal(presentShikiKeys.length, 11, "must have exactly 11 --shiki-* tokens");
  for (const key of shikiKeys) {
    assert.ok(key in tokens, `missing syntax token ${key}`);
    assert.ok(tokens[key]?.light, `${key} missing light value`);
    assert.ok(tokens[key]?.dark, `${key} missing dark value`);
  }
  // Spot-check specific values
  assert.equal(tokens["--shiki-token-keyword"].light, "#a03f31");
  assert.equal(tokens["--shiki-token-keyword"].dark, "#dc8372");
  assert.equal(tokens["--shiki-token-comment"].light, "#6e6659");
  assert.equal(tokens["--shiki-token-comment"].dark, "#949188");
  assert.equal(tokens["--shiki-foreground"].light, "#23272C");
  assert.equal(tokens["--shiki-foreground"].dark, "#DDE1E7");
  assert.equal(tokens["--shiki-token-constant"].light, "#1b696c");
  assert.equal(tokens["--shiki-token-constant"].dark, "#5ebcc0");
});

test("shiki background is a variable reference rather than literal hex", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const bg = tokens["--shiki-background"];
  // Pinning literal hex causes a 1.04:1 seam against the container on mist and stock
  assert.ok(
    bg.light.includes("var(--dsw-alias-markdown-code-block)"),
    `light --shiki-background (${bg.light}) must reference var(--dsw-alias-markdown-code-block)`
  );
  assert.ok(
    bg.dark.includes("var(--dsw-alias-markdown-code-block)"),
    `dark --shiki-background (${bg.dark}) must reference var(--dsw-alias-markdown-code-block)`
  );
  assert.ok(!bg.light.startsWith("#"), "light --shiki-background must not be hardcoded hex");
  assert.ok(!bg.dark.startsWith("#"), "dark --shiki-background must not be hardcoded hex");
});

test("shiki link token references global link token", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const link = tokens["--shiki-token-link"];
  assert.ok(
    link.light.includes("var(--dsw-alias-link)"),
    `light --shiki-token-link (${link.light}) must reference var(--dsw-alias-link)`
  );
  assert.ok(
    link.dark.includes("var(--dsw-alias-link)"),
    `dark --shiki-token-link (${link.dark}) must reference var(--dsw-alias-link)`
  );
});

test("chrome palette switches with light surface preset", () => {
  const paper = boot({ light: "paper" }).tokenLayers.at(-1).tokens;
  const mist = boot({ light: "mist" }).tokenLayers.at(-1).tokens;
  const stock = boot({ light: "stock" }).tokenLayers.at(-1).tokens;

  const paperInline = paper["--dsw-alias-markdown-inline-code"].light;
  const mistInline = mist["--dsw-alias-markdown-inline-code"].light;
  const stockInline = stock["--dsw-alias-markdown-inline-code"].light;

  assert.equal(paperInline, "#EFEAE1");
  assert.equal(mistInline, "#E9EDF2");
  assert.equal(stockInline, "#F2F0EB");

  assert.notEqual(paperInline, mistInline);
  assert.notEqual(mistInline, stockInline);
  assert.notEqual(paperInline, stockInline);

  const paperAccent = paper["--dsh-rs-accent"].light;
  const mistAccent = mist["--dsh-rs-accent"].light;
  assert.equal(paperAccent, "#9C5838");
  assert.equal(mistAccent, "#456A9E");
  assert.notEqual(paperAccent, mistAccent, "paper (warm terracotta) and mist (cool blue) accents must differ");
});

test("dark chrome palette is invariant across light presets", () => {
  for (const light of ["paper", "mist", "stock"]) {
    const tokens = boot({ light, dark: "soft" }).tokenLayers.at(-1).tokens;
    assert.equal(
      tokens["--dsh-rs-accent"].dark,
      "#CCA376",
      `--dsh-rs-accent dark must be #CCA376 when light is ${light}`
    );
    assert.equal(
      tokens["--dsh-rs-inline-ink"].dark,
      "#EAB595",
      `--dsh-rs-inline-ink dark must be #EAB595 when light is ${light}`
    );
  }
});

test("chrome disabled suppresses data-rs-chrome attribute while preserving tokens", () => {
  const runtime = boot({ chrome: false });
  assert.ok(!runtime.attributes.has("data-rs-chrome"), "data-rs-chrome attribute must not be set when chrome is false");
  const tokens = runtime.tokenLayers.at(-1).tokens;
  for (const token of [
    "--dsh-rs-inline-ink",
    "--dsh-rs-accent",
    "--dsh-rs-rule",
    "--dsh-rs-quote-ink",
    "--dsh-rs-inline-border",
    "--dsh-rs-banner-ink",
    "--dsh-rs-stripe",
  ]) {
    assert.ok(token in tokens, `token ${token} must still be published when chrome is false`);
  }
});

test("data-rs-chrome attribute is enabled by default and removed on teardown", () => {
  const runtime = boot();
  assert.ok(runtime.attributes.has("data-rs-chrome"), "data-rs-chrome must be set on default boot");
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.ok(!runtime.attributes.has("data-rs-chrome"), "data-rs-chrome survived teardown");
});

test("fine-tune page includes chrome on/off row defaulting to on", () => {
  const { html } = renderSlot(boot(), "settings.section");
  assert.ok(html.includes(">chrome<"), "missing chrome row in fine-tune page");
  const chromeSection = html.slice(html.indexOf(">chrome<"));
  assert.ok(chromeSection.includes(">chrome.on<"), "missing chrome.on option");
  assert.ok(chromeSection.includes(">chrome.off<"), "missing chrome.off option");
  const match = /class="rs-segBtn rs-segBtnOn"[^>]*>([^<]+)</.exec(chromeSection);
  assert.equal(match?.[1], "chrome.on", "chrome default must be on");
});

test("chrome locale keys exist in client dictionary and differ between zh and en", () => {
  const clientSrc = fs.readFileSync(path.join(BUNDLE, "client.js"), "utf8");
  const zhMatch = clientSrc.match(/const zh = (\{[\s\S]*?\n\s*\};)/);
  const enMatch = clientSrc.match(/const en = (\{[\s\S]*?\n\s*\};)/);
  assert.ok(zhMatch, "could not extract zh dictionary from client.js");
  assert.ok(enMatch, "could not extract en dictionary from client.js");
  const zh = new Function(`return ${zhMatch[1]}`)();
  const en = new Function(`return ${enMatch[1]}`)();

  const requiredKeys = ["chrome", "chrome.desc", "chrome.on", "chrome.off"];
  for (const key of requiredKeys) {
    assert.ok(key in zh, `zh dictionary missing ${key}`);
    assert.ok(key in en, `en dictionary missing ${key}`);
    assert.notEqual(zh[key], en[key], `zh and en values must differ for ${key}`);
    assert.match(zh[key], /[\u4e00-\u9fa5]/, `zh[${key}] must contain Chinese characters`);
  }
});

// ── Contrast assertions (WCAG 2.1 relative luminance) ────────────────────────

function hexToRgb(hex) {
  const c = hex.replace(/^#/, "").slice(0, 6);
  return [
    parseInt(c.slice(0, 2), 16),
    parseInt(c.slice(2, 4), 16),
    parseInt(c.slice(4, 6), 16),
  ];
}

function linearize(v) {
  const channel = v / 255;
  return channel <= 0.04045
    ? channel / 12.92
    : Math.pow((channel + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * The page colour a preset actually paints.
 *
 * `stock` means "no override", so its entry in the token map is either absent or the
 * symbolic `var(--dsw-static-neutral-bluish-00)` fallback rather than a hex literal.
 * Every contrast assertion that measures against the page background has to resolve
 * that, or it silently skips the stock surface (or measures `NaN`).
 */
const PAGE_BG = { paper: "#FAF9F5", mist: "#F6F7F9", stock: "#FFFFFF" };
const PAGE_BG_DARK = { soft: "#1A1B1F", stock: "#151517" };

function pageBase(tokens, schemeName, dark = false) {
  const raw = tokens["--dsw-alias-bg-base"]?.[dark ? "dark" : "light"];
  if (raw === undefined || raw.startsWith("var(")) {
    return (dark ? PAGE_BG_DARK : PAGE_BG)[schemeName];
  }
  return raw;
}

test("contrast: shiki syntax tokens clear 4.5:1 on light code block backgrounds", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const lightBgs = [
    { name: "paper", hex: "#F2F0E9" },
    { name: "mist", hex: "#F2F4F7" },
    { name: "stock", hex: "#F9FAFB" },
  ];
  for (const [key, value] of Object.entries(tokens)) {
    if (!key.startsWith("--shiki-token-")) continue;
    // --shiki-token-link is var(--dsw-alias-link); dynamic theme token, skipped here
    if (value.light.startsWith("var(")) continue;
    // Note: --shiki-background is a var(...) reference and --shiki-foreground is body ink; both are skipped here
    for (const bg of lightBgs) {
      const cr = contrastRatio(value.light, bg.hex);
      assert.ok(
        cr >= 4.5,
        `Token ${key} light (${value.light}) on ${bg.name} code block bg (${bg.hex}) has contrast ${cr.toFixed(2)} < 4.5`
      );
    }
  }
});

test("contrast: shiki syntax tokens clear 4.5:1 on dark code block backgrounds", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const darkBgs = [
    { name: "soft", hex: "#1F2026" },
    { name: "stock", hex: "#1B1B1C" },
  ];
  for (const [key, value] of Object.entries(tokens)) {
    if (!key.startsWith("--shiki-token-")) continue;
    // --shiki-token-link is var(--dsw-alias-link); dynamic theme token, skipped here
    if (value.dark.startsWith("var(")) continue;
    for (const bg of darkBgs) {
      const cr = contrastRatio(value.dark, bg.hex);
      assert.ok(
        cr >= 4.5,
        `Token ${key} dark (${value.dark}) on ${bg.name} code block bg (${bg.hex}) has contrast ${cr.toFixed(2)} < 4.5`
      );
    }
  }
});

test("contrast: inline code ink clears 4.5:1 on inline code backgrounds", () => {
  // Light surfaces
  for (const light of ["paper", "mist", "stock"]) {
    const tokens = boot({ light }).tokenLayers.at(-1).tokens;
    const ink = tokens["--dsh-rs-inline-ink"].light;
    const bg = tokens["--dsw-alias-markdown-inline-code"].light;
    const cr = contrastRatio(ink, bg);
    assert.ok(
      cr >= 4.5,
      `Inline code ink (${ink}) on inline code plate (${bg}) under light=${light} has contrast ${cr.toFixed(2)} < 4.5`
    );
  }
  // Dark surface
  const darkTokens = boot({ dark: "soft" }).tokenLayers.at(-1).tokens;
  const darkInk = darkTokens["--dsh-rs-inline-ink"].dark;
  const darkBg = darkTokens["--dsw-alias-markdown-inline-code"].dark;
  const darkCr = contrastRatio(darkInk, darkBg);
  assert.ok(
    darkCr >= 4.5,
    `Inline code ink (${darkInk}) on inline code plate (${darkBg}) under dark=soft has contrast ${darkCr.toFixed(2)} < 4.5`
  );
});

test("contrast: banner ink clears 4.5:1 on code block banner backgrounds", () => {
  for (const light of ["paper", "mist", "stock"]) {
    const tokens = boot({ light }).tokenLayers.at(-1).tokens;
    const ink = tokens["--dsh-rs-banner-ink"].light;
    const bg = tokens["--dsw-alias-markdown-code-block-banner"].light;
    const cr = contrastRatio(ink, bg);
    assert.ok(
      cr >= 4.5,
      `Banner ink (${ink}) on banner bg (${bg}) under light=${light} has contrast ${cr.toFixed(2)} < 4.5`
    );
  }
  const darkTokens = boot({ dark: "soft" }).tokenLayers.at(-1).tokens;
  const darkInk = darkTokens["--dsh-rs-banner-ink"].dark;
  const darkBg = darkTokens["--dsw-alias-markdown-code-block-banner"].dark;
  const darkCr = contrastRatio(darkInk, darkBg);
  assert.ok(
    darkCr >= 4.5,
    `Banner ink (${darkInk}) on banner bg (${darkBg}) under dark=soft has contrast ${darkCr.toFixed(2)} < 4.5`
  );
});

test("contrast: quote ink clears 4.5:1 on page base surfaces", () => {
  for (const light of ["paper", "mist", "stock"]) {
    const tokens = boot({ light }).tokenLayers.at(-1).tokens;
    const ink = tokens["--dsh-rs-quote-ink"].light;
    const bg = pageBase(tokens, light);
    const cr = contrastRatio(ink, bg);
    assert.ok(
      cr >= 4.5,
      `Quote ink (${ink}) on base bg (${bg}) under light=${light} has contrast ${cr.toFixed(2)} < 4.5`
    );
  }
  const darkTokens = boot({ dark: "soft" }).tokenLayers.at(-1).tokens;
  const darkInk = darkTokens["--dsh-rs-quote-ink"].dark;
  const darkBg = pageBase(darkTokens, "soft", true);
  const darkCr = contrastRatio(darkInk, darkBg);
  assert.ok(
    darkCr >= 4.5,
    `Quote ink (${darkInk}) on base bg (${darkBg}) under dark=soft has contrast ${darkCr.toFixed(2)} < 4.5`
  );
});

test("banner rule targets the label itself, not only the container", () => {
  // The language label carries its own colour rule in the shipped sheet
  // (`._infostring_*` sets the primary ink, the toolbar variant `._language_*` sets
  // the tertiary). A rule on the banner container only sets an inherited value, which
  // the element's own rule always beats — so the selector has to reach the label.
  const css = boot().styles[0].textContent;
  assert.match(
    css,
    /\[data-code-block-banner\] :is\(span,div\)/,
    "the banner rule must reach the label element, not just the container"
  );
});

test("divider sits below the container border and above invisibility", () => {
  // The two are deliberately different: `--dsh-rs-rule` is a container edge and must
  // clear 3:1, while `--dsh-rs-divider` is punctuation between blocks and must stay
  // lighter than the blockquote accent — otherwise every table row line competes with
  // the structural landmarks and the hierarchy inverts.
  for (const light of ["paper", "mist", "stock"]) {
    const tokens = boot({ light }).tokenLayers.at(-1).tokens;
    const bg = pageBase(tokens, light);
    const rule = contrastRatio(tokens["--dsh-rs-rule"].light, bg);
    const divider = contrastRatio(tokens["--dsh-rs-divider"].light, bg);
    const accent = contrastRatio(tokens["--dsh-rs-accent"].light, bg);
    assert.ok(divider < rule, `divider (${divider.toFixed(2)}) must be lighter than rule (${rule.toFixed(2)}) under light=${light}`);
    assert.ok(divider < accent, `divider (${divider.toFixed(2)}) must be lighter than accent (${accent.toFixed(2)}) under light=${light}`);
    // Visible at all: below about 1.5:1 a hairline is indistinguishable from the page.
    assert.ok(divider >= 1.5, `divider (${divider.toFixed(2)}) is too faint to see under light=${light}`);
  }
  const darkTokens = boot({ dark: "soft" }).tokenLayers.at(-1).tokens;
  const darkBg = pageBase(darkTokens, "soft", true);
  const darkRule = contrastRatio(darkTokens["--dsh-rs-rule"].dark, darkBg);
  const darkDivider = contrastRatio(darkTokens["--dsh-rs-divider"].dark, darkBg);
  assert.ok(darkDivider < darkRule, `dark divider (${darkDivider.toFixed(2)}) must be lighter than dark rule (${darkRule.toFixed(2)})`);
  assert.ok(darkDivider >= 1.5, `dark divider (${darkDivider.toFixed(2)}) is too faint to see`);
});

test("contrast: structural accents and rules clear 3.0:1 non-text contrast on page base", () => {
  for (const light of ["paper", "mist", "stock"]) {
    const tokens = boot({ light }).tokenLayers.at(-1).tokens;
    const bg = pageBase(tokens, light);
    const accent = tokens["--dsh-rs-accent"].light;
    const rule = tokens["--dsh-rs-rule"].light;
    const accentCr = contrastRatio(accent, bg);
    const ruleCr = contrastRatio(rule, bg);
    assert.ok(
      accentCr >= 3.0,
      `Accent (${accent}) on base bg (${bg}) under light=${light} has non-text contrast ${accentCr.toFixed(2)} < 3.0`
    );
    assert.ok(
      ruleCr >= 3.0,
      `Rule (${rule}) on base bg (${bg}) under light=${light} has non-text contrast ${ruleCr.toFixed(2)} < 3.0`
    );
  }
  const darkTokens = boot({ dark: "soft" }).tokenLayers.at(-1).tokens;
  const darkBg = pageBase(darkTokens, "soft", true);
  const darkAccent = darkTokens["--dsh-rs-accent"].dark;
  const darkRule = darkTokens["--dsh-rs-rule"].dark;
  const darkAccentCr = contrastRatio(darkAccent, darkBg);
  const darkRuleCr = contrastRatio(darkRule, darkBg);
  assert.ok(
    darkAccentCr >= 3.0,
    `Dark accent (${darkAccent}) on base bg (${darkBg}) has non-text contrast ${darkAccentCr.toFixed(2)} < 3.0`
  );
  assert.ok(
    darkRuleCr >= 3.0,
    `Dark rule (${darkRule}) on base bg (${darkBg}) has non-text contrast ${darkRuleCr.toFixed(2)} < 3.0`
  );
});

// ── Bash command line syntax highlighting ───────────────────────────────────

test("shell syntax tokens are published to the token layer", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const shellKeys = [
    "--dsh-rs-sh-cmd",
    "--dsh-rs-sh-sub",
    "--dsh-rs-sh-flag",
    "--dsh-rs-sh-flag-value",
    "--dsh-rs-sh-arg",
    "--dsh-rs-sh-path",
    "--dsh-rs-sh-str",
    "--dsh-rs-sh-var",
    "--dsh-rs-sh-op",
    "--dsh-rs-sh-redirect",
    "--dsh-rs-sh-comment",
  ];
  const presentShellKeys = Object.keys(tokens).filter((k) => k.startsWith("--dsh-rs-sh-"));
  assert.equal(presentShellKeys.length, 11, "must have exactly 11 --dsh-rs-sh-* tokens");
  for (const key of shellKeys) {
    assert.ok(key in tokens, `missing shell token ${key}`);
    assert.ok(tokens[key]?.light, `${key} missing light value`);
    assert.ok(tokens[key]?.dark, `${key} missing dark value`);
  }
  // Spot-check cmd and sub specific values (both light and dark)
  assert.equal(tokens["--dsh-rs-sh-cmd"].light, "#23272C");
  assert.equal(tokens["--dsh-rs-sh-cmd"].dark, "#DDE1E7");
  assert.equal(tokens["--dsh-rs-sh-sub"].light, "#2c406c");
  assert.equal(tokens["--dsh-rs-sh-sub"].dark, "#9cb5ed");
});

test("shell styling rules target data-command-text with data-rs-shell and are not scoped under markdown", () => {
  const css = boot().styles[0].textContent;
  const shellRules = [
    [".rs-sh-cmd", "--dsh-rs-sh-cmd"],
    [".rs-sh-sub", "--dsh-rs-sh-sub"],
    [".rs-sh-flag", "--dsh-rs-sh-flag"],
    [":is(.rs-sh-flag-value, .rs-sh-flagValue)", "--dsh-rs-sh-flag-value"],
    [".rs-sh-arg", "--dsh-rs-sh-arg"],
    [".rs-sh-path", "--dsh-rs-sh-path"],
    [".rs-sh-str", "--dsh-rs-sh-str"],
    [".rs-sh-var", "--dsh-rs-sh-var"],
    [".rs-sh-op", "--dsh-rs-sh-op"],
    [".rs-sh-redirect", "--dsh-rs-sh-redirect"],
    [".rs-sh-comment", "--dsh-rs-sh-comment"],
  ];
  assert.equal(shellRules.length, 11, "expected 11 shell rules definitions");

  for (const [selector, varName] of shellRules) {
    const expectedRule = `html[data-rs-shell] [data-command-text] ${selector}{\n  color:var(${varName});\n}`;
    assert.ok(css.includes(expectedRule), `missing shell rule for ${varName} with selector ${selector}`);
  }

  // Count matches in stylesheet
  const matches = [...css.matchAll(/html\[data-rs-shell\]\s+\[data-command-text\]\s+([^{]+)\{\s*color:var\((--dsh-rs-sh-[^)]+)\);?\s*\}/g)];
  assert.equal(matches.length, 11, "must have exactly 11 shell rules in stylesheet");

  // Crucial assertion: none of the shell rules contain _markdown_
  for (const match of matches) {
    const fullMatch = match[0];
    assert.ok(
      !fullMatch.includes("_markdown_"),
      `shell rule "${fullMatch}" must not be scoped under _markdown_ container`
    );
  }
});

test("data-rs-shell attribute lifecycle and toggle", async () => {
  const runtime = boot();
  assert.ok(runtime.attributes.has("data-rs-shell"), "data-rs-shell must be present by default");

  // Toggle via UI
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("shellColors", false);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(runtime.writes.at(-1), ["shellColors", false]);
  assert.ok(!runtime.attributes.has("data-rs-shell"), "data-rs-shell must be removed when toggled to false");

  face.choose("shellColors", true);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(runtime.writes.at(-1), ["shellColors", true]);
  assert.ok(runtime.attributes.has("data-rs-shell"), "data-rs-shell must be restored when toggled to true");

  // Teardown
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.ok(!runtime.attributes.has("data-rs-shell"), "data-rs-shell survived teardown");

  // Disabled at boot
  const disabledRuntime = boot({ shellColors: false });
  assert.ok(!disabledRuntime.attributes.has("data-rs-shell"), "data-rs-shell must not be present when shellColors is false");
});

test("shellColors locale keys exist in client dictionary and differ between zh and en", () => {
  const clientSrc = fs.readFileSync(path.join(BUNDLE, "client.js"), "utf8");
  const zhMatch = clientSrc.match(/const zh = (\{[\s\S]*?\n\s*\};)/);
  const enMatch = clientSrc.match(/const en = (\{[\s\S]*?\n\s*\};)/);
  assert.ok(zhMatch, "could not extract zh dictionary from client.js");
  assert.ok(enMatch, "could not extract en dictionary from client.js");
  const zh = new Function(`return ${zhMatch[1]}`)();
  const en = new Function(`return ${enMatch[1]}`)();

  const requiredKeys = ["shellColors", "shellColors.desc", "shellColors.on", "shellColors.off"];
  for (const key of requiredKeys) {
    assert.ok(key in zh, `zh dictionary missing ${key}`);
    assert.ok(key in en, `en dictionary missing ${key}`);
    assert.notEqual(zh[key], en[key], `zh and en values must differ for ${key}`);
    assert.match(zh[key], /[\u4e00-\u9fa5]/, `zh[${key}] must contain Chinese characters`);
  }
});

test("host schema and bundle patch include shellColors defaulting to true", async () => {
  const { Config } = await import(path.join(BUNDLE, "index.js"));
  const unwrap = (value) => (value && typeof value.get === "function" ? value.get() : value);
  const parsed = Config({});
  assert.equal(unwrap(parsed.shellColors), true, "Config schema must default shellColors to true");

  const patch = fs.readFileSync(path.join(BUNDLE, "cordis.patch.yml"), "utf8");
  assert.match(patch, /shellColors:\s*true/, "cordis.patch.yml must contain shellColors: true");
});

test("fine-tune page includes shellColors on/off row defaulting to on", () => {
  const { html } = renderSlot(boot(), "settings.section");
  assert.ok(html.includes(">shellColors<"), "missing shellColors row in fine-tune page");
  const shellSection = html.slice(html.indexOf(">shellColors<"));
  assert.ok(shellSection.includes(">shellColors.on<"), "missing shellColors.on option");
  assert.ok(shellSection.includes(">shellColors.off<"), "missing shellColors.off option");
  const match = /class="rs-segBtn rs-segBtnOn"[^>]*>([^<]+)</.exec(shellSection);
  assert.equal(match?.[1], "shellColors.on", "shellColors default must be on");
});

test("contrast: shell syntax tokens clear 4.5:1 on light code block backgrounds", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const lightBgs = [
    { name: "paper", hex: "#F2F0E9" },
    { name: "mist", hex: "#F2F4F7" },
    { name: "stock", hex: "#F9FAFB" },
  ];
  const shellTokens = Object.entries(tokens).filter(([k]) => k.startsWith("--dsh-rs-sh-"));
  assert.equal(shellTokens.length, 11, "must test all 11 shell tokens");
  for (const [key, value] of shellTokens) {
    for (const bg of lightBgs) {
      const cr = contrastRatio(value.light, bg.hex);
      assert.ok(
        cr >= 4.5,
        `Token ${key} light (${value.light}) on ${bg.name} code block bg (${bg.hex}) has contrast ${cr.toFixed(2)} < 4.5`
      );
    }
  }
});

test("contrast: shell syntax tokens clear 4.5:1 on dark code block backgrounds", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const darkBgs = [
    { name: "soft", hex: "#1F2026" },
    { name: "stock", hex: "#1B1B1C" },
  ];
  const shellTokens = Object.entries(tokens).filter(([k]) => k.startsWith("--dsh-rs-sh-"));
  assert.equal(shellTokens.length, 11, "must test all 11 shell tokens");
  for (const [key, value] of shellTokens) {
    for (const bg of darkBgs) {
      const cr = contrastRatio(value.dark, bg.hex);
      assert.ok(
        cr >= 4.5,
        `Token ${key} dark (${value.dark}) on ${bg.name} code block bg (${bg.hex}) has contrast ${cr.toFixed(2)} < 4.5`
      );
    }
  }
});

// ── Terminal session code block formatting ──────────────────────────────────

test("terminal session block tokens are published to the token layer", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const termKeys = ["--dsh-rs-term-prompt", "--dsh-rs-term-output"];
  for (const key of termKeys) {
    assert.ok(key in tokens, `missing terminal session token ${key}`);
    assert.ok(tokens[key]?.light, `${key} missing light value`);
    assert.ok(tokens[key]?.dark, `${key} missing dark value`);
  }
  assert.equal(tokens["--dsh-rs-term-prompt"].light, "#666C75");
  assert.equal(tokens["--dsh-rs-term-prompt"].dark, "#868D96");
  assert.equal(tokens["--dsh-rs-term-output"].light, "#444A53");
  assert.equal(tokens["--dsh-rs-term-output"].dark, "#B3B8C0");
});

test("terminal session styling rules target .md-code-block pre with data-rs-term and cover prompt, output, and shell tokens", () => {
  const css = boot().styles[0].textContent;
  const shellRules = [
    [".rs-sh-cmd", "--dsh-rs-sh-cmd"],
    [".rs-sh-sub", "--dsh-rs-sh-sub"],
    [".rs-sh-flag", "--dsh-rs-sh-flag"],
    [":is(.rs-sh-flag-value, .rs-sh-flagValue)", "--dsh-rs-sh-flag-value"],
    [".rs-sh-arg", "--dsh-rs-sh-arg"],
    [".rs-sh-path", "--dsh-rs-sh-path"],
    [".rs-sh-str", "--dsh-rs-sh-str"],
    [".rs-sh-var", "--dsh-rs-sh-var"],
    [".rs-sh-op", "--dsh-rs-sh-op"],
    [".rs-sh-redirect", "--dsh-rs-sh-redirect"],
    [".rs-sh-comment", "--dsh-rs-sh-comment"],
  ];

  for (const [selector, varName] of shellRules) {
    const expectedRule = `html[data-rs-term] .md-code-block pre ${selector}{\n  color:var(${varName});\n}`;
    assert.ok(css.includes(expectedRule), `missing rule for ${varName} with selector ${selector}`);
  }

  const promptRule = `html[data-rs-term] .md-code-block pre .rs-term-prompt{\n  color:var(--dsh-rs-term-prompt);\n}`;
  const outputRule = `html[data-rs-term] .md-code-block pre .rs-term-output{\n  color:var(--dsh-rs-term-output);\n}`;
  assert.ok(css.includes(promptRule), "missing .rs-term-prompt rule under html[data-rs-term]");
  assert.ok(css.includes(outputRule), "missing .rs-term-output rule under html[data-rs-term]");

  // Total 13 rules (11 shell + prompt + output)
  const matches = [...css.matchAll(/html\[data-rs-term\]\s+\.md-code-block\s+pre\s+([^{]+)\{\s*color:var\(([^)]+)\);?\s*\}/g)];
  assert.equal(matches.length, 13, "must have exactly 13 rules targeting .md-code-block pre under data-rs-term");

  // Every rule must anchor to .md-code-block pre
  for (const match of matches) {
    const fullMatch = match[0];
    assert.ok(
      fullMatch.includes(".md-code-block pre"),
      `rule "${fullMatch}" must contain .md-code-block pre anchor`
    );
  }
});

test("data-rs-term attribute lifecycle and toggle", async () => {
  const runtime = boot();
  assert.ok(runtime.attributes.has("data-rs-term"), "data-rs-term must be present by default");

  // Toggle via UI
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("sessionBlocks", false);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(runtime.writes.at(-1), ["sessionBlocks", false]);
  assert.ok(!runtime.attributes.has("data-rs-term"), "data-rs-term must be removed when toggled to false");

  face.choose("sessionBlocks", true);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.deepEqual(runtime.writes.at(-1), ["sessionBlocks", true]);
  assert.ok(runtime.attributes.has("data-rs-term"), "data-rs-term must be restored when toggled to true");

  // Teardown
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.ok(!runtime.attributes.has("data-rs-term"), "data-rs-term survived teardown");

  // Disabled at boot
  const disabledRuntime = boot({ sessionBlocks: false });
  assert.ok(!disabledRuntime.attributes.has("data-rs-term"), "data-rs-term must not be present when sessionBlocks is false");
});

test("sessionBlocks locale keys exist in client dictionary and differ between zh and en", () => {
  const clientSrc = fs.readFileSync(path.join(BUNDLE, "client.js"), "utf8");
  const zhMatch = clientSrc.match(/const zh = (\{[\s\S]*?\n\s*\};)/);
  const enMatch = clientSrc.match(/const en = (\{[\s\S]*?\n\s*\};)/);
  assert.ok(zhMatch, "could not extract zh dictionary from client.js");
  assert.ok(enMatch, "could not extract en dictionary from client.js");
  const zh = new Function(`return ${zhMatch[1]}`)();
  const en = new Function(`return ${enMatch[1]}`)();

  const requiredKeys = ["sessionBlocks", "sessionBlocks.desc", "sessionBlocks.on", "sessionBlocks.off"];
  for (const key of requiredKeys) {
    assert.ok(key in zh, `zh dictionary missing ${key}`);
    assert.ok(key in en, `en dictionary missing ${key}`);
    assert.notEqual(zh[key], en[key], `zh and en values must differ for ${key}`);
    assert.match(zh[key], /[\u4e00-\u9fa5]/, `zh[${key}] must contain Chinese characters`);
  }
});

test("host schema and bundle patch include sessionBlocks defaulting to true", async () => {
  const { Config } = await import(path.join(BUNDLE, "index.js"));
  const unwrap = (value) => (value && typeof value.get === "function" ? value.get() : value);
  const parsed = Config({});
  assert.equal(unwrap(parsed.sessionBlocks), true, "Config schema must default sessionBlocks to true");

  const patch = fs.readFileSync(path.join(BUNDLE, "cordis.patch.yml"), "utf8");
  assert.match(patch, /sessionBlocks:\s*true/, "cordis.patch.yml must contain sessionBlocks: true");
});

test("fine-tune page includes sessionBlocks on/off row defaulting to on", () => {
  const { html } = renderSlot(boot(), "settings.section");
  assert.ok(html.includes(">sessionBlocks<"), "missing sessionBlocks row in fine-tune page");
  const sessionSection = html.slice(html.indexOf(">sessionBlocks<"));
  assert.ok(sessionSection.includes(">sessionBlocks.on<"), "missing sessionBlocks.on option");
  assert.ok(sessionSection.includes(">sessionBlocks.off<"), "missing sessionBlocks.off option");
  const match = /class="rs-segBtn rs-segBtnOn"[^>]*>([^<]+)</.exec(sessionSection);
  assert.equal(match?.[1], "sessionBlocks.on", "sessionBlocks default must be on");
});

test("contrast: terminal session tokens clear 4.5:1 on light code block backgrounds", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const lightBgs = [
    { name: "paper", hex: "#F2F0E9" },
    { name: "mist", hex: "#F2F4F7" },
    { name: "stock", hex: "#F9FAFB" },
  ];
  const termTokens = [
    ["--dsh-rs-term-prompt", tokens["--dsh-rs-term-prompt"]],
    ["--dsh-rs-term-output", tokens["--dsh-rs-term-output"]],
  ];
  for (const [key, value] of termTokens) {
    for (const bg of lightBgs) {
      const cr = contrastRatio(value.light, bg.hex);
      assert.ok(
        cr >= 4.5,
        `Token ${key} light (${value.light}) on ${bg.name} code block bg (${bg.hex}) has contrast ${cr.toFixed(2)} < 4.5`
      );
    }
  }
});

test("contrast: terminal session tokens clear 4.5:1 on dark code block backgrounds", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const darkBgs = [
    { name: "soft", hex: "#1F2026" },
    { name: "stock", hex: "#1B1B1C" },
  ];
  const termTokens = [
    ["--dsh-rs-term-prompt", tokens["--dsh-rs-term-prompt"]],
    ["--dsh-rs-term-output", tokens["--dsh-rs-term-output"]],
  ];
  for (const [key, value] of termTokens) {
    for (const bg of darkBgs) {
      const cr = contrastRatio(value.dark, bg.hex);
      assert.ok(
        cr >= 4.5,
        `Token ${key} dark (${value.dark}) on ${bg.name} code block bg (${bg.hex}) has contrast ${cr.toFixed(2)} < 4.5`
      );
    }
  }
});

test("contrast hierarchy: on paper background, term-output sits between command and comment", () => {
  const tokens = boot().tokenLayers.at(-1).tokens;
  const paperBg = "#F2F0E9";
  const cmdInk = tokens["--dsh-rs-sh-cmd"].light;
  const outputInk = tokens["--dsh-rs-term-output"].light;
  const commentInk = tokens["--dsh-rs-sh-comment"].light;

  const crCmd = contrastRatio(cmdInk, paperBg);
  const crOutput = contrastRatio(outputInk, paperBg);
  const crComment = contrastRatio(commentInk, paperBg);

  assert.ok(
    crOutput < crCmd,
    `term-output contrast (${crOutput.toFixed(2)}) must be lighter than command ink (${crCmd.toFixed(2)})`
  );
  assert.ok(
    crOutput > crComment,
    `term-output contrast (${crOutput.toFixed(2)}) must be heavier than comment ink (${crComment.toFixed(2)})`
  );
});

test("terminal session detector: inlined parseTerminalSession handles key regression cases", () => {
  assert.equal(typeof client.parseTerminalSession, "function", "client must export parseTerminalSession");

  // 1. User original example: $ bash -c '...' name 'a b' c + 1 line output
  const userCode = "$ bash -c 'echo \"参数个数=$#; $1 与 $2\"' name 'a b' c\n参数个数=2; a b 与 c";
  const userParsed = client.parseTerminalSession(userCode, "bash");
  assert.ok(Array.isArray(userParsed), "user example must be identified as terminal session");
  assert.equal(userParsed.length, 2);
  assert.equal(userParsed[0].kind, "command");
  assert.equal(userParsed[0].prompt, "$ ");
  assert.equal(userParsed[0].text, "bash -c 'echo \"参数个数=$#; $1 与 $2\"' name 'a b' c");
  assert.equal(userParsed[1].kind, "output");
  assert.equal(userParsed[1].prompt, null);
  assert.equal(userParsed[1].text, "参数个数=2; a b 与 c");

  // 2. Pure bash script without prompt -> must return null (keep shiki as-is)
  assert.equal(client.parseTerminalSession("echo 'hello'\nsleep 1", "bash"), null);
  assert.equal(client.parseTerminalSession("#!/usr/bin/env bash\necho 1", "bash"), null);

  // 3. JSON code block -> must return null (untouched)
  assert.equal(client.parseTerminalSession('{\n  "key": "value"\n}', "json"), null);

  // 4. Multi-command multi-output session
  const multiParsed = client.parseTerminalSession("$ echo foo\nfoo\n$ echo bar\nbar", "bash");
  assert.ok(Array.isArray(multiParsed));
  assert.equal(multiParsed.length, 4);
  assert.equal(multiParsed[0].kind, "command");
  assert.equal(multiParsed[1].kind, "output");
  assert.equal(multiParsed[2].kind, "command");
  assert.equal(multiParsed[3].kind, "output");

  // 5. Root # session mixed with user prompt ($ sudo -i -> # whoami -> root)
  const rootParsed = client.parseTerminalSession("$ sudo -i\n# whoami\nroot", "bash");
  assert.ok(Array.isArray(rootParsed));
  assert.equal(rootParsed.length, 3);
  assert.equal(rootParsed[1].kind, "command");
  assert.equal(rootParsed[1].prompt, "# ");
  assert.equal(rootParsed[1].text, "whoami");

  // 6. Pure # comments in bash -> returns null
  assert.equal(client.parseTerminalSession("# update packages\napt update\nDone", "bash"), null);

  // 7. $HOME variable at line start -> returns null (not a prompt)
  assert.equal(client.parseTerminalSession("$HOME/bin/my-app --start\nApp started successfully", "bash"), null);

  // 8. Continuation prompts (> after command)
  const contParsed = client.parseTerminalSession("$ cat << 'EOF' > test.txt\n> line 1\n> line 2\n> EOF\nDone writing", "bash");
  assert.ok(Array.isArray(contParsed));
  assert.equal(contParsed.length, 5);
  assert.equal(contParsed[1].kind, "command");
  assert.equal(contParsed[1].prompt, "> ");
  assert.equal(contParsed[1].text, "line 1");

  // 9. Email quote > in output -> not treated as command continuation
  const emailParsed = client.parseTerminalSession("$ cat email.txt\nSubject: Hello\n> Quote from previous email\nThanks!", "bash");
  assert.ok(Array.isArray(emailParsed));
  assert.equal(emailParsed[2].kind, "output");
  assert.equal(emailParsed[2].text, "> Quote from previous email");

  // 10. Console language with pure # root commands
  const consoleParsed = client.parseTerminalSession("# systemctl restart nginx\nJob done.", "console");
  assert.ok(Array.isArray(consoleParsed));
  assert.equal(consoleParsed[0].kind, "command");
  assert.equal(consoleParsed[0].prompt, "# ");

  // 11. Alternative shell prompts (starship ❯, oh-my-zsh ➜, zsh %)
  const starship = client.parseTerminalSession("❯ git status\nOn branch main\nnothing to commit", "fish");
  assert.ok(Array.isArray(starship));
  assert.equal(starship[0].prompt, "❯ ");

  const ohMyZsh = client.parseTerminalSession("➜ uname -a\nLinux dsh-host 6.6.0 x86_64", "zsh");
  assert.ok(Array.isArray(ohMyZsh));
  assert.equal(ohMyZsh[0].prompt, "➜ ");

  const zshClassic = client.parseTerminalSession("% whoami\nalice\n% id\nuid=1001", "zsh");
  assert.ok(Array.isArray(zshClassic));
  assert.equal(zshClassic[0].prompt, "% ");

  // 12. Single command without output in bash -> returns null
  assert.equal(client.parseTerminalSession("$ ls", "bash"), null);
});
