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
  installSidebarNavDom,
  installStepAccordionDom,
  installWorkspaceGroupsDom,
  installWorkspaceOverflowDom,
  loadClient,
  materialize,
  renderSlot,
} from "./harness.mjs";
import { installSubagentHoverModels } from "../src/hover-models.ts";
import { installStepAutoAccordion } from "../src/step-accordion.ts";
import { installWorkspaceSessionAutoExpand } from "../src/workspace-scroll.ts";
import { installWorkspaceGroups } from "../src/workspace-groups.ts";
import {
  installSidebarPanelHider,
  parseHiddenSidebarPanels,
  toggleHiddenSidebarPanel,
} from "../src/sidebar-cleanup.ts";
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
  normalizeWorkspaceGroupsData,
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

test("registers seven slots without sharing a store across scopes", () => {
  const runtime = boot();
  assert.deepEqual(Object.keys(runtime.slots).sort(), [
    "conversation.input.model.label",
    "conversation.input.right",
    "conversation.session.panel.section",
    "settings.general.item",
    "settings.launcher",
    "settings.section",
    "sidebar.session.action",
  ]);
  const modelLabel = runtime.slots["conversation.input.model.label"].options;
  const input = runtime.slots["conversation.input.right"].options;
  const panel = runtime.slots["conversation.session.panel.section"].options;
  const launcher = runtime.slots["settings.launcher"].options;
  const newSessionAction = runtime.slots["sidebar.session.action"].options;
  assert.equal(input.order, 100);
  assert.equal(panel.order, 205);
  assert.equal(launcher.priority, -10);
  assert.equal(newSessionAction.id, "dsh-ui-mod");
  assert.equal(modelLabel.store, undefined);
  assert.equal(input.store, undefined);
  assert.equal(panel.store, undefined);
  assert.equal(launcher.store, undefined);
  assert.equal(newSessionAction.store, undefined);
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

test("fine-tune page has seventeen fields, four groups, reset and preview", () => {
  assert.equal(FIELD_NAMES.length, 17);
  const { html } = renderSlot(boot(), "settings.section");
  // `workspaceGroupsData` is controller-owned state, not a settings row.
  const rendered = FIELD_NAMES.filter((field) => field !== "workspaceGroupsData");
  assert.equal(rendered.length, 16);
  for (const field of rendered) assert.ok(html.includes(`>${field}<`), `missing ${field}`);
  const appearance = html.indexOf(">group.appearance<");
  const reading = html.indexOf(">group.reading<");
  const enhancement = html.indexOf(">group.enhancement<");
  const sidebar = html.indexOf(">group.sidebar<");
  assert.ok(appearance >= 0 && reading > appearance && enhancement > reading && sidebar > enhancement);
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
  assert.equal(runtime.attributes.get("data-rs-ws-scroll"), "on");
  assert.equal(runtime.attributes.get("data-rs-hide-new-session"), "on");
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
  assert.equal(runtime.attributes.get("data-rs-ws-scroll"), "on");
  assert.equal(runtime.attributes.get("data-rs-hide-new-session"), "on");
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.styles.length, 0);
  assert.ok(!runtime.attributes.has("data-rs-reasoning-scroll"));
  assert.ok(!runtime.attributes.has("data-rs-composer-height"));
  assert.ok(!runtime.attributes.has("data-rs-ws-scroll"));
  assert.ok(!runtime.attributes.has("data-rs-hide-new-session"));
  assert.equal(runtime.slots["settings.launcher"], undefined);
  assert.equal(runtime.slots["sidebar.session.action"], undefined);
  assert.equal(runtime.slots["conversation.input.model.label"], undefined);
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

test("bundle patch lists all fifteen fields with the shared defaults", () => {
  const patch = fs.readFileSync(path.join(BUNDLE, "cordis.patch.yml"), "utf8");
  const values = {};
  for (const line of patch.slice(patch.indexOf("config:")).split("\n")) {
    const match = line.match(/^\s+([a-zA-Z]+):\s*(.+?)\s*$/);
    if (!match || !FIELD_NAMES.includes(match[1])) continue;
    const raw = match[2];
    const unquoted =
      (raw.startsWith("'") && raw.endsWith("'")) || (raw.startsWith('"') && raw.endsWith('"'))
        ? raw.slice(1, -1)
        : raw;
    values[match[1]] = unquoted === "true" ? true : unquoted === "false" ? false : unquoted;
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
      } else if (allowed === "string") {
        // Only the panel list renders a per-item "hidden" badge; the group data
        // field is internal state, so a description is all it needs.
        if (field === "hiddenSidebarPanels") {
          assert.ok(`${field}.hidden` in locale, `missing ${field}.hidden`);
        }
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
  assert.equal(zh.meta.title, "UI 修改");
  assert.equal(zh.settings.title, "UI 修改");
  assert.equal(en.meta.title, "UI Mod");
  assert.equal(en.settings.title, "UI Mod");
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
  assert.match(css, /\.rs-model-label \{[\s\S]{0,200}display: inline-flex/);
  assert.match(css, /\.rs-model-provider \{[\s\S]{0,200}--dsw-alias-label-tertiary/);
  assert.match(css, /\.rs-model-sep \{[\s\S]{0,200}opacity: 0\.55/);
  assert.match(css, /\.rs-model-name \{[\s\S]{0,200}text-overflow: ellipsis/);
  assert.match(css, /\.rs-model-badge \{[\s\S]{0,300}border-radius: 999px/);
  assert.match(css, /\.rs-model-menu \{[\s\S]{0,300}flex-direction: column/);
  assert.match(css, /\.rs-model-menu-name \{[\s\S]{0,200}font-size: 12\.5px/);
  assert.match(css, /\.rs-model-menu-provider \{[\s\S]{0,200}font-size: 11px/);
  assert.match(css, /button:has\(\[data-rs-model-placement="menu"\]\) \{[\s\S]{0,200}min-height: 44px/);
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

// ── Right-sidebar Settings tab ──────────────────────────────────────────────
test("sidebar tab: boots cleanly without sidebarRightTabs (regression guard)", () => {
  const runtime = boot();
  assert.equal(runtime.sidebarTabs.size, 0);
  assert.equal(runtime.keyedSlots.size, 0);
  assert.deepEqual(Object.keys(runtime.slots).sort(), [
    "conversation.input.model.label",
    "conversation.input.right",
    "conversation.session.panel.section",
    "settings.general.item",
    "settings.launcher",
    "settings.section",
    "sidebar.session.action",
  ]);
});

test("sidebar tab: registers settings tab and guide, cleans up on teardown without sharing root store", () => {
  const runtime = boot({}, { sidebarRightTabs: true });

  assert.deepEqual([...runtime.sidebarTabs.keys()], ["dsh-ui-mod:settings"]);
  const settingsTab = runtime.sidebarTabs.get("dsh-ui-mod:settings");
  assert.equal(settingsTab.kind, "reading-surface-settings");
  assert.equal(settingsTab.priority, "extension");
  assert.equal(settingsTab.guide[0].order, 80);

  const settingsSlot = runtime.keyedSlots.get("sidebar.right.pane.tab:dsh-ui-mod:settings");
  assert.ok(settingsSlot);
  assert.equal(settingsSlot.options.store, undefined, "session-scope sidebar tab must never share root store");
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
        { options: { id: "dsh-ui-mod", order: 17, label: () => "UI 修改" } },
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

// ── Workspace session left-side scroll ──────────────────────────────────────
test("workspaceSessionScroll toggles data-rs-ws-scroll attribute and clears on teardown", async () => {
  const runtime = boot();
  assert.equal(runtime.attributes.get("data-rs-ws-scroll"), "on");

  const { face } = renderSlot(runtime, "settings.section");
  face.choose("workspaceSessionScroll", false);
  await tick();
  assert.equal(runtime.settings.workspaceSessionScroll, false);
  assert.ok(!runtime.attributes.has("data-rs-ws-scroll"));

  face.choose("workspaceSessionScroll", true);
  await tick();
  assert.equal(runtime.settings.workspaceSessionScroll, true);
  assert.equal(runtime.attributes.get("data-rs-ws-scroll"), "on");

  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.ok(!runtime.attributes.has("data-rs-ws-scroll"));

  // Booting with workspaceSessionScroll disabled must not set the attribute.
  const disabledRuntime = boot({ workspaceSessionScroll: false });
  assert.ok(!disabledRuntime.attributes.has("data-rs-ws-scroll"));
});

test("workspace session scroll CSS uses stable data attributes, overflow-y hidden, sticky header and left-gutter rail", () => {
  const css = boot().styles[0].textContent;
  assert.ok(!/(^|[;{]\s*)scrollbar-width\s*:/m.test(css), "bare scrollbar-width found");
  assert.ok(!/(^|[;{]\s*)scrollbar-color\s*:/m.test(css), "bare scrollbar-color found");
  assert.ok(!css.includes("_groupSection_"), "must not depend on CSS Module hash class _groupSection_");
  assert.ok(!css.includes("direction: rtl"), "must not use direction: rtl workaround");

  assert.match(
    css,
    /html\[data-rs-ws-scroll="on"\] button\[data-row-key\^="overflow:"\]:not\(\[data-rs-ws-overflow-visible="true"\]\) \{\s*display: none !important;/,
  );
  assert.match(
    css,
    /html\[data-rs-ws-scroll="on"\] \[data-rs-ws-group="scrollable"\] \{[\s\S]{0,200}position: relative;[\s\S]{0,200}overflow-x: hidden;[\s\S]{0,200}overflow-y: hidden;/,
  );
  assert.match(
    css,
    /html\[data-rs-ws-scroll="on"\] \[data-rs-ws-group="scrollable"\] > \[data-rs-ws-header="true"\] \{[\s\S]{0,240}position: sticky;[\s\S]{0,240}top: 0;[\s\S]{0,240}z-index: 3;[\s\S]{0,240}display: block;/,
  );
  assert.match(
    css,
    /html\[data-rs-ws-scroll="on"\] \[data-rs-ws-group="scrollable"\] > \[data-row-key\^="session:"\],\nhtml\[data-rs-ws-scroll="on"\] \[data-rs-ws-group="scrollable"\] > :not\(\[data-rs-ws-group\]\):not\(\[role="group"\]\) > \[data-row-key\^="session:"\] \{[\s\S]{0,240}margin-inline-start: calc\(var\(--dsh-workspace-indent, 0px\) \+ 16px\);[\s\S]{0,240}padding-inline-start: 4px;/,
  );
  assert.match(
    css,
    /html\[data-rs-ws-scroll="on"\] \[data-rs-ws-group="scrollable"\] > \.rs-ws-rail \{[\s\S]{0,300}left: calc\(var\(--dsh-workspace-indent, 0px\) \+ 4px\);[\s\S]{0,300}width: 14px;[\s\S]{0,300}cursor: default;[\s\S]{0,300}background: transparent !important;/,
  );
  assert.match(
    css,
    /html\[data-rs-ws-scroll="on"\] \[data-rs-ws-group="scrollable"\] > \.rs-ws-rail::before \{[\s\S]{0,300}left: 9px;[\s\S]{0,300}width: 2px;[\s\S]{0,300}opacity: 0;/,
  );
  assert.match(
    css,
    /html\[data-rs-ws-scroll="on"\] \[data-rs-ws-group="scrollable"\] > \.rs-ws-rail > \.rs-ws-thumb \{[\s\S]{0,300}left: 9px;[\s\S]{0,300}width: 2px;[\s\S]{0,300}opacity: 0;/,
  );
  assert.match(
    css,
    /\.rs-ws-rail\[data-rs-ws-active="true"\] > \.rs-ws-thumb[\s\S]{0,200}opacity: 1;/,
  );
  assert.match(
    css,
    /html\[data-rs-ws-scroll="on"\] \[data-rs-ws-group="scrollable"\]:hover > \.rs-ws-rail::before,\nhtml\[data-rs-ws-scroll="on"\] \[data-rs-ws-group="scrollable"\]:hover > \.rs-ws-rail > \.rs-ws-thumb \{\s*opacity: 0\.45;/,
  );
  assert.match(
    css,
    /\.rs-ws-rail\[data-rs-ws-proximity="true"\]::before/,
  );
  assert.match(
    css,
    /\.rs-ws-rail\[data-rs-ws-proximity="true"\] > \.rs-ws-thumb/,
  );
  assert.match(
    css,
    /\.rs-ws-rail:hover::before,[\s\S]{0,200}\.rs-ws-rail\[data-rs-ws-proximity="true"\]::before,[\s\S]{0,200}\.rs-ws-rail\[data-rs-ws-dragging="true"\]::before,[\s\S]{0,200}\.rs-ws-rail:hover > \.rs-ws-thumb,[\s\S]{0,200}\.rs-ws-rail\[data-rs-ws-proximity="true"\] > \.rs-ws-thumb,[\s\S]{0,200}\.rs-ws-rail\[data-rs-ws-dragging="true"\] > \.rs-ws-thumb \{\s*left: 8\.5px;\s*width: 3px;/,
  );
  assert.match(
    css,
    /\.rs-ws-rail:hover > \.rs-ws-thumb \{\s*cursor: grab;/,
  );
  assert.match(
    css,
    /\.rs-ws-rail\[data-rs-ws-dragging="true"\] > \.rs-ws-thumb \{\s*cursor: grabbing;[\s\S]{0,200}background:/,
  );
  assert.doesNotMatch(
    css,
    /\.rs-ws-rail:hover,\s*[\s\S]{0,80}\.rs-ws-rail\[data-rs-ws-dragging="true"\]\s*\{\s*background:/,
  );
});

test("workspace session auto-expand clicks collapsed overflow buttons until expanded and ignores expanded ones", async () => {
  let remaining = 3;
  const dom = installWorkspaceOverflowDom([
    {
      rowKey: "overflow:ws-1",
      expanded: "false",
      onClick(btn) {
        remaining -= 1;
        if (remaining <= 0) {
          btn.setAttribute("aria-expanded", "true");
        }
      },
    },
    { rowKey: "overflow:ws-2", expanded: "true" },
    { rowKey: "session:normal-row", expanded: "false" },
  ]);

  const [collapsedBtn, expandedBtn, normalBtn] = dom.buttons;
  const dispose = installWorkspaceSessionAutoExpand();

  // Initial pass clicks once; button still has remaining=2 and aria-expanded="false".
  assert.equal(collapsedBtn.clickCount, 1);
  assert.equal(expandedBtn.clickCount, 0);
  assert.equal(normalBtn.clickCount, 0);

  // Subsequent DOM updates click until aria-expanded becomes "true".
  dom.notify([{ type: "childList", target: dom.body, addedNodes: [], removedNodes: [] }]);
  await Promise.resolve();
  assert.equal(collapsedBtn.clickCount, 2);

  dom.notify([{ type: "childList", target: dom.body, addedNodes: [], removedNodes: [] }]);
  await Promise.resolve();
  assert.equal(collapsedBtn.clickCount, 3);
  assert.equal(collapsedBtn.getAttribute("aria-expanded"), "true");

  // Once expanded, further mutations do not click it again.
  dom.notify([{ type: "attributes", target: collapsedBtn, attributeName: "aria-expanded" }]);
  await Promise.resolve();
  assert.equal(collapsedBtn.clickCount, 3);
  assert.equal(expandedBtn.clickCount, 0);
  assert.equal(normalBtn.clickCount, 0);

  dispose();
});

test("workspace session auto-expand enforces per-group click cap and stops after dispose", async () => {
  const dom = installWorkspaceOverflowDom([
    { rowKey: "overflow:stuck", expanded: "false" },
  ]);
  const [stuckBtn] = dom.buttons;
  const dispose = installWorkspaceSessionAutoExpand();

  // Drive far more than MAX_CLICKS_PER_GROUP (30) mutations; clicks must cap at 30.
  for (let i = 0; i < 45; i += 1) {
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [], removedNodes: [] }]);
    await Promise.resolve();
  }
  assert.equal(stuckBtn.clickCount, 30, "per-group click cap must prevent infinite loops");

  // Once the button expands and later collapses again, the counter resets.
  stuckBtn.setAttribute("aria-expanded", "true");
  dom.notify([{ type: "attributes", target: stuckBtn, attributeName: "aria-expanded" }]);
  await Promise.resolve();

  stuckBtn.setAttribute("aria-expanded", "false");
  dom.notify([{ type: "attributes", target: stuckBtn, attributeName: "aria-expanded" }]);
  await Promise.resolve();
  assert.equal(stuckBtn.clickCount, 31, "counter must reset after the group expands");

  // Pending microtask and later mutations are ignored after dispose().
  dom.notify([{ type: "attributes", target: stuckBtn, attributeName: "aria-expanded" }]);
  dispose();
  await Promise.resolve();
  assert.equal(stuckBtn.clickCount, 31);

  dom.notify([{ type: "childList", target: dom.body, addedNodes: [], removedNodes: [] }]);
  await Promise.resolve();
  assert.equal(stuckBtn.clickCount, 31);
  assert.equal(dom.observers[0].disconnected, true);
});

test("workspace overflow escape hatch appears at the click cap and clears on expand and dispose", async () => {
  const dom = installWorkspaceOverflowDom([{ rowKey: "overflow:escape", expanded: "false" }]);
  const [btn] = dom.buttons;
  const dispose = installWorkspaceSessionAutoExpand();

  const drive = async (rounds) => {
    for (let i = 0; i < rounds; i += 1) {
      dom.notify([{ type: "childList", target: dom.body, addedNodes: [], removedNodes: [] }]);
      await Promise.resolve();
    }
  };

  // Under the cap the button stays auto-hidden: no escape-hatch mark yet.
  assert.equal(btn.getAttribute("data-rs-ws-overflow-visible"), null);

  // Reaching MAX_CLICKS_PER_GROUP while still collapsed must expose the button.
  await drive(35);
  assert.equal(btn.clickCount, 30, "per-group click cap must still hold");
  assert.equal(
    btn.getAttribute("data-rs-ws-overflow-visible"),
    "true",
    "a still-collapsed capped button must get the manual escape hatch",
  );

  // Expanding the group removes the mark again.
  btn.setAttribute("aria-expanded", "true");
  dom.notify([{ type: "attributes", target: btn, attributeName: "aria-expanded" }]);
  await Promise.resolve();
  assert.equal(btn.getAttribute("data-rs-ws-overflow-visible"), null);

  // Collapse again, hit the cap again, then verify dispose() clears the mark.
  btn.setAttribute("aria-expanded", "false");
  dom.notify([{ type: "attributes", target: btn, attributeName: "aria-expanded" }]);
  await Promise.resolve();
  await drive(35);
  assert.equal(btn.getAttribute("data-rs-ws-overflow-visible"), "true");

  dispose();
  assert.equal(btn.getAttribute("data-rs-ws-overflow-visible"), null, "dispose() must clear escape-hatch marks");
});

test("workspace left-gutter rail only mounts for groups with > 8 sessions and leaves <= 8 untouched", () => {
  const dom = installWorkspaceOverflowDom();
  const small = dom.addWorkspaceGroup({ workspaceKey: "workspace:small", sessionCount: 8 });
  const large = dom.addWorkspaceGroup({ workspaceKey: "workspace:large", sessionCount: 10 });

  const dispose = installWorkspaceSessionAutoExpand();

  // <= 8 sessions: completely untouched.
  assert.equal(small.groupEl.getAttribute("data-rs-ws-group"), null);
  assert.equal(small.groupEl.style.maxHeight, undefined);
  assert.equal(small.groupEl.querySelector("[data-rs-ws-rail]"), null);

  // > 8 sessions: marked scrollable, capped to header (34) + 8 * 34 = 306px, rail below header.
  assert.equal(large.groupEl.getAttribute("data-rs-ws-group"), "scrollable");
  assert.equal(large.groupEl.style.maxHeight, "306px");
  const rail = large.groupEl.querySelector("[data-rs-ws-rail]");
  const thumb = large.groupEl.querySelector("[data-rs-ws-thumb]");
  assert.ok(rail, "left-gutter rail must mount on groups with > 8 sessions");
  assert.ok(thumb, "rail must contain a thumb element");
  assert.equal(rail.style.top, "40px", "rail must start below the workspace header row with 6px top inset");
  assert.equal(rail.style.height, "260px", "rail height must be visible session rows minus 12px vertical inset");
  assert.equal(thumb.style.transform, "translateY(0px)");

  dispose();
});

test("workspace left-gutter rail captures wheel only on rail, never on session rows, and cleans up on dispose", () => {
  const dom = installWorkspaceOverflowDom();
  const { groupEl, sessions } = dom.addWorkspaceGroup({ workspaceKey: "workspace:many", sessionCount: 12 });
  let outerWheelCount = 0;
  dom.body.addEventListener("wheel", () => {
    outerWheelCount += 1;
  });

  const dispose = installWorkspaceSessionAutoExpand();
  const rail = groupEl.querySelector("[data-rs-ws-rail]");
  const thumb = groupEl.querySelector("[data-rs-ws-thumb]");
  assert.ok(rail && thumb);

  // Wheel over a session row must NOT be intercepted and must bubble to the outer sidebar.
  const rowEvent = sessions[0].dispatchEvent({ type: "wheel", deltaY: 68 });
  assert.equal(rowEvent.defaultPrevented, false, "wheel on session row must not be prevented");
  assert.equal(groupEl.scrollTop, 0, "wheel on session row must not scroll workspace group");
  assert.equal(outerWheelCount, 1, "wheel on session row must reach outer sidebar");

  // Wheel over the left-gutter rail must preventDefault, stopPropagation, mark active, and scroll the group.
  assert.equal(rail.getAttribute("data-rs-ws-active"), null);
  const railEvent = rail.dispatchEvent({ type: "wheel", deltaY: 85 });
  assert.equal(railEvent.defaultPrevented, true, "wheel on rail must call preventDefault()");
  assert.equal(railEvent.propagationStopped, true, "wheel on rail must stopPropagation()");
  assert.equal(groupEl.scrollTop, 85);
  assert.equal(outerWheelCount, 1, "wheel on rail must not bubble to outer sidebar");
  assert.equal(rail.getAttribute("data-rs-ws-active"), "true", "wheel on rail must activate fade-in state");
  assert.equal(rail.style.top, "125px", "rail top must track sessionsTop + scrollTop + 6px inset");
  assert.notEqual(thumb.style.transform, "translateY(0px)", "thumb transform must advance with scrollTop");

  // Disposing must remove rail, clear data-rs-ws-active/group and maxHeight, and reset scrollTop.
  dispose();
  assert.equal(rail.getAttribute("data-rs-ws-active"), null);
  assert.equal(groupEl.querySelector("[data-rs-ws-rail]"), null);
  assert.equal(groupEl.getAttribute("data-rs-ws-group"), null);
  assert.equal(groupEl.style.maxHeight, "");
  assert.equal(groupEl.scrollTop, 0);
});

test("workspace left-gutter proximity band (0..44px) toggles data-rs-ws-proximity on the rail", () => {
  const dom = installWorkspaceOverflowDom();
  const { groupEl } = dom.addWorkspaceGroup({ workspaceKey: "workspace:proximity", sessionCount: 12 });
  const dispose = installWorkspaceSessionAutoExpand();
  const rail = groupEl.querySelector("[data-rs-ws-rail]");
  assert.ok(rail);

  // Group starts at x=200; the 14px rail covers 204..218, sessions span 134..400.
  groupEl.getBoundingClientRect = () => ({ top: 100, left: 200, width: 300, height: 306, bottom: 406 });
  rail.getBoundingClientRect = () => ({ top: 140, left: 204, width: 14, height: 260, bottom: 400 });

  assert.equal(rail.getAttribute("data-rs-ws-proximity"), null);
  groupEl.dispatchEvent({ type: "pointermove", clientX: 202, clientY: 200 });
  assert.equal(
    rail.getAttribute("data-rs-ws-proximity"),
    "true",
    "pointermove in 0..4px (left of shifted rail) must anchor to groupLeft and wake the rail",
  );
  groupEl.dispatchEvent({ type: "pointermove", clientX: 214, clientY: 200 });
  assert.equal(rail.getAttribute("data-rs-ws-proximity"), "true", "pointermove inside 0..44px must wake the rail");

  // The band is inclusive at 44px from groupLeft and stops immediately after it.
  groupEl.dispatchEvent({ type: "pointermove", clientX: 244, clientY: 200 });
  assert.equal(rail.getAttribute("data-rs-ws-proximity"), "true", "dx=44 must stay inside the proximity band");
  groupEl.dispatchEvent({ type: "pointermove", clientX: 245, clientY: 200 });
  assert.equal(rail.getAttribute("data-rs-ws-proximity"), null, "dx=45 must clear proximity");
  groupEl.dispatchEvent({ type: "pointermove", clientX: 214, clientY: 200 });
  groupEl.dispatchEvent({ type: "pointermove", clientX: 199, clientY: 200 });
  assert.equal(rail.getAttribute("data-rs-ws-proximity"), null, "left of the gutter must clear proximity");

  // The sticky workspace header row (above the rail) never wakes the rail.
  groupEl.dispatchEvent({ type: "pointermove", clientX: 214, clientY: 200 });
  groupEl.dispatchEvent({ type: "pointermove", clientX: 214, clientY: 120 });
  assert.equal(rail.getAttribute("data-rs-ws-proximity"), null, "header row Y must not wake proximity");

  // Missing/non-numeric coordinates are not a hit.
  groupEl.dispatchEvent({ type: "pointermove", clientX: 214, clientY: 200 });
  groupEl.dispatchEvent({ type: "pointermove", clientX: Number.NaN, clientY: 200 });
  assert.equal(rail.getAttribute("data-rs-ws-proximity"), null, "NaN clientX must not wake proximity");

  groupEl.dispatchEvent({ type: "pointermove", clientX: 214, clientY: 200 });
  groupEl.dispatchEvent({ type: "pointerleave" });
  assert.equal(rail.getAttribute("data-rs-ws-proximity"), null, "pointerleave must clear proximity");

  // Indent shifts gutterLeft by --dsh-workspace-indent even without a laid-out rail.
  const previousGetComputedStyle = globalThis.getComputedStyle;
  globalThis.getComputedStyle = () => ({
    getPropertyValue: (name) => (name === "--dsh-workspace-indent" ? "18px" : ""),
  });
  rail.getBoundingClientRect = () => ({ top: 0, left: 0, width: 0, height: 0, bottom: 0 });
  try {
    groupEl.dispatchEvent({ type: "pointermove", clientX: 226, clientY: 200 });
    assert.equal(
      rail.getAttribute("data-rs-ws-proximity"),
      "true",
      "must anchor to groupRect.left + parsed indent (200 + 18 = 218, dx = 8)",
    );
    groupEl.dispatchEvent({ type: "pointermove", clientX: 262, clientY: 200 });
    assert.equal(rail.getAttribute("data-rs-ws-proximity"), "true", "fallback band must include gutterLeft + 44");
    groupEl.dispatchEvent({ type: "pointermove", clientX: 263, clientY: 200 });
    assert.equal(rail.getAttribute("data-rs-ws-proximity"), null, "fallback band must end at gutterLeft + 44");
  } finally {
    if (previousGetComputedStyle === undefined) delete globalThis.getComputedStyle;
    else globalThis.getComputedStyle = previousGetComputedStyle;
  }

  dispose();
});

test("workspace left-gutter wheel channel scrolls in 18..44px and leaves >44px and header rows to the outer sidebar", () => {
  const dom = installWorkspaceOverflowDom();
  const { groupEl, sessions } = dom.addWorkspaceGroup({ workspaceKey: "workspace:wheel-band", sessionCount: 12 });
  let outerWheelCount = 0;
  dom.body.addEventListener("wheel", () => {
    outerWheelCount += 1;
  });

  const dispose = installWorkspaceSessionAutoExpand();
  const rail = groupEl.querySelector("[data-rs-ws-rail]");
  assert.ok(rail);
  groupEl.getBoundingClientRect = () => ({ top: 100, left: 200, width: 300, height: 306, bottom: 406 });
  rail.getBoundingClientRect = () => ({ top: 140, left: 204, width: 14, height: 260, bottom: 400 });

  // x = gutterLeft + 31 sits outside the shifted rail (204..218) and centered on the status dot inside 0..44px.
  const bandEvent = sessions[0].dispatchEvent({ type: "wheel", deltaY: 85, clientX: 231, clientY: 200 });
  assert.equal(bandEvent.defaultPrevented, true, "wheel in 18..44px must call preventDefault()");
  assert.equal(bandEvent.propagationStopped, true, "wheel in 18..44px must stopPropagation()");
  assert.equal(groupEl.scrollTop, 85, "wheel in 18..44px must scroll the workspace group");
  assert.equal(outerWheelCount, 0, "wheel in 18..44px must not reach the outer sidebar");
  assert.equal(rail.getAttribute("data-rs-ws-active"), "true", "wheel in the band must mark the rail active");

  // x = gutterLeft + 19 is the shifted visible session bubble left edge, still in the wheel band.
  const clickStripEvent = sessions[1].dispatchEvent({ type: "wheel", deltaY: 10, clientX: 219, clientY: 200 });
  assert.equal(clickStripEvent.defaultPrevented, true);
  assert.equal(groupEl.scrollTop, 95, "wheel at +19px must still scroll the workspace");

  // x = gutterLeft + 44 is the inclusive outer boundary of the wheel band.
  const edgeEvent = sessions[1].dispatchEvent({ type: "wheel", deltaY: 5, clientX: 244, clientY: 200 });
  assert.equal(edgeEvent.defaultPrevented, true);
  assert.equal(groupEl.scrollTop, 100, "wheel at +44px must still scroll the workspace");

  // x = gutterLeft + 60 over a session title keeps bubbling to the outer sidebar.
  const titleEvent = sessions[2].dispatchEvent({ type: "wheel", deltaY: 68, clientX: 260, clientY: 200 });
  assert.equal(titleEvent.defaultPrevented, false, "wheel on session titles must not be prevented");
  assert.equal(titleEvent.propagationStopped, false, "wheel on session titles must bubble");
  assert.equal(groupEl.scrollTop, 100, "wheel on session titles must not scroll the workspace group");
  assert.equal(outerWheelCount, 1, "wheel on session titles must reach the outer sidebar");

  // Same gutter X but on the sticky header row (above the rail) bubbles unchanged.
  const headerEvent = groupEl.dispatchEvent({ type: "wheel", deltaY: 68, clientX: 214, clientY: 120 });
  assert.equal(headerEvent.defaultPrevented, false, "wheel on the header row must not be prevented");
  assert.equal(groupEl.scrollTop, 100);
  assert.equal(outerWheelCount, 2, "wheel on the header row must reach the outer sidebar");

  // An already-prevented wheel is never hijacked.
  sessions[3].dispatchEvent({ type: "wheel", deltaY: 68, clientX: 214, clientY: 200, defaultPrevented: true });
  assert.equal(groupEl.scrollTop, 100, "an already-prevented wheel must not scroll the workspace");
  assert.equal(outerWheelCount, 3);

  dispose();
  const afterDispose = groupEl.dispatchEvent({ type: "wheel", deltaY: 50, clientX: 214, clientY: 200 });
  assert.equal(afterDispose.defaultPrevented, false, "dispose() must remove the group wheel listener");
  assert.equal(groupEl.scrollTop, 0);
});

test("workspace proximity state and group listeners are fully removed on dispose", () => {
  const dom = installWorkspaceOverflowDom();
  const { groupEl } = dom.addWorkspaceGroup({ workspaceKey: "workspace:proximity-cleanup", sessionCount: 10 });
  const dispose = installWorkspaceSessionAutoExpand();
  const rail = groupEl.querySelector("[data-rs-ws-rail]");
  assert.ok(rail);

  groupEl.getBoundingClientRect = () => ({ top: 100, left: 200, width: 300, height: 306, bottom: 406 });
  rail.getBoundingClientRect = () => ({ top: 140, left: 204, width: 14, height: 260, bottom: 400 });

  groupEl.dispatchEvent({ type: "pointermove", clientX: 210, clientY: 200 });
  assert.equal(rail.getAttribute("data-rs-ws-proximity"), "true");

  dispose();
  assert.equal(rail.getAttribute("data-rs-ws-proximity"), null, "dispose() must clear data-rs-ws-proximity");
  assert.equal(groupEl.querySelector("[data-rs-ws-rail]"), null);

  groupEl.dispatchEvent({ type: "pointermove", clientX: 210, clientY: 200 });
  assert.equal(rail.getAttribute("data-rs-ws-proximity"), null, "dispose() must remove the pointermove listener");
  const wheelEvent = groupEl.dispatchEvent({ type: "wheel", deltaY: 40, clientX: 210, clientY: 200 });
  assert.equal(wheelEvent.defaultPrevented, false, "dispose() must remove the group wheel listener");
  assert.equal(groupEl.scrollTop, 0);
});

test("workspace left-gutter rail clears data-rs-ws-active after 700ms timeout and cancels timer on dispose", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const dom = installWorkspaceOverflowDom();
  const { groupEl } = dom.addWorkspaceGroup({ workspaceKey: "workspace:timer", sessionCount: 10 });
  const dispose = installWorkspaceSessionAutoExpand();
  const rail = groupEl.querySelector("[data-rs-ws-rail]");
  assert.ok(rail);

  rail.dispatchEvent({ type: "wheel", deltaY: 50 });
  assert.equal(rail.getAttribute("data-rs-ws-active"), "true");

  t.mock.timers.tick(699);
  assert.equal(rail.getAttribute("data-rs-ws-active"), "true");

  t.mock.timers.tick(1);
  assert.equal(rail.getAttribute("data-rs-ws-active"), null);

  // Trigger wheel again and dispose immediately before 700ms elapses.
  rail.dispatchEvent({ type: "wheel", deltaY: 50 });
  assert.equal(rail.getAttribute("data-rs-ws-active"), "true");
  dispose();
  assert.equal(rail.getAttribute("data-rs-ws-active"), null);
  t.mock.timers.tick(700);
  assert.equal(rail.getAttribute("data-rs-ws-active"), null);
});

test("workspace left-gutter rail handles HoverCard span wrappers, nested role=group, and getBoundingClientRect layout", () => {
  const dom = installWorkspaceOverflowDom();
  const tree = dom.createElement("div");
  tree.setAttribute("role", "tree");
  dom.body.appendChild(tree);

  // Parent workspace: 3 direct sessions + a nested role="group" containing a child with 10 sessions.
  const parent = dom.addWorkspaceGroup({
    workspaceKey: "workspace:parent",
    sessionCount: 3,
    parent: tree,
    wrapHoverCard: true,
    groupClass: "H-B1mq_groupSection",
    useRects: true,
  });
  const nestedRoleGroup = dom.createElement("div");
  nestedRoleGroup.setAttribute("role", "group");
  // Insert nested role="group" right after parent's headerChild (like WorkspaceBrowser.tsx).
  parent.groupEl.removeChild(nestedRoleGroup);
  parent.groupEl.childNodes.splice(1, 0, nestedRoleGroup);
  nestedRoleGroup.parentNode = parent.groupEl;

  const child = dom.addWorkspaceGroup({
    workspaceKey: "workspace:child",
    sessionCount: 10,
    parent: nestedRoleGroup,
    wrapHoverCard: true,
    groupClass: "H-B1mq_groupSection",
    useRects: true,
  });

  // Top-level HoverCard-wrapped workspace with 11 sessions.
  const wrappedLarge = dom.addWorkspaceGroup({
    workspaceKey: "workspace:wrapped-large",
    sessionCount: 11,
    parent: tree,
    wrapHoverCard: true,
    groupClass: "H-B1mq_groupSection",
    useRects: true,
  });

  const dispose = installWorkspaceSessionAutoExpand();

  // Parent only has 3 direct sessions, so nested child's 10 sessions must NOT make parent scrollable.
  assert.equal(parent.groupEl.getAttribute("data-rs-ws-group"), null);
  assert.equal(parent.headerChild.getAttribute("data-rs-ws-header"), null);
  assert.equal(
    parent.groupEl.children.some((node) => node.getAttribute("data-rs-ws-rail") === "true"),
    false,
  );

  // Nested child inside role="group" has 10 direct sessions, so it IS scrollable.
  assert.equal(child.groupEl.getAttribute("data-rs-ws-group"), "scrollable");
  assert.equal(child.headerChild.getAttribute("data-rs-ws-header"), "true");
  assert.equal(child.header.getAttribute("data-rs-ws-header"), null);
  assert.ok(child.groupEl.querySelector("[data-rs-ws-rail]"));

  // Wrapped large workspace uses getBoundingClientRect() and marks headerChild (outer span).
  assert.equal(wrappedLarge.groupEl.getAttribute("data-rs-ws-group"), "scrollable");
  assert.equal(wrappedLarge.groupEl.style.maxHeight, "306px");
  assert.equal(wrappedLarge.headerChild.getAttribute("data-rs-ws-header"), "true");
  assert.equal(wrappedLarge.header.getAttribute("data-rs-ws-header"), null);

  const rail = wrappedLarge.groupEl.querySelector("[data-rs-ws-rail]");
  assert.ok(rail);
  assert.equal(rail.style.top, "40px");
  assert.equal(rail.style.height, "260px");

  // Wheel on wrapped session row does NOT scroll group; wheel on rail DOES scroll group.
  const rowEvent = wrappedLarge.sessions[0].dispatchEvent({ type: "wheel", deltaY: 68 });
  assert.equal(rowEvent.defaultPrevented, false);
  assert.equal(wrappedLarge.groupEl.scrollTop, 0);

  const railEvent = rail.dispatchEvent({ type: "wheel", deltaY: 68 });
  assert.equal(railEvent.defaultPrevented, true);
  assert.equal(wrappedLarge.groupEl.scrollTop, 68);

  // Re-syncing while scrolled keeps maxHeight and sessionsTop stable via scrollTop compensation.
  dispose.refresh();
  assert.equal(wrappedLarge.groupEl.style.maxHeight, "306px");
  assert.equal(rail.style.top, "108px");

  // Disposing clears data-rs-ws-header on both wrapped groups.
  dispose();
  assert.equal(wrappedLarge.headerChild.getAttribute("data-rs-ws-header"), null);
  assert.equal(child.headerChild.getAttribute("data-rs-ws-header"), null);
  assert.equal(wrappedLarge.groupEl.getAttribute("data-rs-ws-group"), null);
  assert.equal(child.groupEl.getAttribute("data-rs-ws-group"), null);
});

test("workspace left-gutter rail falls back cleanly for HoverCard-wrapped DOM without role=tree", () => {
  const dom = installWorkspaceOverflowDom();
  const simplified = dom.addWorkspaceGroup({
    workspaceKey: "workspace:simplified-hovercard",
    sessionCount: 10,
    wrapHoverCard: true,
  });

  const dispose = installWorkspaceSessionAutoExpand();

  assert.equal(simplified.groupEl.getAttribute("data-rs-ws-group"), "scrollable");
  assert.equal(simplified.headerChild.getAttribute("data-rs-ws-header"), "true");
  assert.equal(simplified.groupEl.style.maxHeight, "306px");
  assert.ok(simplified.groupEl.querySelector("[data-rs-ws-rail]"));

  dispose();
  assert.equal(simplified.headerChild.getAttribute("data-rs-ws-header"), null);
});

test("workspace left-gutter rail ignores FLIP translateY rect offsets via direct-child offsetTop", () => {
  const dom = installWorkspaceOverflowDom();
  const tree = dom.createElement("div");
  tree.setAttribute("role", "tree");
  dom.body.appendChild(tree);

  const flipGroup = dom.addWorkspaceGroup({
    workspaceKey: "workspace:flip-offset-top",
    sessionCount: 11,
    parent: tree,
    wrapHoverCard: true,
    groupClass: "H-B1mq_groupSection",
    useRects: true,
  });

  // Simulate AnimatedRows FLIP transform (translateY(+34px)) right after removing
  // a blank new session: childEl.offsetTop stays at 34, 68, ..., while rects
  // temporarily report +34px lower.
  for (const row of flipGroup.sessions) {
    const baseRect = row.getBoundingClientRect;
    row.getBoundingClientRect = () => {
      const rect = baseRect();
      return { ...rect, top: rect.top + 34 };
    };
  }
  for (const child of flipGroup.sessionChildren) {
    const baseRect = child.getBoundingClientRect;
    child.getBoundingClientRect = () => {
      const rect = baseRect();
      return { ...rect, top: rect.top + 34 };
    };
  }

  const dispose = installWorkspaceSessionAutoExpand();

  assert.equal(flipGroup.groupEl.getAttribute("data-rs-ws-group"), "scrollable");
  assert.equal(flipGroup.groupEl.style.maxHeight, "306px");
  const rail = flipGroup.groupEl.querySelector("[data-rs-ws-rail]");
  assert.ok(rail);
  assert.equal(rail.style.top, "40px");
  assert.equal(rail.style.height, "260px");

  dispose();
  assert.equal(flipGroup.groupEl.getAttribute("data-rs-ws-group"), null);
});

test("workspace left-gutter rail falls back to getBoundingClientRect when offsetTop is 0 and strips transform ty", () => {
  const dom = installWorkspaceOverflowDom();
  const tree = dom.createElement("div");
  tree.setAttribute("role", "tree");
  dom.body.appendChild(tree);

  const matrix2dGroup = dom.addWorkspaceGroup({
    workspaceKey: "workspace:flip-fallback-2d",
    sessionCount: 11,
    headerHeight: 40,
    rowStep: 36,
    parent: tree,
    wrapHoverCard: true,
    groupClass: "H-B1mq_groupSection",
    useRects: true,
  });
  const matrix3dGroup = dom.addWorkspaceGroup({
    workspaceKey: "workspace:flip-fallback-3d",
    sessionCount: 11,
    headerHeight: 34,
    rowStep: 34,
    parent: tree,
    wrapHoverCard: true,
    groupClass: "H-B1mq_groupSection",
    useRects: true,
  });

  const transforms = new Map();
  for (const [group, transform] of [
    [matrix2dGroup, "matrix(1, 0, 0, 1, 0, 34)"],
    [matrix3dGroup, "matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 34, 0, 1)"],
  ]) {
    for (let i = 0; i < group.sessions.length; i += 1) {
      const row = group.sessions[i];
      const child = group.sessionChildren[i];
      child.offsetTop = 0;
      row.offsetTop = 0;
      const baseRowRect = row.getBoundingClientRect;
      row.getBoundingClientRect = () => {
        const rect = baseRowRect();
        return { ...rect, top: rect.top + 34 };
      };
      const baseChildRect = child.getBoundingClientRect;
      child.getBoundingClientRect = () => {
        const rect = baseChildRect();
        return { ...rect, top: rect.top + 34 };
      };
      transforms.set(row, transform);
    }
  }

  const prevGetComputedStyle = globalThis.getComputedStyle;
  globalThis.getComputedStyle = (el) => ({ transform: transforms.get(el) ?? "none" });
  let dispose = null;
  try {
    dispose = installWorkspaceSessionAutoExpand();

    assert.equal(matrix2dGroup.groupEl.style.maxHeight, "328px");
    const rail2d = matrix2dGroup.groupEl.querySelector("[data-rs-ws-rail]");
    assert.ok(rail2d);
    assert.equal(rail2d.style.top, "46px");
    assert.equal(rail2d.style.height, "276px");

    assert.equal(matrix3dGroup.groupEl.style.maxHeight, "306px");
    const rail3d = matrix3dGroup.groupEl.querySelector("[data-rs-ws-rail]");
    assert.ok(rail3d);
    assert.equal(rail3d.style.top, "40px");
    assert.equal(rail3d.style.height, "260px");
  } finally {
    if (dispose) dispose();
    if (prevGetComputedStyle === undefined) delete globalThis.getComputedStyle;
    else globalThis.getComputedStyle = prevGetComputedStyle;
  }
});

// ── Left-sidebar cleanup controls ───────────────────────────────────────────
test("sidebarDirectSettings dynamically registers/unregisters settings.launcher and opens settings", async () => {
  const runtime = boot();
  assert.ok(runtime.slots["settings.launcher"]);

  let openCalls = 0;
  const wideRender = renderSlot(runtime, "settings.launcher", {
    wide: true,
    settingsOpen: false,
    openSettings: () => {
      openCalls += 1;
    },
    t: translate,
  });
  assert.match(wideRender.html, /class="rs-direct-settings"/);
  assert.ok(wideRender.html.includes("设置"));
  const btn = findElement(wideRender.tree, (node) => node.type === "button");
  assert.ok(btn);
  btn.props.onClick();
  assert.equal(openCalls, 1);

  const collapsedRender = renderSlot(runtime, "settings.launcher", {
    wide: false,
    settingsOpen: true,
    openSettings: () => {},
    t: translate,
  });
  assert.ok(collapsedRender.html.includes("data-collapsed"));
  assert.ok(!collapsedRender.html.includes("rs-direct-settings-label"));

  const { face } = renderSlot(runtime, "settings.section");
  face.choose("sidebarDirectSettings", false);
  await tick();
  assert.equal(runtime.settings.sidebarDirectSettings, false);
  assert.equal(runtime.slots["settings.launcher"], undefined);

  face.choose("sidebarDirectSettings", true);
  await tick();
  assert.ok(runtime.slots["settings.launcher"]);
});

test("hideSidebarNewSession toggles sidebar.session.action HOC and data-rs-hide-new-session attribute", async () => {
  const runtime = boot();
  assert.equal(runtime.attributes.get("data-rs-hide-new-session"), "on");
  assert.ok(runtime.slots["sidebar.session.action"]);
  const css = runtime.styles[0].textContent;
  assert.match(
    css,
    /html\[data-rs-hide-new-session="on"\] \[data-slot="sidebar"\] div:has\(> \[data-slot="sidebar\.session\.action"\]\)/,
  );
  assert.match(css, /\[data-rs-hidden-panel="true"\]\s*\{\s*display: none !important;/);

  const rendered = renderSlot(runtime, "sidebar.session.action", { wide: true });
  assert.equal(rendered.html, "");

  const { face } = renderSlot(runtime, "settings.section");
  face.choose("hideSidebarNewSession", false);
  await tick();
  assert.equal(runtime.attributes.has("data-rs-hide-new-session"), false);
  assert.equal(runtime.slots["sidebar.session.action"], undefined);

  face.choose("hideSidebarNewSession", true);
  await tick();
  assert.equal(runtime.attributes.get("data-rs-hide-new-session"), "on");
  assert.ok(runtime.slots["sidebar.session.action"]);
});

test("hiddenSidebarPanels normalizes, toggles, discovers panels and persists choices", async () => {
  assert.deepEqual(parseHiddenSidebarPanels(" schedules , more, schedules , bad token , plugins "), [
    "schedules",
    "more",
    "plugins",
  ]);
  assert.equal(readSettings({ hiddenSidebarPanels: " schedules , more , schedules " }).hiddenSidebarPanels, "schedules,more");
  assert.equal(toggleHiddenSidebarPanel("", "schedules"), "schedules");
  assert.equal(toggleHiddenSidebarPanel("schedules", "more"), "schedules,more");
  assert.equal(toggleHiddenSidebarPanel("schedules,more", "schedules"), "more");

  const runtime = boot(
    {},
    {
      sidebarPanels: [
        { options: { id: "schedules", order: 20, label: () => "自动化任务" } },
        { options: { id: "plugins", order: 10, label: "插件" } },
      ],
    },
  );
  const { html, tree, face } = renderSlot(runtime, "settings.section", { t: translate });
  // Ordered by `order` ascending (plugins=10 before schedules=20) with `more` at the end.
  const pluginsIdx = html.indexOf('data-rs-panel-id="plugins"');
  const schedulesIdx = html.indexOf('data-rs-panel-id="schedules"');
  const moreIdx = html.indexOf('data-rs-panel-id="more"');
  assert.ok(pluginsIdx >= 0 && schedulesIdx > pluginsIdx && moreIdx > schedulesIdx);

  const expandTree = (node) => {
    if (node === null || node === undefined || typeof node !== "object") return node;
    if (Array.isArray(node)) return node.map(expandTree);
    if (typeof node.type === "function") {
      const children = node.children?.length === 1 ? node.children[0] : node.children;
      return expandTree(node.type({ ...node.props, children }));
    }
    return { ...node, children: (node.children ?? []).map(expandTree) };
  };
  const schedulesChip = findElement(expandTree(tree), (node) => node.props?.["data-rs-panel-id"] === "schedules");
  assert.ok(schedulesChip);
  schedulesChip.props.onClick();
  await tick();
  assert.deepEqual(runtime.writes.at(-1), ["hiddenSidebarPanels", "schedules"]);
  assert.equal(runtime.settings.hiddenSidebarPanels, "schedules");

  face.choose("hiddenSidebarPanels", " more , schedules , more ");
  await tick();
  assert.equal(runtime.settings.hiddenSidebarPanels, "more,schedules");

  // Empty panellist still shows the synthetic "more" chip.
  const emptyRuntime = boot({}, { sidebarPanels: [] });
  const emptySection = renderSlot(emptyRuntime, "settings.section", { t: translate });
  assert.ok(emptySection.html.includes('data-rs-panel-id="more"'));
});

test("installSidebarPanelHider marks hidden items and nav, reacts to mutations, and cleans up", async () => {
  const dom = installSidebarNavDom();
  const plugins = dom.addPanelItem({ label: "Plugins" });
  const schedules = dom.addPanelItem({ label: "Automation tasks" });
  const more = dom.addPanelItem({ label: "More", isMore: true });

  let spec = { hideMore: false, hiddenLabels: new Set(["Automation tasks"]) };
  const dispose = installSidebarPanelHider({ getHiddenSpecs: () => spec });

  assert.equal(plugins.wrapper.getAttribute("data-rs-hidden-panel"), null);
  assert.equal(schedules.wrapper.getAttribute("data-rs-hidden-panel"), "true");
  assert.equal(more.wrapper.getAttribute("data-rs-hidden-panel"), null);
  assert.equal(dom.nav.getAttribute("data-rs-hidden-panel"), null);

  // Hiding all items also hides <nav>.
  spec = { hideMore: true, hiddenLabels: new Set(["Plugins", "Automation tasks"]) };
  dispose.refresh();
  assert.equal(plugins.wrapper.getAttribute("data-rs-hidden-panel"), "true");
  assert.equal(schedules.wrapper.getAttribute("data-rs-hidden-panel"), "true");
  assert.equal(more.wrapper.getAttribute("data-rs-hidden-panel"), "true");
  assert.equal(dom.nav.getAttribute("data-rs-hidden-panel"), "true");

  // Newly added item via MutationObserver gets marked after microtask flush.
  const review = dom.addPanelItem({ label: "Code review" });
  spec = { hideMore: true, hiddenLabels: new Set(["Plugins", "Automation tasks", "Code review"]) };
  dom.notify([{ target: dom.nav, addedNodes: [review.wrapper], removedNodes: [] }]);
  await tick();
  assert.equal(review.wrapper.getAttribute("data-rs-hidden-panel"), "true");
  assert.equal(dom.nav.getAttribute("data-rs-hidden-panel"), "true");

  // Dispose strips all attributes and disconnects observer.
  dispose();
  assert.equal(plugins.wrapper.getAttribute("data-rs-hidden-panel"), null);
  assert.equal(schedules.wrapper.getAttribute("data-rs-hidden-panel"), null);
  assert.equal(more.wrapper.getAttribute("data-rs-hidden-panel"), null);
  assert.equal(review.wrapper.getAttribute("data-rs-hidden-panel"), null);
  assert.equal(dom.nav.getAttribute("data-rs-hidden-panel"), null);
  assert.equal(dom.observers[0].disconnected, true);
});

// ── Progressive step accordion ──────────────────────────────────────────────
test("stepAutoAccordion leaves historical settled messages untouched with zero clicks", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "1", expanded: false, shimmer: false });
  const think = dom.addStep({ parent: group.contentEl, variant: "think", state: "ok", expanded: false });
  const tool = dom.addStep({ parent: group.contentEl, tool: "bash", inspectScope: true, state: "ok", expanded: false });
  dom.addAssistantStep({ turn: "1", text: "Final answer", markdown: true });

  const dispose = installStepAutoAccordion();
  try {
    await tick();
    assert.equal(group.expanded, false);
    assert.equal(think.expanded, false);
    assert.equal(tool.expanded, false);
    assert.equal(group.clicks, 0);
    assert.equal(think.clicks, 0);
    assert.equal(tool.clicks, 0);
  } finally {
    dispose();
  }
});

test("stepAutoAccordion progresses step-by-step and collapses outer group on body text or 150ms idle", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "2", expanded: false, shimmer: true });
  const think = dom.addStep({ parent: group.contentEl, variant: "think", state: "running", expanded: false });

  const dispose = installStepAutoAccordion();
  try {
    // 1. Thinking running -> outer group + think expand.
    assert.equal(group.expanded, true);
    assert.equal(think.expanded, true);

    // 2. Thinking finishes and tool1 starts (shimmer still true) -> think collapses, tool1 expands, group stays open.
    think.setState("ok");
    const tool1 = dom.addStep({ parent: group.contentEl, tool: "read_file", inspectScope: true, state: "running", expanded: false });
    dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [tool1.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(think.expanded, false);
    assert.equal(tool1.expanded, true);
    assert.equal(group.expanded, true);

    // 3. Tool1 finishes, tool2 (button-toggle variant) starts -> tool1 collapses, tool2 expands.
    tool1.setState("ok");
    const tool2 = dom.addStep({
      parent: group.contentEl,
      tool: "bash",
      inspectScope: true,
      state: "running",
      expanded: false,
      toggleKind: "button",
    });
    // Inert CurrentSubCall inside tool2 must be ignored.
    const inertSub = dom.addStep({
      parent: tool2.stepEl,
      tool: "grep",
      inspectScope: true,
      state: "running",
      expanded: false,
      inert: true,
    });
    dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [tool2.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(tool1.expanded, false);
    assert.equal(tool2.expanded, true);
    assert.equal(inertSub.expanded, false);
    assert.equal(inertSub.clicks, 0);

    // 4. Tool2 finishes and empty assistant-step (with inline think only) appears, shimmer still true -> group stays open.
    tool2.setState("ok");
    const reply = dom.addAssistantStep({ turn: "2", text: "" });
    const inlineThink = dom.addStep({ parent: reply.stepEl, variant: "think", state: "ok", expanded: false });
    inlineThink.labelSpan.textContent = "reasoning inside assistant-step";
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [reply.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(tool2.expanded, false);
    assert.equal(group.expanded, true);

    // 5. Shimmer disappears without body text -> 150ms timer starts, then body text arrives early -> collapses immediately.
    group.setShimmer(false);
    dom.notify([{ type: "attributes", target: group.shimmerEl, attributeName: "data-shimmer" }]);
    await tick();
    assert.equal(group.expanded, true);

    reply.setContent({ nextText: "Here is the answer.", nextMarkdown: true });
    dom.notify([{ type: "childList", target: reply.bodyWrap, addedNodes: [reply.bodyWrap.children[0]], removedNodes: [] }]);
    await tick();
    assert.equal(group.expanded, false);

    // 6. Verify 150ms delayed collapse when shimmer stops without body text.
    const group2 = dom.addGroup({ turn: "3", expanded: false, shimmer: true });
    const tool3 = dom.addStep({ parent: group2.contentEl, tool: "ls", state: "running", expanded: false });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [group2.groupEl], removedNodes: [] }]);
    await tick();
    assert.equal(group2.expanded, true);
    assert.equal(tool3.expanded, true);

    tool3.setState("ok");
    group2.setShimmer(false);
    dom.notify([{ type: "attributes", target: tool3.stepEl, attributeName: "data-state" }]);
    await tick();
    assert.equal(tool3.expanded, false);
    assert.equal(group2.expanded, true, "must wait 150ms before collapsing outer group when no body text yet");
    await new Promise((resolve) => setTimeout(resolve, 180));
    assert.equal(group2.expanded, false, "outer group must collapse after 150ms delay");
  } finally {
    dispose();
  }
});

test("stepAutoAccordion handles parallel running tools: expands newest, then falls back to remaining active", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "4", expanded: false, shimmer: true });
  const toolA = dom.addStep({ parent: group.contentEl, tool: "search", state: "running", expanded: false });
  const toolB = dom.addStep({ parent: group.contentEl, tool: "fetch", state: "running", expanded: false });

  const dispose = installStepAutoAccordion();
  try {
    // Only the latest active step (toolB) expands initially.
    assert.equal(group.expanded, true);
    assert.equal(toolA.expanded, false);
    assert.equal(toolB.expanded, true);

    // When toolB finishes while toolA is still running, toolB collapses and toolA expands.
    toolB.setState("ok");
    dom.notify([{ type: "attributes", target: toolB.stepEl, attributeName: "data-state" }]);
    await tick();
    assert.equal(toolB.expanded, false);
    assert.equal(toolA.expanded, true);

    // When toolA finishes and Turn settles via button[data-turn-process], everything collapses immediately.
    toolA.setState("ok");
    const turnBtn = dom.addTurnProcessButton({ turn: "4" });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [turnBtn], removedNodes: [] }]);
    await tick();
    assert.equal(toolA.expanded, false);
    assert.equal(group.expanded, false);
  } finally {
    dispose();
  }
});

test("stepAutoAccordion respects manual user clicks on both steps and outer groups", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "5", expanded: false, shimmer: true });
  const step1 = dom.addStep({ parent: group.contentEl, variant: "think", state: "running", expanded: false });

  const dispose = installStepAutoAccordion();
  try {
    assert.equal(group.expanded, true);
    assert.equal(step1.expanded, true);

    // User manually closes running step1 -> must stay closed even across subsequent mutations.
    step1.userClick();
    assert.equal(step1.expanded, false);
    dom.notify([{ type: "attributes", target: step1.toggleEl, attributeName: "aria-expanded" }]);
    await tick();
    assert.equal(step1.expanded, false);

    // Step1 finishes and step2 starts; user manually opens finished step1 -> must stay open!
    step1.setState("ok");
    const step2 = dom.addStep({ parent: group.contentEl, tool: "bash", state: "running", expanded: false });
    dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [step2.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(step2.expanded, true);

    step1.userClick();
    assert.equal(step1.expanded, true);
    dom.notify([{ type: "attributes", target: step1.toggleEl, attributeName: "aria-expanded" }]);
    await tick();
    assert.equal(step1.expanded, true);

    // Step2 finishes and body text arrives -> step1 remains open (manual open), step2 & group collapse.
    step2.setState("ok");
    const reply = dom.addAssistantStep({ turn: "5", text: "Done", markdown: true });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [reply.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(step1.expanded, true);
    assert.equal(step2.expanded, false);
    assert.equal(group.expanded, false);

    // User manually opens outer group -> must stay open even after turn settles.
    group.userClick();
    assert.equal(group.expanded, true);
    const turnBtn = dom.addTurnProcessButton({ turn: "5" });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [turnBtn], removedNodes: [] }]);
    await tick();
    assert.equal(group.expanded, true);
  } finally {
    dispose();
  }
});

test("stepAutoAccordion dispose and settings toggle detach cleanly and preserve visible state", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "6", expanded: false, shimmer: true });
  const step = dom.addStep({ parent: group.contentEl, tool: "read_file", state: "running", expanded: false });

  const dispose = installStepAutoAccordion();
  assert.equal(group.expanded, true);
  assert.equal(step.expanded, true);
  assert.equal(dom.docCaptureListeners.get("click")?.size, 1);

  // Start a pending 150ms timer, then dispose immediately.
  step.setState("ok");
  group.setShimmer(false);
  dom.notify([{ type: "attributes", target: step.stepEl, attributeName: "data-state" }]);
  await tick();
  assert.equal(step.expanded, false);
  assert.equal(group.expanded, true);

  dispose();
  assert.equal(dom.observers[0].disconnected, true);
  assert.equal(dom.docCaptureListeners.get("click")?.size ?? 0, 0);

  // Pending timer must have been cancelled and new running steps must be ignored after dispose.
  await new Promise((resolve) => setTimeout(resolve, 180));
  assert.equal(group.expanded, true);
  const nextStep = dom.addStep({ parent: group.contentEl, tool: "bash", state: "running", expanded: false });
  dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [nextStep.stepEl], removedNodes: [] }]);
  await tick();
  assert.equal(nextStep.expanded, false);

  // Settings integration check: toggling stepAutoAccordion writes and updates UI.
  const runtime = boot();
  assert.equal(runtime.settings.stepAutoAccordion, true);
  const { html, face } = renderSlot(runtime, "settings.section");
  assert.ok(html.includes(">stepAutoAccordion<"));
  face.choose("stepAutoAccordion", false);
  await tick();
  assert.equal(runtime.settings.stepAutoAccordion, false);
  assert.deepEqual(runtime.writes.at(-1), ["stepAutoAccordion", false]);
  face.choose("stepAutoAccordion", true);
  await tick();
  assert.equal(runtime.settings.stepAutoAccordion, true);
});

test("stepAutoAccordion handles real BashRow DOM (self-toggle) and respects manual user clicks", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "7", expanded: false, shimmer: true });
  const bash1 = dom.addBashRow({ parent: group.contentEl, state: "running", expanded: false, command: "pwd" });

  const dispose = installStepAutoAccordion();
  try {
    // 1. Running BashRow auto-expands itself and the outer group.
    assert.equal(group.expanded, true);
    assert.equal(bash1.expanded, true);

    // 2. Direct click on BashRow itself sets manualOverride="close" and stays collapsed.
    bash1.userClick(true);
    assert.equal(bash1.expanded, false);
    dom.notify([{ type: "attributes", target: bash1.stepEl, attributeName: "aria-expanded" }]);
    await tick();
    assert.equal(bash1.expanded, false);

    // 3. Advancing to bash2 expands bash2; user manually opens bash1 -> stays open.
    bash1.setState("ok");
    const bash2 = dom.addBashRow({ parent: group.contentEl, state: "running", expanded: false, command: "git status" });
    dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [bash2.scopeEl], removedNodes: [] }]);
    await tick();
    assert.equal(bash2.expanded, true);

    bash1.userClick(true);
    assert.equal(bash1.expanded, true);
    dom.notify([{ type: "attributes", target: bash1.stepEl, attributeName: "aria-expanded" }]);
    await tick();
    assert.equal(bash1.expanded, true);

    // 4. Moving to a thinking step collapses bash2 while keeping manually-opened bash1 open.
    bash2.setState("ok");
    const think2 = dom.addStep({ parent: group.contentEl, variant: "think", state: "running", expanded: false });
    dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [think2.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(bash2.expanded, false);
    assert.equal(think2.expanded, true);
    assert.equal(bash1.expanded, true);

    // 5. bash3 runs, then assistant body text starts -> bash3 and outer group collapse immediately.
    think2.setState("ok");
    const bash3 = dom.addBashRow({ parent: group.contentEl, state: "running", expanded: false, command: "npm test" });
    dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [bash3.scopeEl], removedNodes: [] }]);
    await tick();
    assert.equal(think2.expanded, false);
    assert.equal(bash3.expanded, true);

    bash3.setState("ok");
    const reply = dom.addAssistantStep({ turn: "7", text: "All tests pass.", markdown: true });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [reply.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(bash3.expanded, false);
    assert.equal(group.expanded, false);
    assert.equal(bash1.expanded, true);
  } finally {
    dispose();
  }
});

