/**
 * Contract, settings, palette and DOM tests for dsh-ui-mod v0.6.
 *
 * The plugin keeps only official-token theming plus one read-only HoverCard
 * enhancement, so the suite focuses on schema consistency, the four slots,
 * WCAG across all 288 surface/accent/ink combinations, and the HoverCard guard.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

import {
  createHookRuntime,
  createRuntime,
  findElement,
  installHoverCardDom,
  loadClient,
  materialize,
  renderSlot,
} from "./harness.mjs";
import { installSubagentHoverModels } from "../src/hover-models.ts";
import { createComponents } from "../src/ui.ts";
import {
  ACCENT_SWATCHES,
  buildTokenMap,
  DARK_SWATCHES,
  INK_TOKENS,
  LIGHT_SWATCHES,
  SHIPPED,
  SYNTAX,
} from "../src/palettes.ts";
import {
  ACCENT_IDS,
  DARK_IDS,
  DEFAULTS,
  FIELD_NAMES,
  FIELD_OPTIONS,
  INK_IDS,
  LIGHT_IDS,
  readSettings,
} from "../src/schema.ts";
import { buildClient, buildIndex } from "../tools/build.mjs";

const BUNDLE = new URL("..", import.meta.url).pathname;
const registered = loadClient();
const client = materialize(registered);
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const zhSettings = JSON.parse(fs.readFileSync(path.join(BUNDLE, "locale/zh.json"), "utf8")).settings;
const translate = (key) => zhSettings[key] ?? key;

function boot(overrides, options) {
  const runtime = createRuntime(overrides, options);
  client.apply(runtime.ctx);
  return runtime;
}
const lastTokens = (runtime) => runtime.tokenLayers.at(-1).tokens;

// ── Contract ────────────────────────────────────────────────────────────────
test("module shape: id, services and the reduced API", () => {
  assert.equal(registered.id, "dsh-ui-mod");
  assert.deepEqual(client.inject, ["slots", "locale", "theme", "configForms"]);
  assert.equal(typeof client.apply, "function");
  assert.ok(client.dictionaries.zh.settings.title);
  for (const removed of ["tokenize", "renderCommand", "parseTerminalSession", "processBlock", "installSessionBlocks"]) {
    assert.equal(removed in client, false, `${removed} must be removed in 0.6.0`);
  }
});

test("requires nothing outside the two documented seeds", () => {
  assert.ok(materialize(registered).apply);
});

test("registers four slots without sharing a store across scopes", () => {
  const runtime = boot();
  assert.deepEqual(Object.keys(runtime.slots).sort(), [
    "conversation.input.right",
    "conversation.session.panel.section",
    "settings.general.item",
    "settings.section",
  ]);
  const input = runtime.slots["conversation.input.right"].options;
  const panel = runtime.slots["conversation.session.panel.section"].options;
  assert.equal(input.order, 100);
  assert.equal(panel.order, 205);
  assert.equal(input.store, undefined);
  assert.equal(panel.store, undefined);
  assert.deepEqual([...runtime.handleScopes.values()], ["root"]);
});

test("harness rejects one store handle under two scopes", () => {
  const runtime = boot();
  const rootStore = runtime.slots["settings.section"].options.store;
  assert.throws(
    () =>
      runtime.ctx.slots.register(
        { name: "conversation.input.right", id: "conflict", order: 1, locale: "x", store: rootStore, inject: () => ({}) },
        () => null,
      ),
    /one handle, one scope/,
  );
});

// ── Settings UI ─────────────────────────────────────────────────────────────
test("quick row keeps the three surface/accent choices with dots", () => {
  const { html } = renderSlot(boot(), "settings.general.item");
  assert.equal((html.match(/class="rs-group"/g) ?? []).length, 3);
  for (const key of ["light", "dark", "accent"]) assert.ok(html.includes(`>${key}<`));
  assert.ok(html.includes("rs-dot-light-mist"));
  assert.ok(html.includes("rs-dot-dark-soft"));
  for (const accent of ACCENT_IDS) assert.ok(html.includes(`>accent.${accent}<`));
});

test("fine-tune page has eight fields, three groups, reset and preview", () => {
  const { html } = renderSlot(boot(), "settings.section");
  for (const field of FIELD_NAMES) assert.ok(html.includes(`>${field}<`), `missing ${field}`);
  const appearance = html.indexOf(">group.appearance<");
  const reading = html.indexOf(">group.reading<");
  const enhancement = html.indexOf(">group.enhancement<");
  assert.ok(appearance >= 0 && reading > appearance && enhancement > reading);
  assert.ok(!html.includes("<details"), "no leftover advanced section");
  assert.ok(html.includes("rs-reset") && html.includes("rs-preview"));
});

test("selected accent chip and surface labels reflect the settings", () => {
  const { html } = renderSlot(boot({ accent: "emerald", light: "sage" }), "settings.section");
  const accentStart = html.indexOf(">accent<");
  const accent = html.slice(accentStart, accentStart + 900);
  assert.match(accent, /accent\.emerald/);
  assert.match(accent, /rs-segMark/);
  assert.ok(html.includes("light.sage"));
});

test("live preview still shows heading, body, bold, link, code, quote and table", () => {
  const { html } = renderSlot(boot(), "settings.section");
  const preview = html.slice(html.indexOf('class="rs-preview"'));
  for (const marker of ["<h3", "<strong", "rs-previewLink", "<blockquote", "<code", "<pre", "<table", "<th"]) {
    assert.ok(preview.includes(marker), `missing ${marker}`);
  }
});

// ── Token map ───────────────────────────────────────────────────────────────
test("defaults publish mist/soft, bubbles, input depth and reasoning", () => {
  const runtime = boot();
  const tokens = lastTokens(runtime);
  assert.equal(tokens["--dsw-alias-bg-base"].light, "#F4F6FA");
  assert.equal(tokens["--dsw-alias-bg-base"].dark, "#1A1D23");
  assert.equal(tokens["--dsw-specific-input-major"].light, "#FFFFFF");
  assert.equal(tokens["--dsw-specific-input-major"].dark, "#23262D");
  assert.equal(tokens["--dsw-specific-bubble"].light, "#F0F4FD");
  assert.equal(tokens["--dsw-specific-bubble"].dark, "#1E2635");
  assert.equal(tokens["--dsh-rs-accent-wash"].light, "#F0F4FD");
  assert.equal(runtime.attributes.get("data-rs-reasoning-scroll"), "medium");
  assert.equal(runtime.attributes.get("data-rs-composer-height"), "default");
});

test("neutral accent turns structure grey and drops the blue", () => {
  const neutral = lastTokens(boot({ accent: "neutral" }));
  assert.equal(neutral["--dsh-rs-accent"].light, "#6B7280");
  assert.equal(neutral["--dsw-specific-bubble"].light, "#F2F3F5");
  assert.notEqual(neutral["--dsh-rs-accent"].light, lastTokens(boot({ accent: "blue" }))["--dsh-rs-accent"].light);
});

test("input surfaces sit one step above the page base", () => {
  for (const light of LIGHT_IDS.filter((id) => id !== "stock")) {
    const tokens = lastTokens(boot({ light }));
    const base = tokens["--dsw-alias-bg-base"].light;
    const input = tokens["--dsw-specific-input-major"].light;
    assert.ok(luminance(input) > luminance(base), `${light}: input must float above base`);
  }
  for (const dark of DARK_IDS.filter((id) => id !== "stock")) {
    const tokens = lastTokens(boot({ dark }));
    const base = tokens["--dsw-alias-bg-base"].dark;
    const input = tokens["--dsw-specific-input-major"].dark;
    assert.ok(luminance(input) > luminance(base), `${dark}: input must be lighter than base`);
  }
});

test("choosing settings writes through and republishes tokens", async () => {
  const runtime = boot();
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("accent", "plum");
  await tick();
  assert.deepEqual(runtime.writes.at(-1), ["accent", "plum"]);
  assert.equal(lastTokens(runtime)["--dsh-rs-accent"].light, "#6E4FA8");
  face.choose("reasoningScroll", "tall");
  await tick();
  assert.equal(runtime.attributes.get("data-rs-reasoning-scroll"), "tall");
  face.choose("composerHeight", "compact");
  await tick();
  assert.equal(runtime.attributes.get("data-rs-composer-height"), "compact");
  face.choose("subagentModel", false);
  await tick();
  assert.equal(runtime.settings.subagentModel, false);
});

test("invalid fields, values and wrong types never reach the form", async () => {
  const runtime = boot();
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("bogus", true);
  face.choose("accent", "neon");
  face.choose("light", "chartreuse");
  face.choose("subagentModel", "maybe");
  await tick();
  assert.equal(runtime.writes.length, 0);
});

test("read-only and loading states reject writes", async () => {
  for (const [options, notice] of [
    [{ writable: false }, "status.readOnly"],
    [{ status: "loading" }, "status.loading"],
  ]) {
    const runtime = boot({}, options);
    const { html, face } = renderSlot(runtime, "settings.section");
    assert.ok(html.includes(notice));
    face.choose("accent", "teal");
    await face.resetAll();
    await tick();
    assert.equal(runtime.writes.length, 0);
  }
});

test("pick updates atDefaults synchronously before async form.set settles", async () => {
  const resolvers = [];
  const runtime = boot(
    {},
    {
      setImpl: (field, value, settings) =>
        new Promise((resolve) => {
          resolvers.push(() => {
            settings[field] = value;
            resolve(true);
          });
        }),
    },
  );
  const { face, state } = renderSlot(runtime, "settings.section");
  assert.equal(state.atDefaults, true);

  face.choose("accent", "plum");
  assert.equal(state.accent, "plum");
  assert.equal(state.atDefaults, false);

  face.choose("accent", DEFAULTS.accent);
  assert.equal(state.accent, DEFAULTS.accent);
  assert.equal(state.atDefaults, true);

  await tick();
  while (resolvers.length > 0) resolvers.shift()();
  await tick();
});

test("reset writes only differing fields and returns to defaults", async () => {
  const runtime = boot({ accent: "amber", ink: "deep" });
  const { face, state } = renderSlot(runtime, "settings.section");
  assert.equal(state.atDefaults, false);
  await face.resetAll();
  await tick();
  assert.deepEqual(runtime.writes.map(([field]) => field).sort(), ["accent", "ink"]);
  for (const [field, value] of runtime.writes) assert.equal(value, DEFAULTS[field]);
  assert.equal(lastTokens(runtime)["--dsh-rs-accent"].light, "#4176E6");
  assert.equal(state.atDefaults, true);
});

test("refused and failed writes revert to the accepted state", async () => {
  for (const setImpl of [() => false, () => { throw new Error("offline"); }]) {
    const runtime = boot({}, { setImpl });
    const page = renderSlot(runtime, "settings.section");
    page.face.choose("accent", "amber");
    await tick();
    await tick();
    assert.equal(lastTokens(runtime)["--dsh-rs-accent"].light, "#4176E6");
    assert.match(renderSlot(runtime, "settings.section").html, /role="alert"/);
  }
});

test("teardown removes stylesheet, scroll attributes and listeners", () => {
  const runtime = boot();
  assert.equal(runtime.attributes.get("data-rs-composer-height"), "default");
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.styles.length, 0);
  assert.ok(!runtime.attributes.has("data-rs-reasoning-scroll"));
  assert.ok(!runtime.attributes.has("data-rs-composer-height"));
});

// ── Compatibility and metadata ──────────────────────────────────────────────
test("legacy chrome/tint settings map to accent neutral; explicit accent wins", () => {
  assert.equal(readSettings({ chrome: false }).accent, "neutral");
  assert.equal(readSettings({ tint: "off" }).accent, "neutral");
  assert.equal(readSettings({ chrome: true }).accent, "blue");
  assert.equal(readSettings({ chrome: false, accent: "teal" }).accent, "teal");
  assert.equal(readSettings({ chrome: false, tint: "vivid" }).accent, "neutral");
  assert.equal(readSettings({ heading: "body", zebra: false, shellColors: false }).accent, "blue");
});

test("host schema defaults match shared defaults and all fields are volatile", async () => {
  const { Config } = await import(path.join(BUNDLE, "index.js"));
  const parsed = Config({});
  for (const field of FIELD_NAMES) {
    assert.equal(typeof parsed[field]?.get, "function", `${field} must be volatile`);
    assert.equal(parsed[field].get(), DEFAULTS[field]);
  }
  assert.throws(() => Config({ accent: "neon" }));
});

test("bundle patch lists all eight fields with the shared defaults", () => {
  const patch = fs.readFileSync(path.join(BUNDLE, "cordis.patch.yml"), "utf8");
  const values = {};
  for (const line of patch.slice(patch.indexOf("config:")).split("\n")) {
    const match = line.match(/^\s+([a-zA-Z]+):\s*(.+?)\s*$/);
    if (!match || !FIELD_NAMES.includes(match[1])) continue;
    values[match[1]] = match[2] === "true" ? true : match[2] === "false" ? false : match[2];
  }
  assert.deepEqual(values, DEFAULTS);
});

test("locale files are complete, consistent and free of removed options", () => {
  const zh = JSON.parse(fs.readFileSync(path.join(BUNDLE, "locale/zh.json"), "utf8"));
  const en = JSON.parse(fs.readFileSync(path.join(BUNDLE, "locale/en.json"), "utf8"));
  assert.deepEqual(Object.keys(zh.settings).sort(), Object.keys(en.settings).sort());
  for (const locale of [zh.settings, en.settings]) {
    for (const field of FIELD_NAMES) {
      assert.ok(`${field}.desc` in locale, `missing ${field}.desc`);
      const allowed = FIELD_OPTIONS[field];
      if (allowed === null) {
        assert.ok(`${field}.on` in locale && `${field}.off` in locale);
      } else {
        for (const option of allowed) assert.ok(`${field}.${option}` in locale, `missing ${field}.${option}`);
      }
    }
    for (const removed of [
      "chrome",
      "tint",
      "heading",
      "emphasis",
      "zebra",
      "codeBorder",
      "shellColors",
    ]) {
      assert.ok(!(`${removed}.desc` in locale), `${removed} copy must be removed`);
    }
    for (const deadKey of ["advanced.desc", "advanced.summary", "subagentModel.unknown"]) {
      assert.ok(!(deadKey in locale), `${deadKey} must be removed`);
    }
  }
  assert.equal(zh.settings["accent.neutral"], "素雅无色");
  assert.equal(en.settings["group.enhancement"], "Enhancements");
});

test("bundle embeds locales; artifacts match the build", () => {
  const zh = JSON.parse(fs.readFileSync(path.join(BUNDLE, "locale/zh.json"), "utf8"));
  assert.deepEqual(client.dictionaries.zh, zh);
  assert.equal(fs.readFileSync(path.join(BUNDLE, "client.js"), "utf8"), buildClient());
  assert.equal(fs.readFileSync(path.join(BUNDLE, "index.js"), "utf8"), buildIndex());
  assert.ok(fs.readFileSync(path.join(BUNDLE, "index.js"), "utf8").includes('from "@deepseek-ai/schemastery"'));
});

test("package metadata is 0.6.0 and ships the slimmed files", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(BUNDLE, "package.json"), "utf8"));
  assert.equal(pkg.version, "0.6.0");
  for (const entry of ["src/*.ts", "eslint.config.mjs", "tsconfig.json", "tools/build.mjs"]) {
    assert.ok(pkg.files.includes(entry), `files missing ${entry}`);
  }
  assert.equal(pkg.scripts.test, "node --test test/plugin.test.mjs");
  assert.equal(pkg.scripts.lint, "eslint .");
});

test("icon.svg is well-formed XML", () => {
  const result = spawnSync(
    "python3",
    ["-c", "import sys, xml.etree.ElementTree as ET; print(ET.parse(sys.argv[1]).getroot().tag)", path.join(BUNDLE, "icon.svg")],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /svg/);
});

// ── CSS ─────────────────────────────────────────────────────────────────────
test("surface CSS keeps the strong reading defaults without switches", () => {
  const css = boot().styles[0].textContent;
  assert.match(css, /--dsh-rs-heading-ink/);
  assert.match(css, /--dsh-rs-strong-ink/);
  assert.match(css, /font-weight: 700/);
  assert.match(css, /scroll-margin-top: 20px/);
  assert.match(css, /nth-child\(even\)/);
  assert.match(css, /\.md-code-block \{/);
  assert.match(css, /--dsh-rs-accent-wash/);
  assert.match(css, /\.rs-group \{[\s\S]{0,200}flex-wrap: wrap/);
  assert.match(css, /\.rs-groupText \{[\s\S]{0,200}flex: 1 1 200px/);
  assert.match(css, /\.rs-dot \{[\s\S]{0,200}box-shadow: 0 0 0 1px var\(--dsw-alias-border-l4\)/);
  assert.ok(!css.includes("data-rs-chrome"));
  assert.ok(!css.includes("data-rs-shell"));
  assert.ok(!css.includes("data-rs-tint"));
});

test("surface CSS caps reasoning at 240/360/520 and off emits nothing", () => {
  const css = boot().styles[0].textContent;
  assert.match(css, /html\[data-rs-reasoning-scroll="compact"\][\s\S]{0,180}max-height: 240px/);
  assert.match(css, /html\[data-rs-reasoning-scroll="medium"\][\s\S]{0,180}max-height: 360px/);
  assert.match(css, /html\[data-rs-reasoning-scroll="tall"\][\s\S]{0,180}max-height: 520px/);
  assert.ok(css.includes("overscroll-behavior-y: auto"), "inner scroll must chain to the outer step group");
  assert.ok(!css.includes("overscroll-behavior: contain"), "contain would lock the scroll chain");
  assert.ok(!css.includes('data-rs-reasoning-scroll="off"'));
});

test("composer height overrides the official seat only for non-default levels", () => {
  const css = boot().styles[0].textContent;
  for (const [level, height] of [
    ["compact", 144],
    ["medium", 240],
    ["tall", 480],
  ]) {
    assert.match(
      css,
      new RegExp(
        `html\\[data-rs-composer-height="${level}"\\] \\[data-composer-seat\\] \\{\\s*--dsh-composer-text-max-height: ${height}px;`,
      ),
      `missing ${level} composer rule`,
    );
  }
  assert.ok(!css.includes('data-rs-composer-height="default"'), "default must keep the official 336px");
});

test("scrollbars use the official custom-property protocol, never native overrides", () => {
  const css = boot().styles[0].textContent;
  // Native declarations would make Chromium drop the official WebKit skin.
  assert.ok(!/(^|[;{]\s*)scrollbar-width\s*:/m.test(css), "bare scrollbar-width found");
  assert.ok(!/(^|[;{]\s*)scrollbar-color\s*:/m.test(css), "bare scrollbar-color found");

  const inner = css.slice(css.indexOf("html:is([data-rs-reasoning-scroll"));
  assert.match(inner, /--dsh-scrollbar-width: 4px/);
  assert.match(inner, /--dsh-scrollbar-thumb-border: 0px/);
  assert.match(inner, /--dsh-scrollbar-track-margin: 4px/);
  assert.match(
    inner,
    /--dsh-scrollbar-thumb: color-mix\(in srgb, var\(--dsh-rs-accent\) 28%, var\(--dsw-alias-scrollbar-bg-l2\)\)/,
  );
  assert.match(
    inner,
    /--dsh-scrollbar-thumb-hover: color-mix\(in srgb, var\(--dsh-rs-accent\) 55%, var\(--dsw-alias-scrollbar-hover-l2\)\)/,
  );
  assert.match(inner, /padding-right: 8px/);

  const outer = css.slice(css.indexOf("[data-step-process-body] {"));
  assert.match(outer, /--dsh-scrollbar-width: 6px/);
  assert.match(outer, /--dsh-scrollbar-thumb-border: 1px/);
  assert.match(outer, /--dsh-scrollbar-track-margin: 6px/);
  assert.match(outer, /--dsh-scrollbar-thumb: var\(--dsw-alias-scrollbar-bg-l2\)/);
  assert.match(outer, /--dsh-scrollbar-thumb-hover: var\(--dsw-alias-scrollbar-hover-l2\)/);
  assert.match(outer, /padding-right: 4px/);
});

test("component CSS includes namespaced surface dots, input badge and hover row", () => {
  const css = boot().styles[0].textContent;
  for (const name of ["mist", "paper", "sage"]) assert.ok(css.includes(`.rs-dot-light-${name}`));
  for (const name of ["soft", "midnight", "dusk"]) assert.ok(css.includes(`.rs-dot-dark-${name}`));
  for (const [name] of Object.entries(ACCENT_SWATCHES)) assert.ok(css.includes(`.rs-dot-${name}`));
  assert.match(css, /\.rs-subagentBadge \{[\s\S]{0,500}height: 28px/);
  assert.match(css, /\.rs-hoverModel \{[\s\S]{0,200}--dsw-alias-hovercard-label-secondary/);
  assert.ok(css.includes(":focus-visible"));
  assert.ok(css.includes("@media (max-width: 560px)"));
});

// ── Subagent badge, bridge and HoverCard ────────────────────────────────────
const SUBAGENT_SLOT = "conversation.input.right";
const PANEL_SLOT = "conversation.session.panel.section";
const SUBAGENT_SESSION = { subagent: { id: "sa-1" } };
const SUBAGENT_ROUTE = { provider: "openai", model: "gpt-6.1-sol", reasoningEffort: "high" };

function renderBadge(runtime, session, modelSelection) {
  return renderSlot(runtime, SUBAGENT_SLOT, { session, projections: { modelSelection }, t: translate });
}

const HOVER_SESSIONS = {
  projectionsBySession: {
    "sess-1": {
      values: {
        subagentCatalog: [
          { id: "sa-a", label: "代码审查", name: "reviewer-a", mode: "continuable" },
          { id: "sa-b", label: "代码审查", name: "reviewer-b", mode: "continuable" },
          { id: "sa-c", name: "no-model", mode: "continuable" },
          null,
          "bad",
        ],
      },
    },
    "sa-a": {
      values: {
        subagentCatalog: [{ id: "sa-a-child", label: "Nested", name: "nested-child", mode: "continuable" }],
        modelSelection: { next: { provider: "opencode-go", model: "deepseek-v4.1-flash", reasoningEffort: "high" } },
      },
    },
    "sa-a-child": { values: { modelSelection: { next: { provider: "google", model: "gemini-3.8-flash" } } } },
    "sa-b": {
      values: { modelSelection: { next: null, lastUsed: { provider: "anthropic", model: "opus-5.5", reasoningEffort: "medium" } } },
    },
  },
  byId: { "sa-a": { title: "ignored" }, "sa-b": { title: "ignored" }, "sa-c": { title: "no-model" } },
};

const HOVER_ROUTES = [
  {
    id: "sa-a",
    primaryLabel: "代码审查",
    secondaryLabel: "reviewer-a",
    provider: "opencode-go",
    model: "deepseek-v4.1-flash",
    text: "opencode-go/deepseek-v4.1-flash · high",
  },
  {
    id: "sa-b",
    primaryLabel: "代码审查",
    secondaryLabel: "reviewer-b",
    provider: "anthropic",
    model: "opus-5.5",
    text: "anthropic/opus-5.5 · medium",
  },
];

function renderBridge(runtime, sessions = HOVER_SESSIONS, sessionId = "sess-1") {
  let routes = null;
  const result = renderSlot(runtime, PANEL_SLOT, {
    sessions,
    sessionId,
    t: translate,
    decorateFace: (face) => {
      const original = face.setSubagentRoutes;
      face.setSubagentRoutes = (sid, entries) => {
        routes = entries;
        original(sid, entries);
      };
    },
  });
  return { ...result, routes };
}

test("badge renders provider/model and effort in the official input position", () => {
  const { html } = renderBadge(boot(), SUBAGENT_SESSION, { next: SUBAGENT_ROUTE });
  assert.ok(html.includes("openai/gpt-6.1-sol"));
  assert.ok(html.includes(">high<"));
  assert.match(html, /class="rs-subagentBadge"/);
  assert.ok(html.includes('title="openai/gpt-6.1-sol · high"'));
  assert.ok(!html.includes("<button"));
});

test("badge hides for root sessions and incomplete routes", () => {
  for (const [session, selection] of [
    [{ subagent: null }, { next: SUBAGENT_ROUTE }],
    [SUBAGENT_SESSION, {}],
    [SUBAGENT_SESSION, { next: { provider: "", model: "gpt" } }],
    [SUBAGENT_SESSION, { next: null, lastUsed: { provider: "openai" } }],
  ]) {
    assert.equal(renderBadge(boot(), session, selection).html, "");
  }
});

test("bridge renders nothing but publishes recursive routes", () => {
  const { html, routes } = renderBridge(boot());
  assert.equal(html, "");
  assert.equal(routes.length, 3);
  const byId = Object.fromEntries(routes.map((route) => [route.id, route]));
  assert.equal(byId["sa-a"].text, "opencode-go/deepseek-v4.1-flash · high");
  assert.equal(byId["sa-b"].text, "anthropic/opus-5.5 · medium");
  assert.equal(byId["sa-a-child"].text, "google/gemini-3.8-flash");
  assert.ok(!("sa-c" in byId));
});

test("bridge clears its routes when the effect is cleaned up", () => {
  const effects = [];
  const components = createComponents(
    () => null,
    {
      useState: (init) => [init(), () => {}],
      useEffect: (effect) => {
        effects.push(effect);
      },
    },
  );
  let routes = [];
  let seenSessionId = null;
  components.SubagentModelBridge({
    t: translate,
    getEnabled: () => true,
    subscribeEnabled: () => () => {},
    setSubagentRoutes: (sid, entries) => {
      seenSessionId = sid;
      routes = entries;
    },
    useSessions: (selector) => selector(HOVER_SESSIONS),
    sessionId: "sess-1",
  });
  const cleanups = effects.map((effect) => effect());
  assert.equal(seenSessionId, "sess-1");
  assert.equal(routes.length, 3);
  for (const cleanup of cleanups.reverse()) if (typeof cleanup === "function") cleanup();
  assert.deepEqual(routes, [], "unmount must clear stale session routes");
});

test("multi-session bridges isolate routes so unmounting session B keeps session A", () => {
  const runtime = createRuntime();
  const dom = installHoverCardDom({ title: "代码审查", line: "负责人：reviewer-a" });
  client.apply(runtime.ctx);
  const panelEntry = runtime.slots[PANEL_SLOT];

  const mountBridge = (sessionId, sessions) => {
    const effects = [];
    const components = createComponents(
      () => null,
      {
        useState: (init) => [init(), () => {}],
        useEffect: (effect) => {
          effects.push(effect);
        },
      },
    );
    const face = panelEntry.options.inject();
    components.SubagentModelBridge({
      t: translate,
      ...face,
      useSessions: (selector) => selector(sessions),
      sessionId,
    });
    const cleanups = effects.map((effect) => effect());
    return () => {
      for (const cleanup of cleanups.reverse()) if (typeof cleanup === "function") cleanup();
    };
  };

  const sessionsA = {
    projectionsBySession: {
      "sess-a": {
        values: {
          subagentCatalog: [{ id: "sa-a", label: "代码审查", name: "reviewer-a", mode: "continuable" }],
        },
      },
      "sa-a": {
        values: {
          modelSelection: { next: { provider: "opencode-go", model: "deepseek-v4.1-flash", reasoningEffort: "high" } },
        },
      },
    },
    byId: {},
  };
  const sessionsB = {
    projectionsBySession: {
      "sess-b": {
        values: {
          subagentCatalog: [{ id: "sa-b", label: "其他任务", name: "worker-b", mode: "continuable" }],
        },
      },
      "sa-b": {
        values: {
          modelSelection: { next: { provider: "anthropic", model: "opus-5.5", reasoningEffort: "medium" } },
        },
      },
    },
    byId: {},
  };

  const unmountA = mountBridge("sess-a", sessionsA);
  const unmountB = mountBridge("sess-b", sessionsB);
  assert.match(dom.card.querySelector("[data-rs-hover-model]").textContent, /deepseek-v4\.1-flash/);

  unmountB();
  assert.ok(
    dom.card.querySelector("[data-rs-hover-model]"),
    "unmounting session B must not clear session A routes",
  );
  assert.match(dom.card.querySelector("[data-rs-hover-model]").textContent, /deepseek-v4\.1-flash/);

  unmountA();
  assert.equal(dom.card.querySelector("[data-rs-hover-model]"), null);
});

test("hover models inject, disambiguate, respect native text and clean up", async () => {
  const dom = installHoverCardDom({ title: "代码审查", line: "负责人：reviewer-a" });
  const dispose = installSubagentHoverModels({ getRoutes: () => HOVER_ROUTES, label: "模型：" });
  assert.equal(dom.card.querySelector("[data-rs-hover-model]").textContent, "模型：opencode-go/deepseek-v4.1-flash · high");
  dispose();
  assert.equal(dom.card.querySelector("[data-rs-hover-model]"), null);

  const sibling = installHoverCardDom({ title: "代码审查", line: "负责人：reviewer-b" });
  const disposeSibling = installSubagentHoverModels({ getRoutes: () => HOVER_ROUTES, label: "模型：" });
  assert.match(sibling.card.querySelector("[data-rs-hover-model]").textContent, /anthropic\/opus-5\.5/);
  disposeSibling();

  const native = installHoverCardDom({
    title: "代码审查",
    line: "负责人：reviewer-a",
    status: "运行中 · opencode-go/deepseek-v4.1-flash",
  });
  const disposeNative = installSubagentHoverModels({ getRoutes: () => HOVER_ROUTES, label: "模型：" });
  assert.equal(native.card.querySelector("[data-rs-hover-model]"), null);
  disposeNative();
});

test("hover models update rendered prefix when dynamic label getter changes", () => {
  let currentLabel = "模型：";
  const dom = installHoverCardDom({ title: "代码审查", line: "负责人：reviewer-a" });
  const dispose = installSubagentHoverModels({
    getRoutes: () => HOVER_ROUTES,
    label: () => currentLabel,
  });
  assert.equal(
    dom.card.querySelector("[data-rs-hover-model]").textContent,
    "模型：opencode-go/deepseek-v4.1-flash · high",
  );
  currentLabel = "Model: ";
  dispose.refresh();
  assert.equal(
    dom.card.querySelector("[data-rs-hover-model]").textContent,
    "Model: opencode-go/deepseek-v4.1-flash · high",
  );
  dispose();
});

test("hover observer skips unrelated characterData, batches via microtask and cancels on dispose", async () => {
  let routeReads = 0;
  const dom = installHoverCardDom({ title: "代码审查", line: "负责人：reviewer-a" });
  const dispose = installSubagentHoverModels({
    getRoutes: () => {
      routeReads += 1;
      return HOVER_ROUTES;
    },
    label: "模型：",
  });
  assert.equal(routeReads, 1);

  // Unrelated text mutation outside any HoverCard must not schedule a scan.
  const unrelatedText = document.createTextNode("streaming chunk");
  document.body.appendChild(unrelatedText);
  dom.notify([{ type: "characterData", target: unrelatedText, addedNodes: [] }]);
  await Promise.resolve();
  assert.equal(routeReads, 1);

  // Multiple mutations inside the HoverCard in the same turn batch into one scan.
  dom.notify([{ type: "characterData", target: dom.titleEl.childNodes[0], addedNodes: [] }]);
  dom.notify([{ type: "characterData", target: dom.titleEl.childNodes[0], addedNodes: [] }]);
  assert.equal(routeReads, 1, "observer scan must defer to microtask");
  await Promise.resolve();
  assert.equal(routeReads, 2, "two mutations in one turn must batch into one scan");

  // Disposing before the microtask runs cancels the pending scan.
  dom.notify([{ type: "characterData", target: dom.titleEl.childNodes[0], addedNodes: [] }]);
  dispose();
  await Promise.resolve();
  assert.equal(routeReads, 2);
});

test("hover row follows the toggle and teardown", async () => {
  const runtime = createRuntime();
  const dom = installHoverCardDom({ title: "代码审查", line: "负责人：reviewer-a" });
  client.apply(runtime.ctx);
  renderBridge(runtime);
  assert.ok(dom.card.querySelector("[data-rs-hover-model]"));

  const settingsPage = renderSlot(runtime, "settings.section");
  settingsPage.face.choose("subagentModel", false);
  await tick();
  assert.equal(dom.card.querySelector("[data-rs-hover-model]"), null);

  settingsPage.face.choose("subagentModel", true);
  await tick();
  renderBridge(runtime);
  assert.ok(dom.card.querySelector("[data-rs-hover-model]"));

  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(dom.card.querySelector("[data-rs-hover-model]"), null);
});

// ── WCAG ────────────────────────────────────────────────────────────────────
function hexToRgb(hex) {
  const value = hex.replace(/^#/, "");
  assert.match(value, /^[0-9a-f]{6}$/i, `invalid hex ${hex}`);
  return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16));
}
function linearize(channel) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
}
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}
function contrastRatio(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}
function concrete(tokens, name, scheme) {
  const value = tokens[name]?.[scheme];
  return value !== undefined && !value.startsWith("var(") ? value : null;
}
function pageBase(tokens, preset, scheme) {
  const value = concrete(tokens, "--dsw-alias-bg-base", scheme);
  if (value) return value;
  assert.equal(preset, "stock");
  return SHIPPED[scheme].page;
}
function codeBase(tokens, preset, scheme) {
  const value = concrete(tokens, "--dsw-alias-markdown-code-block", scheme);
  if (value) return value;
  assert.equal(preset, "stock");
  return SHIPPED[scheme].codeBlock;
}
function* surfaces(includeInk) {
  for (const light of LIGHT_IDS) {
    for (const dark of DARK_IDS) {
      if (!includeInk) {
        yield { light, dark, accent: "blue", ink: "soft" };
        continue;
      }
      for (const accent of ACCENT_IDS) for (const ink of INK_IDS) yield { light, dark, accent, ink };
    }
  }
}

test("contrast: 288 combinations clear body, bubble and plate floors", () => {
  for (const combo of surfaces(true)) {
    const tokens = buildTokenMap({ ...DEFAULTS, ...combo });
    for (const [scheme, preset] of [
      ["light", combo.light],
      ["dark", combo.dark],
    ]) {
      const background = pageBase(tokens, preset, scheme);
      for (const name of [...INK_TOKENS, "--dsw-alias-link", "--dsh-rs-quote-ink"]) {
        const ink = concrete(tokens, name, scheme);
        const ratio = contrastRatio(ink, background);
        assert.ok(ratio >= 4.5, `${name} on page (${JSON.stringify(combo)}/${scheme}) is ${ratio.toFixed(2)}`);
      }
      for (const plate of ["--dsw-specific-bubble", "--dsw-specific-bubble-highlight", "--dsh-rs-accent-wash"]) {
        const bg = concrete(tokens, plate, scheme);
        const primary = concrete(tokens, "--dsw-alias-label-primary", scheme);
        const ratio = contrastRatio(primary, bg);
        assert.ok(ratio >= 4.5, `primary on ${plate} (${JSON.stringify(combo)}/${scheme}) is ${ratio.toFixed(2)}`);
      }
      const inlineInk = concrete(tokens, "--dsh-rs-inline-ink", scheme);
      const inlinePlate = concrete(tokens, "--dsw-alias-markdown-inline-code", scheme);
      assert.ok(contrastRatio(inlineInk, inlinePlate) >= 4.5, `inline code (${JSON.stringify(combo)})`);
      const bannerInk = concrete(tokens, "--dsh-rs-banner-ink", scheme);
      const bannerPlate = concrete(tokens, "--dsw-alias-markdown-code-block-banner", scheme);
      assert.ok(contrastRatio(bannerInk, bannerPlate) >= 4.5, `banner (${JSON.stringify(combo)})`);
    }
  }
});

test("contrast: syntax colours clear 4.5:1 on every code surface", () => {
  for (const combo of surfaces(false)) {
    const tokens = buildTokenMap({ ...DEFAULTS, ...combo });
    for (const [scheme, preset] of [
      ["light", combo.light],
      ["dark", combo.dark],
    ]) {
      const background = codeBase(tokens, preset, scheme);
      for (const [name, value] of Object.entries(SYNTAX[scheme])) {
        if (value.startsWith("var(")) continue;
        const ratio = contrastRatio(value, background);
        assert.ok(ratio >= 4.5, `syntax ${name} on ${background} (${preset}/${scheme}) is ${ratio.toFixed(2)}`);
      }
    }
  }
});

test("contrast: structural lines clear 3:1 and dividers stay subordinate", () => {
  for (const combo of surfaces(false)) {
    for (const accent of ACCENT_IDS) {
      const tokens = buildTokenMap({ ...DEFAULTS, ...combo, accent });
      for (const [scheme, preset] of [
        ["light", combo.light],
        ["dark", combo.dark],
      ]) {
        const background = pageBase(tokens, preset, scheme);
        const accentRatio = contrastRatio(concrete(tokens, "--dsh-rs-accent", scheme), background);
        const ruleRatio = contrastRatio(concrete(tokens, "--dsh-rs-rule", scheme), background);
        const dividerRatio = contrastRatio(concrete(tokens, "--dsh-rs-divider", scheme), background);
        assert.ok(accentRatio >= 3, `accent (${accent}/${preset}/${scheme}) is ${accentRatio.toFixed(2)}`);
        assert.ok(ruleRatio >= 3, `rule (${preset}/${scheme}) is ${ruleRatio.toFixed(2)}`);
        assert.ok(dividerRatio >= 1.5 && dividerRatio < ruleRatio && dividerRatio < accentRatio);
      }
    }
  }
});

test("palette: swatches cover every option and accents are distinct", () => {
  assert.deepEqual(Object.keys(LIGHT_SWATCHES).sort(), [...LIGHT_IDS].sort());
  assert.deepEqual(Object.keys(DARK_SWATCHES).sort(), [...DARK_IDS].sort());
  assert.deepEqual(Object.keys(ACCENT_SWATCHES).sort(), [...ACCENT_IDS].sort());
  assert.equal(new Set(Object.values(ACCENT_SWATCHES)).size, ACCENT_IDS.length);
});

// ── Right-sidebar Settings & Plugins tabs ───────────────────────────────────
function createMockPluginRemote(initialState = {}) {
  const bundles = initialState.bundles ?? [
    {
      name: "dsh-ui-mod",
      version: "0.6.0",
      official: false,
      installed: true,
      enabled: true,
      removable: true,
      meta: { displayName: { zh: "阅读底色", en: "Reading surface" }, description: { zh: "柔和阅读底色", en: "Soft surface" } },
      rows: [
        { rowId: "row-rs", moduleName: "dsh-ui-mod", entryId: "entry-rs" },
      ],
    },
    {
      name: "@deepseek-ai/dsh-official-tool",
      version: "1.0.0",
      official: true,
      installed: false,
      enabled: false,
      removable: false,
      meta: { name: "Official Tool" },
      rows: [
        { rowId: "row-off", moduleName: "@deepseek-ai/dsh-official-tool", entryId: "entry-off" },
      ],
    },
  ];
  const plugins = initialState.plugins ?? [
    { entryId: "entry-rs", moduleName: "dsh-ui-mod", enabled: true, fiberPhase: "active" },
    { entryId: "entry-off", moduleName: "@deepseek-ai/dsh-official-tool", enabled: false, fiberPhase: null, readOnlyReason: "management-required" },
  ];
  const calls = {
    setBundleEnabled: [],
    setPluginEnabled: [],
    removeBundle: [],
  };

  return {
    calls,
    remote: {
      pluginInventory: {
        list: async () => ({
          ok: true,
          value: { managementAvailable: initialState.managementAvailable ?? true, entries: plugins },
        }),
      },
      pluginManager: {
        listBundles: async () => ({ ok: true, value: bundles.map((b) => ({ ...b })) }),
        listPlugins: async () => ({ ok: true, value: plugins.map((p) => ({ ...p })) }),
        setBundleEnabled: async (name, enabled) => {
          calls.setBundleEnabled.push([name, enabled]);
          const target = bundles.find((b) => b.name === name);
          if (target) target.enabled = enabled;
          return { ok: true, value: { changed: true, application: initialState.application ?? "applied" } };
        },
        setPluginEnabled: async (entryId, enabled) => {
          calls.setPluginEnabled.push([entryId, enabled]);
          const target = plugins.find((p) => p.entryId === entryId);
          if (target) target.enabled = enabled;
          return { ok: true, value: { changed: true, application: "applied" } };
        },
        removeBundle: async (name) => {
          calls.removeBundle.push(name);
          const idx = bundles.findIndex((b) => b.name === name);
          if (idx >= 0) bundles.splice(idx, 1);
          return { ok: true, value: { changed: true, application: "applied" } };
        },
      },
    },
  };
}

test("sidebar tabs: boots cleanly without sidebarRightTabs (regression guard)", () => {
  const runtime = boot();
  assert.equal(runtime.sidebarTabs.size, 0);
  assert.equal(runtime.keyedSlots.size, 0);
  assert.deepEqual(Object.keys(runtime.slots).sort(), [
    "conversation.input.right",
    "conversation.session.panel.section",
    "settings.general.item",
    "settings.section",
  ]);
});

test("sidebar tabs: registers both tabs, guides and cleans up on teardown without sharing root store", () => {
  const { remote } = createMockPluginRemote();
  const runtime = boot({}, { sidebarRightTabs: true, remote });

  assert.deepEqual([...runtime.sidebarTabs.keys()].sort(), [
    "dsh-ui-mod:plugins",
    "dsh-ui-mod:settings",
  ]);
  const settingsTab = runtime.sidebarTabs.get("dsh-ui-mod:settings");
  const pluginsTab = runtime.sidebarTabs.get("dsh-ui-mod:plugins");
  assert.equal(settingsTab.kind, "reading-surface-settings");
  assert.equal(settingsTab.priority, "extension");
  assert.equal(settingsTab.guide[0].order, 80);
  assert.equal(pluginsTab.kind, "reading-surface-plugins");
  assert.equal(pluginsTab.priority, "extension");
  assert.equal(pluginsTab.guide[0].order, 81);

  const settingsSlot = runtime.keyedSlots.get("sidebar.right.pane.tab:dsh-ui-mod:settings");
  const pluginsSlot = runtime.keyedSlots.get("sidebar.right.pane.tab:dsh-ui-mod:plugins");
  assert.ok(settingsSlot && pluginsSlot);
  assert.equal(settingsSlot.options.store, undefined, "session-scope sidebar tab must never share root store");
  assert.equal(pluginsSlot.options.store, undefined, "session-scope sidebar tab must never share root store");
  assert.deepEqual([...runtime.handleScopes.values()], ["root"]);

  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.sidebarTabs.size, 0);
  assert.equal(runtime.keyedSlots.size, 0);
});

test("sidebar settings tab: orders sections, switches active section and forwards close to renderFactorySlot", () => {
  const hookRuntime = createHookRuntime();
  const hookedClient = materialize(registered, hookRuntime.reactHooks);
  const runtime = createRuntime(
    {},
    {
      sidebarRightTabs: true,
      settingsSections: [
        { options: { id: "dsh-ui-mod", order: 17, label: () => "阅读底色" }, module: "dsh-ui-mod" },
        { options: { id: "general", order: 1, label: "常规" } },
        { options: { id: "models", order: 10, label: () => "模型" } },
      ],
    },
  );
  hookedClient.apply(runtime.ctx);

  const entry = runtime.keyedSlots.get("sidebar.right.pane.tab:dsh-ui-mod:settings");
  const face = entry.options.inject();
  const factoryCalls = [];
  let closedCount = 0;

  const mounted = hookRuntime.mount(entry.Component, () => ({
    t: translate,
    ...face,
    tabActions: { close: () => { closedCount += 1; } },
    renderFactorySlot: (name, props) => {
      factoryCalls.push({ name, props });
      return { type: "div", props: { "data-factory-view": props.id }, children: [`view:${props.id}`] };
    },
  }));

  const html1 = mounted.html;
  const idxGeneral = html1.indexOf('data-rs-section-id="general"');
  const idxModels = html1.indexOf('data-rs-section-id="models"');
  const idxReading = html1.indexOf('data-rs-section-id="dsh-ui-mod"');
  assert.ok(idxGeneral >= 0 && idxModels > idxGeneral && idxReading > idxModels, "sections must sort ascending by order");
  assert.equal(factoryCalls.at(-1).name, "settings.section.view");
  assert.equal(factoryCalls.at(-1).props.id, "general");

  // Switch to the models section.
  const modelsBtn = findElement(mounted.tree, (node) => node.props?.["data-rs-section-id"] === "models");
  assert.ok(modelsBtn);
  modelsBtn.props.onClick();
  assert.equal(factoryCalls.at(-1).props.id, "models");
  assert.ok(mounted.html.includes("view:models"));

  // Invoke close callback passed into settings.section.view.
  factoryCalls.at(-1).props.close();
  assert.equal(closedCount, 1);
  mounted.unmount();
});

test("sidebar plugins tab: loads, filters, toggles bundle/row, confirms removal and opens inline settings", async () => {
  const hookRuntime = createHookRuntime();
  const hookedClient = materialize(registered, hookRuntime.reactHooks);
  const mock = createMockPluginRemote({ application: "restart-required" });
  let fullListOpened = 0;

  const runtime = createRuntime(
    {},
    {
      sidebarRightTabs: true,
      remote: mock.remote,
      pluginNavigation: { openList: () => { fullListOpened += 1; } },
      settingsSections: [
        { options: { id: "dsh-ui-mod", order: 17, label: () => "阅读底色" }, module: "dsh-ui-mod" },
      ],
    },
  );
  hookedClient.apply(runtime.ctx);

  const entry = runtime.keyedSlots.get("sidebar.right.pane.tab:dsh-ui-mod:plugins");
  const face = entry.options.inject();
  const factoryCalls = [];

  const mounted = hookRuntime.mount(entry.Component, () => ({
    t: translate,
    ...face,
    renderFactorySlot: (name, props) => {
      factoryCalls.push({ name, props });
      return { type: "div", props: { "data-inline-settings": props.id }, children: [`inline:${props.id}`] };
    },
  }));

  await tick();
  await tick();

  // Default filter is "installed": third-party installed bundle visible, uninstalled official hidden.
  assert.ok(mounted.html.includes("阅读底色"));
  assert.ok(!mounted.html.includes("Official Tool"));

  // Switch to "all" filter: both bundles visible.
  const allFilterBtn = findElement(mounted.tree, (node) => node.props?.["data-rs-filter"] === "all");
  assert.ok(allFilterBtn);
  allFilterBtn.props.onClick();
  assert.ok(mounted.html.includes("Official Tool"));

  // Search narrows list.
  const searchInput = findElement(mounted.tree, (node) => node.type === "input");
  assert.ok(searchInput);
  searchInput.props.onChange({ target: { value: "ui-mod" } });
  assert.ok(mounted.html.includes("阅读底色"));
  assert.ok(!mounted.html.includes("Official Tool"));
  searchInput.props.onChange({ target: { value: "" } });

  // Open full management page button calls pluginNavigation.openList.
  const openFullBtn = findElement(mounted.tree, (node) => node.props?.["data-rs-action"] === "open-full");
  assert.ok(openFullBtn);
  openFullBtn.props.onClick();
  assert.equal(fullListOpened, 1);

  // Toggle bundle switch -> calls setBundleEnabled and shows restart banner.
  const toggleBundleBtn = findElement(
    mounted.tree,
    (node) => node.props?.["data-rs-toggle-bundle"] === "dsh-ui-mod",
  );
  assert.ok(toggleBundleBtn);
  toggleBundleBtn.props.onClick();
  await tick();
  await tick();
  assert.deepEqual(mock.calls.setBundleEnabled, [["dsh-ui-mod", false]]);
  assert.ok(mounted.html.includes(zhSettings["sidebar.plugins.restartRequired"]));

  // Expand details, toggle row switch -> calls setPluginEnabled.
  const expandBtn = findElement(
    mounted.tree,
    (node) => node.props?.["data-rs-expand-bundle"] === "dsh-ui-mod",
  );
  assert.ok(expandBtn);
  expandBtn.props.onClick();

  const toggleRowBtn = findElement(mounted.tree, (node) => node.props?.["data-rs-toggle-row"] === "entry-rs");
  assert.ok(toggleRowBtn);
  toggleRowBtn.props.onClick();
  await tick();
  await tick();
  assert.deepEqual(mock.calls.setPluginEnabled, [["entry-rs", false]]);

  // Open inline settings -> renders settings.section.view and closes back to list.
  const openSettingsBtn = findElement(
    mounted.tree,
    (node) => node.props?.["data-rs-open-settings"] === "dsh-ui-mod",
  );
  assert.ok(openSettingsBtn);
  openSettingsBtn.props.onClick();
  assert.equal(factoryCalls.at(-1).name, "settings.section.view");
  assert.equal(factoryCalls.at(-1).props.id, "dsh-ui-mod");
  assert.ok(mounted.html.includes("inline:dsh-ui-mod"));

  const backBtn = findElement(mounted.tree, (node) => node.props?.["data-rs-action"] === "back-to-plugins");
  assert.ok(backBtn);
  backBtn.props.onClick();
  assert.ok(mounted.html.includes('data-rs-sidebar-tab="plugins"'));

  // Two-step uninstall confirmation -> calls removeBundle only after confirming.
  const removeBtn = findElement(
    mounted.tree,
    (node) => node.props?.["data-rs-remove-bundle"] === "dsh-ui-mod",
  );
  assert.ok(removeBtn);
  removeBtn.props.onClick();
  assert.equal(mock.calls.removeBundle.length, 0);

  const confirmBtn = findElement(
    mounted.tree,
    (node) => node.props?.["data-rs-confirm-remove"] === "dsh-ui-mod",
  );
  assert.ok(confirmBtn);
  confirmBtn.props.onClick();
  await tick();
  await tick();
  assert.deepEqual(mock.calls.removeBundle, ["dsh-ui-mod"]);

  mounted.unmount();
});