test("stepAutoAccordion expands read/edit tools when result arrives at ok and collapses on next step, body, or shimmer end", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "8", expanded: false, shimmer: true });
  const think1 = dom.addStep({ parent: group.contentEl, variant: "think", state: "running", expanded: false });

  const dispose = installStepAutoAccordion();
  try {
    assert.equal(group.expanded, true);
    assert.equal(think1.expanded, true);

    // 1. read starts running with expandable=false (no aria-expanded) -> think1 collapses immediately.
    think1.setState("ok");
    const readTool = dom.addStep({
      parent: group.contentEl,
      tool: "read",
      inspectScope: true,
      state: "running",
      expandable: false,
    });
    dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [readTool.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(think1.expanded, false);
    assert.equal(readTool.toggleEl.hasAttribute("aria-expanded"), false);

    // 2. read finishes -> state="ok" and aria-expanded="false" appears while shimmer=true -> expands!
    readTool.setState("ok");
    readTool.setExpandable(true, false);
    dom.notify([
      { type: "attributes", target: readTool.stepEl, attributeName: "data-state" },
      { type: "attributes", target: readTool.toggleEl, attributeName: "aria-expanded" },
    ]);
    await tick();
    assert.equal(readTool.expanded, true);
    assert.equal(group.expanded, true);

    // 3. edit starts running (expandable=false) -> read collapses immediately.
    const editTool = dom.addStep({
      parent: group.contentEl,
      tool: "edit",
      inspectScope: true,
      state: "running",
      expandable: false,
    });
    dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [editTool.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(readTool.expanded, false);
    assert.equal(editTool.toggleEl.hasAttribute("aria-expanded"), false);

    // 4. edit finishes (state="ok", aria-expanded="false") while shimmer=true -> edit expands to show diff.
    editTool.setState("ok");
    editTool.setExpandable(true, false);
    dom.notify([{ type: "attributes", target: editTool.stepEl, attributeName: "data-state" }]);
    await tick();
    assert.equal(editTool.expanded, true);

    // 5. Shimmer ends without body text -> edit collapses immediately and outer group collapses after 150ms.
    group.setShimmer(false);
    dom.notify([{ type: "attributes", target: group.shimmerEl, attributeName: "data-shimmer" }]);
    await tick();
    assert.equal(editTool.expanded, false);
    assert.equal(group.expanded, true);
    await new Promise((resolve) => setTimeout(resolve, 180));
    assert.equal(group.expanded, false);

    // 6. Second turn: edit expands at ok while shimmer=true, then body text arrives -> both collapse immediately.
    const group2 = dom.addGroup({ turn: "9", expanded: false, shimmer: true });
    const read2 = dom.addStep({
      parent: group2.contentEl,
      tool: "read",
      inspectScope: true,
      state: "running",
      expandable: false,
    });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [group2.groupEl], removedNodes: [] }]);
    await tick();
    assert.equal(group2.expanded, true);

    read2.setState("ok");
    read2.setExpandable(true, false);
    dom.notify([{ type: "attributes", target: read2.stepEl, attributeName: "data-state" }]);
    await tick();
    assert.equal(read2.expanded, true);

    const reply2 = dom.addAssistantStep({ turn: "9", text: "Updated file.", markdown: true });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [reply2.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(read2.expanded, false);
    assert.equal(group2.expanded, false);
  } finally {
    dispose();
  }
});

test("stepAutoAccordion supports ProgramCallRow ([data-program-call][data-state]) sequentially", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "10", expanded: false, shimmer: true });
  const call1 = dom.addStep({
    parent: group.contentEl,
    programCall: "python",
    state: "running",
    expanded: false,
    toggleKind: "button",
  });

  const dispose = installStepAutoAccordion();
  try {
    assert.equal(group.expanded, true);
    assert.equal(call1.expanded, true);

    call1.setState("ok");
    const call2 = dom.addStep({
      parent: group.contentEl,
      programCall: "sql",
      state: "running",
      expanded: false,
      toggleKind: "button",
    });
    dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [call2.stepEl], removedNodes: [] }]);
    await tick();
    assert.equal(call1.expanded, false);
    assert.equal(call2.expanded, true);

    call2.setState("ok");
    const turnBtn = dom.addTurnProcessButton({ turn: "10" });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [turnBtn], removedNodes: [] }]);
    await tick();
    assert.equal(call2.expanded, false);
    assert.equal(group.expanded, false);
  } finally {
    dispose();
  }
});

test("stepAutoAccordion leaves historical settled sessions with bash, read and programCall at zero clicks", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "11", expanded: false, shimmer: false });
  const think = dom.addStep({ parent: group.contentEl, variant: "think", state: "ok", expanded: false });
  const bash = dom.addBashRow({ parent: group.contentEl, state: "ok", expanded: false, command: "ls" });
  const read = dom.addStep({ parent: group.contentEl, tool: "read", inspectScope: true, state: "ok", expanded: false });
  const prog = dom.addStep({ parent: group.contentEl, programCall: "python", state: "ok", expanded: false });
  dom.addAssistantStep({ turn: "11", text: "Historical answer.", markdown: true });

  const dispose = installStepAutoAccordion();
  try {
    await tick();
    assert.equal(group.expanded, false);
    assert.equal(think.expanded, false);
    assert.equal(bash.expanded, false);
    assert.equal(read.expanded, false);
    assert.equal(prog.expanded, false);
    assert.equal(group.clicks, 0);
    assert.equal(think.clicks, 0);
    assert.equal(bash.clicks, 0);
    assert.equal(read.clicks, 0);
    assert.equal(prog.clicks, 0);
  } finally {
    dispose();
  }
});

test("stepAutoAccordion never steals focus or cursor from active composer input", async () => {
  const dom = installStepAccordionDom();
  const composerEl = dom.createElement("textarea");
  composerEl.setSelectionRange(3, 5, "forward");
  dom.body.appendChild(composerEl);
  composerEl.focus();
  const initialFocusCalls = composerEl.focusCalls;
  assert.equal(document.activeElement, composerEl);
  assert.equal(composerEl.blurCalls, 0);

  const group = dom.addGroup({ turn: "12", expanded: false, shimmer: true });
  // Simulate ChatGroupSeat.tsx calling `event.currentTarget.focus()` inside onClick.
  const origGroupOnClick = group.headerBtn.onClick;
  group.headerBtn.onClick = () => {
    group.headerBtn.focus();
    origGroupOnClick();
  };

  // Also test an unexpected callback stealing focus to a third element.
  const otherEl = dom.createElement("button");
  dom.body.appendChild(otherEl);
  const step1 = dom.addStep({ parent: group.contentEl, variant: "think", state: "running", expanded: false });
  const origStepOnClick = step1.toggleEl.onClick;
  step1.toggleEl.onClick = () => {
    otherEl.focus();
    origStepOnClick();
  };

  const dispose = installStepAutoAccordion();
  try {
    // 1. Group headerBtn.focus() was masked -> zero focusCalls on headerBtn, composer never blurred.
    assert.equal(group.expanded, true);
    assert.equal(group.headerBtn.focusCalls, 0, "headerBtn.focus() must be masked during programmaticClick");

    // 2. step1's callback moved focus to otherEl -> immediately restored to composerEl with preventScroll: true
    //    and textarea selectionStart/End restored.
    assert.equal(step1.expanded, true);
    assert.equal(document.activeElement, composerEl);
    assert.equal(composerEl.focusCalls, initialFocusCalls + 1);
    assert.deepEqual(composerEl.focusOptions.at(-1), { preventScroll: true });
    assert.equal(composerEl.selectionStart, 3);
    assert.equal(composerEl.selectionEnd, 5);
    assert.equal(composerEl.selectionDirection, "forward");

    // 3. Verify headerBtn.focus is restored after programmaticClick finishes (manual focus works).
    group.headerBtn.focus();
    assert.equal(group.headerBtn.focusCalls, 1);
    assert.equal(document.activeElement, group.headerBtn);

    // 4. Test contenteditable range restoration via window.getSelection() when another callback steals focus.
    const editable = dom.createElement("div");
    editable.setAttribute("contenteditable", "true");
    const textNode = document.createTextNode("hello world");
    editable.appendChild(textNode);
    dom.body.appendChild(editable);
    editable.focus();

    const savedRange = {
      commonAncestorContainer: textNode,
      cloned: false,
      cloneRange() {
        return { commonAncestorContainer: textNode, cloned: true };
      },
    };
    const selectionCalls = { removed: 0, added: [] };
    const prevWindow = globalThis.window;
    globalThis.window = {
      getSelection: () => ({
        rangeCount: 1,
        getRangeAt: () => savedRange,
        removeAllRanges: () => {
          selectionCalls.removed += 1;
        },
        addRange: (r) => {
          selectionCalls.added.push(r);
        },
      }),
    };
    try {
      // Simulate step1 finishing & collapsing cleanly while step2 steals focus to otherEl.
      step1.toggleEl.onClick = origStepOnClick;
      step1.setState("ok");
      const step2 = dom.addStep({ parent: group.contentEl, tool: "read", state: "running", expanded: false });
      step2.toggleEl.onClick = () => {
        otherEl.focus();
        const next = step2.toggleEl.getAttribute("aria-expanded") !== "true";
        step2.toggleEl.setAttribute("aria-expanded", String(next));
      };
      dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [step2.stepEl], removedNodes: [] }]);
      await tick();

      assert.equal(document.activeElement, editable);
      assert.equal(selectionCalls.removed, 1);
      assert.equal(selectionCalls.added.length, 1);
      assert.equal(selectionCalls.added[0].cloned, true);
    } finally {
      if (prevWindow !== undefined) globalThis.window = prevWindow;
      else delete globalThis.window;
    }

    // 5. Pure headerBtn.focus() test with zero blur on composerEl when no otherEl steals focus.
    const composer2 = dom.createElement("input");
    composer2.setSelectionRange(1, 2);
    dom.body.appendChild(composer2);
    composer2.focus();
    const group2 = dom.addGroup({ turn: "13", expanded: false, shimmer: true });
    const origGroup2OnClick = group2.headerBtn.onClick;
    group2.headerBtn.onClick = () => {
      group2.headerBtn.focus();
      origGroup2OnClick();
    };
    const think2 = dom.addStep({ parent: group2.contentEl, variant: "think", state: "running", expanded: false });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [group2.groupEl], removedNodes: [] }]);
    await tick();
    assert.equal(group2.expanded, true);
    assert.equal(think2.expanded, true);
    assert.equal(composer2.blurCalls, 0, "composer must incur zero blur events when only headerBtn.focus() fires");
    assert.equal(document.activeElement, composer2);
  } finally {
    dispose();
  }
});

test("stepAutoAccordion auto-supports future unknown tools in [data-chat-flow-kind='tool-call'] without popup or subcall interference", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "14", expanded: false, shimmer: true });

  // Construct a completely unknown future plugin tool inside [data-chat-flow-kind="tool-call"]:
  // no data-tool, no data-variant, no data-state, no DisclosureRow.
  const toolCall1 = dom.createElement("div");
  toolCall1.setAttribute("data-chat-flow-kind", "tool-call");
  const widget1 = dom.createElement("div");
  widget1.setAttribute("data-future-widget", "");

  // Put a menu button BEFORE and AFTER or alongside, plus nested [data-subcalls] button.
  const menuBtn = dom.createElement("button");
  menuBtn.setAttribute("aria-haspopup", "menu");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.onClick = () => {
    const next = menuBtn.getAttribute("aria-expanded") !== "true";
    menuBtn.setAttribute("aria-expanded", String(next));
  };

  const mainBtn = dom.createElement("button");
  mainBtn.setAttribute("aria-expanded", "false");
  const shimmer1 = dom.createElement("span");
  shimmer1.setAttribute("data-shimmer", "true");
  shimmer1.textContent = "Future Tool";
  mainBtn.appendChild(shimmer1);
  mainBtn.onClick = () => {
    const next = mainBtn.getAttribute("aria-expanded") !== "true";
    mainBtn.setAttribute("aria-expanded", String(next));
  };

  const subcalls = dom.createElement("div");
  subcalls.setAttribute("data-subcalls", "");
  const subBtn = dom.createElement("button");
  subBtn.setAttribute("aria-expanded", "false");
  subBtn.onClick = () => {
    const next = subBtn.getAttribute("aria-expanded") !== "true";
    subBtn.setAttribute("aria-expanded", String(next));
  };
  subcalls.appendChild(subBtn);

  widget1.appendChild(menuBtn);
  widget1.appendChild(mainBtn);
  widget1.appendChild(subcalls);
  toolCall1.appendChild(widget1);
  group.contentEl.appendChild(toolCall1);

  const dispose = installStepAutoAccordion();
  try {
    // 1. Detected as active via data-shimmer="true"; expands only mainBtn, never menuBtn or subBtn.
    assert.equal(group.expanded, true);
    assert.equal(mainBtn.getAttribute("aria-expanded"), "true");
    assert.equal(menuBtn.getAttribute("aria-expanded"), "false");
    assert.equal(menuBtn.clickCount, 0);
    assert.equal(subBtn.getAttribute("aria-expanded"), "false");
    assert.equal(subBtn.clickCount, 0);

    // 2. Shimmer stops on toolCall1 and another future toolCall2 starts -> toolCall1 collapses, toolCall2 expands.
    shimmer1.removeAttribute("data-shimmer");
    const toolCall2 = dom.createElement("div");
    toolCall2.setAttribute("data-chat-flow-kind", "tool-call");
    const widget2 = dom.createElement("div");
    const mainBtn2 = dom.createElement("button");
    mainBtn2.setAttribute("aria-expanded", "false");
    const shimmer2 = dom.createElement("span");
    shimmer2.setAttribute("data-shimmer", "true");
    shimmer2.textContent = "Future Tool 2";
    mainBtn2.appendChild(shimmer2);
    mainBtn2.onClick = () => {
      const next = mainBtn2.getAttribute("aria-expanded") !== "true";
      mainBtn2.setAttribute("aria-expanded", String(next));
    };
    widget2.appendChild(mainBtn2);
    toolCall2.appendChild(widget2);
    group.contentEl.appendChild(toolCall2);
    dom.notify([{ type: "childList", target: group.contentEl, addedNodes: [toolCall2], removedNodes: [] }]);
    await tick();

    assert.equal(mainBtn.getAttribute("aria-expanded"), "false");
    assert.equal(mainBtn2.getAttribute("aria-expanded"), "true");

    // 3. User manually clicks mainBtn of toolCall1 -> manualOverride="open" must be respected when body arrives!
    const userClickMain1 = { type: "click", target: shimmer1 };
    for (const fn of Array.from(dom.docCaptureListeners.get("click") ?? [])) fn(userClickMain1);
    mainBtn.click();
    assert.equal(mainBtn.getAttribute("aria-expanded"), "true");

    // Clicking menuBtn must NOT set manualOverride on toolCall1.
    shimmer2.removeAttribute("data-shimmer");
    const userClickMenu2 = { type: "click", target: menuBtn };
    for (const fn of Array.from(dom.docCaptureListeners.get("click") ?? [])) fn(userClickMenu2);
    menuBtn.click();

    // 4. Body output arrives -> toolCall2 and group collapse; manually opened toolCall1 stays open!
    const reply = dom.addAssistantStep({ turn: "14", text: "Done.", markdown: true });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [reply.stepEl], removedNodes: [] }]);
    await tick();

    assert.equal(mainBtn2.getAttribute("aria-expanded"), "false");
    assert.equal(group.expanded, false);
    assert.equal(mainBtn.getAttribute("aria-expanded"), "true");
  } finally {
    dispose();
  }
});

test("stepAutoAccordion ignores non-step flow kinds (rs-system-prompt, turn-tail) even with aria-expanded and shimmer", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "15", expanded: false, shimmer: true });
  const think = dom.addStep({ parent: group.contentEl, variant: "think", state: "running", expanded: false });

  const sysPromptNode = dom.createElement("div");
  sysPromptNode.setAttribute("data-chat-flow-kind", "rs-system-prompt");
  sysPromptNode.setAttribute("data-chat-turn", "15");
  const sysBtn = dom.createElement("button");
  sysBtn.setAttribute("aria-expanded", "false");
  sysBtn.setAttribute("data-shimmer", "true");
  sysBtn.onClick = () => {
    const next = sysBtn.getAttribute("aria-expanded") !== "true";
    sysBtn.setAttribute("aria-expanded", String(next));
  };
  sysPromptNode.appendChild(sysBtn);
  dom.body.appendChild(sysPromptNode);

  const turnTailNode = dom.createElement("div");
  turnTailNode.setAttribute("data-chat-flow-kind", "turn-tail");
  turnTailNode.setAttribute("data-chat-turn", "15");
  const tailBtn = dom.createElement("button");
  tailBtn.setAttribute("aria-expanded", "false");
  tailBtn.setAttribute("data-state", "running");
  tailBtn.onClick = () => {
    const next = tailBtn.getAttribute("aria-expanded") !== "true";
    tailBtn.setAttribute("aria-expanded", String(next));
  };
  turnTailNode.appendChild(tailBtn);
  dom.body.appendChild(turnTailNode);

  const dispose = installStepAutoAccordion();
  try {
    assert.equal(group.expanded, true);
    assert.equal(think.expanded, true);
    assert.equal(sysBtn.getAttribute("aria-expanded"), "false");
    assert.equal(sysBtn.clickCount, 0);
    assert.equal(tailBtn.getAttribute("aria-expanded"), "false");
    assert.equal(tailBtn.clickCount, 0);

    // Even if user clicks or nodes mutate, non-step flow nodes stay untouched by accordion.
    think.setState("ok");
    const reply = dom.addAssistantStep({ turn: "15", text: "Answer", markdown: true });
    dom.notify([{ type: "childList", target: dom.body, addedNodes: [reply.stepEl], removedNodes: [] }]);
    await tick();

    assert.equal(think.expanded, false);
    assert.equal(group.expanded, false);
    assert.equal(sysBtn.clickCount, 0);
    assert.equal(tailBtn.clickCount, 0);
  } finally {
    dispose();
  }
});

// ── Initial System Prompt (showSystemPrompt) ────────────────────────────────
test("showSystemPrompt: boots cleanly without uiConversation (regression guard)", () => {
  const runtime = boot();
  assert.equal(runtime.uiConversationDefs.size, 0);
  assert.equal(runtime.keyedSlots.has("conversation.chat.node:rs-system-prompt"), false);
});

test("showSystemPrompt: registers definitions and slot without root store, hot-toggles and cleans up", async () => {
  const runtime = boot({}, { uiConversation: true });
  assert.deepEqual([...runtime.uiConversationDefs.keys()].sort(), [
    "rs-system-prompt-msg",
    "rs-system-prompt-req",
  ]);
  const slotEntry = runtime.keyedSlots.get("conversation.chat.node:rs-system-prompt");
  assert.ok(slotEntry, "conversation.chat.node:rs-system-prompt must be registered");
  assert.equal(slotEntry.options.store, undefined, "session-scope slot must never share root store");
  assert.deepEqual([...runtime.handleScopes.values()], ["root"]);

  // Turning showSystemPrompt off unregisters immediately.
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("showSystemPrompt", false);
  await tick();
  assert.equal(runtime.settings.showSystemPrompt, false);
  assert.equal(runtime.uiConversationDefs.size, 0);
  assert.equal(runtime.keyedSlots.has("conversation.chat.node:rs-system-prompt"), false);

  // Turning it back on restores everything.
  face.choose("showSystemPrompt", true);
  await tick();
  assert.equal(runtime.settings.showSystemPrompt, true);
  assert.deepEqual([...runtime.uiConversationDefs.keys()].sort(), [
    "rs-system-prompt-msg",
    "rs-system-prompt-req",
  ]);
  assert.equal(runtime.keyedSlots.has("conversation.chat.node:rs-system-prompt"), true);

  // Teardown disposes definitions and slot.
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.uiConversationDefs.size, 0);
  assert.equal(runtime.keyedSlots.has("conversation.chat.node:rs-system-prompt"), false);
});

test("showSystemPrompt: extracts initial system prompt, anchors before Turn 1, deduplicates and skips updates", () => {
  const runtime = boot({}, { uiConversation: true });
  const msgDef = runtime.uiConversationDefs.get("rs-system-prompt-msg");
  const reqDef = runtime.uiConversationDefs.get("rs-system-prompt-req");

  const turnLoc = {
    kind: "step",
    turn: { turn: 1, start: { seq: 1 } },
    step: { turn: 1, step: 1, start: { seq: 3 } },
  };
  const emptyReader = { previous: () => undefined };

  // 1. Initial system/message (Turn 1, Step 1, seq 4; user/message at seq 2)
  const sysEvent1 = {
    seq: 4,
    time: 1000,
    type: "system/message",
    surfaceOp: "append",
    data: {
      turn: 1,
      step: 1,
      message: {
        role: "system",
        content: [{ type: "text", text: "You are a helpful coding assistant." }],
        source: { kind: "system-prompt" },
      },
    },
  };
  const match1 = msgDef.match(sysEvent1);
  assert.deepEqual(match1, { id: "4", role: "start" });
  const startMatch1 = { event: sysEvent1, role: "start", location: turnLoc };
  const state1 = msgDef.start(
    { key: "k1", kind: msgDef.kind, id: "4", matches: [startMatch1], start: startMatch1, state: undefined, current: new Map() },
    startMatch1,
    emptyReader,
  );
  const node1 = msgDef.buildViewNode({
    key: "k1",
    kind: msgDef.kind,
    id: "4",
    matches: [startMatch1],
    start: startMatch1,
    state: state1,
    current: new Map(),
  });
  assert.equal(node1.kind, "rs-system-prompt");
  assert.equal(node1.groupTree, "turn");
  assert.equal(node1.visibility, "visible");
  assert.equal(node1.anchorSeq, 0.5);
  assert.ok(node1.anchorSeq < 1, "anchorSeq must precede Turn 1 start and user/message");
  assert.equal(node1.data.text, "You are a helpful coding assistant.");

  // 2. Same-(turn, step) request/header does NOT duplicate.
  const reqEvent1 = {
    seq: 5,
    time: 1001,
    type: "request/header",
    data: { reason: "initial", header: { config: { provider: "ds", model: "v3" }, tools: [] } },
  };
  const reqMatch1 = { event: reqEvent1, role: "start", location: turnLoc };
  const reqState1 = reqDef.start(
    { key: "r1", kind: reqDef.kind, id: "5", matches: [reqMatch1], start: reqMatch1, state: undefined, current: new Map() },
    reqMatch1,
    {
      previous: (kind) =>
        kind === "rs-system-prompt-msg"
          ? { key: "k1", kind, id: "4", startSeq: 4, state: state1, matches: [startMatch1] }
          : undefined,
    },
  );
  const reqNode1 = reqDef.buildViewNode({
    key: "r1",
    kind: reqDef.kind,
    id: "5",
    matches: [reqMatch1],
    start: reqMatch1,
    state: reqState1,
    current: new Map(),
  });
  assert.equal(reqNode1, null);

  // 3. Sectioned / in-history update (update: true, message: {...}) is skipped.
  const sysUpdateEvent = {
    seq: 12,
    time: 2000,
    type: "system/message",
    surfaceOp: "append",
    data: {
      turn: 2,
      step: 1,
      message: {
        role: "system",
        content: [{ type: "text", text: "Updated skill section" }],
        source: { kind: "system-prompt", sections: [] },
      },
    },
  };
  const turn2Loc = {
    kind: "step",
    turn: { turn: 2, start: { seq: 10 } },
    step: { turn: 2, step: 1, start: { seq: 11 } },
  };
  const updateMatch = { event: sysUpdateEvent, role: "start", location: turn2Loc };
  const updateState = msgDef.start(
    { key: "k2", kind: msgDef.kind, id: "12", matches: [updateMatch], start: updateMatch, state: undefined, current: new Map() },
    updateMatch,
    {
      previous: (kind) =>
        kind === "rs-system-prompt-msg"
          ? { key: "k1", kind, id: "4", startSeq: 4, state: state1, matches: [startMatch1] }
          : undefined,
    },
  );
  assert.equal(updateState.introduced.update, true);
  assert.equal(
    msgDef.buildViewNode({
      key: "k2",
      kind: msgDef.kind,
      id: "12",
      matches: [updateMatch],
      start: updateMatch,
      state: updateState,
      current: new Map(),
    }),
    null,
  );

  // If an already-published node becomes empty/skipped on re-evaluation, it emits visibility: "hidden".
  const hiddenNode = msgDef.buildViewNode({
    key: "k2",
    kind: msgDef.kind,
    id: "12",
    matches: [updateMatch],
    start: updateMatch,
    state: updateState,
    current: new Map([["chat", node1]]),
  });
  assert.equal(hiddenNode.visibility, "hidden");
  assert.equal(hiddenNode.kind, "rs-system-prompt");

  // 4. Fallback via request/header when system/message was a non-append replacement.
  const replacedSysEvent = {
    seq: 0,
    time: 500,
    type: "system/message",
    surfaceOp: { kind: "replace", startSeq: 0, endSeq: 0 },
    data: {
      turn: 0,
      step: 0,
      message: {
        role: "system",
        content: [{ type: "text", text: "Rebuilt system prompt" }],
        source: { kind: "system-prompt" },
      },
    },
  };
  const replacedMatch = { event: replacedSysEvent, role: "start", location: { kind: "session" } };
  const replacedState = msgDef.start(
    { key: "k0", kind: msgDef.kind, id: "0", matches: [replacedMatch], start: replacedMatch, state: undefined, current: new Map() },
    replacedMatch,
    emptyReader,
  );
  assert.equal(
    msgDef.buildViewNode({
      key: "k0",
      kind: msgDef.kind,
      id: "0",
      matches: [replacedMatch],
      start: replacedMatch,
      state: replacedState,
      current: new Map(),
    }),
    null,
  );

  const fallbackReqState = reqDef.start(
    { key: "r-fb", kind: reqDef.kind, id: "5", matches: [reqMatch1], start: reqMatch1, state: undefined, current: new Map() },
    reqMatch1,
    {
      previous: (kind) =>
        kind === "rs-system-prompt-msg"
          ? { key: "k0", kind, id: "0", startSeq: 0, state: replacedState, matches: [replacedMatch] }
          : undefined,
    },
  );
  const fallbackNode = reqDef.buildViewNode({
    key: "r-fb",
    kind: reqDef.kind,
    id: "5",
    matches: [reqMatch1],
    start: reqMatch1,
    state: fallbackReqState,
    current: new Map(),
  });
  assert.equal(fallbackNode.kind, "rs-system-prompt");
  assert.equal(fallbackNode.groupTree, "turn");
  assert.equal(fallbackNode.visibility, "visible");
  assert.equal(fallbackNode.anchorSeq, 0.5);
  assert.equal(fallbackNode.data.text, "Rebuilt system prompt");

  // Turn 2 request/header (previous !== undefined) does not emit a second prompt node.
  const reqEvent2 = {
    seq: 13,
    time: 2001,
    type: "request/header",
    data: { reason: "change", header: { config: { provider: "ds", model: "v3" }, tools: [] } },
  };
  const reqMatch2 = { event: reqEvent2, role: "start", location: turn2Loc };
  const reqState2 = reqDef.start(
    { key: "r-fb2", kind: reqDef.kind, id: "13", matches: [reqMatch2], start: reqMatch2, state: undefined, current: new Map() },
    reqMatch2,
    {
      previous: (kind) =>
        kind === "rs-system-prompt-req"
          ? { key: "r-fb", kind, id: "5", startSeq: 5, state: fallbackReqState, matches: [reqMatch1] }
          : undefined,
    },
  );
  assert.equal(
    reqDef.buildViewNode({
      key: "r-fb2",
      kind: reqDef.kind,
      id: "13",
      matches: [reqMatch2],
      start: reqMatch2,
      state: reqState2,
      current: new Map(),
    }),
    null,
  );
});

test("SystemPromptView defaults collapsed, expands full text, copies to clipboard, and uses official scrollbar CSS", async () => {
  const hookRuntime = createHookRuntime();
  const hookedClient = materialize(registered, hookRuntime.reactHooks);
  const runtime = createRuntime({}, { uiConversation: true });
  hookedClient.apply(runtime.ctx);

  const slotEntry = runtime.keyedSlots.get("conversation.chat.node:rs-system-prompt");
  assert.ok(slotEntry);

  const promptText = "Line 1: System rules\nLine 2: Keep output concise.";
  const mounted = hookRuntime.mount(slotEntry.Component, () => ({
    node: { data: { text: promptText } },
    t: translate,
  }));

  // Collapsed by default.
  assert.ok(mounted.html.includes(zhSettings["systemPrompt.title"]));
  assert.ok(mounted.html.includes(zhSettings["systemPrompt.chars"].replace("{count}", String(promptText.length))));
  assert.ok(!mounted.html.includes("data-rs-system-prompt-body"), "must start collapsed");

  const toggleBtn = findElement(
    mounted.tree,
    (el) => el.type === "button" && el.props?.["data-rs-system-prompt-toggle"] === "true",
  );
  assert.ok(toggleBtn);
  assert.equal(toggleBtn.props["aria-expanded"], false);

  // Click to expand.
  toggleBtn.props.onClick();
  assert.ok(mounted.html.includes('data-rs-system-prompt-body="true"'));
  assert.ok(mounted.html.includes(`<pre class="rs-sysprompt-pre">${promptText}</pre>`));
  const expandedToggle = findElement(
    mounted.tree,
    (el) => el.type === "button" && el.props?.["data-rs-system-prompt-toggle"] === "true",
  );
  assert.equal(expandedToggle.props["aria-expanded"], true);

  // Click copy button.
  const copiedValues = [];
  const prevNavigator = globalThis.navigator;
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      clipboard: {
        writeText: async (value) => {
          copiedValues.push(value);
        },
      },
    },
  });
  try {
    const copyBtn = findElement(
      mounted.tree,
      (el) => el.type === "button" && el.props?.["data-rs-system-prompt-copy"] === "true",
    );
    assert.ok(copyBtn);
    copyBtn.props.onClick();
    await tick();
    assert.deepEqual(copiedValues, [promptText]);
    assert.ok(mounted.html.includes(zhSettings["systemPrompt.copied"]));
    mounted.unmount();
  } finally {
    if (prevNavigator === undefined) delete globalThis.navigator;
    else Object.defineProperty(globalThis, "navigator", { configurable: true, value: prevNavigator });
  }

  // CSS verification: official scrollbar variables and zero bare scrollbar-width / scrollbar-color.
  const css = runtime.styles[0].textContent;
  assert.ok(!/(^|[;{]\s*)scrollbar-width\s*:/m.test(css), "bare scrollbar-width found");
  assert.ok(!/(^|[;{]\s*)scrollbar-color\s*:/m.test(css), "bare scrollbar-color found");
  assert.match(css, /\.rs-sysprompt-pre \{[\s\S]{0,600}max-height: 280px/);
  assert.match(css, /\.rs-sysprompt-pre \{[\s\S]{0,600}--dsh-scrollbar-width: 4px/);
});

// ── Main Composer Model Provider Label (showModelProvider) ──────────────────
test("showModelProvider: registers conversation.input.model.label without root store, hot-toggles and cleans up", async () => {
  const runtime = boot();
  assert.equal(runtime.slotScope("conversation.input.model.label"), "session");
  const entry = runtime.slots["conversation.input.model.label"];
  assert.ok(entry, "conversation.input.model.label must be registered by default");
  assert.equal(entry.options.store, undefined, "session-scope model label must never carry root store");
  assert.deepEqual([...runtime.handleScopes.values()], ["root"]);

  const rootStore = runtime.slots["settings.section"].options.store;
  assert.throws(
    () => runtime.ctx.slots.register({ name: "conversation.input.model.label", store: rootStore }, () => null),
    /one handle, one scope/,
  );

  // Toggling showModelProvider off immediately disposes the slot registration.
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("showModelProvider", false);
  await tick();
  assert.equal(runtime.settings.showModelProvider, false);
  assert.equal(runtime.slots["conversation.input.model.label"], undefined);

  // Toggling back on re-registers the slot.
  face.choose("showModelProvider", true);
  await tick();
  assert.equal(runtime.settings.showModelProvider, true);
  assert.ok(runtime.slots["conversation.input.model.label"]);

  // Teardown also unregisters the slot cleanly.
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.slots["conversation.input.model.label"], undefined);

  // Booting with showModelProvider disabled does not register the slot.
  const disabledRuntime = boot({ showModelProvider: false });
  assert.equal(disabledRuntime.slots["conversation.input.model.label"], undefined);
});

test("MainModelProviderLabel: renders single-line trigger, two-line menu, and concise modelName in option", () => {
  const runtime = boot();

  // Trigger placement with provider.name + string badge (badge precedes provider).
  const triggerRender = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "openrouter", name: "OpenRouter" },
    model: { id: "deepseek/deepseek-r1", name: "DeepSeek-R1", badge: { text: "New", tone: "accent" } },
    placement: "trigger",
    selected: true,
  });
  assert.equal(
    triggerRender.html,
    '<span class="rs-model-label" data-rs-model-placement="trigger" data-rs-model-provider="openrouter" title="OpenRouter / DeepSeek-R1">' +
      '<span class="rs-model-badge" data-tone="accent">New</span>' +
      '<span class="rs-model-provider">OpenRouter</span>' +
      '<span class="rs-model-sep" aria-hidden="true">/</span>' +
      '<span class="rs-model-name">DeepSeek-R1</span>' +
      "</span>",
  );

  // Menu placement renders right-aligned two-line stack: model (+ badge) on line 1, provider on line 2, no slash.
  const menuRender = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "siliconflow" },
    model: { id: "deepseek-ai/DeepSeek-V3", badge: { text: { en: "Fast", zh: "极速" } } },
    placement: "menu",
    selected: true,
  });
  assert.equal(
    menuRender.html,
    '<span class="rs-model-menu" data-rs-model-placement="menu" data-rs-model-provider="siliconflow" title="siliconflow / deepseek-ai/DeepSeek-V3">' +
      '<span class="rs-model-menu-name">' +
      '<span class="rs-model-name">deepseek-ai/DeepSeek-V3</span>' +
      '<span class="rs-model-badge">极速</span>' +
      "</span>" +
      '<span class="rs-model-menu-provider">siliconflow</span>' +
      "</span>",
  );
  assert.ok(!menuRender.html.includes("rs-model-sep"));

  // Localized badge fallback to en / first non-empty string when zh is absent.
  const menuEnBadge = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "together", name: "Together AI" },
    model: { id: "qwen-2.5", name: "Qwen 2.5", badge: { text: { jp: "推奨", en: "Pro" } } },
    placement: "menu",
  });
  assert.ok(menuEnBadge.html.includes('<span class="rs-model-badge">Pro</span>'));

  const menuFirstNonEmptyBadge = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "together", name: "Together AI" },
    model: { id: "qwen-2.5", name: "Qwen 2.5", badge: { text: { zh: "  ", fr: "Nouveau" } } },
    placement: "menu",
  });
  assert.ok(menuFirstNonEmptyBadge.html.includes('<span class="rs-model-badge">Nouveau</span>'));

  // Option placement omits provider (options are already grouped under provider headings) and appends optional badge.
  const optionRender = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "openrouter", name: "OpenRouter" },
    model: { id: "deepseek/deepseek-r1", name: "DeepSeek-R1", badge: { text: "Beta" } },
    placement: "option",
    selected: false,
  });
  assert.equal(
    optionRender.html,
    '<span class="rs-model-label"><span class="rs-model-name">DeepSeek-R1</span><span class="rs-model-badge">Beta</span></span>',
  );

  // Option without badge renders only modelName without provider.
  const plainOptionRender = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "openrouter", name: "OpenRouter" },
    model: { id: "deepseek/deepseek-r1", name: "DeepSeek-R1" },
    placement: "option",
  });
  assert.equal(
    plainOptionRender.html,
    '<span class="rs-model-label"><span class="rs-model-name">DeepSeek-R1</span></span>',
  );

  // Empty provider in trigger falls back to rendering modelName only.
  const emptyProviderTrigger = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "", name: "   " },
    model: { id: "local-model", name: "Local Model" },
    placement: "trigger",
  });
  assert.equal(
    emptyProviderTrigger.html,
    '<span class="rs-model-label"><span class="rs-model-name">Local Model</span></span>',
  );
});

// ── Left-sidebar workspace groups ────────────────────────────────────────────
const GROUP_STORAGE_KEY = "dsh-ui-mod:workspace-groups-collapsed:v1";

function groupsJson(groups) {
  return groups.length === 0 ? "" : JSON.stringify(groups);
}

function mountWorkspaceGroups(data, spec = {}) {
  const dom = installWorkspaceGroupsDom(spec);
  let current = data;
  const writes = [];
  let layoutCalls = 0;
  let handle = null;
  handle = installWorkspaceGroups({
    getData: () => current,
    setData: (next) => {
      writes.push(next);
      current = next;
      handle.refresh();
    },
    t: translate,
    onLayoutChange: () => {
      layoutCalls += 1;
    },
  });
  return {
    dom,
    writes,
    handle,
    getData: () => current,
    setData: (next) => {
      current = next;
      handle.refresh();
    },
    layoutCalls: () => layoutCalls,
  };
}

function childWithAttr(el, attr) {
  return (el.children ?? []).find((child) => child.hasAttribute?.(attr)) ?? null;
}

function headersOf(dom) {
  return dom.tree.children.filter((child) => child.hasAttribute?.("data-rs-wsg-header"));
}

function headerOf(dom, groupId) {
  return headersOf(dom).find((header) => header.getAttribute("data-rs-wsg-header") === groupId) ?? null;
}

function assignButtonOf(row) {
  return childWithAttr(row, "data-rs-wsg-assign-btn");
}

function popoverOf(dom) {
  return dom.body.children.find((child) => child.hasAttribute?.("data-rs-wsg-popover")) ?? null;
}

function popoverItem(popover, attr, value) {
  return (popover?.children ?? []).find((child) => child.getAttribute?.(attr) === value) ?? null;
}

test("workspaceGroupsData normalizes structure, ids and cross-group duplicates", () => {
  assert.equal(normalizeWorkspaceGroupsData(undefined), "");
  assert.equal(normalizeWorkspaceGroupsData(42), "");
  assert.equal(normalizeWorkspaceGroupsData(""), "");
  assert.equal(normalizeWorkspaceGroupsData("   "), "");
  assert.equal(normalizeWorkspaceGroupsData("not json"), "");
  assert.equal(normalizeWorkspaceGroupsData("{}"), "");
  assert.equal(normalizeWorkspaceGroupsData("[]"), "");
  assert.equal(normalizeWorkspaceGroupsData('[{"id":"g1","name":"x"}]'), "");
  assert.equal(normalizeWorkspaceGroupsData('[{"id":" ","name":"x","workspaces":["w"]}]'), "");
  assert.equal(normalizeWorkspaceGroupsData('[{"id":"g1","name":"x","workspaces":[]}]'), "");

  const normalized = normalizeWorkspaceGroupsData(
    JSON.stringify([
      { id: "g2", name: " 乙 ", workspaces: ["w-3", "w-3", " w-1 ", "", 3] },
      { id: "g2", name: "duplicate id", workspaces: ["w-9"] },
      { id: "g1", name: "", workspaces: ["w-1", "w-2"] },
      { id: "g3", workspaces: [] },
      null,
      "bad",
    ]),
  );
  assert.deepEqual(JSON.parse(normalized), [
    { id: "g2", name: "乙", workspaces: ["w-3", "w-1"] },
    { id: "g1", name: "g1", workspaces: ["w-2"] },
  ]);
  // Normalization is idempotent, so a second write never drifts.
  assert.equal(normalizeWorkspaceGroupsData(normalized), normalized);
});

test("workspaceGroups settings default, validate and normalize through readSettings", () => {
  const settings = readSettings({});
  assert.equal(settings.workspaceGroups, true);
  assert.equal(settings.workspaceGroupsData, "");
  assert.equal(readSettings({ workspaceGroups: false }).workspaceGroups, false);
  assert.equal(readSettings({ workspaceGroups: "yes" }).workspaceGroups, true);
  assert.deepEqual(
    JSON.parse(readSettings({ workspaceGroupsData: '[{"id":"g1","name":"A","workspaces":["ws-1"]}]' }).workspaceGroupsData),
    [{ id: "g1", name: "A", workspaces: ["ws-1"] }],
  );
  assert.equal(readSettings({ workspaceGroupsData: "[]" }).workspaceGroupsData, "");
  assert.equal(readSettings({ workspaceGroupsData: 7 }).workspaceGroupsData, "");
  assert.equal(FIELD_OPTIONS.workspaceGroups, null);
  assert.equal(FIELD_OPTIONS.workspaceGroupsData, "string");
  assert.equal(FIELD_NAMES.length, 17);
});

test("workspace groups order the tree sections, insert headers and skip nested groups", () => {
  const mount = mountWorkspaceGroups(
    groupsJson([
      { id: "g1", name: "甲组", workspaces: ["ws-2"] },
      { id: "g2", name: "乙组", workspaces: ["ws-1"] },
      { id: "empty", name: "空组", workspaces: ["missing"] },
    ]),
    { workspaces: [{ key: "ws-1" }, { key: "ws-2", nested: "child-1" }, { key: "ws-3" }] },
  );
  const { dom } = mount;
  const [ws1, ws2, ws3] = dom.sections;
  assert.equal(dom.tree.getAttribute("data-rs-wsg-tree"), "true");

  const headers = headersOf(dom);
  assert.equal(headers.length, 2, "only non-empty groups get a header");
  assert.equal(headerOf(dom, "g1").style.order, "0");
  assert.equal(headerOf(dom, "g2").style.order, "2");

  assert.equal(ws2.getAttribute("data-rs-wsg-member"), "g1");
  assert.equal(ws2.style.order, "1");
  assert.equal(ws1.getAttribute("data-rs-wsg-member"), "g2");
  assert.equal(ws1.style.order, "3");
  assert.equal(ws3.hasAttribute("data-rs-wsg-member"), false);
  assert.equal(ws3.style.order, "10000", "ungrouped workspaces stay last");

  const g1Header = headerOf(dom, "g1");
  assert.equal(g1Header.getAttribute("role"), "button");
  assert.equal(g1Header.getAttribute("tabindex"), "0");
  assert.equal(g1Header.getAttribute("aria-expanded"), "true");
  assert.equal(childWithAttr(g1Header, "data-rs-wsg-count").textContent, "1");
  assert.equal(g1Header.children[1].textContent, "甲组");

  // Only top-level workspace rows get the assign affordance.
  for (const row of dom.rows) assert.ok(assignButtonOf(row), "missing assign button");
  for (const nested of dom.nestedRows) {
    assert.equal(assignButtonOf(nested), null);
    assert.equal(nested.hasAttribute("data-rs-wsg-member"), false);
    assert.equal(nested.style.order, undefined);
  }

  // Flat list and search tree are untouched.
  assert.equal(dom.flatList.hasAttribute("data-rs-wsg-tree"), false);
  assert.equal(dom.searchTree.hasAttribute("data-rs-wsg-tree"), false);
  assert.equal(dom.searchTree.children[0].hasAttribute("data-rs-wsg-member"), false);

  // Ungrouped sections and empty-state children never receive a header.
  assert.equal(childWithAttr(dom.tree, "data-rs-wsg-header") !== null, true);
  mount.handle();
});

test("workspace group collapse hides members, persists and survives a reinstall", async () => {
  const data = groupsJson([
    { id: "g1", name: "甲组", workspaces: ["ws-1"] },
    { id: "g2", name: "乙组", workspaces: ["ws-2"] },
  ]);
  const mount = mountWorkspaceGroups(data, { workspaces: [{ key: "ws-1" }, { key: "ws-2" }] });
  const { dom } = mount;
  const [ws1, ws2] = dom.sections;

  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(headerOf(dom, "g1").getAttribute("aria-expanded"), "false");
  assert.equal(ws1.getAttribute("data-rs-wsg-collapsed"), "true");
  assert.equal(ws2.hasAttribute("data-rs-wsg-collapsed"), false);
  assert.deepEqual(JSON.parse(dom.storage.get(GROUP_STORAGE_KEY)), ["g1"]);

  // Second activation expands again and clears storage.
  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(headerOf(dom, "g1").getAttribute("aria-expanded"), "true");
  assert.equal(ws1.hasAttribute("data-rs-wsg-collapsed"), false);
  assert.deepEqual(JSON.parse(dom.storage.get(GROUP_STORAGE_KEY)), []);

  // Keyboard activation works on the focused header.
  headerOf(dom, "g2").dispatchEvent({ type: "keydown", key: "Enter" });
  await tick();
  assert.equal(ws2.getAttribute("data-rs-wsg-collapsed"), "true");

  // A reinstall reads the persisted collapse state during its first sync.
  const seeded = installWorkspaceGroupsDom({ workspaces: [{ key: "ws-1" }, { key: "ws-2" }] });
  seeded.storage.set(GROUP_STORAGE_KEY, JSON.stringify(["g2"]));
  let current = data;
  let handle = null;
  handle = installWorkspaceGroups({
    getData: () => current,
    setData: (next) => {
      current = next;
      handle.refresh();
    },
    t: translate,
  });
  assert.equal(headerOf(seeded, "g2").getAttribute("aria-expanded"), "false");
  assert.equal(seeded.sections[1].getAttribute("data-rs-wsg-collapsed"), "true");
  assert.equal(seeded.sections[0].hasAttribute("data-rs-wsg-collapsed"), false);
  handle();
  mount.handle();
});

test("workspace groups assign, move out, create, rename and delete through one popover", async () => {
  const mount = mountWorkspaceGroups(groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]));
  const { dom } = mount;
  const [, ws2Row, ws3Row] = dom.rows;

  // Assign ws-2 into g1.
  assignButtonOf(ws2Row).dispatchEvent({ type: "click" });
  const popover = popoverOf(dom);
  assert.ok(popover, "assign button opens one floating popover on document.body");
  assert.equal(popover.getAttribute("role"), "menu");
  assert.ok(popover.style.left !== "" && popover.style.top !== "");
  popoverItem(popover, "data-rs-wsg-pick", "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData()), [{ id: "g1", name: "甲组", workspaces: ["ws-1", "ws-2"] }]);
  assert.equal(dom.sections[1].getAttribute("data-rs-wsg-member"), "g1");
  assert.equal(popoverOf(dom), null, "popover closes after a choice");

  // Move ws-2 back out.
  assignButtonOf(ws2Row).dispatchEvent({ type: "click" });
  popoverItem(popoverOf(dom), "data-rs-wsg-action", "remove").dispatchEvent({ type: "click" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData()), [{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]);
  assert.equal(dom.sections[1].hasAttribute("data-rs-wsg-member"), false);

  // Create a new group inline and move ws-3 into it.
  assignButtonOf(ws3Row).dispatchEvent({ type: "click" });
  popoverItem(popoverOf(dom), "data-rs-wsg-action", "new").dispatchEvent({ type: "click" });
  const createPopover = popoverOf(dom);
  const newInput = childWithAttr(createPopover, "data-rs-wsg-new-input");
  assert.ok(newInput, "create mode offers an inline name input");
  newInput.value = "新组";
  popoverItem(createPopover, "data-rs-wsg-action", "create").dispatchEvent({ type: "click" });
  await tick();
  const created = JSON.parse(mount.getData());
  assert.equal(created.length, 2);
  const newGroup = created.find((group) => group.name === "新组");
  assert.ok(newGroup);
  assert.deepEqual(newGroup.workspaces, ["ws-3"]);
  assert.equal(dom.sections[2].getAttribute("data-rs-wsg-member"), newGroup.id);

  // Rename g1 from the header actions.
  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  const expandedAgain = headerOf(dom, "g1").getAttribute("aria-expanded");
  assert.equal(expandedAgain, "false");
  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  headerOf(dom, "g1").querySelector('[data-rs-wsg-action="rename"]').dispatchEvent({ type: "click" });
  const renameInput = childWithAttr(headerOf(dom, "g1"), "data-rs-wsg-rename-input");
  assert.ok(renameInput, "rename shows an inline input in the header");
  renameInput.value = "重命名";
  renameInput.dispatchEvent({ type: "keydown", key: "Enter" });
  await tick();
  assert.equal(JSON.parse(mount.getData())[0].name, "重命名");

  // Delete the group: its workspace returns to the ungrouped tail.
  headerOf(dom, "g1").querySelector('[data-rs-wsg-action="delete"]').dispatchEvent({ type: "click" });
  await tick();
  assert.equal(JSON.parse(mount.getData()).length, 1);
  assert.equal(headerOf(dom, "g1"), null);
  assert.equal(dom.sections[0].hasAttribute("data-rs-wsg-member"), false);
  assert.equal(dom.sections[0].style.order, "10000");
  mount.handle();
});

test("workspace groups close the popover on outside click and Escape", async () => {
  const mount = mountWorkspaceGroups("");
  const { dom } = mount;
  const [, ws2Row] = dom.rows;

  assignButtonOf(ws2Row).dispatchEvent({ type: "click" });
  assert.ok(popoverOf(dom));
  dom.body.dispatchEvent({ type: "click" });
  assert.equal(popoverOf(dom), null, "outside click closes the popover");

  assignButtonOf(ws2Row).dispatchEvent({ type: "click" });
  assert.ok(popoverOf(dom));
  dom.body.dispatchEvent({ type: "keydown", key: "Escape" });
  assert.equal(popoverOf(dom), null, "Escape closes the popover");
  mount.handle();
});

test("workspace groups coexist with the workspace session rail and refresh layout", async () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "ws-1", sessions: 9 }, { key: "ws-2" }] });
  const scroll = installWorkspaceSessionAutoExpand();
  let current = groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]);
  let layoutCalls = 0;
  let handle = null;
  handle = installWorkspaceGroups({
    getData: () => current,
    setData: (next) => {
      current = next;
      handle.refresh();
    },
    t: translate,
    onLayoutChange: () => {
      layoutCalls += 1;
      scroll.refresh();
    },
  });

  const section = dom.sections[0];
  assert.ok(section.querySelector('[data-rs-ws-rail="true"]'), "scroll rail still mounts");
  assert.equal(section.getAttribute("data-rs-ws-group"), "scrollable");
  const callsBefore = layoutCalls;

  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(section.getAttribute("data-rs-wsg-collapsed"), "true");
  assert.ok(section.querySelector('[data-rs-ws-rail="true"]'), "rail survives the group collapse");
  assert.ok(layoutCalls > callsBefore, "grouping changes trigger onLayoutChange");

  handle();
  scroll();
});

test("workspace groups dispose removes every node, attribute and inline order", async () => {
  const mount = mountWorkspaceGroups(groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]), {
    workspaces: [{ key: "ws-1", nested: "child-1" }, { key: "ws-2" }],
  });
  const { dom } = mount;
  assignButtonOf(dom.rows[1]).dispatchEvent({ type: "click" });
  assert.ok(popoverOf(dom));
  const header = headerOf(dom, "g1");
  assert.ok(header);

  mount.handle();

  assert.equal(dom.tree.hasAttribute("data-rs-wsg-tree"), false);
  assert.equal(popoverOf(dom), null);
  assert.equal(headerOf(dom, "g1"), null);
  for (const row of dom.rows) assert.equal(assignButtonOf(row), null);
  for (const section of dom.sections) {
    assert.equal(section.hasAttribute("data-rs-wsg-member"), false);
    assert.equal(section.hasAttribute("data-rs-wsg-collapsed"), false);
    assert.deepEqual(Object.keys(section.style), []);
  }
  for (const nested of dom.nestedRows) assert.deepEqual(Object.keys(nested.style), []);

  // A stale header reference no longer reacts after teardown.
  header.dispatchEvent({ type: "click" });
  await tick();
  assert.equal(popoverOf(dom), null);
});

test("workspaceGroups hot-toggles data-rs-workspace-groups and the controller", async () => {
  const runtime = createRuntime();
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "ws-1" }, { key: "ws-2" }] });
  client.apply(runtime.ctx);

  assert.equal(dom.documentElement.getAttribute("data-rs-workspace-groups"), "on");
  assert.equal(dom.tree.getAttribute("data-rs-wsg-tree"), "true");

  const { face } = renderSlot(runtime, "settings.section");
  face.choose("workspaceGroups", false);
  await tick();
  assert.equal(runtime.settings.workspaceGroups, false);
  assert.equal(dom.documentElement.hasAttribute("data-rs-workspace-groups"), false);
  assert.equal(dom.tree.hasAttribute("data-rs-wsg-tree"), false);
  assert.equal(headersOf(dom).length, 0);

  face.choose("workspaceGroups", true);
  await tick();
  assert.equal(dom.documentElement.getAttribute("data-rs-workspace-groups"), "on");
  assert.equal(dom.tree.getAttribute("data-rs-wsg-tree"), "true");

  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(dom.documentElement.hasAttribute("data-rs-workspace-groups"), false);
  assert.equal(dom.tree.hasAttribute("data-rs-wsg-tree"), false);
});
