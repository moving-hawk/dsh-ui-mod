/**
 * Contract, settings, palette and DOM tests for dsh-ui-mod v0.6.
 *
 * The plugin keeps only official-token theming plus one read-only slot
 * contribution (the subagent model row), so the suite focuses on schema
 * consistency, the slot contract, WCAG across all 288 surface/accent/ink
 * combinations, and the model row's resolution and lifecycle.
 */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

import {
  createHookRuntime,
  createInjectHost,
  createRuntime,
  findElement,
  installSidebarNavDom,
  installStepAccordionDom,
  installWorkspaceGroupsDom,
  loadClient,
  materialize,
  render,
  renderSlot,
} from "./harness.mjs";
import { createSubagentModelRow, resolveSubagentModelRoute } from "../src/hover-models.ts";
import { installStepAutoAccordion } from "../src/step-accordion.ts";
import {
  aggregateGroupStatus,
  aggregateSessionStatus,
  aggregateWorkspaceStatuses,
  installWorkspaceGroups,
} from "../src/workspace-groups.ts";
import {
  collectWorkspaceSegments,
  createWorkspaceHider,
  HIDDEN_STORAGE_KEY,
  installOfficialTooltip,
  positionPopover,
  ROW_BUTTON_ATTR,
  ROW_KEY_DATA_ATTR,
  TOOLTIP_ATTR,
  TOOLTIP_DELAY_MS,
  TOOLTIP_POPUP_ATTR,
  readHiddenWorkspaces,
  writeHiddenWorkspaces,
  workspaceKeyOf,
} from "../src/workspace-hide.ts";
import {
  installSidebarPanelHider,
  parseHiddenSidebarPanels,
  toggleHiddenSidebarPanel,
} from "../src/sidebar-cleanup.ts";
import { ATTR } from "../src/styles.ts";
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

test("identity: config namespace, locale namespace and patch row follow the installed convention", () => {
  const runtime = boot();
  assert.deepEqual(runtime.configFormNamespaces, ["ui-mod"]);
  assert.deepEqual(runtime.localeNamespaces, ["settings.uiMod"]);

  const patch = fs.readFileSync(path.join(BUNDLE, "cordis.patch.yml"), "utf8");
  assert.match(patch, /- id: ui-mod\b/);
  assert.match(patch, /name: 'dsh-ui-mod'/);
  assert.doesNotMatch(patch, /reading-surface/);
  assert.doesNotMatch(fs.readFileSync(path.join(BUNDLE, "icon.svg"), "utf8"), /Reading surface/);
});

test("requires nothing outside the two documented seeds", () => {
  assert.ok(materialize(registered).apply);
});

test("registers seven slots without sharing a store across scopes", () => {
  const runtime = boot();
  assert.deepEqual(Object.keys(runtime.slots).sort(), [
    "conversation.input.model.label",
    "conversation.session.panel.activity.item.details",
    "settings.general.item",
    "settings.launcher",
    "settings.section",
    "shell.overlay",
    "sidebar.session.action",
  ]);
  const modelLabel = runtime.slots["conversation.input.model.label"].options;
  const details = runtime.slots["conversation.session.panel.activity.item.details"].options;
  const launcher = runtime.slots["settings.launcher"].options;
  const newSessionAction = runtime.slots["sidebar.session.action"].options;
  assert.equal(details.key, "subagents");
  assert.equal(launcher.priority, -10);
  assert.equal(newSessionAction.id, "dsh-ui-mod");
  assert.equal(modelLabel.store, undefined);
  assert.equal(details.store, undefined);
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
        { name: "conversation.input.model.label", id: "conflict", order: 1, locale: "x", store: rootStore, inject: () => ({}) },
        () => null,
      ),
    /one handle, one scope/,
  );
});

// ── Settings UI ─────────────────────────────────────────────────────────────
test("quick row keeps the three surface/accent choices with dots", () => {
  const { html } = renderSlot(boot(), "settings.general.item");
  assert.equal((html.match(/class="ui-mod-group"/g) ?? []).length, 3);
  for (const key of ["light", "dark", "accent"]) assert.ok(html.includes(`>${key}<`));
  assert.ok(html.includes("ui-mod-dot-light-mist"));
  assert.ok(html.includes("ui-mod-dot-dark-soft"));
  for (const accent of ACCENT_IDS) assert.ok(html.includes(`>accent.${accent}<`));
});

test("fine-tune page has eighteen fields, four groups, reset and preview", () => {
  assert.equal(FIELD_NAMES.length, 18);
  const { html } = renderSlot(boot(), "settings.section");
  // `workspaceGroupsData` is controller-owned state, not a settings row.
  const rendered = FIELD_NAMES.filter((field) => field !== "workspaceGroupsData");
  assert.equal(rendered.length, 17, "every field except the controller-owned blob has a row");
  for (const field of rendered) assert.ok(html.includes(`>${field}<`), `missing ${field}`);
  const appearance = html.indexOf(">group.appearance<");
  const reading = html.indexOf(">group.reading<");
  const enhancement = html.indexOf(">group.enhancement<");
  const sidebar = html.indexOf(">group.sidebar<");
  assert.ok(appearance >= 0 && reading > appearance && enhancement > reading && sidebar > enhancement);
  assert.ok(!html.includes("<details"), "no leftover advanced section");
  assert.ok(html.includes("ui-mod-reset") && html.includes("ui-mod-preview"));
});

test("selected accent chip and surface labels reflect the settings", () => {
  const { html } = renderSlot(boot({ accent: "emerald", light: "sage" }), "settings.section");
  const accentStart = html.indexOf(">accent<");
  const accent = html.slice(accentStart, accentStart + 900);
  assert.match(accent, /accent\.emerald/);
  assert.match(accent, /ui-mod-segMark/);
  assert.ok(html.includes("light.sage"));
});

test("instantSidebarToggle defaults true, validates and toggles the DOM attribute", async () => {
  const settings = readSettings({});
  assert.equal(settings.instantSidebarToggle, true);
  assert.equal(readSettings({ instantSidebarToggle: false }).instantSidebarToggle, false);
  assert.equal(readSettings({ instantSidebarToggle: "yes" }).instantSidebarToggle, true);
  assert.equal(FIELD_OPTIONS.instantSidebarToggle, null);

  const off = boot({ instantSidebarToggle: false });
  assert.equal(off.attributes.has("data-ui-mod-instant-sidebar-toggle"), false);

  const runtime = boot();
  assert.equal(runtime.attributes.get("data-ui-mod-instant-sidebar-toggle"), "on");
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("instantSidebarToggle", false);
  await tick();
  assert.equal(runtime.settings.instantSidebarToggle, false);
  assert.equal(runtime.attributes.has("data-ui-mod-instant-sidebar-toggle"), false);
  face.choose("instantSidebarToggle", true);
  await tick();
  assert.equal(runtime.settings.instantSidebarToggle, true);
  assert.equal(runtime.attributes.get("data-ui-mod-instant-sidebar-toggle"), "on");
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.attributes.has("data-ui-mod-instant-sidebar-toggle"), false);
});

test("instantSidebarToggle CSS disables sidebar transitions and animations, contains math and defers off-screen rows", () => {
  const css = boot().styles[0].textContent;
  const scope = 'html[data-ui-mod-instant-sidebar-toggle="on"]';
  for (const selector of [
    "[data-animating]:has(> [data-rightbar-col])",
    "[data-animating]:has(> [data-rightbar-col]) > [data-side]",
    "[data-sidebar-animating]",
    '[data-sidebar-right-panel] [data-dockkit-host="dock"]',
    "[data-sidebar-right-panel] [data-dockkit-empty]",
    "[data-sidebar-right-panel] [data-dockkit-divider]",
  ]) {
    assert.ok(css.includes(`${scope} ${selector}`), `missing ${scope} ${selector}`);
  }
  assert.ok(
    css.includes(
      `${scope} [data-animating]:has(> [data-rightbar-col]),\n` +
        `${scope} [data-animating]:has(> [data-rightbar-col]) > [data-side],\n` +
        `${scope} [data-sidebar-animating],\n` +
        `${scope} [data-sidebar-right-panel] [data-dockkit-host="dock"],\n` +
        `${scope} [data-sidebar-right-panel] [data-dockkit-empty],\n` +
        `${scope} [data-sidebar-right-panel] [data-dockkit-divider] {\n  transition: none !important;\n}`,
    ),
    "all transition rules share one scoped block",
  );
  assert.ok(
    css.includes(`${scope} [data-slot="conversation.chat.flow"] .katex-display {\n  contain: layout style;\n}`),
    "block math is layout-contained under the same scope",
  );
  assert.ok(
    css.includes(
      `${scope} [data-sidebar-animating],\n` +
        `${scope} [data-sidebar-animating] * {\n  animation: none !important;\n}`,
    ),
    "only the animating sidebar subtree shares one animation-off block",
  );
  assert.ok(
    css.includes(
      `${scope} [data-slot="conversation.chat.flow"] > [data-chat-flow-key]` +
        `:not([hidden])` +
        `:not([data-chat-flow-kind="turn-tail"])` +
        `:not([data-chat-flow-kind="user"])` +
        `:not([data-chat-flow-kind="steering"])` +
        `:not(:empty)` +
        `:not(:has(> [data-slot="conversation.chat.node"]:empty)) {\n` +
        `  content-visibility: auto;\n  contain-intrinsic-size: auto 120px;\n}`,
    ),
    "off-screen flow rows skip layout while preserving hidden, tooltip and empty-seat rows",
  );
});

test("live preview still shows heading, body, bold, link, code, quote and table", () => {
  const { html } = renderSlot(boot(), "settings.section");
  const preview = html.slice(html.indexOf('class="ui-mod-preview"'));
  for (const marker of ["<h3", "<strong", "ui-mod-previewLink", "<blockquote", "<code", "<pre", "<table", "<th"]) {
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
  assert.equal(tokens["--dsh-ui-mod-accent-wash"].light, "#F0F4FD");
  assert.equal(runtime.attributes.get("data-ui-mod-reasoning-scroll"), "medium");
  assert.equal(runtime.attributes.get("data-ui-mod-composer-height"), "default");
  assert.equal(runtime.attributes.get("data-ui-mod-hide-new-session"), "on");
});

test("neutral accent turns structure grey and drops the blue", () => {
  const neutral = lastTokens(boot({ accent: "neutral" }));
  assert.equal(neutral["--dsh-ui-mod-accent"].light, "#6B7280");
  assert.equal(neutral["--dsw-specific-bubble"].light, "#F2F3F5");
  assert.notEqual(neutral["--dsh-ui-mod-accent"].light, lastTokens(boot({ accent: "blue" }))["--dsh-ui-mod-accent"].light);
});

test("workspace group rails reuse the six accents and no longer inject a row button", () => {
  const tokens = lastTokens(boot());
  for (const id of ACCENT_IDS) {
    assert.ok(tokens[`--dsh-ui-mod-workspace-group-${id}`], `missing ${id} rail token`);
    assert.ok(tokens[`--dsh-ui-mod-workspace-group-${id}-wash`], `missing ${id} wash token`);
  }
  assert.equal(tokens["--dsh-ui-mod-workspace-group-teal"].light, "#146F76");
  assert.equal(tokens["--dsh-ui-mod-workspace-group-teal"].dark, "#5FC7C0");
  // Group colour is group data, not chrome: a neutral page accent keeps them.
  assert.deepEqual(lastTokens(boot({ accent: "neutral" }))["--dsh-ui-mod-workspace-group-blue"], tokens["--dsh-ui-mod-workspace-group-blue"]);

  const css = boot().styles[0].textContent;
  for (const id of ACCENT_IDS) {
    assert.match(css, new RegExp(`html\\[data-ui-mod-workspace-groups="on"\\] \\[data-ui-mod-workspace-group-color="${id}"\\]`));
    assert.match(css, new RegExp(`--dsh-ui-mod-workspace-group-bar: var\\(--dsh-ui-mod-workspace-group-${id}\\)`));
  }
  // The tree is the containing block of the absolutely positioned rails and disables browser scroll anchoring.
  assert.match(css, /\[data-ui-mod-workspace-group-tree="true"\] \{\s*display: flex;\s*flex-direction: column;\s*min-width: 0;\s*position: relative;\s*overflow-anchor: none;/);
  // One rail element per group: a 2.5px pill on the leading edge, no indent and
  // no spliced pseudo-element on the sections themselves.
  assert.match(
    css,
    /\[data-ui-mod-workspace-group-rail\] \{\s*position: absolute;\s*left: 2px;\s*width: 2\.5px;\s*border-radius: 999px;[\s\S]{0,400}transition: top var\(--dsh-ui-mod-fold-duration, 180ms\) var\(--dsh-ui-mod-fold-ease, cubic-bezier\(0\.2, 0, 0, 1\)\), height var\(--dsh-ui-mod-fold-duration, 180ms\) var\(--dsh-ui-mod-fold-ease, cubic-bezier\(0\.2, 0, 0, 1\)\), opacity var\(--dsh-ui-mod-fold-duration, 180ms\) var\(--dsh-ui-mod-fold-ease, cubic-bezier\(0\.2, 0, 0, 1\)\);/,
  );
  assert.ok(!css.includes("[data-ui-mod-workspace-group-color]::before"), "the spliced per-section rail is gone");
  // Groups are separated by whitespace only — no hairline under a group.
  assert.match(css, /\[data-ui-mod-workspace-group-end="true"\] \{\s*margin-bottom: 6px;\s*\}/);
  assert.ok(!/\[data-ui-mod-workspace-group-end="true"\][\s\S]{0,160}border-bottom/.test(css), "the group end keeps no border");
  // The header keeps the official row radius instead of a drawn box.
  assert.match(css, /\[data-ui-mod-workspace-group-header\] \{[\s\S]{0,400}border-radius: 6px;/);
  assert.ok(!/\[data-ui-mod-workspace-group-header\] \{[\s\S]{0,400}border: /.test(css), "the folded header draws no box");
  assert.ok(!css.includes("ui-mod-workspace-group-assign"), "the workspace row no longer gets an injected button");
  assert.ok(!css.includes("ui-mod-workspace-group-popover"), "the old popover stylesheet is gone");
});

test("group headers inherit the top-level before/after insertion line styles", () => {
  const css = boot().styles[0].textContent;
  // The rule targets any direct tree child, so a header carrying
  // data-ui-mod-workspace-group-drop="before" | "after" gets the same 2px line
  // as a section (headers are direct children of the tree).
  assert.match(css, /\[data-ui-mod-workspace-group-drop\] \{\s*position: relative;/);
  assert.match(css, /> \[data-ui-mod-workspace-group-drop="before"\]::after/);
  assert.match(css, /> \[data-ui-mod-workspace-group-drop="after"\]::after/);
  assert.match(css, /\[data-ui-mod-workspace-group-drop="before"\]::after \{\s*top: -3px;/);
  assert.match(css, /\[data-ui-mod-workspace-group-drop="after"\]::after \{\s*bottom: -3px;/);
  // A top-level insertion overrides the group rail colour with the default accent.
  assert.match(
    css,
    /\[data-ui-mod-workspace-group-drop\]\[data-ui-mod-workspace-group-drop-top="true"\]::after \{\s*background: var\(--dsw-alias-state-business-primary\);\s*\}/,
  );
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
  assert.equal(lastTokens(runtime)["--dsh-ui-mod-accent"].light, "#6E4FA8");
  face.choose("reasoningScroll", "tall");
  await tick();
  assert.equal(runtime.attributes.get("data-ui-mod-reasoning-scroll"), "tall");
  face.choose("composerHeight", "compact");
  await tick();
  assert.equal(runtime.attributes.get("data-ui-mod-composer-height"), "compact");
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
  assert.equal(lastTokens(runtime)["--dsh-ui-mod-accent"].light, "#4176E6");
  assert.equal(state.atDefaults, true);
});

test("refused and failed writes revert to the accepted state", async () => {
  for (const setImpl of [() => false, () => { throw new Error("offline"); }]) {
    const runtime = boot({}, { setImpl });
    const page = renderSlot(runtime, "settings.section");
    page.face.choose("accent", "amber");
    await tick();
    await tick();
    assert.equal(lastTokens(runtime)["--dsh-ui-mod-accent"].light, "#4176E6");
    assert.match(renderSlot(runtime, "settings.section").html, /role="alert"/);
  }
});

test("teardown removes stylesheet, scroll attributes and listeners", () => {
  const runtime = boot();
  assert.equal(runtime.attributes.get("data-ui-mod-composer-height"), "default");
  assert.equal(runtime.attributes.get("data-ui-mod-hide-new-session"), "on");
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.styles.length, 0);
  assert.ok(!runtime.attributes.has("data-ui-mod-reasoning-scroll"));
  assert.ok(!runtime.attributes.has("data-ui-mod-composer-height"));
  assert.ok(!runtime.attributes.has("data-ui-mod-hide-new-session"));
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

test("bundle patch lists all eighteen fields with the shared defaults", () => {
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
    for (const deadKey of ["advanced.desc", "advanced.summary", "subagentModel.unknown", "subagentModel.panelTitle"]) {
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
  assert.match(css, /--dsh-ui-mod-heading-ink/);
  assert.match(css, /--dsh-ui-mod-strong-ink/);
  assert.match(css, /font-weight: 700/);
  assert.match(css, /scroll-margin-top: 20px/);
  assert.match(css, /nth-child\(even\)/);
  // The shipped stylesheet owns the code card, outline included: the plugin
  // must not restyle it any more.
  const codeCardRule = css.match(/\.md-code-block \{([^}]*)\}/);
  assert.equal(codeCardRule, null, "the code card must fall through to the shipped rule");
  assert.ok(!/\.md-code-block[^-]/.test(css), "no chat code-card selector may survive in the sheet");
  assert.ok(!css.includes("--dsh-ui-mod-rule"), "the retired edge token must not come back");
  assert.match(css, /--dsh-ui-mod-accent-wash/);
  assert.match(css, /\.ui-mod-group \{[\s\S]{0,200}flex-wrap: wrap/);
  assert.match(css, /\.ui-mod-groupText \{[\s\S]{0,200}flex: 1 1 200px/);
  assert.match(css, /\.ui-mod-dot \{[\s\S]{0,200}box-shadow: 0 0 0 1px var\(--dsw-alias-border-l4\)/);
  assert.ok(!css.includes("data-ui-mod-chrome"));
  assert.ok(!css.includes("data-ui-mod-shell"));
  assert.ok(!css.includes("data-ui-mod-tint"));
});

test("surface CSS caps reasoning at 240/360/520 and off emits nothing", () => {
  const css = boot().styles[0].textContent;
  assert.match(css, /html\[data-ui-mod-reasoning-scroll="compact"\][\s\S]{0,180}max-height: 240px/);
  assert.match(css, /html\[data-ui-mod-reasoning-scroll="medium"\][\s\S]{0,180}max-height: 360px/);
  assert.match(css, /html\[data-ui-mod-reasoning-scroll="tall"\][\s\S]{0,180}max-height: 520px/);
  assert.ok(css.includes("overscroll-behavior-y: auto"), "inner scroll must chain to the outer step group");
  assert.ok(!css.includes("overscroll-behavior: contain"), "contain would lock the scroll chain");
  assert.ok(!css.includes('data-ui-mod-reasoning-scroll="off"'));
});

test("reasoning scroll clips the wrapper, never the display:contents slot anchor", () => {
  const css = boot().styles[0].textContent;
  // The official row renders `div.thinkBody > [data-slot="…reasoning.body"]`,
  // and slot anchors are `display: contents`; clipping on the anchor is inert.
  const wrapper =
    '[data-variant="think"][data-expanded] div:has(> [data-slot="conversation.chat.reasoning.body"])';
  const levels = ["compact", "medium", "tall"];
  assert.ok(
    css.includes(`html:is(${levels.map((level) => `[data-ui-mod-reasoning-scroll="${level}"]`).join(", ")}) ${wrapper}`),
    "the shared reasoning rule must clip the wrapper div",
  );
  for (const level of levels) {
    assert.ok(
      css.includes(`html[data-ui-mod-reasoning-scroll="${level}"] ${wrapper}`),
      `missing ${level} max-height on the wrapper div`,
    );
  }
  // No rule may address the anchor itself as a scroll box.
  assert.ok(
    !/\[data-slot="conversation\.chat\.reasoning\.body"\]\s*\{/.test(css),
    "the slot anchor is display:contents and cannot be a scroll box",
  );
  const start = css.indexOf("html:is([data-ui-mod-reasoning-scroll");
  const shared = css.slice(start, css.indexOf("}", start));
  assert.match(shared, /overflow-y: auto/);
  assert.match(shared, /padding-right: 8px/);
  // The wrapper owns the official left indent; the plugin must not rewrite it.
  assert.ok(!/padding-left\s*:/.test(shared), "the native left indent must survive");
  assert.ok(!/padding:\s*4px/.test(shared), "the native shorthand must not be re-declared");
});

test("markdown body styles match the chat transcript and the preview, nothing else", () => {
  const css = boot().styles[0].textContent;
  // DSH's slot renderer always wraps `conversation.chat.flow` in a
  // `[data-slot="conversation.chat.flow"]` anchor, and ui-chat's own scroll
  // code queries it, so it is the stable transcript seam.
  const anchor = '[data-slot="conversation.chat.flow"]';
  assert.ok(css.includes(`${anchor} [class$="_markdown"]`), "the body variant probe is not scoped to the transcript");
  assert.ok(css.includes(`${anchor} [class*="_markdown "]`), "the compact variant probe is not scoped to the transcript");
  assert.ok(css.includes(".ui-mod-previewBody)"), "the Settings live preview must keep the shared scope");
  // `[data-markdown-variant]` only marks the compact variant and also matches
  // compact Markdown outside the transcript (e.g. the trajectory table); the
  // legacy `_local_hash_line` spelling predates the shipped `[hash]_[local]`
  // build, so neither probe may come back.
  assert.ok(!css.includes("[data-markdown-variant]"), "the compact attribute probe leaked outside the transcript");
  assert.ok(!css.includes('[class*="_markdown_"]'), "the legacy `_local_hash_line` probe no longer matches any build");

  // Every generated body rule must hang off the transcript anchor (or be the
  // plugin-owned preview), so plugin details, plans, questions and document
  // preview keep their shipped Markdown typography.
  const selectors = [...css.matchAll(/(?:^|\})\s*([^{}]+)\{/g)].map((match) => match[1].trim());
  const bodySelectors = selectors.filter((selector) => selector.includes("_markdown"));
  assert.ok(bodySelectors.length >= 10, `expected the full body rule set, found ${bodySelectors.length}`);
  for (const selector of bodySelectors) {
    assert.ok(selector.includes(anchor), `a Markdown rule escaped the transcript anchor: ${selector}`);
  }
  assert.ok(css.includes('.ui-mod-previewBody) strong'), "the markdown rules must consume the shared scope");

  // Match semantics: CSS Modules builds the root as `[hash]_[local]`, so the
  // body variant renders `SywfEa_markdown` and compact appends `…_compact`.
  const scoped = (classList, inChat) => {
    const classes = String(classList).trim();
    if (classes.split(/\s+/).includes("ui-mod-previewBody")) return true;
    if (!inChat) return false;
    return classes.endsWith("_markdown") || classes.includes("_markdown ");
  };
  assert.equal(scoped("SywfEa_markdown", true), true, "body variant inside the transcript must match");
  assert.equal(scoped("SywfEa_markdown Yalzwq_compact", true), true, "compact variant inside the transcript must match");
  assert.equal(scoped("SywfEa_markdown", false), false, "a plan/preview/document Markdown root must stay untouched");
  assert.equal(scoped("SywfEa_markdown Yalzwq_compact", false), false, "the trajectory table's compact Markdown must stay untouched");
  assert.equal(scoped("ui-mod-previewBody", false), true, "the Settings live preview keeps its own styles");
  assert.equal(scoped("_markdown_1ypvv_5", true), false, "the retired legacy spelling must not match");
  assert.equal(scoped("Yalzwq_compact", true), false, "a bare compact class is not a markdown root");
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
        `html\\[data-ui-mod-composer-height="${level}"\\] \\[data-composer-seat\\] \\{\\s*--dsh-composer-text-max-height: ${height}px;`,
      ),
      `missing ${level} composer rule`,
    );
  }
  assert.ok(!css.includes('data-ui-mod-composer-height="default"'), "default must keep the official 336px");
});

test("scrollbars use the official custom-property protocol, never native overrides", () => {
  const css = boot().styles[0].textContent;
  // Native declarations would make Chromium drop the official WebKit skin.
  assert.ok(!/(^|[;{]\s*)scrollbar-width\s*:/m.test(css), "bare scrollbar-width found");
  assert.ok(!/(^|[;{]\s*)scrollbar-color\s*:/m.test(css), "bare scrollbar-color found");

  const inner = css.slice(css.indexOf("html:is([data-ui-mod-reasoning-scroll"));
  assert.match(inner, /--dsh-scrollbar-width: 4px/);
  assert.match(inner, /--dsh-scrollbar-thumb-border: 0px/);
  assert.match(inner, /--dsh-scrollbar-track-margin: 4px/);
  assert.match(
    inner,
    /--dsh-scrollbar-thumb: color-mix\(in srgb, var\(--dsh-ui-mod-accent\) 28%, var\(--dsw-alias-scrollbar-bg-l2\)\)/,
  );
  assert.match(
    inner,
    /--dsh-scrollbar-thumb-hover: color-mix\(in srgb, var\(--dsh-ui-mod-accent\) 55%, var\(--dsw-alias-scrollbar-hover-l2\)\)/,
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

test("component CSS includes namespaced surface dots and the hover row", () => {
  const css = boot().styles[0].textContent;
  for (const name of ["mist", "paper", "sage"]) assert.ok(css.includes(`.ui-mod-dot-light-${name}`));
  for (const name of ["soft", "midnight", "dusk"]) assert.ok(css.includes(`.ui-mod-dot-dark-${name}`));
  for (const [name] of Object.entries(ACCENT_SWATCHES)) assert.ok(css.includes(`.ui-mod-dot-${name}`));
  assert.match(css, /\.ui-mod-hoverModel \{[\s\S]{0,200}--dsw-alias-label-secondary/);
  assert.match(css, /\.ui-mod-model-label \{[\s\S]{0,200}display: inline-flex/);
  assert.match(css, /\.ui-mod-model-provider \{[\s\S]{0,200}--dsw-alias-label-tertiary/);
  assert.match(css, /\.ui-mod-model-sep \{[\s\S]{0,200}opacity: 0\.55/);
  assert.match(css, /\.ui-mod-model-name \{[\s\S]{0,200}text-overflow: ellipsis/);
  assert.match(css, /\.ui-mod-model-badge \{[\s\S]{0,300}border-radius: 999px/);
  assert.match(css, /\.ui-mod-model-menu \{[\s\S]{0,300}flex-direction: column/);
  assert.match(css, /\.ui-mod-model-menu-name \{[\s\S]{0,200}font-size: 12\.5px/);
  assert.match(css, /\.ui-mod-model-menu-provider \{[\s\S]{0,200}font-size: 11px/);
  assert.match(css, /button:has\(\[data-ui-mod-model-placement="menu"\]\) \{[\s\S]{0,200}min-height: 44px/);
  assert.ok(css.includes(":focus-visible"));
  assert.ok(css.includes("@media (max-width: 560px)"));
});

// ── Subagent activity details slot ─────────────────────────────────────────
const DETAILS_SLOT = "conversation.session.panel.activity.item.details";

/** Two children share one display title; ids are the only stable handle. */
const SUBAGENT_SESSIONS = {
  projectionsBySession: {
    "sa-a": {
      values: {
        modelSelection: { next: { provider: "opencode-go", model: "deepseek-v4.1-flash", reasoningEffort: "high" } },
      },
    },
    "sa-b": {
      values: { modelSelection: { next: null, lastUsed: { provider: "anthropic", model: "opus-5.5", reasoningEffort: "medium" } } },
    },
    "sa-c": { values: {} },
  },
  byId: {
    "sa-summary-only": {
      projectionValues: { modelSelection: { next: { provider: "google", model: "gemini-3.8-flash" } } },
    },
    "sa-half": { projectionValues: { modelSelection: { next: { provider: "openai", model: "" } } } },
    "sa-empty": {},
  },
};

function renderModelRow(runtime, itemId, sessions = SUBAGENT_SESSIONS) {
  return renderSlot(runtime, DETAILS_SLOT, { itemId, sessions, t: translate });
}

test("the details entry is keyed by the official subagents activity", () => {
  const runtime = boot();
  const keyed = runtime.keyedSlots.get(`${DETAILS_SLOT}:subagents`);
  assert.ok(keyed, "the model row must occupy the subagents details cell");
  assert.equal(keyed.options.key, "subagents");
  assert.equal(keyed.options.store, undefined, "session slots never receive the root store");
  assert.equal(keyed.options.locale, "settings.uiMod");
  assert.equal(keyed.options.priority, -10, "a lower priority keeps the cell without throwing on a duplicate");
  assert.equal(runtime.slots["conversation.session.panel.section"], undefined, "the invisible bridge is gone");
});

test("the model row renders the hovered child's route, keyed by item id", () => {
  const runtime = boot();
  const siblingA = renderModelRow(runtime, "sa-a");
  const siblingB = renderModelRow(runtime, "sa-b");
  // Identical display titles are irrelevant: the row resolves by itemId.
  assert.match(siblingA.html, /data-ui-mod-hover-model/);
  assert.match(siblingA.html, /模型：/);
  assert.match(siblingA.html, /opencode-go\/deepseek-v4\.1-flash · high/);
  assert.match(siblingB.html, /anthropic\/opus-5\.5 · medium/);
});

test("the model row falls back to the summary projection and stays silent without a route", () => {
  const runtime = boot();
  assert.match(renderModelRow(runtime, "sa-summary-only").html, /google\/gemini-3\.8-flash/);
  // The live projection wins over the summary copy when both exist.
  const shadowed = {
    projectionsBySession: { "sa-b": { values: { modelSelection: { next: { provider: "deepseek", model: "v4.1" } } } } },
    byId: { "sa-b": { projectionValues: { modelSelection: { next: { provider: "anthropic", model: "opus-5.5" } } } } },
  };
  const live = renderModelRow(runtime, "sa-b", shadowed);
  assert.match(live.html, /deepseek\/v4\.1/);
  assert.ok(!live.html.includes("opus-5.5"), "the live projection must shadow the summary copy");
  // No route: no projection, a bare provider, an empty selection, or an unknown id.
  assert.equal(renderModelRow(runtime, "sa-c").html, "");
  assert.equal(renderModelRow(runtime, "sa-half").html, "");
  assert.equal(renderModelRow(runtime, "sa-empty").html, "");
  assert.equal(renderModelRow(runtime, "no-such-session").html, "");
  assert.equal(renderSlot(runtime, DETAILS_SLOT, { sessions: SUBAGENT_SESSIONS, t: translate }).html, "");
});

test("resolveSubagentModelRoute rejects half routes and keeps the effort suffix", () => {
  assert.equal(resolveSubagentModelRoute(undefined), null);
  assert.equal(resolveSubagentModelRoute({}), null);
  assert.equal(resolveSubagentModelRoute({ next: { provider: " ", model: "x" } }), null);
  assert.equal(resolveSubagentModelRoute({ next: { provider: "x", model: "  " } }), null);
  assert.deepEqual(resolveSubagentModelRoute({ lastUsed: { provider: "p", model: "m" } }), {
    provider: "p",
    model: "m",
    effort: "",
    text: "p/m",
  });
  assert.equal(resolveSubagentModelRoute({ next: { provider: "p", model: "m", reasoningEffort: " high " } }).text, "p/m · high");
});

test("the row renders without a document, observer or cleanup handle", () => {
  // The module is a pure component unit: it takes the element factory and reads
  // one projection, so it renders where no DOM exists at all.
  const h = (type, props, ...children) => ({ type, props, children });
  const Row = createSubagentModelRow(h);
  const saved = { document: globalThis.document, MutationObserver: globalThis.MutationObserver };
  delete globalThis.document;
  delete globalThis.MutationObserver;
  try {
    const useSessions = (selector) => selector(SUBAGENT_SESSIONS);
    const tree = Row({ itemId: "sa-a", useSessions, t: translate });
    assert.equal(tree.type, "div");
    assert.equal(tree.props["data-ui-mod-hover-model"], "");
    assert.match(render(tree), /opencode-go\/deepseek-v4\.1-flash · high/);
    assert.equal(Row({ itemId: "sa-c", useSessions, t: translate }), null);
  } finally {
    globalThis.document = saved.document;
    globalThis.MutationObserver = saved.MutationObserver;
  }
});

test("the subagent model switch mounts and unmounts the details entry", async () => {
  const runtime = boot();
  const before = runtime.keyedSlots.get(`${DETAILS_SLOT}:subagents`);
  assert.ok(before);

  const settingsPage = renderSlot(runtime, "settings.section");
  settingsPage.face.choose("subagentModel", false);
  await tick();
  assert.equal(runtime.keyedSlots.get(`${DETAILS_SLOT}:subagents`), undefined, "off must drop the registration");
  assert.equal(runtime.slots[DETAILS_SLOT], undefined);

  settingsPage.face.choose("subagentModel", true);
  await tick();
  const after = runtime.keyedSlots.get(`${DETAILS_SLOT}:subagents`);
  assert.ok(after, "on must register the entry again");
  assert.notEqual(after, before, "the switch must mint a fresh registration");
  assert.match(renderModelRow(runtime, "sa-a").html, /deepseek-v4\.1-flash/);
});

test("teardown disposes the details entry", () => {
  const runtime = boot();
  assert.ok(runtime.keyedSlots.get(`${DETAILS_SLOT}:subagents`));
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.keyedSlots.get(`${DETAILS_SLOT}:subagents`), undefined);
  assert.equal(runtime.slots[DETAILS_SLOT], undefined);
});

test("the details entry is declaration-gated through slots.inject", () => {
  // DSH's SlotCore throws when a registration targets an undeclared slot, and
  // hosts older than 0.3.0-alpha.1 never declare this one. `slots.inject` runs
  // its callback only once a declaration exists, so the entry waits instead of
  // failing plugin startup.
  const runtime = createRuntime();
  const injected = [];
  const original = runtime.ctx.slots.inject;
  runtime.ctx.slots.inject = (key, callback) => {
    injected.push(key);
    return original(key, callback);
  };
  client.apply(runtime.ctx);
  assert.ok(injected.includes(DETAILS_SLOT), "the details slot must be waited for, not registered blind");
  assert.ok(runtime.keyedSlots.get(`${DETAILS_SLOT}:subagents`));
  assert.match(renderModelRow(runtime, "sa-a").html, /deepseek-v4\.1-flash/);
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
      for (const name of [...INK_TOKENS, "--dsw-alias-link", "--dsh-ui-mod-quote-ink"]) {
        const ink = concrete(tokens, name, scheme);
        const ratio = contrastRatio(ink, background);
        assert.ok(ratio >= 4.5, `${name} on page (${JSON.stringify(combo)}/${scheme}) is ${ratio.toFixed(2)}`);
      }
      for (const plate of ["--dsw-specific-bubble", "--dsw-specific-bubble-highlight", "--dsh-ui-mod-accent-wash"]) {
        const bg = concrete(tokens, plate, scheme);
        const primary = concrete(tokens, "--dsw-alias-label-primary", scheme);
        const ratio = contrastRatio(primary, bg);
        assert.ok(ratio >= 4.5, `primary on ${plate} (${JSON.stringify(combo)}/${scheme}) is ${ratio.toFixed(2)}`);
      }
      const inlineInk = concrete(tokens, "--dsh-ui-mod-inline-ink", scheme);
      const inlinePlate = concrete(tokens, "--dsw-alias-markdown-inline-code", scheme);
      assert.ok(contrastRatio(inlineInk, inlinePlate) >= 4.5, `inline code (${JSON.stringify(combo)})`);
      const bannerInk = concrete(tokens, "--dsh-ui-mod-banner-ink", scheme);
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

test("contrast: the accent clears 3:1 and dividers stay subordinate", () => {
  for (const combo of surfaces(false)) {
    for (const accent of ACCENT_IDS) {
      const tokens = buildTokenMap({ ...DEFAULTS, ...combo, accent });
      for (const [scheme, preset] of [
        ["light", combo.light],
        ["dark", combo.dark],
      ]) {
        const background = pageBase(tokens, preset, scheme);
        const accentRatio = contrastRatio(concrete(tokens, "--dsh-ui-mod-accent", scheme), background);
        const dividerRatio = contrastRatio(concrete(tokens, "--dsh-ui-mod-divider", scheme), background);
        assert.ok(accentRatio >= 3, `accent (${accent}/${preset}/${scheme}) is ${accentRatio.toFixed(2)}`);
        assert.ok(dividerRatio >= 1.5 && dividerRatio < accentRatio);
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
  // Only the subagent model row is keyed; no right-sidebar tab is registered.
  assert.deepEqual([...runtime.keyedSlots.keys()], [`${DETAILS_SLOT}:subagents`]);
  assert.deepEqual(Object.keys(runtime.slots).sort(), [
    "conversation.input.model.label",
    "conversation.session.panel.activity.item.details",
    "settings.general.item",
    "settings.launcher",
    "settings.section",
    "shell.overlay",
    "sidebar.session.action",
  ]);
});

test("sidebar tab: registers settings tab and guide, cleans up on teardown without sharing root store", () => {
  const runtime = boot({}, { sidebarRightTabs: true });

  assert.deepEqual([...runtime.sidebarTabs.keys()], ["dsh-ui-mod:settings"]);
  const settingsTab = runtime.sidebarTabs.get("dsh-ui-mod:settings");
  assert.equal(settingsTab.kind, "ui-mod-settings");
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
  const idxGeneral = html1.indexOf('data-ui-mod-section-id="general"');
  const idxModels = html1.indexOf('data-ui-mod-section-id="models"');
  const idxReading = html1.indexOf('data-ui-mod-section-id="dsh-ui-mod"');
  assert.ok(idxGeneral >= 0 && idxModels > idxGeneral && idxReading > idxModels, "sections must sort ascending by order");
  assert.equal(factoryCalls.at(-1).name, "settings.section.view");
  assert.equal(factoryCalls.at(-1).props.id, "general");

  // Switch to the models section.
  const modelsBtn = findElement(mounted.tree, (node) => node.props?.["data-ui-mod-section-id"] === "models");
  assert.ok(modelsBtn);
  modelsBtn.props.onClick();
  assert.equal(factoryCalls.at(-1).props.id, "models");
  assert.ok(mounted.html.includes("view:models"));

  // Invoke close callback passed into settings.section.view.
  factoryCalls.at(-1).props.close();
  assert.equal(closedCount, 1);
  mounted.unmount();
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
  assert.match(wideRender.html, /class="ui-mod-direct-settings"/);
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
  assert.ok(!collapsedRender.html.includes("ui-mod-direct-settings-label"));

  const { face } = renderSlot(runtime, "settings.section");
  face.choose("sidebarDirectSettings", false);
  await tick();
  assert.equal(runtime.settings.sidebarDirectSettings, false);
  assert.equal(runtime.slots["settings.launcher"], undefined);

  face.choose("sidebarDirectSettings", true);
  await tick();
  assert.ok(runtime.slots["settings.launcher"]);
});

test("hideSidebarNewSession toggles sidebar.session.action HOC and data-ui-mod-hide-new-session attribute", async () => {
  const runtime = boot();
  assert.equal(runtime.attributes.get("data-ui-mod-hide-new-session"), "on");
  assert.ok(runtime.slots["sidebar.session.action"]);
  const css = runtime.styles[0].textContent;
  assert.match(
    css,
    /html\[data-ui-mod-hide-new-session="on"\] \[data-slot="sidebar"\] div:has\(> \[data-slot="sidebar\.session\.action"\]\)/,
  );
  assert.match(css, /\[data-ui-mod-hidden-panel="true"\]\s*\{\s*display: none !important;/);

  const rendered = renderSlot(runtime, "sidebar.session.action", { wide: true });
  assert.equal(rendered.html, "");

  const { face } = renderSlot(runtime, "settings.section");
  face.choose("hideSidebarNewSession", false);
  await tick();
  assert.equal(runtime.attributes.has("data-ui-mod-hide-new-session"), false);
  assert.equal(runtime.slots["sidebar.session.action"], undefined);

  face.choose("hideSidebarNewSession", true);
  await tick();
  assert.equal(runtime.attributes.get("data-ui-mod-hide-new-session"), "on");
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
  const pluginsIdx = html.indexOf('data-ui-mod-panel-id="plugins"');
  const schedulesIdx = html.indexOf('data-ui-mod-panel-id="schedules"');
  const moreIdx = html.indexOf('data-ui-mod-panel-id="more"');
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
  const schedulesChip = findElement(expandTree(tree), (node) => node.props?.["data-ui-mod-panel-id"] === "schedules");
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
  assert.ok(emptySection.html.includes('data-ui-mod-panel-id="more"'));
});

test("installSidebarPanelHider marks hidden items and nav, reacts to mutations, and cleans up", async () => {
  const dom = installSidebarNavDom();
  const plugins = dom.addPanelItem({ label: "Plugins" });
  const schedules = dom.addPanelItem({ label: "Automation tasks" });
  const more = dom.addPanelItem({ label: "More", isMore: true });

  let spec = { hideMore: false, hiddenLabels: new Set(["Automation tasks"]) };
  const dispose = installSidebarPanelHider({ getHiddenSpecs: () => spec });

  assert.equal(plugins.wrapper.getAttribute("data-ui-mod-hidden-panel"), null);
  assert.equal(schedules.wrapper.getAttribute("data-ui-mod-hidden-panel"), "true");
  assert.equal(more.wrapper.getAttribute("data-ui-mod-hidden-panel"), null);
  assert.equal(dom.nav.getAttribute("data-ui-mod-hidden-panel"), null);

  // Hiding all items also hides <nav>.
  spec = { hideMore: true, hiddenLabels: new Set(["Plugins", "Automation tasks"]) };
  dispose.refresh();
  assert.equal(plugins.wrapper.getAttribute("data-ui-mod-hidden-panel"), "true");
  assert.equal(schedules.wrapper.getAttribute("data-ui-mod-hidden-panel"), "true");
  assert.equal(more.wrapper.getAttribute("data-ui-mod-hidden-panel"), "true");
  assert.equal(dom.nav.getAttribute("data-ui-mod-hidden-panel"), "true");

  // Newly added item via MutationObserver gets marked after microtask flush.
  const review = dom.addPanelItem({ label: "Code review" });
  spec = { hideMore: true, hiddenLabels: new Set(["Plugins", "Automation tasks", "Code review"]) };
  dom.notify([{ target: dom.nav, addedNodes: [review.wrapper], removedNodes: [] }]);
  await tick();
  assert.equal(review.wrapper.getAttribute("data-ui-mod-hidden-panel"), "true");
  assert.equal(dom.nav.getAttribute("data-ui-mod-hidden-panel"), "true");

  // Dispose strips all attributes and disconnects observer.
  dispose();
  assert.equal(plugins.wrapper.getAttribute("data-ui-mod-hidden-panel"), null);
  assert.equal(schedules.wrapper.getAttribute("data-ui-mod-hidden-panel"), null);
  assert.equal(more.wrapper.getAttribute("data-ui-mod-hidden-panel"), null);
  assert.equal(review.wrapper.getAttribute("data-ui-mod-hidden-panel"), null);
  assert.equal(dom.nav.getAttribute("data-ui-mod-hidden-panel"), null);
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

test("stepAutoAccordion ignores non-step flow kinds (ui-mod-system-prompt, turn-tail) even with aria-expanded and shimmer", async () => {
  const dom = installStepAccordionDom();
  const group = dom.addGroup({ turn: "15", expanded: false, shimmer: true });
  const think = dom.addStep({ parent: group.contentEl, variant: "think", state: "running", expanded: false });

  const sysPromptNode = dom.createElement("div");
  sysPromptNode.setAttribute("data-chat-flow-kind", "ui-mod-system-prompt");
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
  assert.equal(runtime.keyedSlots.has("conversation.chat.node:ui-mod-system-prompt"), false);
});

test("showSystemPrompt: registers definitions and slot without root store, hot-toggles and cleans up", async () => {
  const runtime = boot({}, { uiConversation: true });
  assert.deepEqual([...runtime.uiConversationDefs.keys()].sort(), [
    "ui-mod-system-prompt-msg",
    "ui-mod-system-prompt-req",
  ]);
  const slotEntry = runtime.keyedSlots.get("conversation.chat.node:ui-mod-system-prompt");
  assert.ok(slotEntry, "conversation.chat.node:ui-mod-system-prompt must be registered");
  assert.equal(slotEntry.options.store, undefined, "session-scope slot must never share root store");
  assert.deepEqual([...runtime.handleScopes.values()], ["root"]);

  // Turning showSystemPrompt off unregisters immediately.
  const { face } = renderSlot(runtime, "settings.section");
  face.choose("showSystemPrompt", false);
  await tick();
  assert.equal(runtime.settings.showSystemPrompt, false);
  assert.equal(runtime.uiConversationDefs.size, 0);
  assert.equal(runtime.keyedSlots.has("conversation.chat.node:ui-mod-system-prompt"), false);

  // Turning it back on restores everything.
  face.choose("showSystemPrompt", true);
  await tick();
  assert.equal(runtime.settings.showSystemPrompt, true);
  assert.deepEqual([...runtime.uiConversationDefs.keys()].sort(), [
    "ui-mod-system-prompt-msg",
    "ui-mod-system-prompt-req",
  ]);
  assert.equal(runtime.keyedSlots.has("conversation.chat.node:ui-mod-system-prompt"), true);

  // Teardown disposes definitions and slot.
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.uiConversationDefs.size, 0);
  assert.equal(runtime.keyedSlots.has("conversation.chat.node:ui-mod-system-prompt"), false);
});

test("showSystemPrompt: extracts initial system prompt, anchors before Turn 1, deduplicates and skips updates", () => {
  const runtime = boot({}, { uiConversation: true });
  const msgDef = runtime.uiConversationDefs.get("ui-mod-system-prompt-msg");
  const reqDef = runtime.uiConversationDefs.get("ui-mod-system-prompt-req");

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
  assert.equal(node1.kind, "ui-mod-system-prompt");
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
        kind === "ui-mod-system-prompt-msg"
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
        kind === "ui-mod-system-prompt-msg"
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
  assert.equal(hiddenNode.kind, "ui-mod-system-prompt");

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
        kind === "ui-mod-system-prompt-msg"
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
  assert.equal(fallbackNode.kind, "ui-mod-system-prompt");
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
        kind === "ui-mod-system-prompt-req"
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

  const slotEntry = runtime.keyedSlots.get("conversation.chat.node:ui-mod-system-prompt");
  assert.ok(slotEntry);

  const promptText = "Line 1: System rules\nLine 2: Keep output concise.";
  const mounted = hookRuntime.mount(slotEntry.Component, () => ({
    node: { data: { text: promptText } },
    t: translate,
  }));

  // Collapsed by default (grid wrapper stays mounted with aria-hidden for smooth fold animation).
  assert.ok(mounted.html.includes(zhSettings["systemPrompt.title"]));
  assert.ok(mounted.html.includes(zhSettings["systemPrompt.chars"].replace("{count}", String(promptText.length))));
  assert.ok(!mounted.html.includes('data-open="true"'), "must start collapsed");
  const collapsedWrap = findElement(
    mounted.tree,
    (el) => el.type === "div" && el.props?.className === "ui-mod-system-prompt-collapse",
  );
  assert.ok(collapsedWrap);
  assert.equal(collapsedWrap.props["aria-hidden"], "true");
  const collapsedCopy = findElement(
    mounted.tree,
    (el) => el.type === "button" && el.props?.["data-ui-mod-system-prompt-copy"] === "true",
  );
  assert.ok(collapsedCopy);
  assert.equal(collapsedCopy.props.tabIndex, -1);

  const toggleBtn = findElement(
    mounted.tree,
    (el) => el.type === "button" && el.props?.["data-ui-mod-system-prompt-toggle"] === "true",
  );
  assert.ok(toggleBtn);
  assert.equal(toggleBtn.props["aria-expanded"], false);

  // Click to expand.
  toggleBtn.props.onClick();
  assert.ok(mounted.html.includes('data-open="true"'));
  assert.ok(mounted.html.includes('data-ui-mod-system-prompt-body="true"'));
  assert.ok(mounted.html.includes(`<pre class="ui-mod-system-prompt-pre">${promptText}</pre>`));
  const expandedWrap = findElement(
    mounted.tree,
    (el) => el.type === "div" && el.props?.className === "ui-mod-system-prompt-collapse",
  );
  assert.equal(expandedWrap.props["aria-hidden"], undefined);
  const expandedToggle = findElement(
    mounted.tree,
    (el) => el.type === "button" && el.props?.["data-ui-mod-system-prompt-toggle"] === "true",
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
      (el) => el.type === "button" && el.props?.["data-ui-mod-system-prompt-copy"] === "true",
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

  // CSS verification: official scrollbar variables, fold animation curve, and zero bare scrollbar-width / scrollbar-color.
  const css = runtime.styles[0].textContent;
  assert.ok(!/(^|[;{]\s*)scrollbar-width\s*:/m.test(css), "bare scrollbar-width found");
  assert.ok(!/(^|[;{]\s*)scrollbar-color\s*:/m.test(css), "bare scrollbar-color found");
  assert.match(css, /--dsh-ui-mod-fold-duration: 180ms;/);
  assert.match(css, /--dsh-ui-mod-fold-ease: cubic-bezier\(0\.2, 0, 0, 1\);/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*--dsh-ui-mod-fold-duration: 0ms;/);
  assert.match(css, /\.ui-mod-system-prompt-collapse \{[\s\S]{0,400}grid-template-rows: 0fr;/);
  assert.match(css, /\.ui-mod-system-prompt\[data-open="true"\] > \.ui-mod-system-prompt-collapse \{[\s\S]{0,400}grid-template-rows: 1fr;/);
  assert.match(css, /\.ui-mod-system-prompt-pre \{[\s\S]{0,600}max-height: 280px/);
  assert.match(css, /\.ui-mod-system-prompt-pre \{[\s\S]{0,600}--dsh-scrollbar-width: 4px/);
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
    '<span class="ui-mod-model-label" data-ui-mod-model-placement="trigger" data-ui-mod-model-provider="openrouter" title="OpenRouter / DeepSeek-R1">' +
      '<span class="ui-mod-model-badge" data-tone="accent">New</span>' +
      '<span class="ui-mod-model-provider">OpenRouter</span>' +
      '<span class="ui-mod-model-sep" aria-hidden="true">/</span>' +
      '<span class="ui-mod-model-name">DeepSeek-R1</span>' +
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
    '<span class="ui-mod-model-menu" data-ui-mod-model-placement="menu" data-ui-mod-model-provider="siliconflow" title="siliconflow / deepseek-ai/DeepSeek-V3">' +
      '<span class="ui-mod-model-menu-name">' +
      '<span class="ui-mod-model-name">deepseek-ai/DeepSeek-V3</span>' +
      '<span class="ui-mod-model-badge">极速</span>' +
      "</span>" +
      '<span class="ui-mod-model-menu-provider">siliconflow</span>' +
      "</span>",
  );
  assert.ok(!menuRender.html.includes("ui-mod-model-sep"));

  // Localized badge fallback to en / first non-empty string when zh is absent.
  const menuEnBadge = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "together", name: "Together AI" },
    model: { id: "qwen-2.5", name: "Qwen 2.5", badge: { text: { jp: "推奨", en: "Pro" } } },
    placement: "menu",
  });
  assert.ok(menuEnBadge.html.includes('<span class="ui-mod-model-badge">Pro</span>'));

  const menuFirstNonEmptyBadge = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "together", name: "Together AI" },
    model: { id: "qwen-2.5", name: "Qwen 2.5", badge: { text: { zh: "  ", fr: "Nouveau" } } },
    placement: "menu",
  });
  assert.ok(menuFirstNonEmptyBadge.html.includes('<span class="ui-mod-model-badge">Nouveau</span>'));

  // Option placement omits provider (options are already grouped under provider headings) and appends optional badge.
  const optionRender = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "openrouter", name: "OpenRouter" },
    model: { id: "deepseek/deepseek-r1", name: "DeepSeek-R1", badge: { text: "Beta" } },
    placement: "option",
    selected: false,
  });
  assert.equal(
    optionRender.html,
    '<span class="ui-mod-model-label"><span class="ui-mod-model-name">DeepSeek-R1</span><span class="ui-mod-model-badge">Beta</span></span>',
  );

  // Option without badge renders only modelName without provider.
  const plainOptionRender = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "openrouter", name: "OpenRouter" },
    model: { id: "deepseek/deepseek-r1", name: "DeepSeek-R1" },
    placement: "option",
  });
  assert.equal(
    plainOptionRender.html,
    '<span class="ui-mod-model-label"><span class="ui-mod-model-name">DeepSeek-R1</span></span>',
  );

  // Empty provider in trigger falls back to rendering modelName only.
  const emptyProviderTrigger = renderSlot(runtime, "conversation.input.model.label", {
    provider: { id: "", name: "   " },
    model: { id: "local-model", name: "Local Model" },
    placement: "trigger",
  });
  assert.equal(
    emptyProviderTrigger.html,
    '<span class="ui-mod-model-label"><span class="ui-mod-model-name">Local Model</span></span>',
  );
});

// ── Left-sidebar workspace groups ────────────────────────────────────────────
const GROUP_STORAGE_KEY = "dsh-ui-mod:workspace-groups-collapsed:v1";
const TOP_ORDER_STORAGE_KEY = "dsh-ui-mod:workspace-groups-top-order:v1";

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
  return dom.tree.children.filter((child) => child.hasAttribute?.("data-ui-mod-workspace-group-header"));
}

function headerOf(dom, groupId) {
  return headersOf(dom).find((header) => header.getAttribute("data-ui-mod-workspace-group-header") === groupId) ?? null;
}

function menuOf(dom) {
  return dom.body.children.find((child) => child.hasAttribute?.("data-ui-mod-workspace-group-menu")) ?? null;
}

function cardOf(dom) {
  return dom.body.children.find((child) => child.hasAttribute?.("data-ui-mod-workspace-group-card")) ?? null;
}

function panelAction(panel, action) {
  return panel?.querySelector?.(`[data-ui-mod-workspace-group-action="${action}"]`) ?? null;
}

function groupPanelOf(dom, kind) {
  return dom.body.children.find(
    (child) => child.getAttribute?.("data-ui-mod-workspace-group-panel") === kind,
  ) ?? null;
}

function spriteHref(el) {
  return el?.querySelector?.("use")?.getAttribute("href") ?? null;
}

function selectedSections(dom) {
  return dom.sections.filter((section) => section.getAttribute("data-ui-mod-workspace-group-selected") === "true");
}

function railsOf(dom) {
  return dom.tree.children.filter((child) => child.hasAttribute?.("data-ui-mod-workspace-group-rail"));
}

function railOf(dom, groupId) {
  return railsOf(dom).find((rail) => rail.getAttribute("data-ui-mod-workspace-group-rail") === groupId) ?? null;
}

/** Give a group a measurable layout: header at `top`, members stacked below. */
function layoutGroup(dom, groupId, { top = 0, headerHeight = 28, memberHeight = 56 } = {}) {
  const header = headerOf(dom, groupId);
  if (!header) throw new Error(`no header for ${groupId}`);
  header.offsetTop = top;
  header.offsetHeight = headerHeight;
  let cursor = top + headerHeight;
  for (const section of dom.sections) {
    if (section.getAttribute("data-ui-mod-workspace-group-member") !== groupId) continue;
    section.offsetTop = cursor;
    section.offsetHeight = memberHeight;
    cursor += memberHeight;
  }
  return { headerHeight, cursor };
}

/** Give an element an explicit viewport box for drag hit-testing. */
function setBox(el, top, height = 28) {
  el.getBoundingClientRect = () => ({
    top,
    bottom: top + height,
    left: 0,
    right: 100,
    width: 100,
    height,
  });
}

/** Four groups anchored at ws-1..ws-4 with a clear gap before the last group. */
function mountFourGroups() {
  const mount = mountWorkspaceGroups(
    groupsJson([
      { id: "g1", name: "一", slot: 0, workspaces: ["ws-1"] },
      { id: "g2", name: "二", slot: 1, workspaces: ["ws-2"] },
      { id: "g3", name: "三", slot: 2, workspaces: ["ws-3"] },
      { id: "g4", name: "四", slot: 3, workspaces: ["ws-4"] },
    ]),
    { workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }, { key: "ws-4" }] },
  );
  const { dom } = mount;
  for (const [groupId, top] of [["g1", 0], ["g2", 100], ["g3", 200], ["g4", 400]]) {
    setBox(headerOf(dom, groupId), top);
  }
  for (const [index, top] of [[0, 28], [1, 128], [2, 228], [3, 428]]) {
    setBox(dom.sections[index], top, 56);
  }
  return mount;
}

/** The same four rows, but ws-2 stays ungrouped between g1 and g3. */
function mountFourGroupsWithUngrouped() {
  const mount = mountWorkspaceGroups(
    groupsJson([
      { id: "g1", name: "一", slot: 0, workspaces: ["ws-1"] },
      { id: "g3", name: "三", slot: 2, workspaces: ["ws-3"] },
      { id: "g4", name: "四", slot: 3, workspaces: ["ws-4"] },
    ]),
    { workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }, { key: "ws-4" }] },
  );
  const { dom } = mount;
  for (const [groupId, top] of [["g1", 0], ["g3", 200], ["g4", 400]]) {
    setBox(headerOf(dom, groupId), top);
  }
  for (const [index, top, height] of [[0, 28, 56], [1, 100, 40], [2, 228, 56], [3, 428, 56]]) {
    setBox(dom.sections[index], top, height);
  }
  return mount;
}

/** An expanded two-member group, a 2px member gap, and a real top-level gap after it. */
function mountExpandedGroupWithGap() {
  const mount = mountWorkspaceGroups(
    groupsJson([
      { id: "g1", name: "研究", workspaces: ["ws-1", "ws-2"], slot: 0 },
      { id: "g2", name: "另一组", workspaces: ["ws-4"], slot: 3 },
    ]),
    { workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }, { key: "ws-4" }] },
  );
  const { dom } = mount;
  setBox(headerOf(dom, "g1"), 0);
  setBox(dom.sections[0], 28, 56);
  setBox(dom.rows[0], 28, 56);
  setBox(dom.sections[1], 86, 56);
  setBox(dom.rows[1], 86, 56);
  setBox(dom.sections[2], 200, 40);
  setBox(dom.rows[2], 200, 40);
  setBox(headerOf(dom, "g2"), 300);
  setBox(dom.sections[3], 328, 56);
  setBox(dom.rows[3], 328, 56);
  return mount;
}

const rightClick = (el, x = 40, y = 60) =>
  el.dispatchEvent({ type: "contextmenu", clientX: x, clientY: y, button: 2 });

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
      { id: "g2", name: " 乙 ", color: "teal", workspaces: ["w-3", "w-3", " w-1 ", "", 3] },
      { id: "g2", name: "duplicate id", workspaces: ["w-9"] },
      { id: "g1", name: "", color: "rainbow", workspaces: ["w-1", "w-2"] },
      { id: "g4", name: "灰度", color: "neutral", workspaces: ["w-4"] },
      { id: "g3", workspaces: [] },
      null,
      "bad",
    ]),
  );
  assert.deepEqual(JSON.parse(normalized), [
    { id: "g2", name: "乙", color: "teal", workspaces: ["w-3", "w-1"] },
    { id: "g1", name: "g1", color: "blue", workspaces: ["w-2"] },
    { id: "g4", name: "灰度", color: "neutral", workspaces: ["w-4"] },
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
    [{ id: "g1", name: "A", color: "blue", workspaces: ["ws-1"] }],
  );
  assert.equal(readSettings({ workspaceGroupsData: "[]" }).workspaceGroupsData, "");
  assert.equal(readSettings({ workspaceGroupsData: 7 }).workspaceGroupsData, "");
  assert.equal(FIELD_OPTIONS.workspaceGroups, null);
  assert.equal(FIELD_OPTIONS.workspaceGroupsData, "string");
  assert.equal(settings.hideWorkspaces, true);
  assert.equal(readSettings({ hideWorkspaces: false }).hideWorkspaces, false);
  assert.equal(readSettings({ hideWorkspaces: "yes" }).hideWorkspaces, true);
  assert.equal(FIELD_OPTIONS.hideWorkspaces, null);
  assert.equal(FIELD_NAMES.length, 18);
});

test("workspace groups order sections, add colour rails and never touch the official row", () => {
  const mount = mountWorkspaceGroups(
    groupsJson([
      { id: "g1", name: "甲组", color: "teal", workspaces: ["ws-2"] },
      { id: "g2", name: "乙组", workspaces: ["ws-1"] },
      { id: "empty", name: "空组", workspaces: ["missing"] },
    ]),
    { workspaces: [{ key: "ws-1" }, { key: "ws-2", nested: "child-1" }, { key: "ws-3" }] },
  );
  const { dom } = mount;
  const [ws1, ws2, ws3] = dom.sections;
  assert.equal(dom.tree.getAttribute("data-ui-mod-workspace-group-tree"), "true");

  const headers = headersOf(dom);
  assert.equal(headers.length, 2, "only non-empty groups get a header");
  // A group without a stored slot is anchored to its first member's tree slot,
  // so `g2` (workspace `ws-1`, index 0) renders first and `g1` right after.
  assert.equal(headerOf(dom, "g2").style.order, "0");
  assert.equal(headerOf(dom, "g1").style.order, "2000");

  // Members sit inside their group's block; ungrouped rows keep tree order.
  assert.equal(ws2.getAttribute("data-ui-mod-workspace-group-member"), "g1");
  assert.equal(ws2.style.order, "2001");
  assert.equal(ws1.getAttribute("data-ui-mod-workspace-group-member"), "g2");
  assert.equal(ws1.style.order, "1");
  assert.equal(ws3.hasAttribute("data-ui-mod-workspace-group-member"), false);
  assert.equal(ws3.style.order, "4000", "the ungrouped workspace keeps its own slot");

  // Colour comes from the group and defaults to blue; nothing is indented.
  assert.equal(ws2.getAttribute("data-ui-mod-workspace-group-color"), "teal");
  assert.equal(ws1.getAttribute("data-ui-mod-workspace-group-color"), "blue");
  assert.equal(ws3.hasAttribute("data-ui-mod-workspace-group-color"), false);
  assert.equal(headerOf(dom, "g1").getAttribute("data-ui-mod-workspace-group-color"), "teal");
  for (const section of dom.sections) {
    assert.equal(section.style.padding, undefined);
    assert.equal(section.style.marginInlineStart, undefined);
  }

  // The expanded group marks its last member as the group end.
  assert.equal(ws2.getAttribute("data-ui-mod-workspace-group-end"), "true");
  assert.equal(ws1.getAttribute("data-ui-mod-workspace-group-end"), "true");
  assert.equal(headerOf(dom, "g1").hasAttribute("data-ui-mod-workspace-group-end"), false);

  const g1Header = headerOf(dom, "g1");
  assert.equal(g1Header.getAttribute("role"), "button");
  assert.equal(g1Header.getAttribute("tabindex"), "0");
  assert.equal(g1Header.getAttribute("aria-expanded"), "true");
  assert.equal(childWithAttr(g1Header, "data-ui-mod-workspace-group-count").textContent, "1");
  assert.equal(g1Header.children[1].textContent, "甲组");
  // The chevron and all header actions come from the official sprite; no
  // hand-drawn path remains.
  assert.equal(spriteHref(g1Header.children[0]), "#dsw-icon-chevron-right-outline-regular");
  const headerActions = g1Header.querySelector(".ui-mod-workspace-group-actions");
  assert.deepEqual(
    headerActions.children.map((button) => button.getAttribute("data-ui-mod-workspace-group-action")),
    ["edit", "add-members"],
    "official order: ellipsis first, project-add last",
  );
  const editButton = panelAction(g1Header, "edit");
  const addButton = panelAction(g1Header, "add-members");
  assert.ok(editButton && addButton);
  assert.equal(spriteHref(addButton), "#dsw-icon-project-add-outline-regular");
  assert.equal(spriteHref(editButton), "#dsw-icon-ellipsis-outline-regular");
  assert.equal(addButton.getAttribute("data-ui-mod-tooltip"), zhSettings["workspaceGroups.addMembers"]);
  assert.equal(addButton.hasAttribute("title"), false, "native title is replaced by the shared tooltip");
  assert.equal(editButton.hasAttribute("data-ui-mod-tooltip"), false, "ellipsis never shows a tooltip");
  assert.equal(editButton.hasAttribute("title"), false);
  assert.equal(editButton.getAttribute("aria-label"), zhSettings["workspaceGroups.edit"]);
  assert.equal(panelAction(g1Header, "rename"), null);

  // The official row is left untouched: no injected button, no extra children.
  for (const row of dom.rows) {
    assert.equal(childWithAttr(row, "data-ui-mod-workspace-group-assign-btn"), null);
    assert.equal(row.children.length, 0);
  }
  for (const nested of dom.nestedRows) {
    assert.equal(nested.hasAttribute("data-ui-mod-workspace-group-member"), false);
    assert.equal(nested.style.order, undefined);
  }

  // Flat list and search tree are untouched.
  assert.equal(dom.flatList.hasAttribute("data-ui-mod-workspace-group-tree"), false);
  assert.equal(dom.searchTree.hasAttribute("data-ui-mod-workspace-group-tree"), false);
  assert.equal(dom.searchTree.children[0].hasAttribute("data-ui-mod-workspace-group-member"), false);

  // Ungrouped sections and empty-state children never receive a header.
  assert.equal(childWithAttr(dom.tree, "data-ui-mod-workspace-group-header") !== null, true);

  // One absolutely positioned rail per visible group, coloured by the group.
  const rails = railsOf(dom);
  assert.equal(rails.length, 2, "one rail per visible group");
  assert.equal(railOf(dom, "g1").getAttribute("data-ui-mod-workspace-group-color"), "teal");
  assert.equal(railOf(dom, "g2").getAttribute("data-ui-mod-workspace-group-color"), "blue");
  assert.equal(railOf(dom, "g1").getAttribute("aria-hidden"), "true");
  assert.equal(railOf(dom, "empty"), null, "collapsed-away groups own no rail");
  // The rail is the drag handle target: the header itself is draggable.
  assert.equal(g1Header.getAttribute("draggable"), "true");
  mount.handle();
});

test("workspace group collapse hides members, marks the group end and survives a reinstall", async () => {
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
  assert.equal(ws1.getAttribute("data-ui-mod-workspace-group-collapsed"), "true");
  assert.equal(headerOf(dom, "g1").getAttribute("data-ui-mod-workspace-group-end"), "true");
  assert.equal(ws1.hasAttribute("data-ui-mod-workspace-group-end"), false);
  assert.equal(ws2.hasAttribute("data-ui-mod-workspace-group-collapsed"), false);
  assert.deepEqual(JSON.parse(dom.storage.get(GROUP_STORAGE_KEY)), ["g1"]);

  // Second activation expands again and clears storage.
  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(headerOf(dom, "g1").getAttribute("aria-expanded"), "true");
  assert.equal(ws1.hasAttribute("data-ui-mod-workspace-group-collapsed"), false);
  assert.equal(ws1.getAttribute("data-ui-mod-workspace-group-end"), "true");
  assert.deepEqual(JSON.parse(dom.storage.get(GROUP_STORAGE_KEY)), []);

  // Keyboard activation works on the focused header.
  headerOf(dom, "g2").dispatchEvent({ type: "keydown", key: "Enter" });
  await tick();
  assert.equal(ws2.getAttribute("data-ui-mod-workspace-group-collapsed"), "true");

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
  assert.equal(seeded.sections[1].getAttribute("data-ui-mod-workspace-group-collapsed"), "true");
  assert.equal(seeded.sections[0].hasAttribute("data-ui-mod-workspace-group-collapsed"), false);
  handle();
  mount.handle();
});

test("shift-click selects workspace rows and a right click groups the selection", async () => {
  const mount = mountWorkspaceGroups(groupsJson([{ id: "g1", name: "甲组", color: "teal", workspaces: ["ws-1"] }]));
  const { dom } = mount;
  const [, ws2Row, ws3Row] = dom.rows;

  // Shift-click toggles a silent selection instead of expanding the workspace.
  ws2Row.dispatchEvent({ type: "click", shiftKey: true });
  await tick();
  assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-selected"), "true");
  assert.equal(selectedSections(dom).length, 1);
  ws3Row.dispatchEvent({ type: "click", ctrlKey: true });
  await tick();
  assert.equal(selectedSections(dom).length, 2);
  ws3Row.dispatchEvent({ type: "click", shiftKey: true });
  await tick();
  assert.equal(selectedSections(dom).length, 1);
  assert.equal(dom.sections[2].hasAttribute("data-ui-mod-workspace-group-selected"), false);

  // Right click on a selected row opens the minimal menu on document.body.
  rightClick(ws2Row);
  const menu = menuOf(dom);
  assert.ok(menu, "context menu is appended to body");
  assert.equal(menu.getAttribute("role"), "menu");
  assert.ok(menu.style.left !== "" && menu.style.top !== "");
  assert.ok(panelAction(menu, "new-group"), "menu offers New group");
  const assign = panelAction(menu, "assign");
  assert.ok(assign, "menu lists the existing groups");
  assert.equal(assign.getAttribute("data-ui-mod-workspace-group-pick"), "g1");
  assert.equal(
    assign.querySelector("[data-ui-mod-workspace-group-dot]").getAttribute("data-ui-mod-workspace-group-dot"),
    "teal",
    "the 8px colour dot lives inside a 14px icon slot",
  );
  assert.ok(childWithAttr(assign, "data-ui-mod-workspace-group-dot") === null, "dot is not a direct row child");
  assert.equal(panelAction(menu, "remove"), null, "nothing to remove for an ungrouped selection");

  panelAction(menu, "assign").dispatchEvent({ type: "click" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData()), [
    { id: "g1", name: "甲组", color: "teal", workspaces: ["ws-1", "ws-2"] },
  ]);
  assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-member"), "g1");
  assert.equal(dom.sections[1].style.order, "2");
  assert.equal(selectedSections(dom).length, 0, "selection clears after grouping");
  assert.equal(menuOf(dom), null, "menu closes after a choice");

  // A selected member can be removed again.
  ws2Row.dispatchEvent({ type: "click", shiftKey: true });
  await tick();
  rightClick(ws2Row);
  assert.ok(panelAction(menuOf(dom), "remove"), "grouped selections offer Remove from group");
  panelAction(menuOf(dom), "remove").dispatchEvent({ type: "click" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData()), [
    { id: "g1", name: "甲组", color: "teal", workspaces: ["ws-1"] },
  ]);
  assert.equal(dom.sections[1].hasAttribute("data-ui-mod-workspace-group-member"), false);

  // Escape and an outside click both drop the selection.
  ws3Row.dispatchEvent({ type: "click", metaKey: true });
  await tick();
  assert.equal(selectedSections(dom).length, 1);
  dom.body.dispatchEvent({ type: "keydown", key: "Escape" });
  await tick();
  assert.equal(selectedSections(dom).length, 0);

  ws3Row.dispatchEvent({ type: "click", shiftKey: true });
  await tick();
  assert.equal(selectedSections(dom).length, 1);
  dom.body.dispatchEvent({ type: "click" });
  await tick();
  assert.equal(selectedSections(dom).length, 0, "a plain click outside clears the selection");
  mount.handle();
});

test("right-clicking an unselected workspace targets just that row", async () => {
  const mount = mountWorkspaceGroups("");
  const { dom } = mount;
  const [, ws2Row] = dom.rows;

  rightClick(ws2Row);
  assert.equal(selectedSections(dom).length, 1);
  assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-selected"), "true");

  // New group… reuses the same card with no dissolve action.
  panelAction(menuOf(dom), "new-group").dispatchEvent({ type: "click" });
  const card = cardOf(dom);
  assert.ok(card, "the card replaces the menu");
  assert.equal(menuOf(dom), null);
  assert.equal(panelAction(card, "dissolve"), null, "a new group cannot be dissolved yet");
  assert.equal(card.querySelector(".ui-mod-workspace-group-cardTitle").textContent, "新建分组");
  assert.equal(card.querySelectorAll('[data-ui-mod-workspace-group-action="color"]').length, 6);

  card.querySelector("[data-ui-mod-workspace-group-name-input]").value = "新组";
  card.querySelector('[data-ui-mod-workspace-group-dot="amber"]').dispatchEvent({ type: "click" });
  assert.equal(card.querySelector('[data-ui-mod-workspace-group-dot="amber"]').getAttribute("data-ui-mod-workspace-group-dot-on"), "true");
  assert.equal(card.querySelector('[data-ui-mod-workspace-group-dot="blue"]').getAttribute("aria-pressed"), "false");
  panelAction(card, "save").dispatchEvent({ type: "click" });
  await tick();
  const created = JSON.parse(mount.getData());
  assert.equal(created.length, 1);
  assert.equal(created[0].name, "新组");
  assert.equal(created[0].color, "amber");
  assert.deepEqual(created[0].workspaces, ["ws-2"]);
  assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-member"), created[0].id);
  assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-color"), "amber");
  assert.equal(selectedSections(dom).length, 0);
  assert.equal(cardOf(dom), null);
  mount.handle();
});

test("the header card edits colour and name and can dissolve the group", async () => {
  const mount = mountWorkspaceGroups(groupsJson([{ id: "g1", name: "甲组", color: "teal", workspaces: ["ws-1"] }]));
  const { dom } = mount;

  // Right click on the header opens the edit card.
  rightClick(headerOf(dom, "g1"));
  let card = cardOf(dom);
  assert.ok(card);
  assert.equal(card.querySelector(".ui-mod-workspace-group-cardTitle").textContent, "分组设置");
  assert.ok(panelAction(card, "dissolve"), "an existing group can be dissolved");
  assert.equal(card.querySelector("[data-ui-mod-workspace-group-name-input]").value, "甲组");
  assert.equal(card.querySelector('[data-ui-mod-workspace-group-dot="teal"]').getAttribute("data-ui-mod-workspace-group-dot-on"), "true");

  card.querySelector('[data-ui-mod-workspace-group-dot="plum"]').dispatchEvent({ type: "click" });
  card.querySelector("[data-ui-mod-workspace-group-name-input]").value = "改名";
  panelAction(card, "save").dispatchEvent({ type: "click" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData()), [
    { id: "g1", name: "改名", color: "plum", workspaces: ["ws-1"] },
  ]);
  assert.equal(headerOf(dom, "g1").getAttribute("data-ui-mod-workspace-group-color"), "plum");
  assert.equal(dom.sections[0].getAttribute("data-ui-mod-workspace-group-color"), "plum");
  assert.equal(headerOf(dom, "g1").children[1].textContent, "改名");
  assert.equal(headerOf(dom, "g1").getAttribute("aria-expanded"), "true", "editing never collapses");

  // The hover `···` opens the same card.
  panelAction(headerOf(dom, "g1"), "edit").dispatchEvent({ type: "click" });
  card = cardOf(dom);
  assert.ok(card, "··· opens the card");
  // Cancel keeps the stored value.
  card.querySelector("[data-ui-mod-workspace-group-name-input]").value = "丢弃";
  panelAction(card, "cancel").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(cardOf(dom), null);
  assert.equal(JSON.parse(mount.getData())[0].name, "改名");

  // Dissolve returns the workspace to the ungrouped tail.
  panelAction(headerOf(dom, "g1"), "edit").dispatchEvent({ type: "click" });
  panelAction(cardOf(dom), "dissolve").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(mount.getData(), "", "the empty blob is the canonical no-group state");
  assert.equal(headerOf(dom, "g1"), null);
  assert.equal(dom.sections[0].hasAttribute("data-ui-mod-workspace-group-member"), false);
  assert.equal(dom.sections[0].hasAttribute("data-ui-mod-workspace-group-color"), false);
  assert.equal(dom.sections[0].hasAttribute("data-ui-mod-workspace-group-end"), false);
  assert.equal(dom.sections[0].style.order, "0", "a dissolved group returns its rows to tree order");
  assert.equal(railOf(dom, "g1"), null, "the rail goes with the group");
  mount.handle();
});

test("the group card is compact with a top-right delete icon and left-aligned ellipsis anchor", async () => {
  const mount = mountWorkspaceGroups(groupsJson([{ id: "g1", name: "甲组", color: "teal", workspaces: ["ws-1"] }]));
  const { dom } = mount;
  rightClick(headerOf(dom, "g1"));
  let card = cardOf(dom);
  assert.ok(card);
  assert.deepEqual(
    card.children.map((child) => child.className),
    [
      "ui-mod-workspace-group-cardHeader",
      "ui-mod-workspace-group-input",
      "ui-mod-workspace-group-dots",
      "ui-mod-workspace-group-panelActions",
    ],
    "header → input → six dots → one right-aligned button row, all direct children",
  );
  const header = card.children[0];
  assert.deepEqual(
    header.children.map((child) => child.className),
    ["ui-mod-workspace-group-cardTitle", "ui-mod-workspace-group-cardDeleteBtn"],
  );
  assert.equal(header.children[0].textContent, zhSettings["workspaceGroups.cardEdit"]);
  const remove = header.children[1];
  assert.equal(remove.getAttribute("data-ui-mod-workspace-group-action"), "dissolve");
  assert.equal(remove.getAttribute("aria-label"), zhSettings["workspaceGroups.dissolve"]);
  assert.equal(remove.getAttribute("data-ui-mod-tooltip"), zhSettings["workspaceGroups.dissolve"]);
  assert.equal(remove.hasAttribute("title"), false);
  assert.equal(remove.textContent, "", "icon-only button carries no label text");
  assert.equal(spriteHref(remove), "#dsw-icon-trash-outline-regular");
  assert.equal(card.querySelectorAll('[data-ui-mod-workspace-group-action="color"]').length, 6);
  const footer = card.children[3];
  assert.deepEqual(
    footer.children.map((button) => [button.className, button.textContent]),
    [
      ["ui-mod-workspace-group-cancelBtn", zhSettings["workspaceGroups.cancel"]],
      ["ui-mod-workspace-group-doneBtn", zhSettings["workspaceGroups.done"]],
    ],
  );

  assert.equal(card.querySelector(".ui-mod-workspace-group-separator"), null, "no bottom separator");
  assert.equal(card.querySelector(".ui-mod-workspace-group-danger"), null, "no full-width danger row");

  // A new group reuses the same surface but owns no delete affordance.
  dom.body.dispatchEvent({ type: "keydown", key: "Escape" });
  rightClick(dom.rows[1]);
  panelAction(menuOf(dom), "new-group").dispatchEvent({ type: "click" });
  const newCard = cardOf(dom);
  assert.equal(newCard.querySelectorAll(".ui-mod-workspace-group-cardDeleteBtn").length, 0);
  assert.equal(panelAction(newCard, "dissolve"), null);
  assert.equal(newCard.querySelector(".ui-mod-workspace-group-cardTitle").textContent, zhSettings["workspaceGroups.cardNew"]);

  // The `···` button opens with start alignment: its left edge, not its right
  // edge, is the popover origin (unlike the right-aligned eye-off panel).
  dom.body.dispatchEvent({ type: "keydown", key: "Escape" });
  const editButton = panelAction(headerOf(dom, "g1"), "edit");
  editButton.getBoundingClientRect = () => ({ top: 40, left: 120, right: 144, bottom: 64, width: 24, height: 24 });
  editButton.dispatchEvent({ type: "click" });
  card = cardOf(dom);
  assert.equal(card.style.left, "120px", "ellipsis popover starts at the button's left edge");
  mount.handle();
});

test("dragging a workspace onto a header, a member or an ungrouped row moves it", async () => {
  const mount = mountWorkspaceGroups(groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]), {
    workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }, { key: "ws-4" }],
  });
  const { dom } = mount;
  const [ws1, ws2, ws3, ws4] = dom.sections;
  const [, ws2Row, ws3Row, ws4Row] = dom.rows;

  // Drop into the group from the header.
  ws2Row.dispatchEvent({ type: "dragstart" });
  headerOf(dom, "g1").dispatchEvent({ type: "dragover", clientY: 5 });
  assert.equal(headerOf(dom, "g1").getAttribute("data-ui-mod-workspace-group-drop"), "into");
  headerOf(dom, "g1").dispatchEvent({ type: "drop" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData())[0].workspaces, ["ws-1", "ws-2"]);
  assert.equal(ws2.getAttribute("data-ui-mod-workspace-group-member"), "g1");
  assert.equal(ws2.style.order, "2");
  assert.equal(headerOf(dom, "g1").hasAttribute("data-ui-mod-workspace-group-drop"), false, "marker clears on drop");

  // The lower half of a member now renders as the next member's `before`.
  ws3Row.dispatchEvent({ type: "dragstart" });
  ws1.dispatchEvent({ type: "dragover", clientY: 18 });
  assert.equal(ws1.hasAttribute("data-ui-mod-workspace-group-drop"), false);
  assert.equal(ws2.getAttribute("data-ui-mod-workspace-group-drop"), "before", "after ws-1 is before ws-2");
  assert.equal(ws2.hasAttribute("data-ui-mod-workspace-group-drop-top"), false, "member reorder keeps the group colour");
  ws2.dispatchEvent({ type: "drop" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData())[0].workspaces, ["ws-1", "ws-3", "ws-2"]);
  assert.equal(ws3.style.order, "2");
  assert.equal(ws2.style.order, "3");

  // Drop on the upper half inserts before it.
  ws2Row.dispatchEvent({ type: "dragstart" });
  ws3.dispatchEvent({ type: "dragover", clientY: 2 });
  assert.equal(ws3.getAttribute("data-ui-mod-workspace-group-drop"), "before");
  ws3.dispatchEvent({ type: "drop" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData())[0].workspaces, ["ws-1", "ws-2", "ws-3"]);

  // Dropping a grouped workspace on an ungrouped row takes it out and lands it
  // exactly before that row by recording a top-level order.
  ws1.dispatchEvent({ type: "dragstart" });
  ws4Row.dispatchEvent({ type: "dragover", clientY: 2 });
  assert.equal(ws4.getAttribute("data-ui-mod-workspace-group-drop"), "before");
  ws4Row.dispatchEvent({ type: "drop" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData())[0].workspaces, ["ws-2", "ws-3"]);
  assert.equal(ws1.hasAttribute("data-ui-mod-workspace-group-member"), false);
  assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), ["group:g1", "ws:ws-1", "ws:ws-4"]);
  assert.equal(ws1.style.order, "3000", "the freed workspace sits immediately before ws-4");
  assert.equal(ws4.style.order, "4000", "the target row keeps its own tree slot");
  assert.equal(headerOf(dom, "g1").style.order, "0");
  assert.equal(ws2.style.order, "1");
  assert.equal(ws3.style.order, "2");

  // `dragend` clears a pending marker without touching the data.
  ws3Row.dispatchEvent({ type: "dragstart" });
  ws1.dispatchEvent({ type: "dragover", clientY: 2 });
  assert.equal(ws1.hasAttribute("data-ui-mod-workspace-group-drop"), true);
  ws3Row.dispatchEvent({ type: "dragend" });
  assert.equal(ws1.hasAttribute("data-ui-mod-workspace-group-drop"), false);
  assert.deepEqual(JSON.parse(mount.getData())[0].workspaces, ["ws-2", "ws-3"]);
  mount.handle();
});

test("workspace drag over a header splits upper/middle/lower bands and owns the dragover", async () => {
  // Upper edge = top-level `before`, never `into`; the plugin owns the event.
  {
    const mount = mountFourGroups();
    const { dom } = mount;
    const g2 = headerOf(dom, "g2");
    dom.rows[3].dispatchEvent({ type: "dragstart" });
    const over = g2.dispatchEvent({ type: "dragover", clientY: 102 });
    assert.equal(g2.getAttribute("data-ui-mod-workspace-group-drop"), "before", "100 + 7px edge band");
    assert.equal(g2.getAttribute("data-ui-mod-workspace-group-drop-top"), "true", "top-level line, not group colour");
    assert.equal(over.defaultPrevented, true, "the host must not draw its own insertion line");
    assert.equal(over.propagationStopped, true, "the dragover must not bubble to the host");
    g2.dispatchEvent({ type: "drop" });
    await tick();
    const groups = JSON.parse(mount.getData());
    assert.deepEqual(groups.map((group) => [group.id, group.slot]), [["g1", 0], ["g2", 1], ["g3", 2]], "unrelated group slots are never rewritten");
    assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), [
      "group:g1",
      "ws:ws-4",
      "group:g2",
      "group:g3",
    ]);
    assert.equal(dom.sections[3].hasAttribute("data-ui-mod-workspace-group-member"), false);
    assert.equal(dom.sections[3].style.order, "2000", "ws-4 sits between g1 and g2 with every slot intact");
    mount.handle();
  }

  // Middle band joins the group as before.
  {
    const mount = mountFourGroups();
    const { dom } = mount;
    const g1 = headerOf(dom, "g1");
    dom.rows[3].dispatchEvent({ type: "dragstart" });
    const over = g1.dispatchEvent({ type: "dragover", clientY: 14 });
    assert.equal(g1.getAttribute("data-ui-mod-workspace-group-drop"), "into");
    assert.equal(g1.hasAttribute("data-ui-mod-workspace-group-drop-top"), false);
    assert.equal(over.defaultPrevented, true);
    assert.equal(over.propagationStopped, true);
    g1.dispatchEvent({ type: "drop" });
    await tick();
    assert.deepEqual(JSON.parse(mount.getData())[0].workspaces, ["ws-1", "ws-4"]);
    mount.handle();
  }

  // Lower band of an expanded group still means `into`.
  {
    const mount = mountFourGroups();
    const { dom } = mount;
    const g2 = headerOf(dom, "g2");
    dom.rows[0].dispatchEvent({ type: "dragstart" });
    g2.dispatchEvent({ type: "dragover", clientY: 126 });
    assert.equal(g2.getAttribute("data-ui-mod-workspace-group-drop"), "into", "128 - 7px edge band, still expanded");
    assert.equal(g2.hasAttribute("data-ui-mod-workspace-group-drop-top"), false);
    mount.handle();
  }
});

test("a collapsed group's lower band normalises to the next block's before", async () => {
  const mount = mountFourGroups();
  const { dom } = mount;
  const g2 = headerOf(dom, "g2");
  g2.dispatchEvent({ type: "click" });
  await tick();
  assert.equal(g2.getAttribute("aria-expanded"), "false");

  dom.rows[3].dispatchEvent({ type: "dragstart" });
  const over = g2.dispatchEvent({ type: "dragover", clientY: 125 });
  assert.equal(g2.hasAttribute("data-ui-mod-workspace-group-drop"), false, "the marker moves off the folded group");
  assert.equal(
    headerOf(dom, "g3").getAttribute("data-ui-mod-workspace-group-drop"),
    "before",
    "the gap after g2 and g3's upper edge share one line",
  );
  assert.equal(headerOf(dom, "g3").getAttribute("data-ui-mod-workspace-group-drop-top"), "true");
  assert.equal(over.defaultPrevented, true);
  assert.equal(over.propagationStopped, true);
  headerOf(dom, "g3").dispatchEvent({ type: "drop" });
  await tick();

  const groups = JSON.parse(mount.getData());
  assert.deepEqual(groups.map((group) => [group.id, group.slot]), [["g1", 0], ["g2", 1], ["g3", 2]]);
  assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), [
    "group:g1",
    "group:g2",
    "ws:ws-4",
    "group:g3",
  ]);
  assert.equal(dom.sections[3].hasAttribute("data-ui-mod-workspace-group-member"), false);
  assert.equal(headerOf(dom, "g2").style.order, "2000");
  assert.equal(dom.sections[3].style.order, "4000", "ws-4 stays after g2 and before g3");
  assert.equal(headerOf(dom, "g3").style.order, "5000");
  mount.handle();
});

test("the last top-level block still uses an after line when nothing follows it", async () => {
  const mount = mountFourGroups();
  const { dom } = mount;
  const g4 = headerOf(dom, "g4");
  g4.dispatchEvent({ type: "click" });
  await tick();
  dom.rows[0].dispatchEvent({ type: "dragstart" });
  g4.dispatchEvent({ type: "dragover", clientY: 425 });
  assert.equal(g4.getAttribute("data-ui-mod-workspace-group-drop"), "after", "no next block to anchor before");
  assert.equal(g4.getAttribute("data-ui-mod-workspace-group-drop-top"), "true");
  mount.handle();
});

test("dragging into the gap between two groups lands between them instead of joining one", async () => {
  // Grouped workspace dragged out into the gap: marker is before the next group.
  {
    const mount = mountFourGroups();
    const { dom } = mount;
    dom.rows[1].dispatchEvent({ type: "dragstart" });
    const over = dom.tree.dispatchEvent({ type: "dragover", clientY: 350 });
    assert.equal(
      headerOf(dom, "g4").getAttribute("data-ui-mod-workspace-group-drop"),
      "before",
      "gap between g3 (ends 284) and g4 (starts 400)",
    );
    assert.equal(headerOf(dom, "g4").getAttribute("data-ui-mod-workspace-group-drop-top"), "true");
    assert.equal(over.defaultPrevented, true);
    assert.equal(over.propagationStopped, true);
    dom.tree.dispatchEvent({ type: "drop" });
    await tick();

    const groups = JSON.parse(mount.getData());
    assert.deepEqual(groups.map((group) => [group.id, group.slot]), [["g1", 0], ["g3", 2], ["g4", 3]]);
    assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), [
      "group:g1",
      "group:g3",
      "ws:ws-2",
      "group:g4",
    ]);
    assert.equal(dom.sections[1].hasAttribute("data-ui-mod-workspace-group-member"), false);
    assert.equal(dom.sections[1].style.order, "4000", "ws-2 ends between g3 and g4");
    assert.equal(headerOf(dom, "g3").style.order, "2000");
    assert.equal(headerOf(dom, "g4").style.order, "5000");
    mount.handle();
  }

  // Both halves of the gap resolve to the same line on the following block.
  {
    const mount = mountFourGroups();
    const { dom } = mount;
    dom.rows[1].dispatchEvent({ type: "dragstart" });
    for (const clientY of [285, 330, 350, 399]) {
      dom.tree.dispatchEvent({ type: "dragover", clientY });
      assert.equal(
        headerOf(dom, "g4").getAttribute("data-ui-mod-workspace-group-drop"),
        "before",
        `gap pointer ${clientY} must not jump between anchors`,
      );
      assert.equal(dom.sections[2].hasAttribute("data-ui-mod-workspace-group-drop"), false);
    }
    mount.handle();
  }

  // An already ungrouped workspace keeps its membership and lands between groups.
  {
    const mount = mountFourGroupsWithUngrouped();
    const { dom } = mount;
    dom.rows[1].dispatchEvent({ type: "dragstart" });
    dom.tree.dispatchEvent({ type: "dragover", clientY: 350 });
    assert.equal(headerOf(dom, "g4").getAttribute("data-ui-mod-workspace-group-drop"), "before");
    assert.equal(headerOf(dom, "g4").getAttribute("data-ui-mod-workspace-group-drop-top"), "true");
    dom.tree.dispatchEvent({ type: "drop" });
    await tick();
    assert.deepEqual(JSON.parse(mount.getData()), [
      { id: "g1", name: "一", workspaces: ["ws-1"], slot: 0 },
      { id: "g3", name: "三", workspaces: ["ws-3"], slot: 2 },
      { id: "g4", name: "四", workspaces: ["ws-4"], slot: 3 },
    ]);
    assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), [
      "group:g1",
      "group:g3",
      "ws:ws-2",
      "group:g4",
    ]);
    assert.equal(dom.sections[1].hasAttribute("data-ui-mod-workspace-group-member"), false);
    assert.equal(dom.sections[1].style.order, "4000");
    mount.handle();
  }
});

test("top-level placement never rewrites unrelated slots when array order differs from visual order", async () => {
  // Definition order lists gB first, but slot 2 renders gA first.
  const mount = mountWorkspaceGroups(
    groupsJson([
      { id: "gB", name: "B", slot: 3, workspaces: ["ws-1"] },
      { id: "gA", name: "A", slot: 2, workspaces: ["ws-2"] },
    ]),
    { workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }] },
  );
  const { dom } = mount;
  setBox(headerOf(dom, "gA"), 0);
  setBox(dom.sections[1], 28, 56);
  setBox(dom.sections[2], 100, 40);
  setBox(headerOf(dom, "gB"), 200);
  setBox(dom.sections[0], 228, 56);

  assert.ok(
    Number(headerOf(dom, "gA").style.order) < Number(headerOf(dom, "gB").style.order),
    "gA is visually first even though gB is first in the data array",
  );

  dom.rows[2].dispatchEvent({ type: "dragstart" });
  const over = dom.tree.dispatchEvent({ type: "dragover", clientY: 350 });
  assert.equal(dom.sections[0].getAttribute("data-ui-mod-workspace-group-drop"), "after", "the line sits under gB's last member");
  assert.equal(over.propagationStopped, true);
  dom.tree.dispatchEvent({ type: "drop" });
  await tick();

  assert.deepEqual(
    JSON.parse(mount.getData()).map((group) => [group.id, group.slot]),
    [["gB", 3], ["gA", 2]],
    "neither group's slot is rewritten by the drop",
  );
  assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), ["group:gA", "group:gB", "ws:ws-3"]);
  assert.ok(Number(headerOf(dom, "gA").style.order) < Number(headerOf(dom, "gB").style.order), "gA stays before gB");
  assert.equal(dom.sections[2].style.order, "4000", "the dragged ungrouped row lands last");
  mount.handle();
});

test("top-level insertion between two groups keeps every slot and survives a controller remount", async () => {
  const data = groupsJson([
    { id: "gA", name: "A", slot: 0, workspaces: ["ws-1"] },
    { id: "gB", name: "B", slot: 1, workspaces: ["ws-2"] },
    { id: "gC", name: "C", slot: 6, workspaces: ["ws-7"] },
  ]);
  const mount = mountWorkspaceGroups(data, {
    workspaces: [
      { key: "ws-1" },
      { key: "ws-2" },
      { key: "ws-3" },
      { key: "ws-4" },
      { key: "ws-5" },
      { key: "ws-6" },
      { key: "ws-7" },
    ],
  });
  const { dom } = mount;
  setBox(headerOf(dom, "gA"), 0);
  setBox(dom.sections[0], 28, 56);
  setBox(headerOf(dom, "gB"), 100);
  setBox(dom.sections[1], 128, 56);
  for (const [index, top] of [[2, 200], [3, 260], [4, 320], [5, 380]]) setBox(dom.sections[index], top, 40);
  setBox(headerOf(dom, "gC"), 500);
  setBox(dom.sections[6], 528, 56);

  // ws-6 starts after gB; dropping it on gB's upper edge must not move gB away.
  dom.rows[5].dispatchEvent({ type: "dragstart" });
  const over = headerOf(dom, "gB").dispatchEvent({ type: "dragover", clientY: 102 });
  assert.equal(headerOf(dom, "gB").getAttribute("data-ui-mod-workspace-group-drop"), "before");
  assert.equal(headerOf(dom, "gB").getAttribute("data-ui-mod-workspace-group-drop-top"), "true");
  assert.equal(over.propagationStopped, true);
  headerOf(dom, "gB").dispatchEvent({ type: "drop" });
  await tick();

  assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), [
    "group:gA",
    "ws:ws-6",
    "group:gB",
    "ws:ws-3",
    "ws:ws-4",
    "ws:ws-5",
    "group:gC",
  ]);
  assert.deepEqual(
    JSON.parse(mount.getData()).map((group) => [group.id, group.slot]),
    [["gA", 0], ["gB", 1], ["gC", 6]],
  );

  const visualOrder = () =>
    [
      headerOf(dom, "gA"),
      dom.sections[5],
      headerOf(dom, "gB"),
      dom.sections[2],
      dom.sections[3],
      dom.sections[4],
      headerOf(dom, "gC"),
    ].map((el) => Number(el.style.order));
  assert.deepEqual(visualOrder(), [0, 2000, 3000, 5000, 6000, 7000, 8000]);

  // A fresh controller reads the persisted top order on its first sync.
  const finalData = mount.getData();
  mount.handle();
  const reloaded = installWorkspaceGroups({ getData: () => finalData, setData: () => {}, t: translate });
  assert.deepEqual(visualOrder(), [0, 2000, 3000, 5000, 6000, 7000, 8000]);
  reloaded();
});

test("dropping an ungrouped row into its own gap is a no-op", async () => {
  const mount = mountWorkspaceGroups(
    groupsJson([
      { id: "gA", name: "A", slot: 0, workspaces: ["ws-1"] },
      { id: "gB", name: "B", slot: 2, workspaces: ["ws-3"] },
    ]),
    { workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }] },
  );
  const { dom } = mount;
  setBox(headerOf(dom, "gA"), 0);
  setBox(dom.sections[0], 28, 56);
  setBox(dom.sections[1], 100, 40);
  setBox(headerOf(dom, "gB"), 200);
  setBox(dom.sections[2], 228, 56);
  const before = mount.getData();

  dom.rows[1].dispatchEvent({ type: "dragstart" });
  dom.tree.dispatchEvent({ type: "dragover", clientY: 90 });
  assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-drop"), "before", "the gap above ws-2");
  dom.tree.dispatchEvent({ type: "drop" });
  await tick();

  assert.equal(mount.getData(), before, "a self-drop writes no data");
  assert.equal(dom.storage.get(TOP_ORDER_STORAGE_KEY), undefined, "and writes no top-level order");
  assert.equal(headerOf(dom, "gA").style.order, "0");
  assert.equal(dom.sections[1].style.order, "2000", "ws-2 stays put instead of jumping to the end");
  assert.equal(headerOf(dom, "gB").style.order, "3000");
  mount.handle();
});

test("a dissolving single-member group leaves its member at the group's old position", async () => {
  const mount = mountWorkspaceGroups(
    groupsJson([
      { id: "g1", name: "one", slot: 0, workspaces: ["ws-1"] },
      { id: "g2", name: "two", slot: 2, workspaces: ["ws-3"] },
    ]),
    { workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }] },
  );
  const { dom } = mount;
  setBox(headerOf(dom, "g1"), 0);
  setBox(dom.sections[0], 28, 56);
  setBox(dom.sections[1], 100, 40);
  setBox(headerOf(dom, "g2"), 200);
  setBox(dom.sections[2], 228, 56);

  dom.rows[0].dispatchEvent({ type: "dragstart" });
  const over = headerOf(dom, "g1").dispatchEvent({ type: "dragover", clientY: 2 });
  assert.equal(headerOf(dom, "g1").getAttribute("data-ui-mod-workspace-group-drop"), "before");
  assert.equal(over.defaultPrevented, true);
  headerOf(dom, "g1").dispatchEvent({ type: "drop" });
  await tick();

  assert.equal(headerOf(dom, "g1"), null, "the emptied group dissolves");
  assert.equal(dom.sections[0].hasAttribute("data-ui-mod-workspace-group-member"), false);
  assert.deepEqual(JSON.parse(mount.getData()).map((group) => group.id), ["g2"]);
  assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), ["ws:ws-1", "ws:ws-2", "group:g2"]);
  assert.equal(dom.sections[0].style.order, "0", "ws-1 stays exactly where g1 was");
  assert.equal(dom.sections[1].style.order, "1000");
  assert.equal(headerOf(dom, "g2").style.order, "2000");
  mount.handle();
});

test("dropping on an ungrouped row's lower half lands right after that row", async () => {
  for (const dragIndex of [1, 0]) {
    const mount = mountWorkspaceGroups(
      groupsJson([
        { id: "gA", name: "A", slot: 0, workspaces: ["ws-1"] },
        { id: "gB", name: "B", slot: 3, workspaces: ["ws-4"] },
      ]),
      { workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }, { key: "ws-4" }] },
    );
    const { dom } = mount;
    setBox(headerOf(dom, "gA"), 0);
    setBox(dom.sections[0], 28, 56);
    setBox(dom.sections[1], 100, 40);
    setBox(dom.sections[2], 200, 40);
    setBox(headerOf(dom, "gB"), 300);
    setBox(dom.sections[3], 328, 56);

    dom.rows[dragIndex].dispatchEvent({ type: "dragstart" });
    dom.rows[2].dispatchEvent({ type: "dragover", clientY: 225 });
    assert.equal(dom.sections[2].getAttribute("data-ui-mod-workspace-group-drop"), "after");
    assert.equal(dom.sections[2].hasAttribute("data-ui-mod-workspace-group-drop-top"), false);
    dom.rows[2].dispatchEvent({ type: "drop" });
    await tick();

    if (dragIndex === 0) {
      assert.equal(headerOf(dom, "gA"), null, "a grouped member leaving a lone group dissolves it");
      assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), [
        "ws:ws-2",
        "ws:ws-3",
        "ws:ws-1",
        "group:gB",
      ]);
      assert.equal(dom.sections[1].style.order, "0");
      assert.equal(dom.sections[2].style.order, "1000");
      assert.equal(dom.sections[0].style.order, "2000", "ws-1 sits right after ws-3");
      assert.equal(headerOf(dom, "gB").style.order, "3000");
    } else {
      assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), [
        "group:gA",
        "ws:ws-3",
        "ws:ws-2",
        "group:gB",
      ]);
      assert.equal(dom.sections[2].style.order, "2000");
      assert.equal(dom.sections[1].style.order, "3000", "ws-2 sits right after ws-3");
      assert.equal(headerOf(dom, "gB").style.order, "4000");
    }
    mount.handle();
  }
});

test("a whole-group drop keeps the persisted top-level token order in sync", async () => {
  const mount = mountFourGroups();
  const { dom } = mount;
  dom.rows[3].dispatchEvent({ type: "dragstart" });
  headerOf(dom, "g2").dispatchEvent({ type: "dragover", clientY: 102 });
  headerOf(dom, "g2").dispatchEvent({ type: "drop" });
  await tick();
  assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), [
    "group:g1",
    "ws:ws-4",
    "group:g2",
    "group:g3",
  ]);

  headerOf(dom, "g3").dispatchEvent({ type: "dragstart" });
  headerOf(dom, "g1").dispatchEvent({ type: "dragover", clientY: 2 });
  headerOf(dom, "g1").dispatchEvent({ type: "drop" });
  await tick();

  assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), [
    "group:g3",
    "group:g1",
    "ws:ws-4",
    "group:g2",
  ]);
  assert.deepEqual(JSON.parse(mount.getData()).map((group) => [group.id, group.slot]), [
    ["g3", 0],
    ["g1", 0],
    ["g2", 1],
  ]);
  assert.equal(headerOf(dom, "g3").style.order, "0");
  assert.equal(headerOf(dom, "g1").style.order, "2000");
  assert.equal(dom.sections[3].style.order, "4000");
  assert.equal(headerOf(dom, "g2").style.order, "5000");
  mount.handle();
});

test("adding a workspace to a group forgets its persisted top-level token", async () => {
  const dom = installWorkspaceGroupsDom({
    workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }],
  });
  dom.storage.set(TOP_ORDER_STORAGE_KEY, JSON.stringify(["ws:ws-2", "ws:ws-3", "group:g1"]));
  let current = groupsJson([{ id: "g1", name: "G", workspaces: ["ws-1"] }]);
  const handle = installWorkspaceGroups({
    getData: () => current,
    setData: (next) => {
      current = next;
      handle.refresh();
    },
    t: translate,
  });
  handle.addWorkspaceToGroup("g1", "ws-2");
  assert.deepEqual(JSON.parse(dom.storage.get(TOP_ORDER_STORAGE_KEY)), ["ws:ws-3", "group:g1"]);
  handle();
});

test("a dragover outside the list clears a stale marker without taking over the event", () => {
  const mount = mountFourGroups();
  const { dom } = mount;
  const g2 = headerOf(dom, "g2");
  dom.rows[3].dispatchEvent({ type: "dragstart" });
  g2.dispatchEvent({ type: "dragover", clientY: 102 });
  assert.equal(g2.getAttribute("data-ui-mod-workspace-group-drop"), "before");

  const outside = dom.body.dispatchEvent({ type: "dragover", clientY: 102 });
  assert.equal(g2.hasAttribute("data-ui-mod-workspace-group-drop"), false, "no stale into/before marker");
  assert.equal(g2.hasAttribute("data-ui-mod-workspace-group-drop-top"), false, "the default-colour flag is cleared too");
  assert.equal(outside.defaultPrevented, false, "the host keeps an unrelated dragover");
  assert.equal(outside.propagationStopped, false);
  mount.handle();
});

test("a 2px gap inside an expanded group stays a member drop, never a top-level jump", async () => {
  const mount = mountExpandedGroupWithGap();
  const { dom } = mount;
  dom.rows[3].dispatchEvent({ type: "dragstart" });

  // The real browser reports the tree as the target for the gap between the
  // two members (ws-1 ends at 84, ws-2 starts at 86).
  const over = dom.tree.dispatchEvent({ type: "dragover", clientY: 85 });
  assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-drop"), "before");
  assert.equal(dom.sections[1].hasAttribute("data-ui-mod-workspace-group-drop-top"), false, "member colour kept");
  assert.equal(headerOf(dom, "g1").hasAttribute("data-ui-mod-workspace-group-drop"), false, "no group-wide jump");
  assert.equal(headerOf(dom, "g2").hasAttribute("data-ui-mod-workspace-group-drop"), false);
  assert.equal(over.defaultPrevented, true);

  // Still inside the last member's box: an `after` on that member, not top-level.
  dom.tree.dispatchEvent({ type: "dragover", clientY: 141 });
  assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-drop"), "after");
  assert.equal(headerOf(dom, "g2").hasAttribute("data-ui-mod-workspace-group-drop"), false);

  // Past the group's last member, the real gap becomes a top-level insertion.
  dom.tree.dispatchEvent({ type: "dragover", clientY: 160 });
  assert.equal(dom.sections[2].getAttribute("data-ui-mod-workspace-group-drop"), "before");
  assert.equal(dom.sections[2].getAttribute("data-ui-mod-workspace-group-drop-top"), "true");
  assert.equal(dom.sections[1].hasAttribute("data-ui-mod-workspace-group-drop"), false);

  // Drop from the inner gap inserts into g1, not out of it.
  dom.tree.dispatchEvent({ type: "dragover", clientY: 85 });
  dom.tree.dispatchEvent({ type: "drop" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData())[0].workspaces, ["ws-1", "ws-4", "ws-2"]);
  assert.equal(dom.sections[3].getAttribute("data-ui-mod-workspace-group-member"), "g1", "ws-4 migrated into g1");
  assert.equal(headerOf(dom, "g2"), null, "the emptied group dissolves");
  mount.handle();
});

test("adjacent group members share one insertion line on the next member's before", async () => {
  // Lower half of member[i] and upper half of member[i+1] are the same line.
  {
    const mount = mountExpandedGroupWithGap();
    const { dom } = mount;
    dom.rows[3].dispatchEvent({ type: "dragstart" });
    dom.rows[0].dispatchEvent({ type: "dragover", clientY: 70 });
    assert.equal(dom.sections[0].hasAttribute("data-ui-mod-workspace-group-drop"), false);
    assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-drop"), "before", "after ws-1 renders as before ws-2");
    assert.equal(dom.sections[1].hasAttribute("data-ui-mod-workspace-group-drop-top"), false);

    dom.sections[1].dispatchEvent({ type: "dragover", clientY: 90 });
    assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-drop"), "before", "upper half keeps the same line");
    dom.rows[1].dispatchEvent({ type: "drop" });
    await tick();
    assert.deepEqual(JSON.parse(mount.getData())[0].workspaces, ["ws-1", "ws-4", "ws-2"]);
    mount.handle();
  }

  // Only the last member's lower half keeps its own `after`.
  {
    const mount = mountExpandedGroupWithGap();
    const { dom } = mount;
    dom.rows[3].dispatchEvent({ type: "dragstart" });
    dom.rows[1].dispatchEvent({ type: "dragover", clientY: 130 });
    assert.equal(dom.sections[1].getAttribute("data-ui-mod-workspace-group-drop"), "after");
    assert.equal(dom.sections[1].hasAttribute("data-ui-mod-workspace-group-drop-top"), false);
    mount.handle();
  }
});

test("the colour rail is one measured pill per group and follows collapse and resize", async () => {
  const mount = mountWorkspaceGroups(
    groupsJson([{ id: "g1", name: "甲组", color: "teal", workspaces: ["ws-1", "ws-2"] }]),
    { workspaces: [{ key: "ws-1" }, { key: "ws-2" }] },
  );
  const { dom } = mount;
  const [ws1, ws2] = dom.sections;
  const rail = railOf(dom, "g1");
  assert.ok(rail, "the group owns a rail element");
  assert.equal(rail.getAttribute("data-ui-mod-workspace-group-color"), "teal");
  assert.equal(rail.style.opacity, "0", "a fresh rail fades in after its first measure");

  layoutGroup(dom, "g1", { top: 10, headerHeight: 28, memberHeight: 56 });
  mount.handle.refresh();
  dom.flushFrames();

  // Expanded: 4px under the header down to 4px above the last member.
  assert.equal(rail.style.top, "14px");
  assert.equal(rail.style.height, "132px");
  assert.equal(rail.style.opacity, "1");

  // Collapsing commits the state but the rail still tracks the live members
  // frame by frame; the collapsed pill is only measured after the transitions end.
  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(dom.tree.getAttribute("data-ui-mod-workspace-group-animating"), "true");
  dom.flushFrames();
  assert.equal(rail.style.height, "132px", "the animating rail still measures the live members");
  for (const section of [ws1, ws2]) {
    section.dispatchEvent({ type: "transitionend", propertyName: "max-height" });
  }
  assert.equal(dom.tree.hasAttribute("data-ui-mod-workspace-group-animating"), false);
  assert.equal(rail.style.top, "15px");
  assert.equal(rail.style.height, "18px");

  // The resize observer re-measures after the official row animation.
  headerOf(dom, "g1").offsetHeight = 32;
  dom.notifyResize();
  dom.flushFrames();
  assert.equal(rail.style.height, "22px");

  const observer = dom.resizeObservers[dom.resizeObservers.length - 1];
  assert.ok(observer, "a ResizeObserver watches the rail sources");
  assert.equal(observer.disconnected, false);
  assert.ok(observer.targets.has(dom.tree), "the tree is observed");
  assert.ok(observer.targets.has(headerOf(dom, "g1")), "the header is observed");
  assert.ok(observer.targets.has(ws1) && observer.targets.has(ws2), "every member is observed");

  mount.handle();
  assert.equal(railOf(dom, "g1"), null, "dispose removes the rail");
  assert.equal(dom.resizeObservers.every((item) => item.disconnected), true);
  assert.equal(dom.pendingFrames.size, 0);
});

test("dragging a group header moves the whole group before another group or an ungrouped row", async () => {
  const mount = mountWorkspaceGroups(
    groupsJson([
      { id: "g1", name: "甲组", workspaces: ["ws-1"] },
      { id: "g2", name: "乙组", workspaces: ["ws-3"] },
    ]),
    { workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }, { key: "ws-4" }] },
  );
  const { dom } = mount;
  const [, ws2, ws3, ws4] = dom.sections;
  // Slots follow the tree: g1 at 0, the ungrouped ws-2 at 1, g2 at 2, ws-4 at 3.
  assert.equal(headerOf(dom, "g1").style.order, "0");
  assert.equal(headerOf(dom, "g2").style.order, "3000");
  assert.equal(ws2.style.order, "2000");
  assert.equal(ws4.style.order, "5000");

  // Drop the whole group after the last ungrouped workspace.
  headerOf(dom, "g2").dispatchEvent({ type: "dragstart" });
  const overUngrouped = ws4.dispatchEvent({ type: "dragover", clientY: 18 });
  assert.equal(ws4.getAttribute("data-ui-mod-workspace-group-drop"), "after");
  assert.equal(ws4.hasAttribute("data-ui-mod-workspace-group-drop-top"), false, "a group drag is not a top-level insertion");
  assert.equal(overUngrouped.defaultPrevented, true);
  assert.equal(overUngrouped.propagationStopped, true, "a group drag owns its landing on an ungrouped row");
  ws4.dispatchEvent({ type: "drop" });
  await tick();
  assert.deepEqual(
    JSON.parse(mount.getData()).map((group) => [group.id, group.slot]),
    [
      ["g1", undefined],
      ["g2", 4],
    ],
  );
  assert.equal(headerOf(dom, "g2").style.order, "4000");
  assert.equal(ws3.style.order, "4001");
  assert.equal(ws4.style.order, "3000", "the ungrouped row keeps its own slot");
  assert.equal(ws4.hasAttribute("data-ui-mod-workspace-group-drop"), false, "marker clears on drop");

  // Dropping on another group adopts its slot and its array position.
  headerOf(dom, "g2").dispatchEvent({ type: "dragstart" });
  const overGroup = headerOf(dom, "g1").dispatchEvent({ type: "dragover", clientY: 18 });
  assert.equal(
    dom.sections[0].getAttribute("data-ui-mod-workspace-group-drop"),
    "after",
    "an `after` marker sits under the group's last member",
  );
  assert.equal(overGroup.defaultPrevented, true);
  assert.equal(overGroup.propagationStopped, true, "a group drag owns its landing on another group");
  headerOf(dom, "g1").dispatchEvent({ type: "drop" });
  await tick();
  const reordered = JSON.parse(mount.getData());
  assert.deepEqual(reordered.map((group) => group.id), ["g1", "g2"]);
  assert.equal(reordered[1].slot, 0, "the dragged group adopts the target slot");
  assert.equal(headerOf(dom, "g1").style.order, "0");
  assert.equal(headerOf(dom, "g2").style.order, "2000");
  assert.equal(ws2.style.order, "4000");
  assert.equal(ws4.style.order, "5000");

  // A group dropped onto itself clears the marker and changes nothing.
  headerOf(dom, "g2").dispatchEvent({ type: "dragstart" });
  headerOf(dom, "g2").dispatchEvent({ type: "dragover", clientY: 5 });
  assert.equal(headerOf(dom, "g2").hasAttribute("data-ui-mod-workspace-group-drop"), false);
  headerOf(dom, "g2").dispatchEvent({ type: "drop" });
  await tick();
  assert.deepEqual(JSON.parse(mount.getData()).map((group) => group.id), ["g1", "g2"]);
  mount.handle();
});

test("a new group keeps the position of its first selected workspace", async () => {
  const mount = mountWorkspaceGroups("", {
    workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }, { key: "ws-4" }],
  });
  const { dom } = mount;

  dom.rows[1].dispatchEvent({ type: "click", shiftKey: true });
  dom.rows[3].dispatchEvent({ type: "click", shiftKey: true });
  await tick();
  rightClick(dom.rows[1]);
  panelAction(menuOf(dom), "new-group").dispatchEvent({ type: "click" });
  cardOf(dom).querySelector("[data-ui-mod-workspace-group-name-input]").value = "中段";
  panelAction(cardOf(dom), "save").dispatchEvent({ type: "click" });
  await tick();

  const created = JSON.parse(mount.getData());
  assert.equal(created.length, 1);
  assert.equal(created[0].slot, 1, "anchored where the first selected workspace sat");
  assert.deepEqual(created[0].workspaces, ["ws-2", "ws-4"]);
  const header = headerOf(dom, created[0].id);
  assert.equal(dom.sections[0].style.order, "0", "the row before the group stays first");
  assert.equal(header.style.order, "1000", "the group does not jump to the top");
  assert.equal(dom.sections[1].style.order, "1001");
  assert.equal(dom.sections[3].style.order, "1002");
  assert.equal(dom.sections[2].style.order, "4000", "the row between the members keeps its slot");
  mount.handle();
});

test("workspace groups close the menu and the card on outside click and Escape", async () => {
  const mount = mountWorkspaceGroups(groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]));
  const { dom } = mount;

  rightClick(dom.rows[1]);
  assert.ok(menuOf(dom));
  dom.body.dispatchEvent({ type: "click" });
  assert.equal(menuOf(dom), null, "outside click closes the menu");

  rightClick(headerOf(dom, "g1"));
  assert.ok(cardOf(dom));
  dom.body.dispatchEvent({ type: "click" });
  assert.equal(cardOf(dom), null, "outside click closes the card");

  rightClick(headerOf(dom, "g1"));
  assert.ok(cardOf(dom));
  dom.body.dispatchEvent({ type: "keydown", key: "Escape" });
  assert.equal(cardOf(dom), null, "Escape closes the card");
  mount.handle();
});

test("workspace groups report layout changes and keep the session rows intact", async () => {
  const mount = mountWorkspaceGroups(groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]), {
    workspaces: [{ key: "ws-1", sessions: 9 }, { key: "ws-2" }],
  });
  const { dom } = mount;
  const section = dom.sections[0];
  assert.equal(section.querySelectorAll('[data-row-key^="session:"]').length, 9);
  const callsBefore = mount.layoutCalls();

  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(section.getAttribute("data-ui-mod-workspace-group-collapsed"), "true");
  assert.equal(section.querySelectorAll('[data-row-key^="session:"]').length, 9);
  assert.ok(mount.layoutCalls() > callsBefore, "grouping changes trigger onLayoutChange");
  mount.handle();
});

test("workspace groups dispose removes every node, attribute and inline order", async () => {
  const mount = mountWorkspaceGroups(groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]), {
    workspaces: [{ key: "ws-1", nested: "child-1" }, { key: "ws-2" }],
  });
  const { dom } = mount;
  dom.rows[1].dispatchEvent({ type: "click", shiftKey: true });
  await tick();
  rightClick(dom.rows[1]);
  assert.ok(menuOf(dom));
  const header = headerOf(dom, "g1");
  assert.ok(header);
  assert.ok(dom.sections[1].hasAttribute("data-ui-mod-workspace-group-selected"));

  mount.handle();

  assert.equal(dom.tree.hasAttribute("data-ui-mod-workspace-group-tree"), false);
  assert.equal(menuOf(dom), null);
  assert.equal(headerOf(dom, "g1"), null);
  assert.equal(railsOf(dom).length, 0, "every rail is removed");
  assert.equal(dom.resizeObservers.some((observer) => !observer.disconnected), false, "the resize observer is disconnected");
  assert.equal(dom.pendingFrames.size, 0, "no rail frame is left scheduled");
  for (const section of dom.sections) {
    assert.equal(section.hasAttribute("data-ui-mod-workspace-group-member"), false);
    assert.equal(section.hasAttribute("data-ui-mod-workspace-group-collapsed"), false);
    assert.equal(section.hasAttribute("data-ui-mod-workspace-group-color"), false);
    assert.equal(section.hasAttribute("data-ui-mod-workspace-group-end"), false);
    assert.equal(section.hasAttribute("data-ui-mod-workspace-group-selected"), false);
    assert.equal(section.hasAttribute("data-ui-mod-workspace-group-drop"), false);
    assert.deepEqual(Object.keys(section.style), []);
  }
  for (const nested of dom.nestedRows) assert.deepEqual(Object.keys(nested.style), []);

  // A stale header reference no longer reacts after teardown.
  header.dispatchEvent({ type: "click" });
  await tick();
  assert.equal(cardOf(dom), null);
});

test("workspaceGroups hot-toggles data-ui-mod-workspace-groups and the controller", async () => {
  const runtime = createRuntime();
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "ws-1" }, { key: "ws-2" }] });
  client.apply(runtime.ctx);

  assert.equal(dom.documentElement.getAttribute("data-ui-mod-workspace-groups"), "on");
  assert.equal(dom.tree.getAttribute("data-ui-mod-workspace-group-tree"), "true");

  const { face } = renderSlot(runtime, "settings.section");
  face.choose("workspaceGroups", false);
  await tick();
  assert.equal(runtime.settings.workspaceGroups, false);
  assert.equal(dom.documentElement.hasAttribute("data-ui-mod-workspace-groups"), false);
  assert.equal(dom.tree.hasAttribute("data-ui-mod-workspace-group-tree"), false);
  assert.equal(headersOf(dom).length, 0);

  face.choose("workspaceGroups", true);
  await tick();
  assert.equal(dom.documentElement.getAttribute("data-ui-mod-workspace-groups"), "on");
  assert.equal(dom.tree.getAttribute("data-ui-mod-workspace-group-tree"), "true");

  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(dom.documentElement.hasAttribute("data-ui-mod-workspace-groups"), false);
  assert.equal(dom.tree.hasAttribute("data-ui-mod-workspace-group-tree"), false);
});

test("workspace group fold animation transitions smoothly without initial flash and cleans up on dispose", async () => {
  const runtime = createRuntime();
  client.apply(runtime.ctx);
  const css = runtime.styles[0].textContent;
  assert.doesNotMatch(css, /\[data-ui-mod-workspace-group-member\]\[data-ui-mod-workspace-group-collapsed="true"\]\s*\{[^}]*display:\s*none/);
  assert.match(css, /\[data-ui-mod-workspace-group-member\]\[data-ui-mod-workspace-group-collapsed="true"\]\s*\{[\s\S]*max-height: 0;/);

  const data = groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]);
  const seeded = installWorkspaceGroupsDom({ workspaces: [{ key: "ws-1" }] });
  seeded.storage.set(GROUP_STORAGE_KEY, JSON.stringify(["g1"]));
  seeded.sections[0].offsetHeight = 32;
  seeded.sections[0].scrollHeight = 32;
  const handle = installWorkspaceGroups({ getData: () => data, setData: () => {}, t: translate });

  // Initially collapsed group must not animate on mount.
  assert.equal(seeded.sections[0].getAttribute("data-ui-mod-workspace-group-collapsed"), "true");
  assert.equal(seeded.sections[0].hasAttribute("data-ui-mod-workspace-group-animating"), false);
  assert.equal(seeded.sections[0].style.maxHeight, undefined);

  // Expanding sets animating + target maxHeight, then clears maxHeight on transitionend.
  headerOf(seeded, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(seeded.sections[0].hasAttribute("data-ui-mod-workspace-group-collapsed"), false);
  assert.equal(seeded.sections[0].getAttribute("data-ui-mod-workspace-group-animating"), "true");
  assert.equal(seeded.sections[0].style.maxHeight, "32px");
  assert.equal(seeded.tree.getAttribute("data-ui-mod-workspace-group-animating"), "true");

  seeded.sections[0].dispatchEvent({ type: "transitionend", propertyName: "max-height" });
  assert.equal(seeded.sections[0].hasAttribute("data-ui-mod-workspace-group-animating"), false);
  assert.equal(seeded.sections[0].style.maxHeight, undefined);
  assert.equal(seeded.tree.hasAttribute("data-ui-mod-workspace-group-animating"), false);

  // Collapsing starts animation; dispose mid-animation cleans up every attribute and inline style.
  headerOf(seeded, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(seeded.sections[0].getAttribute("data-ui-mod-workspace-group-collapsed"), "true");
  assert.equal(seeded.sections[0].getAttribute("data-ui-mod-workspace-group-animating"), "true");
  assert.equal(seeded.tree.getAttribute("data-ui-mod-workspace-group-animating"), "true");

  handle();
  assert.equal(seeded.sections[0].hasAttribute("data-ui-mod-workspace-group-collapsed"), false);
  assert.equal(seeded.sections[0].hasAttribute("data-ui-mod-workspace-group-animating"), false);
  assert.equal(seeded.tree.hasAttribute("data-ui-mod-workspace-group-animating"), false);
  assert.equal(seeded.pendingFrames.size, 0, "dispose cancels the rail measuring loop");
  assert.deepEqual(Object.keys(seeded.sections[0].style), []);
});

test("workspace group fold keeps rails frame-synced and clears the animating tree on completion", async () => {
  // CSS contract: an animating tree drops the rail's top/height transition so
  // each measured frame lands directly on the member max-height animation.
  const runtime = createRuntime();
  client.apply(runtime.ctx);
  const css = runtime.styles[0].textContent;
  assert.match(
    css,
    /\[role="tree"\]\[data-ui-mod-workspace-group-tree="true"\]\[data-ui-mod-workspace-group-animating="true"\] > \[data-ui-mod-workspace-group-rail\] \{\s*transition: none;\s*\}/,
  );

  const data = groupsJson([
    { id: "g1", name: "甲组", workspaces: ["ws-1", "ws-2"] },
    { id: "g2", name: "乙组", workspaces: ["ws-3"] },
  ]);
  const dom = installWorkspaceGroupsDom({
    workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }],
  });
  const handle = installWorkspaceGroups({ getData: () => data, setData: () => {}, t: translate });

  layoutGroup(dom, "g1", { top: 10, headerHeight: 28, memberHeight: 56 });
  layoutGroup(dom, "g2", { top: 220, headerHeight: 28, memberHeight: 56 });
  handle.refresh();
  dom.flushFrames();
  const rail1 = railOf(dom, "g1");
  const rail2 = railOf(dom, "g2");
  assert.equal(rail1.style.height, "132px");
  assert.equal(rail2.style.top, "224px");
  assert.equal(dom.tree.hasAttribute("data-ui-mod-workspace-group-animating"), false);

  // Collapsing commits the final state immediately, but the rail must keep
  // measuring the live last-member box for every frame of the fold.
  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(dom.tree.getAttribute("data-ui-mod-workspace-group-animating"), "true");
  assert.equal(dom.sections[0].getAttribute("data-ui-mod-workspace-group-collapsed"), "true");
  assert.equal(dom.sections[0].hasAttribute("data-ui-mod-workspace-group-animating"), true);

  dom.sections[0].offsetHeight = 20;
  dom.sections[1].offsetHeight = 30;
  // Model the lower group rising as the upper group shrinks.
  headerOf(dom, "g2").offsetTop = 120;
  dom.flushFrames();
  assert.equal(rail1.style.top, "14px");
  assert.equal(rail1.style.height, "106px", "rail height follows the live last member, not the committed pill");
  assert.equal(rail2.style.top, "124px", "lower-group rail follows the rising layout frame by frame");

  dom.sections[1].offsetHeight = 0;
  dom.flushFrames();
  assert.equal(rail1.style.height, "76px", "one more frame is measured before the fold finishes");

  // The last member transition ends: attribute cleared plus a final measurement
  // that snaps the rail to the committed collapsed header pill.
  for (const section of [dom.sections[0], dom.sections[1]]) {
    section.dispatchEvent({ type: "transitionend", propertyName: "max-height" });
  }
  assert.equal(dom.tree.hasAttribute("data-ui-mod-workspace-group-animating"), false);
  assert.equal(rail1.style.top, "15px");
  assert.equal(rail1.style.height, "18px");

  handle();
  assert.equal(dom.pendingFrames.size, 0, "dispose cancels every measuring frame");
});

test("workspace group dispose mid-fold clears the animating tree and all frames", async () => {
  const data = groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]);
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "ws-1" }] });
  const handle = installWorkspaceGroups({ getData: () => data, setData: () => {}, t: translate });
  dom.sections[0].offsetHeight = 32;
  dom.sections[0].scrollHeight = 32;

  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(dom.tree.getAttribute("data-ui-mod-workspace-group-animating"), "true");
  assert.ok(dom.pendingFrames.size > 0, "the per-frame measuring loop is live");

  handle();
  assert.equal(dom.tree.hasAttribute("data-ui-mod-workspace-group-animating"), false);
  assert.equal(dom.pendingFrames.size, 0, "no rAF loop survives dispose");
  assert.equal(dom.sections[0].hasAttribute("data-ui-mod-workspace-group-animating"), false);
  assert.deepEqual(Object.keys(dom.sections[0].style), []);
});

function makeSessionStatus(overrides = {}) {
  return {
    running: undefined,
    pendingInteraction: undefined,
    completionUnread: false,
    completionFailed: false,
    ...overrides,
  };
}

function makePendingInteraction(sessionId, kind, key = `req-${sessionId}-${kind}`) {
  return { key, kind, sessionId };
}

function makeSessionSummary(id, overrides = {}) {
  return {
    id,
    displayTitle: id,
    running: false,
    retainedBy: {},
    blank: false,
    updatedAt: 1700000000000,
    ...overrides,
  };
}

function makeSessionsSnapshot(summaries, phase = "ready") {
  const byId = {};
  const ids = [];
  for (const summary of summaries) {
    byId[summary.id] = summary;
    ids.push(summary.id);
  }
  return {
    ids,
    byId,
    phase,
    projectionsBySession: {},
  };
}

function makeWorkspaceView(workspaceId, path, sessionIds = [], overrides = {}) {
  return {
    workspaceId,
    path,
    title: overrides.title ?? workspaceId,
    sessionIds,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function makeWorkspacesSnapshot(items, overrides = {}) {
  return {
    items,
    archivedSessionIds: [],
    pinnedSessionIds: [],
    state: "idle",
    phase: "ready",
    error: null,
    ...overrides,
  };
}

test("collapsed status aggregation follows warning > ongoing > error > done, skips archived/blank and bubbles running subagents", () => {
  const statusMap = new Map([
    ["s-done", makeSessionStatus({ completionUnread: true, completionFailed: false })],
    ["s-warn", makeSessionStatus({ pendingInteraction: makePendingInteraction("s-warn", "approval"), completionUnread: true })],
    ["s-warn-unknown", makeSessionStatus({ pendingInteraction: makePendingInteraction("s-warn-unknown", "custom-banner") })],
    ["s-err", makeSessionStatus({ pendingInteraction: makePendingInteraction("s-err", "question"), completionUnread: true, completionFailed: true })],
    ["s-err-only", makeSessionStatus({ completionUnread: true, completionFailed: true })],
    ["s-run", makeSessionStatus({ running: true, completionUnread: true, completionFailed: true })],
    // An approval keeps the Agent in its running phase, so both facts are true at once.
    ["s-run-pending", makeSessionStatus({ running: true, pendingInteraction: makePendingInteraction("s-run-pending", "approval") })],
    ["s-stopped", makeSessionStatus({ running: false, completionUnread: true })],
    ["s-parent", makeSessionStatus({ completionUnread: true })],
    ["s-sub-run", makeSessionStatus({ running: true })],
    ["s-archived", makeSessionStatus({ running: true })],
    ["s-blank", makeSessionStatus({ running: true })],
  ]);
  const sessionsSnapshot = makeSessionsSnapshot([
    makeSessionSummary("s-done", { cwd: "/w/done" }),
    makeSessionSummary("s-warn", { cwd: "/w/warn" }),
    makeSessionSummary("s-warn-unknown", { cwd: "/w/warn" }),
    makeSessionSummary("s-err", { cwd: "/w/err" }),
    makeSessionSummary("s-err-only", { cwd: "/w/err" }),
    makeSessionSummary("s-run", { cwd: "/w/run" }),
    makeSessionSummary("s-run-pending", { cwd: "/w/run" }),
    makeSessionSummary("s-run-only", { cwd: "/w/order", running: true }),
    makeSessionSummary("s-stopped", { cwd: "/w/stopped", running: true }),
    makeSessionSummary("s-parent", { cwd: "/w/sub" }),
    makeSessionSummary("s-sub-run", { parentId: "s-parent", origin: "subagent", cwd: "/w/sub" }),
    makeSessionSummary("s-side-run", { origin: "side", cwd: "/w/clean", running: true }),
    makeSessionSummary("s-archived", { cwd: "/w/clean" }),
    makeSessionSummary("s-blank", { cwd: "/w/clean", blank: true }),
    makeSessionSummary("s-cwd-run", { cwd: "/w/cwd-only", running: true }),
    makeSessionSummary("s-accounted-other", { cwd: "/w/clean", running: true }),
  ]);
  const archived = new Set(["s-archived"]);

  // Single-session priority, pendingInteraction object allowlist, and filtering.
  assert.equal(aggregateSessionStatus("s-done", statusMap, sessionsSnapshot, archived), "done");
  assert.equal(aggregateSessionStatus("s-warn", statusMap, sessionsSnapshot, archived), "warning");
  assert.equal(aggregateSessionStatus("s-warn-unknown", statusMap, sessionsSnapshot, archived), null);
  assert.equal(aggregateSessionStatus("s-err", statusMap, sessionsSnapshot, archived), "warning"); // pendingInteraction > completionFailed
  assert.equal(aggregateSessionStatus("s-err-only", statusMap, sessionsSnapshot, archived), "error");
  assert.equal(aggregateSessionStatus("s-run", statusMap, sessionsSnapshot, archived), "ongoing");
  assert.equal(
    aggregateSessionStatus("s-run-pending", statusMap, sessionsSnapshot, archived),
    "warning",
    "a blocking approval outranks the running phase the same session reports",
  );
  assert.equal(aggregateSessionStatus("s-stopped", statusMap, sessionsSnapshot, archived), "done"); // explicit status.running=false beats stale summary.running=true
  assert.equal(aggregateSessionStatus("s-parent", statusMap, sessionsSnapshot, archived), "ongoing");
  assert.equal(aggregateSessionStatus("s-archived", statusMap, sessionsSnapshot, archived), null);
  assert.equal(aggregateSessionStatus("s-blank", statusMap, sessionsSnapshot, archived), null);

  // Workspace aggregation across real WorkspaceView (workspaceId, sessionIds, path fallback).
  const wsStatusMap = new Map([
    ["s-done", makeSessionStatus({ completionUnread: true })],
    ["s-warn", makeSessionStatus({ pendingInteraction: makePendingInteraction("s-warn", "plan-review") })],
    ["s-err-only", makeSessionStatus({ completionUnread: true, completionFailed: true })],
    ["s-run-only", makeSessionStatus({ running: true })],
    ["s-parent", makeSessionStatus({ completionUnread: true })],
    ["s-sub-run", makeSessionStatus({ running: true })],
    ["s-side-run", makeSessionStatus({ running: true })],
    ["s-archived", makeSessionStatus({ running: true })],
    ["s-blank", makeSessionStatus({ running: true })],
  ]);
  const workspacesSnapshot = makeWorkspacesSnapshot(
    [
      makeWorkspaceView("ws-done", "/w/done", ["s-done"]),
      makeWorkspaceView("ws-warn", "/w/warn", ["s-done", "s-warn"]),
      makeWorkspaceView("ws-err", "/w/err", ["s-err-only"]),
      // `ongoing` precedes `warning` here on purpose: an early break on
      // `ongoing` would swallow the higher-priority warning behind it.
      makeWorkspaceView("ws-order", "/w/order", ["s-run-only", "s-warn"]),
      makeWorkspaceView("ws-sub", "/w/sub", ["s-parent"]),
      makeWorkspaceView("ws-cwd", "/w/cwd-only", []),
      makeWorkspaceView("ws-other", "/w/other", ["s-accounted-other"]),
      makeWorkspaceView("ws-clean", "/w/clean", ["s-archived", "s-blank"]),
    ],
    { archivedSessionIds: ["s-archived"] },
  );
  const aggregated = aggregateWorkspaceStatuses(wsStatusMap, sessionsSnapshot, workspacesSnapshot);
  assert.equal(aggregated.get("ws-done"), "done");
  assert.equal(aggregated.get("ws-warn"), "warning");
  assert.equal(aggregated.get("ws-err"), "error");
  assert.equal(aggregated.get("ws-order"), "warning", "ongoing must not short-circuit a later warning in the same workspace");
  assert.equal(aggregated.get("ws-sub"), "ongoing");
  assert.equal(aggregated.get("ws-cwd"), "ongoing");
  assert.equal(aggregated.get("ws-other"), "ongoing");
  assert.equal(aggregated.has("ws-clean"), false, "side, archived, blank, and other-workspace sessions must not leak via path fallback");

  // Group aggregation bubbles highest priority across members.
  assert.equal(aggregateGroupStatus(["ws-done", "ws-warn"], aggregated), "warning");
  assert.equal(aggregateGroupStatus(["ws-done", "ws-warn", "ws-err"], aggregated), "warning");
  assert.equal(aggregateGroupStatus(["ws-sub", "ws-warn"], aggregated), "warning", "ongoing must not short-circuit a later warning in the group");
  assert.equal(aggregateGroupStatus(["ws-err", "ws-sub"], aggregated), "ongoing");
  assert.equal(aggregateGroupStatus(["ws-clean"], aggregated), null);
});

test("regression: real host WorkspaceSnapshot / WorkspaceView and SessionPendingInteraction shapes produce non-empty statuses", () => {
  const realStatusMap = new Map([
    [
      "session-1",
      {
        running: false,
        pendingInteraction: { key: "pi-1", kind: "approval", sessionId: "session-1" },
        completionUnread: false,
        completionFailed: false,
      },
    ],
    [
      "session-2",
      {
        running: true,
        pendingInteraction: undefined,
        completionUnread: false,
        completionFailed: false,
      },
    ],
    [
      "session-3",
      {
        running: false,
        pendingInteraction: undefined,
        completionUnread: true,
        completionFailed: true,
      },
    ],
    [
      "session-4",
      {
        running: false,
        pendingInteraction: undefined,
        completionUnread: true,
        completionFailed: false,
      },
    ],
  ]);
  const realSessionsSnapshot = {
    ids: ["session-1", "session-2", "session-3", "session-4", "session-5"],
    byId: {
      "session-1": makeSessionSummary("session-1", { cwd: "/repo/a" }),
      "session-2": makeSessionSummary("session-2", { cwd: "/repo/b", running: true }),
      "session-3": makeSessionSummary("session-3", { cwd: "/repo/c" }),
      "session-4": makeSessionSummary("session-4", { cwd: "/repo/d" }),
      "session-5": makeSessionSummary("session-5", { cwd: "/repo/e", running: true }),
    },
    phase: "ready",
    projectionsBySession: {},
  };
  const realWorkspaceSnapshot = {
    items: [
      {
        workspaceId: "ws-a",
        path: "/repo/a",
        title: "repo-a",
        sessionIds: ["session-1"],
        createdAt: "2026-04-01T00:00:00.000Z",
        updatedAt: "2026-04-02T00:00:00.000Z",
      },
      {
        workspaceId: "ws-b",
        path: "/repo/b",
        title: "repo-b",
        sessionIds: ["session-2"],
        createdAt: "2026-04-01T00:00:00.000Z",
        updatedAt: "2026-04-02T00:00:00.000Z",
      },
      {
        workspaceId: "ws-c",
        path: "/repo/c",
        title: "repo-c",
        sessionIds: ["session-3"],
        createdAt: "2026-04-01T00:00:00.000Z",
        updatedAt: "2026-04-02T00:00:00.000Z",
      },
      {
        workspaceId: "ws-d",
        path: "/repo/d",
        title: "repo-d",
        sessionIds: ["session-4"],
        createdAt: "2026-04-01T00:00:00.000Z",
        updatedAt: "2026-04-02T00:00:00.000Z",
      },
      {
        workspaceId: "ws-e",
        path: "/repo/e",
        title: "repo-e",
        sessionIds: [],
        createdAt: "2026-04-01T00:00:00.000Z",
        updatedAt: "2026-04-02T00:00:00.000Z",
      },
    ],
    archivedSessionIds: [],
    pinnedSessionIds: ["session-2"],
    state: "idle",
    phase: "ready",
    error: null,
  };

  const result = aggregateWorkspaceStatuses(realStatusMap, realSessionsSnapshot, realWorkspaceSnapshot);
  assert.ok(result.size > 0, "real WorkspaceSnapshot must yield non-empty status map");
  assert.deepEqual(Array.from(result.entries()), [
    ["ws-a", "warning"],
    ["ws-b", "ongoing"],
    ["ws-c", "error"],
    ["ws-d", "done"],
    ["ws-e", "ongoing"],
  ]);

  // Fabricated legacy shapes (key/id/sessions/cwd or string pendingInteraction) must not be accepted.
  const fabricatedMap = aggregateWorkspaceStatuses(
    new Map([["s-str", { running: false, pendingInteraction: "approval", completionUnread: false, completionFailed: false }]]),
    makeSessionsSnapshot([makeSessionSummary("s-str", { cwd: "/legacy" })]),
    {
      items: [
        { key: "ws-legacy", sessions: ["session-2"] },
        { id: "ws-legacy-id", cwd: "/repo/e" },
        makeWorkspaceView("ws-str-pi", "/legacy", ["s-str"]),
      ],
      archivedSessionIds: [],
      pinnedSessionIds: [],
      state: "idle",
      phase: "ready",
      error: null,
    },
  );
  assert.equal(fabricatedMap.size, 0);
});

test("collapsed group and workdir rows receive data-ui-mod-workspace-group-status only while collapsed and clean up on dispose", async () => {
  const data = groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1", "ws-2"] }]);
  const mount = mountWorkspaceGroups(data, { workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }] });
  const { dom, handle } = mount;
  const [ws1Row, ws2Row, ws3Row] = dom.rows;

  // Initially expanded: neither group header nor workdir rows carry data-ui-mod-workspace-group-status.
  handle.setStatuses(
    new Map([
      ["ws-1", "done"],
      ["ws-2", "error"],
      ["ws-3", "ongoing"],
    ]),
  );
  assert.equal(headerOf(dom, "g1").hasAttribute("data-ui-mod-workspace-group-status"), false);
  assert.equal(ws1Row.hasAttribute("data-ui-mod-workspace-group-status"), false);
  assert.equal(ws3Row.hasAttribute("data-ui-mod-workspace-group-status"), false);

  // Collapsing the group marks the header with the highest-priority member status (error > done).
  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(headerOf(dom, "g1").getAttribute("aria-expanded"), "false");
  assert.equal(headerOf(dom, "g1").getAttribute("data-ui-mod-workspace-group-status"), "error");

  // Expanding the group removes the status attribute.
  headerOf(dom, "g1").dispatchEvent({ type: "click" });
  await tick();
  assert.equal(headerOf(dom, "g1").getAttribute("aria-expanded"), "true");
  assert.equal(headerOf(dom, "g1").hasAttribute("data-ui-mod-workspace-group-status"), false);

  // Collapsing an official workdir row (aria-expanded="false") marks the row without injecting children.
  ws3Row.setAttribute("aria-expanded", "false");
  ws2Row.setAttribute("aria-expanded", "false");
  handle.refresh();
  assert.equal(ws3Row.getAttribute("data-ui-mod-workspace-group-status"), "ongoing");
  assert.equal(ws2Row.getAttribute("data-ui-mod-workspace-group-status"), "error");
  assert.equal(ws3Row.children.length, 0, "never inject child DOM into official workspace rows");

  // Expanding the workdir row removes the status attribute.
  ws3Row.setAttribute("aria-expanded", "true");
  handle.refresh();
  assert.equal(ws3Row.hasAttribute("data-ui-mod-workspace-group-status"), false);

  // Dispose removes all remaining status attributes.
  handle();
  assert.equal(ws2Row.hasAttribute("data-ui-mod-workspace-group-status"), false);
  assert.equal(ws3Row.hasAttribute("data-ui-mod-workspace-group-status"), false);

  // Verify stylesheet rules for collapsed status indicators and reduced-motion fallback.
  const runtime = createRuntime();
  client.apply(runtime.ctx);
  const css = runtime.styles[0].textContent;
  assert.match(css, /@keyframes dsh-ui-mod-workspace-group-spin/);
  assert.match(css, /\[data-ui-mod-workspace-group-header\]\[aria-expanded="false"\]\[data-ui-mod-workspace-group-status="ongoing"\]/);
  assert.match(css, /\[data-row-key\^="workspace:"\]\[aria-expanded="false"\]\[data-ui-mod-workspace-group-status="ongoing"\]/);
  // The ongoing loader copies the official StateDot look: a translucent full
  // track plus one masked conic arc, not a two-coloured border ring.
  for (const scope of ["\\[data-ui-mod-workspace-group-header\\].*?\\.ui-mod-workspace-group-arrow", "\\[data-row-key\\^=\"workspace:\"\\].*?span:first-child"]) {
    const track = css.match(new RegExp(`${scope}::before \\{([^}]*)\\}`));
    assert.ok(track, `the ongoing track must be emitted for ${scope}`);
    assert.match(track[1], /width: calc\(14px - 2 \* calc\(14px \/ 16\)\)/);
    assert.match(track[1], /border: 1\.05px solid currentColor/);
    assert.match(track[1], /opacity: 0\.25/);
  }
  const arc = css.match(/\[data-row-key\^="workspace:"\][^{]*\[data-ui-mod-workspace-group-status="ongoing"\][^{]*> span:first-child::after \{([^}]*)\}/);
  assert.ok(arc, "the spinning arc must be emitted on the workdir slot");
  assert.match(arc[1], /conic-gradient\(transparent 0deg 236deg, currentColor 236deg 360deg\)/);
  assert.match(arc[1], /-webkit-mask-image: radial-gradient/);
  assert.match(arc[1], /mask-image: radial-gradient/);
  assert.match(arc[1], /animation: dsh-ui-mod-workspace-group-spin 1\.5s linear infinite/);
  assert.ok(!css.includes("border-top-color: var(--dsw-alias-label-tertiary)"), "the retired two-border ring must not return");
  // The solid dot parks in the folder glyph's empty top-right notch, with its
  // top edge level with the glyph's highest pixel (2px into the 20px slot).
  const rowDot = css.match(/\[data-row-key\^="workspace:"\][^{]*\[data-ui-mod-workspace-group-status="done"\][^{]*> span:first-child::after \{([^}]*)\}/);
  assert.ok(rowDot, "the solid workdir status dot rule must be emitted");
  assert.match(rowDot[1], /top: 2px/);
  assert.match(rowDot[1], /right: -1px/);
  assert.ok(!rowDot[1].includes("bottom"), "the dot must not sit on the bottom edge any more");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*animation: none;/);
});

test("inject admission: a dotted sub-service never admits its parent service", () => {
  // Real Cordis admits a service property only for names in the fiber's inject
  // set, and `uiSession.sessionStatus` does not imply `uiSession`. Reading the
  // parent without declaring it throws; an optional-chained read does not help,
  // because the failure is a throw, not `undefined`.
  const host = createInjectHost(
    { slots: {}, locale: {}, effect: () => () => {} },
    {
      uiSession: { sessionStatus: { getSnapshot: () => new Map(), subscribe: () => () => {} } },
      sessions: { list: { getSnapshot: () => ({}), subscribe: () => () => {} } },
    },
  );

  let parentError = null;
  host.inject(["uiSession.sessionStatus", "sessions"], (sub) => {
    assert.doesNotThrow(() => void sub.sessions, "a declared service stays readable");
    try {
      void sub.uiSession?.sessionStatus;
    } catch (error) {
      parentError = error;
    }
  });
  assert.ok(parentError, "reading an undeclared parent service must throw");
  assert.match(parentError.message, /cannot get property "uiSession" without inject/);

  // Declaring the parent admits the dotted service too, which is the shape the
  // plugin now uses.
  let seen = null;
  host.inject(["uiSession", "uiSession.sessionStatus", "sessions", "workspaces"], (sub) => {
    seen = sub.uiSession?.sessionStatus ?? null;
  });
  assert.equal(typeof seen, "object");
});

test("setStatuses coalesces the sync pass and short-circuits identical status maps", async () => {
  const data = groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]);
  const { dom, handle } = mountWorkspaceGroups(data, { workspaces: [{ key: "ws-1" }] });
  const row = dom.rows[0];
  row.setAttribute("aria-expanded", "false");

  handle.setStatuses(new Map([["ws-1", "done"]]));
  assert.equal(row.hasAttribute("data-ui-mod-workspace-group-status"), false, "status writes are coalesced into a microtask");
  await tick();
  assert.equal(row.getAttribute("data-ui-mod-workspace-group-status"), "done");

  // A freshly built map with identical content must not cost another DOM pass.
  row.removeAttribute("data-ui-mod-workspace-group-status");
  handle.setStatuses(new Map([["ws-1", "done"]]));
  await tick();
  assert.equal(row.hasAttribute("data-ui-mod-workspace-group-status"), false, "equal status maps must short-circuit");

  // A genuine change still syncs.
  handle.setStatuses(new Map([["ws-1", "error"]]));
  await tick();
  assert.equal(row.getAttribute("data-ui-mod-workspace-group-status"), "error");

  // Shrinking the map is a change too, and clears the stale attribute.
  handle.setStatuses(new Map());
  await tick();
  assert.equal(row.hasAttribute("data-ui-mod-workspace-group-status"), false);
});

test("collapsed status optional host injection degrades silently when absent and unsubscribes on teardown", async () => {
  // Missing optional services (default harness without uiSession/sessions/workspaces) never throws.
  const silentRuntime = createRuntime({ workspaceGroups: true });
  assert.doesNotThrow(() => client.apply(silentRuntime.ctx));
  for (const dispose of silentRuntime.effects) if (typeof dispose === "function") dispose();

  // When optional observables are provided via ctx.inject, updates flow to collapsed rows and unsubscribe on teardown.
  let statusSnap = new Map([["s1", makeSessionStatus({ completionUnread: true })]]);
  const statusListeners = new Set();
  const sessionsListeners = new Set();
  const workspacesListeners = new Set();
  let unsubCount = 0;

  const makeObs = (getSnap, listeners) => ({
    getSnapshot: getSnap,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
        unsubCount += 1;
      };
    },
  });

  const runtime = createRuntime({ workspaceGroups: true });
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "ws-1" }] });
  dom.rows[0].setAttribute("aria-expanded", "false");
  // Cordis-faithful host: admission is enforced, and the handle is a disposable
  // OBJECT like a real Fiber, so the plugin must call dispose() rather than
  // treat the return value as a callable.
  const injectHost = createInjectHost(runtime.ctx, {
    uiSession: { sessionStatus: makeObs(() => statusSnap, statusListeners) },
    sessions: { list: makeObs(() => makeSessionsSnapshot([makeSessionSummary("s1", { cwd: "/w/1" })]), sessionsListeners) },
    workspaces: {
      list: makeObs(
        () => makeWorkspacesSnapshot([makeWorkspaceView("ws-1", "/w/1", ["s1"])]),
        workspacesListeners,
      ),
    },
  });
  let fiberDisposals = 0;
  runtime.ctx.inject = (deps, cb) => {
    const handle = injectHost.inject(deps, cb);
    return {
      dispose: () => {
        fiberDisposals += 1;
        handle.dispose();
      },
    };
  };
  const rerunInjected = () => injectHost.rerun();

  client.apply(runtime.ctx);
  // setStatuses coalesces into a microtask, so the DOM settles one tick later.
  await tick();
  assert.equal(dom.rows[0].getAttribute("data-ui-mod-workspace-group-status"), "done");
  assert.equal(statusListeners.size, 1, "one subscription per observable");

  statusSnap = new Map([["s1", makeSessionStatus({ pendingInteraction: makePendingInteraction("s1", "question") })]]);
  for (const fn of statusListeners) fn();
  await tick();
  assert.equal(dom.rows[0].getAttribute("data-ui-mod-workspace-group-status"), "warning");

  statusSnap = new Map([["s1", makeSessionStatus({ running: true })]]);
  for (const fn of statusListeners) fn();
  await tick();
  assert.equal(dom.rows[0].getAttribute("data-ui-mod-workspace-group-status"), "ongoing");

  // A service reload disposes the injected context, then runs the callback
  // again: the previous subscriptions must be gone, not stacked.
  rerunInjected();
  // The optional workspace-list injection adds one more subscription to the
  // same workspaces observable; a reload must still release exactly one set.
  assert.equal(unsubCount, 4, "the reload must release the previous subscriptions");
  assert.equal(statusListeners.size, 1, "a reload must not stack a second subscription");
  assert.equal(sessionsListeners.size, 1);
  assert.equal(workspacesListeners.size, 2);

  // The subscription created by the reload is live and not duplicated.
  statusSnap = new Map([["s1", makeSessionStatus({ completionUnread: true })]]);
  for (const fn of statusListeners) fn();
  await tick();
  assert.equal(dom.rows[0].getAttribute("data-ui-mod-workspace-group-status"), "done");

  // Plugin teardown must release the retained outer ctx.inject disposer.
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(statusListeners.size, 0, "teardown must release the injected subscriptions");
  assert.equal(unsubCount, 8, "teardown unsubscribes exactly the live set once");
  assert.equal(fiberDisposals, 3, "teardown disposes all three injected Fiber handles exactly once");
  assert.equal(dom.rows[0].hasAttribute("data-ui-mod-workspace-group-status"), false);
});

test("workspaceGroups compensates scrollTop on fold/expand, aborts on user scroll, and cleans up on dispose", () => {
  const dom = installWorkspaceGroupsDom({
    workspaces: [{ key: "ws-1" }, { key: "ws-2" }, { key: "ws-3" }],
  });

  // Wrap the tree in a scrollable ancestor container.
  const scrollContainer = globalThis.document.createElement("div");
  scrollContainer.style.overflowY = "auto";
  scrollContainer.scrollTop = 200;
  scrollContainer.scrollHeight = 1000;
  scrollContainer.clientHeight = 400;
  dom.tree.parentNode.removeChild(dom.tree);
  scrollContainer.appendChild(dom.tree);
  dom.body.appendChild(scrollContainer);

  const listeners = new Map();
  let removedListeners = 0;
  scrollContainer.addEventListener = (type, fn) => {
    let set = listeners.get(type);
    if (!set) {
      set = new Set();
      listeners.set(type, set);
    }
    set.add(fn);
  };
  scrollContainer.removeEventListener = (type, fn) => {
    const set = listeners.get(type);
    if (set && set.delete(fn)) removedListeners += 1;
  };

  let nextFrameId = 1;
  const frames = new Map();
  let cancelledFrames = 0;
  const prevRaf = globalThis.requestAnimationFrame;
  const prevCancelRaf = globalThis.cancelAnimationFrame;
  globalThis.requestAnimationFrame = (cb) => {
    const id = nextFrameId++;
    frames.set(id, cb);
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => {
    if (frames.delete(id)) cancelledFrames += 1;
  };

  try {
    const data = JSON.stringify([{ id: "g1", name: "Core", color: "blue", workspaces: ["ws-1", "ws-2"] }]);
    const handle = installWorkspaceGroups({
      getData: () => data,
      setData: () => {},
      t: (k) => k,
    });
    try {
      const header = dom.tree.querySelector('[data-ui-mod-workspace-group-header="g1"]');
      assert.ok(header, "group header must be mounted");

      // Simulate header shifting downward by +60px once collapsed (e.g. due to scroll clamping).
      let currentTop = 120;
      header.getBoundingClientRect = () => {
        const collapsedShift = header.getAttribute("aria-expanded") === "false" ? 60 : 0;
        const compensated = scrollContainer.scrollTop - 200;
        return { top: currentTop + collapsedShift - compensated, left: 0, width: 200, height: 28 };
      };

      // Trigger fold via click on header.
      header.dispatchEvent({ type: "click" });
      assert.equal(header.getAttribute("aria-expanded"), "false");
      assert.equal(scrollContainer.scrollTop, 260, "scrollTop must be compensated by +60 immediately after fold");

      // Simulate further shift during animation frame (+20px).
      currentTop = 140;
      const pending = Array.from(frames.entries());
      frames.clear();
      for (const [, cb] of pending) cb(16);
      assert.equal(scrollContainer.scrollTop, 280, "scrollTop must continue compensating during rAF loop");

      // Simulate user wheel scroll: must abort anchoring immediately.
      for (const fn of Array.from(listeners.get("wheel") ?? [])) fn();
      assert.ok(removedListeners >= 2, "wheel and touchmove listeners must be removed on user scroll");
      currentTop = 200;
      const afterWheel = Array.from(frames.entries());
      frames.clear();
      for (const [, cb] of afterWheel) cb(32);
      assert.equal(scrollContainer.scrollTop, 280, "must not adjust scrollTop after user scroll");

      // Start another toggle (expand) and verify dispose() cancels pending rAF and removes listeners.
      removedListeners = 0;
      cancelledFrames = 0;
      header.dispatchEvent({ type: "click" });
      assert.ok(frames.size > 0, "expand should schedule rAF compensation");
      handle();
      assert.ok(cancelledFrames > 0, "dispose must cancel pending scroll-anchor rAF");
      assert.ok(removedListeners >= 2, "dispose must remove wheel and touchmove listeners");
    } finally {
      handle();
    }
  } finally {
    globalThis.requestAnimationFrame = prevRaf;
    globalThis.cancelAnimationFrame = prevCancelRaf;
  }
});

// ── Native ongoing loader (optional react-dom/client + primitives) ──────────
test("native loader: mounts the shipped StateDot on collapsed headers and workdir overlays", async () => {
  const containers = [];
  const unmounted = [];
  globalThis.mountNativeOngoingLoader = (container) => {
    containers.push(container);
    return () => unmounted.push(container);
  };
  let handle = null;
  try {
    const data = groupsJson([{ id: "g1", name: "甲组", workspaces: ["ws-1"] }]);
    const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "ws-1" }, { key: "ws-2" }] });
    dom.rows[0].setAttribute("aria-expanded", "false");
    dom.rows[1].setAttribute("aria-expanded", "false");
    dom.localStorage.setItem(GROUP_STORAGE_KEY, JSON.stringify(["g1"]));
    let current = data;
    handle = installWorkspaceGroups({
      getData: () => current,
      setData: (next) => {
        current = next;
        handle.refresh();
      },
      t: translate,
    });

    // The stylesheet only draws its own ring while this marker is absent.
    assert.equal(dom.tree.getAttribute("data-ui-mod-workspace-group-native-loader"), "true");

    handle.setStatuses(new Map([["ws-1", "ongoing"], ["ws-2", "ongoing"]]));
    await tick();
    const header = headerOf(dom, "g1");
    assert.equal(header.getAttribute("data-ui-mod-workspace-group-status"), "ongoing");

    // Group header: a loader node lives inside the chevron slot.
    const arrow = header.children[0];
    assert.equal(arrow.className.includes("ui-mod-workspace-group-arrow"), true);
    const headerLoader = arrow.children.find((child) => child.className === "ui-mod-workspace-group-loader");
    assert.ok(headerLoader, "collapsed header must mount the native loader");
    assert.equal(headerLoader.getAttribute("aria-hidden"), "true");

    // A member of the collapsed group is hidden with it, so it gets no overlay.
    assert.equal(
      dom.tree.children.some((child) => child.getAttribute?.("data-ui-mod-workspace-group-loader") === "ws-1"),
      false,
      "a member hidden by its collapsed group must not carry an overlay",
    );

    // Ungrouped collapsed ongoing row: absolutely positioned overlay, the
    // official row itself untouched.
    const overlay = dom.tree.children.find((child) => child.getAttribute?.("data-ui-mod-workspace-group-loader") === "ws-2");
    assert.ok(overlay, "collapsed ongoing row must get an overlay");
    assert.equal(overlay.className, "ui-mod-workspace-group-loader");
    assert.equal(dom.rows[1].children.length, 0, "the official row must keep zero injected children");
    assert.ok(overlay.style.left !== undefined && overlay.style.top !== undefined, "overlay must be positioned");
    assert.equal(containers.length, 2, "one mount for the header plus one for the visible row");

    // A pointer resting on the row suppresses its overlay (the chevron shows through).
    dom.rows[1].dispatchEvent({ type: "mouseover" });
    assert.equal(overlay.getAttribute("data-ui-mod-workspace-group-hidden"), "true");
    dom.rows[1].dispatchEvent({ type: "mouseout", relatedTarget: dom.body });
    assert.equal(overlay.hasAttribute("data-ui-mod-workspace-group-hidden"), false);

    // Leaving the ongoing state unmounts the root and removes the node.
    handle.setStatuses(new Map([["ws-1", "done"], ["ws-2", "done"]]));
    await tick();
    assert.equal(
      dom.tree.children.some((child) => child.getAttribute?.("data-ui-mod-workspace-group-loader") === "ws-2"),
      false,
      "leaving ongoing must remove the overlay",
    );
    assert.equal(arrow.children.some((child) => child.className === "ui-mod-workspace-group-loader"), false, "header loader too");

    // dispose() unmounts every root exactly once and leaves no node behind.
    handle();
    handle = null;
    assert.equal(dom.tree.children.some((child) => child.className === "ui-mod-workspace-group-loader"), false);
    assert.equal(dom.tree.hasAttribute("data-ui-mod-workspace-group-native-loader"), false);
    assert.deepEqual(
      new Set(unmounted).size,
      containers.length,
      "every mounted root must be unmounted once",
    );
  } finally {
    delete globalThis.mountNativeOngoingLoader;
    if (handle !== null) handle();
  }
});

test("native loader: the built bundle mounts through react-dom/client when both optional modules resolve", async () => {
  const rendered = [];
  const nativeClient = materialize(registered, {}, {
    "react-dom/client": {
      createRoot: (container) => ({
        render: (vnode) => rendered.push({ container, vnode }),
        unmount: () => {},
      }),
    },
    "@deepseek-ai/dsh-client-ui-primitives/client": {
      StateDot: (props) => ({ type: "StateDot", props }),
    },
  });

  const run = (target, statusSnap) => {
    const runtime = createRuntime({ workspaceGroups: true });
    const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "ws-1" }] });
    dom.rows[0].setAttribute("aria-expanded", "false");
    const listeners = new Set();
    const obs = (getSnap) => ({
      getSnapshot: getSnap,
      subscribe: (fn) => {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
    });
    const injectHost = createInjectHost(runtime.ctx, {
      uiSession: { sessionStatus: obs(() => statusSnap) },
      sessions: { list: obs(() => makeSessionsSnapshot([makeSessionSummary("s1", { cwd: "/w/1" })])) },
      workspaces: { list: obs(() => makeWorkspacesSnapshot([makeWorkspaceView("ws-1", "/w/1", ["s1"])])) },
    });
    runtime.ctx.inject = (deps, cb) => injectHost.inject(deps, cb);
    target.apply(runtime.ctx);
    return { runtime, dom };
  };

  const ongoing = new Map([["s1", makeSessionStatus({ running: true })]]);
  const nativeRun = run(nativeClient, ongoing);
  await tick();
  assert.equal(nativeRun.dom.tree.getAttribute("data-ui-mod-workspace-group-native-loader"), "true");
  assert.equal(
    nativeRun.dom.tree.children.some((child) => child.getAttribute?.("data-ui-mod-workspace-group-loader") === "ws-1"),
    true,
    "the built bundle must mount the native overlay",
  );
  assert.ok(rendered.length > 0, "react-dom/client createRoot must receive the StateDot element");
  assert.equal(rendered[0].vnode.type("x").type, "StateDot");
  assert.equal(rendered[0].vnode.props.state, "ongoing");
  for (const dispose of nativeRun.runtime.effects) if (typeof dispose === "function") dispose();

  // Without the optional modules the factory falls back to the CSS ring.
  const fallbackRun = run(client, ongoing);
  await tick();
  assert.equal(fallbackRun.dom.tree.hasAttribute("data-ui-mod-workspace-group-native-loader"), false);
  assert.equal(
    fallbackRun.dom.tree.children.some((child) => child.getAttribute?.("data-ui-mod-workspace-group-loader") === "ws-1"),
    false,
    "no overlay without the optional modules",
  );
  for (const dispose of fallbackRun.runtime.effects) if (typeof dispose === "function") dispose();

  // The stylesheet keeps the CSS ring behind a native-loader guard.
  const plain = boot();
  assert.match(plain.styles[0].textContent, /:not\(\[data-ui-mod-workspace-group-native-loader="true"\]\)/);
});

// ── Hidden workspaces ────────────────────────────────────────────────────────
const HIDDEN_ATTR = ATTR.hiddenWorkspace;
const HIDE_BUTTON_ATTR = "data-ui-mod-workspace-hide-button";
const HIDE_PANEL_ATTR = "data-ui-mod-workspace-hide-menu";
const HIDE_ACTION_ATTR = "data-ui-mod-workspace-hide-action";
const HIDE_KEY_ATTR = "data-ui-mod-workspace-hide-key";

function resetHiddenStorage() {
  try {
    globalThis.localStorage?.setItem?.(HIDDEN_STORAGE_KEY, "[]");
  } catch {
    // A previous fixture may have installed a throwing stub.
  }
}

function hideButtonOf(dom) {
  return dom.headerActions?.children.find((child) => child.hasAttribute?.(HIDE_BUTTON_ATTR)) ?? null;
}

function hidePanelOf(dom) {
  return dom.body.children.find((child) => child.hasAttribute?.(HIDE_PANEL_ATTR)) ?? null;
}

function hidePanelAction(panel, action) {
  return panel?.querySelector?.(`[${HIDE_ACTION_ATTR}="${action}"]`) ?? null;
}

test("hidden workspaces persist as normalised keys and degrade silently without storage", () => {
  const dom = installWorkspaceGroupsDom();
  dom.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify([" workspace:a ", "workspace:a", "b", 7, ""]));
  assert.deepEqual([...readHiddenWorkspaces()], ["a", "b"]);

  writeHiddenWorkspaces(["workspace:c", "c", " ", 9]);
  assert.deepEqual(JSON.parse(dom.storage.get(HIDDEN_STORAGE_KEY)), ["c"]);
  assert.equal(workspaceKeyOf("workspace:z"), "z");
  assert.equal(workspaceKeyOf("z"), "z");

  const original = globalThis.localStorage;
  const failing = {
    getItem: () => {
      throw new Error("storage denied");
    },
    setItem: () => {
      throw new Error("storage denied");
    },
  };
  globalThis.localStorage = failing;
  assert.deepEqual([...readHiddenWorkspaces()], []);
  assert.doesNotThrow(() => writeHiddenWorkspaces(["x"]));
  globalThis.localStorage = original;
});

test("collectWorkspaceSegments is the shared top-level discovery and skips nested/flat/search rows", () => {
  resetHiddenStorage();
  const dom = installWorkspaceGroupsDom({
    workspaces: [{ key: "a", nested: "nested-a" }, { key: "b" }],
  });
  const segments = collectWorkspaceSegments(dom.tree);
  assert.deepEqual(
    segments.map((segment) => segment.key),
    ["a", "b"],
  );
  assert.deepEqual(
    segments.map((segment) => segment.index),
    [0, 1],
  );
  assert.equal(segments[0]?.row, dom.rows[0]);
  assert.equal(segments[0]?.el, dom.sections[0]);
  assert.equal(dom.nestedRows.length, 1);
  // The official flat view is a tree of session rows, not workspace rows.
  assert.equal(dom.flatList.getAttribute("role"), "tree");
  assert.equal(collectWorkspaceSegments(dom.flatList).length, 0);
  assert.equal(collectWorkspaceSegments(dom.searchTree).length, 0);
});

test("createWorkspaceHider marks top-level segments, persists and prunes stale keys", async () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }, { key: "b" }] });
  resetHiddenStorage();
  dom.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify(["a", "gone"]));
  let serviceList = [
    { key: "a", title: "A" },
    { key: "b", title: "B" },
  ];
  const hider = createWorkspaceHider({ t: translate, getWorkspaces: () => serviceList });

  assert.equal(dom.sections[0].getAttribute(HIDDEN_ATTR), "true");
  assert.equal(dom.sections[1].hasAttribute(HIDDEN_ATTR), false);
  assert.deepEqual(JSON.parse(dom.storage.get(HIDDEN_STORAGE_KEY)), ["a"], "stale keys are pruned on refresh");

  hider.hide(["workspace:b"]);
  assert.equal(dom.sections[1].getAttribute(HIDDEN_ATTR), "true");
  assert.equal(hider.isHidden("workspace:b"), true);
  assert.deepEqual(JSON.parse(dom.storage.get(HIDDEN_STORAGE_KEY)), ["a", "b"]);

  hider.unhide(["a"]);
  assert.equal(dom.sections[0].hasAttribute(HIDDEN_ATTR), false);
  assert.equal(hider.isHidden("a"), false);

  // The service list is the prune authority: a row that also left the
  // workspace list must lose its key on the next refresh.
  dom.tree.removeChild(dom.sections[1]);
  serviceList = [{ key: "a", title: "A" }];
  hider.refresh();
  await tick();
  assert.deepEqual([...hider.hidden], []);
  assert.deepEqual(JSON.parse(dom.storage.get(HIDDEN_STORAGE_KEY)), []);
  hider.dispose();
});

test("top-level workspace rows get an inline eye-off button between the menu trigger and new-session", async () => {
  const dom = installWorkspaceGroupsDom({
    workspaces: [{ key: "a" }, { key: "b", nested: "nested-a" }],
    rowActions: true,
  });
  resetHiddenStorage();
  const hider = createWorkspaceHider({ t: translate });
  const cluster = dom.rowActions[0];
  const button = cluster.querySelector(`[${ROW_BUTTON_ATTR}]`);
  assert.ok(button, "the inline button is mounted in the official action cluster");
  const factory = cluster.children[0];
  assert.equal(factory.getAttribute("data-slot-factory"), "contextMenu.button");
  assert.ok(factory.querySelector("button[data-context-menu-trigger]"), "factory wraps the official trigger");
  assert.equal(button.parentNode, cluster, "button lands in rowActions, not inside the display:contents wrapper");
  assert.equal(button.previousSibling, factory, "button directly follows the factory wrapper");
  assert.deepEqual(
    cluster.children.map((child) => child.getAttribute("aria-label") ?? "trigger"),
    ["trigger", zhSettings["workspaceHide.hide"], "new session"],
    "official order: ··· → hide → new session",
  );
  assert.equal(button.getAttribute(ROW_KEY_DATA_ATTR), "a");
  assert.equal(button.getAttribute("aria-label"), zhSettings["workspaceHide.hide"]);
  assert.equal(button.getAttribute(TOOLTIP_ATTR), zhSettings["workspaceHide.hide"]);
  assert.equal(button.hasAttribute("title"), false, "no native tooltip");
  assert.equal(button.children[0].getAttribute("width"), "14");
  assert.equal(spriteHref(button), "#dsw-icon-eye-off-outline-regular");

  // Nested subworkspaces never receive a row button.
  for (const nested of dom.nestedRows) {
    assert.equal(nested.querySelector(`[${ROW_BUTTON_ATTR}]`), null);
  }
  // Every other top-level row gets exactly one keyed button.
  assert.equal(dom.rowActions[1].querySelector(`[${ROW_BUTTON_ATTR}]`).getAttribute(ROW_KEY_DATA_ATTR), "b");

  // A React re-mount that moves the factory wrapper behind our button is
  // corrected on the next sync without touching official nodes.
  const newSession = cluster.children[cluster.children.length - 1];
  cluster.removeChild(factory);
  cluster.insertBefore(factory, newSession);
  assert.notEqual(button.previousSibling, factory);
  hider.refresh();
  assert.deepEqual(
    cluster.children.map((child) => child.getAttribute("aria-label") ?? "trigger"),
    ["trigger", zhSettings["workspaceHide.hide"], "new session"],
    "re-sync restores ··· → hide → new session after a factory reorder",
  );

  const clickEvent = button.dispatchEvent({ type: "click" });
  await tick();
  assert.equal(hider.isHidden("a"), true);
  assert.equal(clickEvent.propagationStopped, true, "the row click is stopped before expand/collapse handlers");
  assert.equal(dom.sections[0].getAttribute(HIDDEN_ATTR), "true");

  // A row that stops being top-level loses its stale button on the next sync.
  const nestedGroup = dom.createElement("div");
  nestedGroup.setAttribute("role", "group");
  nestedGroup.appendChild(dom.sections[0]);
  dom.sections[1].appendChild(nestedGroup);
  hider.refresh();
  const remaining = dom.body.querySelectorAll(`[${ROW_BUTTON_ATTR}]`);
  assert.deepEqual(
    remaining.map((node) => node.getAttribute(ROW_KEY_DATA_ATTR)),
    ["b"],
    "a row that stopped being top-level loses its stale button",
  );

  hider.dispose();
  assert.equal(dom.body.querySelectorAll(`[${ROW_BUTTON_ATTR}]`).length, 0);
});

test("positionPopover measures the mounted panel, aligns right edges and guards the viewport", () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [] });
  const panel = dom.createElement("div");
  const previousWindow = globalThis.window;
  globalThis.window = { innerWidth: 400, innerHeight: 300 };
  try {
    panel.getBoundingClientRect = () => ({ top: 0, left: 0, right: 0, bottom: 0, width: 228, height: 100 });
    positionPopover(panel, { left: 120, right: 320, top: 20, bottom: 48 }, "end", 999, 999);
    assert.equal(panel.style.position, "fixed");
    assert.equal(panel.style.left, "92px", "right edges align using the measured 228px width, not a constant subtraction");
    assert.equal(panel.style.top, "52px", "4px below the anchor");

    positionPopover(panel, { left: 380, right: 400, top: 20, bottom: 48 }, "end");
    assert.equal(panel.style.left, "160px", "clamped to the 12px right safe margin");

    panel.getBoundingClientRect = () => ({ top: 0, left: 0, right: 0, bottom: 0, width: 228, height: 100 });
    positionPopover(panel, { left: 10, right: 100, top: 200, bottom: 228 }, "end");
    assert.equal(panel.style.top, "96px", "flips above when the panel does not fit below");

    positionPopover(panel, { left: 100, right: 300, top: 10, bottom: 30 }, "start");
    assert.equal(panel.style.left, "100px", "start alignment uses the anchor's left edge");

    panel.getBoundingClientRect = () => ({ top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 });
    positionPopover(panel, { left: 100, right: 300, top: 10, bottom: 30 }, "end", 120, 40);
    assert.equal(panel.style.left, "180px", "zero measurements fall back to the supplied size");
    assert.equal(panel.style.top, "34px");
  } finally {
    globalThis.window = previousWindow;
  }
});

test("the official tooltip is delayed, single-instance, dismissed immediately and fully cleaned up", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const dom = installWorkspaceGroupsDom({ workspaces: [] });
  const trigger = dom.createElement("button");
  trigger.setAttribute(TOOLTIP_ATTR, "Visibility");
  trigger.getBoundingClientRect = () => ({ top: 0, left: 0, right: 240, bottom: 20, width: 240, height: 20 });
  dom.body.appendChild(trigger);
  const dispose = installOfficialTooltip(document);
  const popup = () => dom.body.children.find((child) => child.hasAttribute(TOOLTIP_POPUP_ATTR)) ?? null;

  trigger.dispatchEvent({ type: "mouseover" });
  assert.equal(popup(), null, "hover does not show synchronously");
  t.mock.timers.tick(TOOLTIP_DELAY_MS - 1);
  assert.equal(popup(), null, "delay matches the official 500ms");
  t.mock.timers.tick(1);
  assert.ok(popup());
  assert.equal(popup().getAttribute("role"), "tooltip");
  assert.equal(popup().textContent, "Visibility");
  assert.equal(popup().style.position, "fixed");
  assert.equal(popup().style.left, "70px", "centred under the trigger using the measured bubble width");
  assert.equal(popup().style.top, "28px", "8px below the anchor");

  trigger.dispatchEvent({ type: "pointerdown" });
  assert.equal(popup(), null, "a pointer event dismisses at once");

  // A trigger unmounted during the 500ms delay must not leave a stray bubble.
  trigger.isConnected = false;
  trigger.dispatchEvent({ type: "mouseover" });
  t.mock.timers.tick(TOOLTIP_DELAY_MS);
  assert.equal(popup(), null, "detached trigger never shows a tooltip");
  trigger.isConnected = true;

  trigger.setAttribute("data-ui-mod-tooltip-align", "end");
  trigger.dispatchEvent({ type: "focusin" });
  t.mock.timers.tick(TOOLTIP_DELAY_MS);
  assert.equal(popup().style.left, "140px", "end alignment uses the trigger's right edge");
  dom.body.dispatchEvent({ type: "keydown", key: "Escape" });
  assert.equal(popup(), null);

  const second = dom.createElement("button");
  second.setAttribute(TOOLTIP_ATTR, "Another");
  dom.body.appendChild(second);
  second.dispatchEvent({ type: "mouseover" });
  t.mock.timers.tick(TOOLTIP_DELAY_MS);
  assert.equal(dom.body.children.filter((child) => child.hasAttribute(TOOLTIP_POPUP_ATTR)).length, 1);
  assert.equal(popup().textContent, "Another");

  dispose();
  assert.equal(popup(), null);
  second.dispatchEvent({ type: "mouseover" });
  t.mock.timers.tick(TOOLTIP_DELAY_MS);
  assert.equal(popup(), null, "delegated listeners are removed on dispose");
});

test("the sidebar visibility button and its persistent menu toggle every workspace", async () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }, { key: "b" }] });
  resetHiddenStorage();
  const hider = createWorkspaceHider({
    t: translate,
    getWorkspaces: () => [
      { key: "workspace:a", title: "Official A" },
      { key: "b", title: "" },
    ],
  });
  const button = hideButtonOf(dom);
  assert.ok(button, "the button lands in the official action cluster");
  // Regression lock: the real header is sectionLabel → searchSlot(button+input)
  // → headerActions; the visibility button must never enter the search slot.
  assert.equal(button.parentNode, dom.headerActions);
  assert.equal(dom.headerActions.getAttribute("data-ui-mod-workspace-hide-cluster"), "true");
  assert.equal(dom.searchSlot.hasAttribute("data-ui-mod-workspace-hide-cluster"), false);
  assert.notEqual(button.parentNode, dom.searchSlot);
  assert.equal(dom.searchSlot.children.includes(button), false);
  assert.equal(dom.sectionLabel.children.includes(button), false);
  assert.deepEqual(
    dom.headerActions.children.map((child) => child.getAttribute("aria-label")),
    ["view options", zhSettings["workspaceHide.menuLabel"], "add workspace"],
    "the visibility button sits between view options and add workspace",
  );
  assert.equal(button.getAttribute("data-ui-mod-tooltip"), zhSettings["workspaceHide.menuLabel"]);
  assert.equal(button.hasAttribute("title"), false, "native title is replaced by the shared tooltip");
  assert.equal(button.children[0].getAttribute("width"), "16");
  assert.equal(button.children[0].getAttribute("height"), "16");
  assert.equal(button.getAttribute("aria-label"), zhSettings["workspaceHide.menuLabel"]);
  assert.equal(button.getAttribute("aria-haspopup"), "menu");
  assert.equal(button.hasAttribute("aria-controls"), false, "no panel means no dangling aria-controls");
  assert.equal(spriteHref(button), "#dsw-icon-eye-outline-regular");

  button.click();
  let panel = hidePanelOf(dom);
  assert.ok(panel);
  assert.equal(panel.getAttribute("id"), "dsh-ui-mod-workspace-hide-menu");
  assert.equal(button.getAttribute("aria-controls"), panel.getAttribute("id"));
  assert.equal(button.getAttribute("aria-expanded"), "true");
  let items = panel.querySelectorAll('[role="menuitemcheckbox"]');
  assert.deepEqual(items.map((item) => item.getAttribute(HIDE_KEY_ATTR)), ["a", "b"]);
  assert.equal(items[0].getAttribute("aria-checked"), "true");
  assert.equal(spriteHref(items[0].querySelector(".ui-mod-workspace-group-itemIcon")), "#dsw-icon-folder-close-regular");
  assert.equal(spriteHref(items[0].querySelector(".ui-mod-workspace-hide-check")), "#dsw-icon-check-outline-regular");
  assert.ok(items[1].textContent.includes("Workspace b"), "DOM row text is the title fallback");
  assert.ok(items[0].textContent.includes("Official A"), "official title wins");
  assert.equal(hidePanelAction(panel, "unhide-all").hasAttribute("disabled"), true);
  const topbarShowAll = hidePanelAction(panel, "unhide-all");
  assert.equal(
    spriteHref(topbarShowAll.querySelector(".ui-mod-workspace-group-itemIcon")),
    "#dsw-icon-eye-outline-regular",
    "show-all aligns with the folder-close rows above",
  );

  items[0].click();
  assert.equal(hider.isHidden("a"), true);
  panel = hidePanelOf(dom);
  assert.ok(panel, "the manager stays open after a toggle");
  items = panel.querySelectorAll('[role="menuitemcheckbox"]');
  assert.equal(items[0].getAttribute("aria-checked"), "false");
  assert.equal(spriteHref(items[0].querySelector(".ui-mod-workspace-hide-check")), null);
  assert.equal(hidePanelAction(panel, "unhide-all").hasAttribute("disabled"), false);
  assert.equal(spriteHref(button), "#dsw-icon-eye-off-outline-regular");

  hidePanelAction(panel, "unhide-all").click();
  assert.deepEqual([...hider.hidden], []);
  assert.equal(hidePanelAction(hidePanelOf(dom), "unhide-all").getAttribute("disabled"), "true");

  dom.body.dispatchEvent({ type: "keydown", key: "Escape" });
  assert.equal(hidePanelOf(dom), null);
  assert.equal(button.hasAttribute("aria-controls"), false);
  button.click();
  dom.body.dispatchEvent({ type: "click" });
  assert.equal(hidePanelOf(dom), null);
  assert.equal(button.getAttribute("aria-expanded"), "false");

  hider.dispose();
});

test("the visibility button disappears with no workspaces and React remounts reattach it", async () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [] });
  resetHiddenStorage();
  const hider = createWorkspaceHider({ t: translate });
  assert.equal(hideButtonOf(dom), null);

  const section = dom.addWorkspace({ key: "late" });
  dom.notify([{ type: "childList", addedNodes: [section], removedNodes: [] }]);
  await tick();
  assert.ok(hideButtonOf(dom), "a freshly rendered sidebar regains the button");
  assert.equal(section.getAttribute(HIDDEN_ATTR), null);

  // A menu anchored to the outgoing button must close with it.
  const oldButton = hideButtonOf(dom);
  oldButton.click();
  assert.ok(hidePanelOf(dom));
  // Simulate React replacing the toolbar: the old button is dropped, a fresh
  // official cluster appears, and the next sync re-injects exactly one button.
  const header = dom.headerActions.parentNode;
  header.removeChild(dom.headerActions);
  const replacement = dom.createElement("div");
  const official = dom.createElement("button");
  replacement.appendChild(official);
  header.appendChild(replacement);
  dom.headerActions = replacement;
  hider.refresh();
  assert.equal(hidePanelOf(dom), null, "a stale anchor closes its floating menu");
  assert.equal(header.children.filter((child) => child.hasAttribute?.(HIDE_BUTTON_ATTR)).length, 0);
  assert.ok(hideButtonOf(dom));
  assert.equal(replacement.children.filter((child) => child.hasAttribute?.(HIDE_BUTTON_ATTR)).length, 1);
  hider.dispose();
});

test("hider dispose removes marks, button, menu, listeners and inline styles", async () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }] });
  dom.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify(["a"]));
  const hider = createWorkspaceHider({ t: translate });
  const button = hideButtonOf(dom);
  button.click();
  const panel = hidePanelOf(dom);
  assert.ok(panel && panel.style.position === "fixed");
  assert.equal(dom.headerActions.getAttribute("data-ui-mod-workspace-hide-cluster"), "true");

  const observer = dom.observers.at(-1);
  hider.dispose();
  assert.equal(dom.sections[0].hasAttribute(HIDDEN_ATTR), false);
  assert.equal(dom.headerActions.hasAttribute("data-ui-mod-workspace-hide-cluster"), false);
  assert.equal(hideButtonOf(dom), null);
  assert.equal(hidePanelOf(dom), null);
  assert.deepEqual(Object.keys(panel.style), []);
  assert.equal(observer.disconnected, true);
  button.click();
  assert.equal(hidePanelOf(dom), null, "listeners are gone");
  hider.dispose();
});

test("official contextMenus: two mutually exclusive icon slots toggle the hider and unload on switch-off", async () => {
  const runtime = createRuntime({}, {
    contextMenus: true,
    workspaces: true,
    workspaceItems: [
      {
        workspaceId: "a",
        path: "/w/a",
        title: "Official A",
        sessionIds: [],
        createdAt: "",
        updatedAt: "",
      },
    ],
  });
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }] });
  resetHiddenStorage();
  client.apply(runtime.ctx);
  await tick();

  assert.equal(runtime.contextMenuContributions.size, 2);
  const hideContribution = runtime.contextMenuContributions.get("dsh-ui-mod.workspace-hide");
  const unhideContribution = runtime.contextMenuContributions.get("dsh-ui-mod.workspace-unhide");
  assert.ok(hideContribution && unhideContribution);
  for (const contribution of [hideContribution, unhideContribution]) {
    assert.equal(contribution.target, "workspace");
    assert.equal(contribution.order, 150);
  }
  const runtimeT = runtime.ctx.locale.bind("settings.uiMod");
  const signal = new AbortController().signal;
  assert.equal(unhideContribution.resolve({ workspaceId: "a" }, signal).length, 0, "hidden state owns no hide row");
  let action = hideContribution.resolve({ workspaceId: "a" }, signal)[0];
  assert.equal(action.icon?.key, "dsh-ui-mod.workspace-hide");
  assert.equal(action.label, runtimeT("workspaceHide.hide"));
  action.run();
  assert.equal(dom.sections[0].getAttribute(HIDDEN_ATTR), "true");
  assert.equal(hideContribution.resolve({ workspaceId: "workspace:a" }, signal).length, 0);
  action = unhideContribution.resolve({ workspaceId: "workspace:a" }, signal)[0];
  assert.equal(action.icon?.key, "dsh-ui-mod.workspace-unhide");
  assert.equal(action.label, runtimeT("workspaceHide.show"));
  action.run();
  assert.equal(dom.sections[0].hasAttribute(HIDDEN_ATTR), false);

  // The static icon keys are rendered through the keyed `contextMenu.icon` slot.
  const iconKeys = () => [...runtime.keyedSlots.keys()].filter((key) => key.startsWith("contextMenu.icon:")).sort();
  assert.deepEqual(iconKeys(), [
    "contextMenu.icon:dsh-ui-mod.workspace-hide",
    "contextMenu.icon:dsh-ui-mod.workspace-unhide",
  ]);
  const hideIcon = render(runtime.keyedSlots.get("contextMenu.icon:dsh-ui-mod.workspace-hide").Component({}));
  const unhideIcon = render(runtime.keyedSlots.get("contextMenu.icon:dsh-ui-mod.workspace-unhide").Component({}));
  assert.match(hideIcon, /<use href="#dsw-icon-eye-off-outline-regular"/);
  assert.match(unhideIcon, /<use href="#dsw-icon-eye-outline-regular"/);

  const { face } = renderSlot(runtime, "settings.section");
  face.choose("hideWorkspaces", false);
  await tick();
  assert.equal(dom.sections[0].hasAttribute(HIDDEN_ATTR), false);
  assert.equal(hideButtonOf(dom), null);
  assert.equal(runtime.contextMenuContributions.size, 0);
  assert.deepEqual(iconKeys(), [], "icon slots follow the hot switch");

  face.choose("hideWorkspaces", true);
  await tick();
  assert.ok(hideButtonOf(dom));
  assert.equal(runtime.contextMenuContributions.size, 2);
  assert.equal(iconKeys().length, 2);
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.contextMenuContributions.size, 0);
  assert.deepEqual(iconKeys(), [], "icon slots are released on teardown");
  assert.equal(hideButtonOf(dom), null);
});

test("hidden members leave groups, rails and status alone, and the header restores them", async () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }, { key: "b" }, { key: "c" }] });
  resetHiddenStorage();
  const hider = createWorkspaceHider({ t: translate });
  const data = groupsJson([{ id: "g1", name: "甲组", color: "teal", workspaces: ["a", "b"] }]);
  const subscribers = new Set();
  const handle = installWorkspaceGroups({
    getData: () => data,
    setData: () => {},
    t: translate,
    getStatuses: () => new Map([["a", "warning"], ["b", "warning"]]),
    isWorkspaceHidden: (key) => hider.isHidden(key),
    subscribeHidden: (fn) => {
      subscribers.add(fn);
      const unsubscribe = hider.subscribe(fn);
      return () => {
        subscribers.delete(fn);
        unsubscribe();
      };
    },
    unhideWorkspaces: (keys) => hider.unhide(keys),
    hideWorkspaces: (keys) => hider.hide(keys),
  });

  hider.hide(["a", "b"]);
  assert.equal(subscribers.size, 1);
  await tick();
  const header = headerOf(dom, "g1");
  assert.ok(header, "an all-hidden group keeps its header");
  assert.equal(childWithAttr(header, "data-ui-mod-workspace-group-count")?.textContent, "0");
  const manage = panelAction(header, "manage-hidden");
  assert.ok(manage);
  assert.ok(manage.getAttribute("aria-label").includes("(2)"));
  assert.equal(spriteHref(manage), "#dsw-icon-eye-off-outline-regular");
  assert.ok(panelAction(header, "add-members"));
  assert.equal(spriteHref(panelAction(header, "edit")), "#dsw-icon-ellipsis-outline-regular");
  for (const section of dom.sections.slice(0, 2)) {
    assert.equal(section.hasAttribute("data-ui-mod-workspace-group-member"), false);
    assert.equal(section.hasAttribute("data-ui-mod-workspace-group-color"), false);
    assert.equal(section.style.order, undefined, "hidden segments take no slot in the flex order");
    assert.equal(section.hasAttribute(HIDDEN_ATTR), true, "only the segment is marked, never the official row");
  }
  assert.equal(header.hasAttribute("data-ui-mod-workspace-group-status"), false);
  assert.equal(dom.rows[0].hasAttribute("data-ui-mod-workspace-group-status"), false);

  // With only the header left the rail is still drawn from the header's box.
  header.offsetTop = 10;
  header.offsetHeight = 28;
  dom.notifyResize();
  dom.flushFrames();
  const rail = railOf(dom, "g1");
  assert.ok(rail);
  assert.equal(rail.style.top, "14px");
  assert.ok(Number.parseFloat(rail.style.height) >= 8);

  manage.click();
  let hiddenPanel = groupPanelOf(dom, "hidden");
  assert.ok(hiddenPanel);
  const hiddenRows = hiddenPanel.querySelectorAll('[data-ui-mod-workspace-group-action="unhide-member"]');
  assert.equal(hiddenRows.length, 2);
  assert.equal(spriteHref(hiddenRows[0].querySelector(".ui-mod-workspace-group-itemIcon")), "#dsw-icon-folder-close-regular");

  hiddenRows[0].click();
  await tick();
  hiddenPanel = groupPanelOf(dom, "hidden");
  assert.ok(hiddenPanel, "the manager stays open after restoring one member");
  assert.equal(childWithAttr(header, "data-ui-mod-workspace-group-count")?.textContent, "1");
  assert.equal(
    hiddenPanel.querySelectorAll('[data-ui-mod-workspace-group-action="unhide-member"]').length,
    1,
  );

  panelAction(hiddenPanel, "unhide-group-hidden").click();
  await tick();
  hiddenPanel = groupPanelOf(dom, "hidden");
  assert.ok(hiddenPanel);
  assert.equal(childWithAttr(header, "data-ui-mod-workspace-group-count")?.textContent, "2");
  assert.ok(hiddenPanel.textContent.includes(zhSettings["workspaceHide.manageHiddenEmpty"]));
  assert.equal(panelAction(header, "manage-hidden"), null);
  assert.equal(dom.sections[0].getAttribute("data-ui-mod-workspace-group-member"), "g1");

  handle();
  hider.dispose();
});

test("the plugin context menu hides the selected workspaces and clears the selection", async () => {
  const dom = installWorkspaceGroupsDom({
    workspaces: [{ key: "a" }, { key: "b" }],
    storage: false,
  });
  resetHiddenStorage();
  const hider = createWorkspaceHider({ t: translate });
  const data = groupsJson([{ id: "g1", name: "甲组", workspaces: ["a"] }]);
  const handle = installWorkspaceGroups({
    getData: () => data,
    setData: () => {},
    t: translate,
    isWorkspaceHidden: (key) => hider.isHidden(key),
    subscribeHidden: (fn) => hider.subscribe(fn),
    unhideWorkspaces: (keys) => hider.unhide(keys),
    hideWorkspaces: (keys) => hider.hide(keys),
  });

  dom.rows[0].dispatchEvent({ type: "click", shiftKey: true });
  dom.rows[1].dispatchEvent({ type: "click", shiftKey: true });
  rightClick(dom.rows[1]);
  const menu = menuOf(dom);
  assert.ok(menu);
  const hideItem = panelAction(menu, "hide-workspaces");
  assert.ok(hideItem);
  assert.equal(hideItem.textContent, zhSettings["workspaceHide.hideMany"].replace("{count}", "2"));
  hideItem.click();
  await tick();
  assert.equal(hider.isHidden("a"), true);
  assert.equal(hider.isHidden("b"), true);
  assert.deepEqual(selectedSections(dom), []);
  assert.equal(menuOf(dom), null);

  handle();
  hider.dispose();
});

test("prune follows the official workspace list, not the rendered tree (only-archived view)", () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "c" }] });
  dom.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify(["a", "b"]));
  const hider = createWorkspaceHider({
    t: translate,
    getWorkspaces: () => [
      { key: "a", title: "A" },
      { key: "b", title: "B" },
      { key: "c", title: "C" },
      { key: "d", title: "D" },
    ],
  });
  assert.deepEqual([...hider.hidden], ["a", "b"]);
  assert.deepEqual(JSON.parse(dom.storage.get(HIDDEN_STORAGE_KEY)), ["a", "b"]);
  const button = hideButtonOf(dom);
  assert.ok(button, "hidden-but-unrendered workspaces keep the restore entry visible");
  button.click();
  const items = hidePanelOf(dom).querySelectorAll('[role="menuitemcheckbox"]');
  assert.deepEqual(items.map((item) => item.getAttribute(HIDE_KEY_ATTR)), ["c", "a", "b"]);
  assert.equal(items.some((item) => item.getAttribute(HIDE_KEY_ATTR) === "d"), false, "unhidden off-tree service rows are dead actions");
  hider.dispose();
});

test("without the workspaces service no prune happens at all", () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "b" }] });
  dom.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify(["a"]));
  const hider = createWorkspaceHider({ t: translate });
  assert.deepEqual([...hider.hidden], ["a"]);
  assert.deepEqual(JSON.parse(dom.storage.get(HIDDEN_STORAGE_KEY)), ["a"]);
  assert.equal(dom.sections[0].hasAttribute(HIDDEN_ATTR), false);
  hider.dispose();
});

test("flat/session-only trees hide the button unless a hidden workspace is restorable", () => {
  const empty = installWorkspaceGroupsDom({ workspaces: [] });
  resetHiddenStorage();
  const noHidden = createWorkspaceHider({ t: translate, getWorkspaces: () => [] });
  assert.equal(hideButtonOf(empty), null, "nothing to hide and nothing to restore");
  noHidden.dispose();

  const dom = installWorkspaceGroupsDom({ workspaces: [] });
  dom.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify(["archived-a"]));
  const service = [{ key: "archived-a", title: "Archived A" }];
  const hider = createWorkspaceHider({ t: translate, getWorkspaces: () => service });
  const button = hideButtonOf(dom);
  assert.ok(button, "a hidden workspace keeps the manager available in flat view");
  button.click();
  const items = hidePanelOf(dom).querySelectorAll('[role="menuitemcheckbox"]');
  assert.deepEqual(items.map((item) => item.getAttribute(HIDE_KEY_ATTR)), ["archived-a"]);
  assert.equal(items[0].getAttribute("aria-checked"), "false");
  assert.ok(items[0].textContent.includes("Archived A"));
  items[0].click();
  assert.deepEqual([...hider.hidden], []);
  assert.equal(hideButtonOf(dom), null, "the button disappears once nothing is restorable");
  hider.dispose();
});

test("nested subworkspaces cannot be hidden and are never pruned by a service that knows them", () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a", nested: "nested-a" }] });
  resetHiddenStorage();
  const service = [
    { key: "a", title: "A" },
    { key: "nested-a", title: "Nested A" },
  ];
  const hider = createWorkspaceHider({ t: translate, getWorkspaces: () => service });
  hider.hide(["nested-a"]);
  assert.deepEqual([...hider.hidden], [], "nested rows are outside the hideable set");
  assert.equal(dom.nestedRows[0].hasAttribute(HIDDEN_ATTR), false);

  dom.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify(["nested-a"]));
  const remembered = createWorkspaceHider({ t: translate, getWorkspaces: () => service });
  assert.deepEqual([...remembered.hidden], ["nested-a"], "a known key is kept even if not rendered");
  assert.equal(dom.nestedRows[0].hasAttribute(HIDDEN_ATTR), false);
  hider.dispose();
  remembered.dispose();
});

test("a disabled hideWorkspaces switch removes the group context menu entry", async () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }] });
  resetHiddenStorage();
  const hider = createWorkspaceHider({ t: translate });
  const data = groupsJson([{ id: "g1", name: "甲组", workspaces: ["a"] }]);
  const handle = installWorkspaceGroups({
    getData: () => data,
    setData: () => {},
    t: translate,
    isWorkspaceHidden: (key) => hider.isHidden(key),
    subscribeHidden: (fn) => hider.subscribe(fn),
    unhideWorkspaces: (keys) => hider.unhide(keys),
    hideWorkspaces: (keys) => hider.hide(keys),
    canHideWorkspaces: () => false,
  });
  rightClick(dom.rows[0]);
  assert.ok(menuOf(dom));
  assert.equal(panelAction(menuOf(dom), "hide-workspaces"), null);
  handle();
  hider.dispose();
});

function mutableWorkspacesService(initial) {
  let snapshot = initial;
  const listeners = new Set();
  return {
    list: {
      getSnapshot: () => snapshot,
      subscribe: (fn) => {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
    },
    set(next) {
      snapshot = next;
      for (const fn of [...listeners]) fn();
    },
  };
}

test("cold pending/loading workspace snapshots never prune remembered hidden keys", async () => {
  const service = mutableWorkspacesService(makeWorkspacesSnapshot([], { phase: "pending", state: "loading" }));
  const runtime = createRuntime({}, { workspaces: service });
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }] });
  dom.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify(["a"]));
  client.apply(runtime.ctx);
  await tick();
  assert.deepEqual(JSON.parse(dom.storage.get(HIDDEN_STORAGE_KEY)), ["a"], "pending snapshot is not authority");

  service.set(makeWorkspacesSnapshot([], { phase: "loading", state: "loading" }));
  await tick();
  assert.deepEqual(JSON.parse(dom.storage.get(HIDDEN_STORAGE_KEY)), ["a"], "loading snapshot is not authority");

  service.set(makeWorkspacesSnapshot([makeWorkspaceView("a", "/a")]));
  await tick();
  assert.deepEqual(JSON.parse(dom.storage.get(HIDDEN_STORAGE_KEY)), ["a"], "ready snapshot keeps the known key");
  assert.equal(dom.sections[0].getAttribute(HIDDEN_ATTR), "true");
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
});

test("a ready-but-empty workspace snapshot really prunes to empty", async () => {
  const service = mutableWorkspacesService(makeWorkspacesSnapshot([]));
  const runtime = createRuntime({}, { workspaces: service });
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }] });
  dom.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify(["a"]));
  client.apply(runtime.ctx);
  await tick();
  assert.deepEqual(JSON.parse(dom.storage.get(HIDDEN_STORAGE_KEY)), []);
  assert.equal(dom.sections[0].hasAttribute(HIDDEN_ATTR), false);
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
});

test("group header project-add delegates to onAddWorkspace instead of a members panel", async () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }, { key: "b" }, { key: "c" }] });
  resetHiddenStorage();
  let data = groupsJson([{ id: "g1", name: "甲组", color: "teal", workspaces: ["a"] }]);
  const hider = createWorkspaceHider({ t: translate });
  const added = [];
  let handle = null;
  handle = installWorkspaceGroups({
    getData: () => data,
    setData: (next) => {
      data = next;
      handle.refresh();
    },
    t: translate,
    onAddWorkspace: (groupId) => added.push(groupId),
    isWorkspaceHidden: (key) => hider.isHidden(key),
    subscribeHidden: (fn) => hider.subscribe(fn),
    unhideWorkspaces: (keys) => hider.unhide(keys),
    hideWorkspaces: (keys) => hider.hide(keys),
  });
  const header = headerOf(dom, "g1");

  const add = panelAction(header, "add-members");
  assert.ok(add);
  assert.equal(spriteHref(add), "#dsw-icon-project-add-outline-regular");
  assert.equal(add.getAttribute("data-ui-mod-tooltip"), zhSettings["workspaceGroups.addMembers"]);
  assert.equal(add.hasAttribute("title"), false);
  assert.equal(add.hasAttribute("aria-haspopup"), false, "the directory chooser is not a dropdown menu");
  add.click();
  assert.deepEqual(added, ["g1"], "the button only asks the host to open its directory picker");
  assert.equal(groupPanelOf(dom, "members"), null, "the old members dropdown is gone");
  assert.equal(document.querySelector('[data-ui-mod-workspace-group-panel="members"]'), null);
  assert.deepEqual(JSON.parse(data)[0].workspaces, ["a"], "no group data is written before a path is picked");

  hider.hide(["c"]);
  await tick();
  assert.equal(panelAction(header, "manage-hidden"), null, "c is not a group member yet");
  const manage = panelAction(header, "manage-hidden");
  assert.equal(manage, null);
  handle.refresh();
  // Assign c while it is hidden: the group owns a hidden member but it is not
  // counted as visible; the eye-off entry appears on the header.
  data = groupsJson([{ id: "g1", name: "甲组", color: "teal", workspaces: ["a", "b", "c"] }]);
  handle.refresh();
  const eye = panelAction(header, "manage-hidden");
  assert.ok(eye);
  assert.equal(spriteHref(eye), "#dsw-icon-eye-off-outline-regular");
  assert.equal(eye.getAttribute("data-ui-mod-tooltip"), `${zhSettings["workspaceHide.manageHidden"]} (1)`);
  assert.equal(eye.hasAttribute("title"), false);
  assert.deepEqual(
    header.querySelector(".ui-mod-workspace-group-actions").children.map((button) =>
      button.getAttribute("data-ui-mod-workspace-group-action"),
    ),
    ["edit", "manage-hidden", "add-members"],
    "three-button order stays ellipsis → eye-off → project-add",
  );
  eye.click();
  const hiddenPanel = groupPanelOf(dom, "hidden");
  assert.ok(hiddenPanel);
  assert.ok(hiddenPanel.querySelector(".ui-mod-workspace-hide-list"), "hidden rows share the scroll container");
  const rows = hiddenPanel.querySelectorAll('[data-ui-mod-workspace-group-action="unhide-member"]');
  assert.equal(rows.length, 1);
  assert.equal(spriteHref(rows[0].querySelector(".ui-mod-workspace-group-itemIcon")), "#dsw-icon-folder-close-regular");
  const showAll = panelAction(hiddenPanel, "unhide-group-hidden");
  assert.equal(spriteHref(showAll.querySelector(".ui-mod-workspace-group-itemIcon")), "#dsw-icon-eye-outline-regular");
  assert.equal(showAll.textContent, zhSettings["workspaceHide.unhideAll"]);
  rows[0].click();
  await tick();
  assert.ok(groupPanelOf(dom, "hidden"), "the hidden panel stays open after restoring a row");
  assert.ok(groupPanelOf(dom, "hidden").textContent.includes(zhSettings["workspaceHide.manageHiddenEmpty"]));

  handle();
  hider.dispose();
});

test("workspace context menu rows use official sprite icons and a centred colour-dot slot", async () => {
  const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }, { key: "b" }] });
  resetHiddenStorage();
  const hider = createWorkspaceHider({ t: translate });
  let data = groupsJson([{ id: "g1", name: "甲组", color: "teal", workspaces: ["a"] }]);
  const handle = installWorkspaceGroups({
    getData: () => data,
    setData: (next) => {
      data = next;
      handle.refresh();
    },
    t: translate,
    hideWorkspaces: (keys) => hider.hide(keys),
    canHideWorkspaces: () => true,
  });

  dom.rows[1].dispatchEvent({ type: "click", shiftKey: true });
  await tick();
  rightClick(dom.rows[1]);
  const menu = menuOf(dom);
  assert.ok(menu);
  assert.equal(
    spriteHref(panelAction(menu, "new-group").querySelector(".ui-mod-workspace-group-itemIcon")),
    "#dsw-icon-plus-outline-regular",
  );
  assert.equal(
    spriteHref(panelAction(menu, "hide-workspaces").querySelector(".ui-mod-workspace-group-itemIcon")),
    "#dsw-icon-eye-off-outline-regular",
  );
  const assign = panelAction(menu, "assign");
  const dot = assign.querySelector("[data-ui-mod-workspace-group-dot]");
  assert.equal(dot.parentNode.className, "ui-mod-workspace-group-itemIcon", "8px dot sits in a 14px icon slot");
  assert.equal(dot.getAttribute("data-ui-mod-workspace-group-dot"), "teal");
  assert.equal(panelAction(menu, "remove"), null);

  dom.rows[0].dispatchEvent({ type: "click", shiftKey: true });
  await tick();
  rightClick(dom.rows[0]);
  const remove = panelAction(menuOf(dom), "remove");
  assert.ok(remove);
  assert.equal(
    spriteHref(remove.querySelector(".ui-mod-workspace-group-itemIcon")),
    "#dsw-icon-close-outline-regular",
  );

  handle();
  hider.dispose();
});

test("hide-workspace CSS and locale expose the documented visual contract", () => {
  const runtime = boot();
  const css = runtime.styles[0].textContent;
  assert.match(css, /\[data-ui-mod-hidden-workspace="true"\]\s*\{\s*display: none !important;/);
  assert.match(css, /\.ui-mod-workspace-hide-button/);
  assert.match(
    css,
    /\[data-ui-mod-workspace-hide-cluster\]:not\(\[class\*="headerActionsHidden"\]\)\s*\{\s*max-width: 96px;/,
  );
  // Shared panel skin must track the official Menu tokens, not a copied skin.
  for (const token of [
    "--dsw-menu-surface-fill",
    "--dsw-menu-backdrop-filter",
    "--dsw-elevation-prominent",
    "--dsw-elevation-stroke-color",
    "min-height: 30px",
    "padding: 4px 8px",
    "font-size: 13px",
    "line-height: 20px",
    "--dsw-alias-menu-icon",
    "--dsw-radius-lg",
    "--dsw-radius-md",
    "--dsw-alias-border-l2",
  ]) {
    assert.ok(css.includes(token), `menu style drifted: missing ${token}`);
  }
  assert.match(css, /\.ui-mod-workspace-group-item:focus-visible\s*\{[^}]*outline: none/);
  assert.match(css, /\[aria-disabled="true"\]\s*\{[^}]*opacity: \.4/);
  assert.match(css, /\.ui-mod-workspace-hide-check\s*\{[^}]*margin-inline-start: auto/);
  assert.match(css, /\.ui-mod-workspace-group-label\s*\{[^}]*padding: 3px 8px;/);
  assert.match(css, /\.ui-mod-workspace-group-actions\s*\{[^}]*gap: 12px;/);
  assert.match(css, /\.ui-mod-workspace-group-iconBtn\s*\{[^}]*width: 24px;\s*height: 24px;\s*margin: -4px;/);
  assert.match(css, /\.ui-mod-workspace-group-iconBtn:hover\s*\{[^}]*color: var\(--dsw-alias-label-primary\);[^}]*\}/);
  assert.ok(
    !/\.ui-mod-workspace-group-iconBtn:hover\s*\{[^}]*background:/.test(css),
    "header icon hover only changes colour, without a background block",
  );
  // Official single tooltip bubble: token-driven, borderless, shadowless.
  const tooltip = css.match(/\[data-ui-mod-tooltip-popup\] \{([^}]*)\}/)?.[1] ?? "";
  for (const declaration of [
    "position: fixed",
    "z-index: 1100",
    "pointer-events: none",
    "background: var(--dsw-alias-tooltip-bg)",
    "color: var(--dsw-alias-tooltip-label)",
    "font-size: 13px",
    "line-height: 20px",
    "padding: 3px 7px",
    "border-radius: var(--dsw-radius-sm)",
    "white-space: pre-line",
    "max-width: min(50vw, calc(100vw - 24px))",
    "overflow-wrap: break-word",
  ]) {
    assert.ok(tooltip.includes(declaration), `tooltip drifted: missing ${declaration}`);
  }
  assert.ok(!tooltip.includes("border:"), "tooltip draws no border");
  assert.ok(!tooltip.includes("box-shadow:"), "tooltip draws no shadow");
  assert.ok(!tooltip.includes("transition:"), "tooltip has no opacity animation to replay");
  // Inline row action mirrors the official 24px row button.
  const rowButton = css.match(/\.ui-mod-workspace-hide-rowButton \{([^}]*)\}/)?.[1] ?? "";
  for (const declaration of [
    "display: inline-flex",
    "width: 24px",
    "height: 24px",
    "margin: -4px",
    "border-radius: var(--dsw-radius-xs)",
    "color: var(--dsw-alias-label-tertiary)",
  ]) {
    assert.ok(rowButton.includes(declaration), `row button drifted: missing ${declaration}`);
  }
  assert.match(css, /\.ui-mod-workspace-hide-rowButton:hover \{[^}]*color: var\(--dsw-alias-label-primary\);[^}]*\}/);
  assert.ok(!/\.ui-mod-workspace-hide-rowButton:hover\s*\{[^}]*background:/.test(css));
  assert.match(css, /\.ui-mod-workspace-hide-rowButton:focus-visible \{[^}]*outline: 1\.5px solid var\(--dsw-alias-state-business-primary\);/);
  // Compact group card: own 12px/10px rhythm, official title and delete icon.
  assert.match(css, /\.ui-mod-workspace-group-card \{[^}]*width: 248px;\s*gap: 10px;\s*padding: 12px;/);
  assert.match(css, /\.ui-mod-workspace-group-cardHeader \{[^}]*display: flex;\s*align-items: center;\s*justify-content: space-between;\s*gap: 8px;/);
  assert.match(css, /\.ui-mod-workspace-group-cardTitle \{[^}]*color: var\(--dsw-alias-label-primary\);\s*font-size: 13px;\s*line-height: 20px;\s*font-weight: 500;/);
  const deleteBtn = css.match(/\.ui-mod-workspace-group-cardDeleteBtn \{([^}]*)\}/)?.[1] ?? "";
  for (const declaration of [
    "width: 24px",
    "height: 24px",
    "margin: -4px",
    "border-radius: var(--dsw-radius-sm)",
    "color: var(--dsw-alias-label-tertiary)",
  ]) {
    assert.ok(deleteBtn.includes(declaration), `card delete button drifted: missing ${declaration}`);
  }
  assert.match(css, /\.ui-mod-workspace-group-cardDeleteBtn:hover \{[^}]*color: var\(--dsw-alias-state-error-primary\);/);
  assert.match(css, /\.ui-mod-workspace-group-cardDeleteBtn:focus-visible \{[^}]*outline: 1\.5px solid var\(--dsw-alias-state-business-primary\);/);
  assert.equal(css.includes("ui-mod-workspace-group-cardBody"), false, "cardBody wrapper is gone");
  assert.equal(css.includes("ui-mod-workspace-group-danger"), false, "the bottom danger row is gone");
  const input = css.match(/\.ui-mod-workspace-group-input \{([^}]*)\}/)?.[1] ?? "";
  for (const declaration of [
    "height: 32px",
    "padding: 0 10px",
    "border: 0.5px solid var(--dsw-alias-border-l4)",
    "border-radius: var(--dsw-radius-md)",
    "background: transparent;",
    "font-size: 13px",
    "line-height: 20px",
  ]) {
    assert.ok(input.includes(declaration), `card input drifted: missing ${declaration}`);
  }
  assert.match(css, /\.ui-mod-workspace-group-input::placeholder \{[^}]*color: var\(--dsw-alias-label-tertiary\);/);
  assert.match(css, /\.ui-mod-workspace-group-dots \{[^}]*gap: 8px;/);
  assert.match(css, /\.ui-mod-workspace-group-dot \{[^}]*width: 14px;\s*height: 14px;/);
  assert.match(css, /\[aria-pressed="true"\] \.ui-mod-workspace-group-dot \{[^}]*box-shadow: 0 0 0 2px var\(--dsw-alias-bg-layer-2\),\s*0 0 0 3\.5px/);
  assert.match(css, /\.ui-mod-workspace-group-panelActions \{[^}]*justify-content: flex-end;\s*gap: 8px;/);
  assert.match(css, /\.ui-mod-workspace-group-cancelBtn \{[^}]*padding: 0 12px;/);
  assert.match(css, /\.ui-mod-workspace-group-cancelBtn \{[^}]*box-shadow: inset 0 0 0 var\(--dsh-hairline-width, 0\.5px\) var\(--dsw-alias-border-l3\);/);
  assert.match(css, /\.ui-mod-workspace-group-doneBtn \{[^}]*padding: 0 12px;/);
  assert.match(css, /\.ui-mod-workspace-group-doneBtn \{[^}]*background: var\(--dsw-alias-button-primary-fill\);/);
  assert.match(css, /--dsh-scrollbar-width: 6px/);
  assert.ok(!/(^|[;{]\s*)scrollbar-width\s*:/m.test(css), "bare scrollbar-width found");
  assert.ok(!/(^|[;{]\s*)scrollbar-color\s*:/m.test(css), "bare scrollbar-color found");
  for (const key of [
    "hideWorkspaces",
    "hideWorkspaces.desc",
    "hideWorkspaces.on",
    "hideWorkspaces.off",
    "workspaceHide.menuLabel",
    "workspaceHide.hide",
    "workspaceHide.hideMany",
    "workspaceHide.show",
    "workspaceHide.unhideAll",
    "workspaceHide.manageHidden",
    "workspaceHide.manageHiddenEmpty",
    "workspaceHide.empty",
    "workspaceHide.sectionLabel",
    "workspaceGroups.addMembers",
  ]) {
    assert.ok(zhSettings[key], `missing ${key}`);
  }
});

// ── Group header → official directory picker ─────────────────────────────────
async function makePickerRuntime(overrides, create, setupDom, useFallback = false) {
  const hooks = createHookRuntime();
  const calls = [];
  const clientWithHooks = materialize(registered, hooks.reactHooks);
  const workspaces = {
    list: {
      getSnapshot: () => ({
        items: [
          {
            workspaceId: "ws-new",
            path: "/work/new",
            title: "New workspace",
            sessionIds: [],
            createdAt: "2026-01-01T00:00:00.000Z",
            updatedAt: "2026-01-01T00:00:00.000Z",
          },
        ],
        archivedSessionIds: [],
        pinnedSessionIds: [],
        state: "idle",
        phase: "ready",
        error: null,
      }),
      subscribe: () => () => {},
    },
    create,
  };
  const runtime = createRuntime(overrides, { workspaces });
  // `createRuntime` installs its own minimal document; the workspace-groups
  // fixture must be installed after it and before `apply()`.
  const dom = setupDom();
  clientWithHooks.apply(runtime.ctx);
  await tick(); // the grouping controller renders headers on a microtask
  const overlay = runtime.slots["shell.overlay"];
  assert.ok(overlay, "workspaceGroups registers the shell.overlay picker");
  assert.equal(overlay.options.id, "dsh-ui-mod.group-directory-picker");
  const mounted = hooks.mount(overlay.Component, {
    renderFactorySlot: (name, props, options) => {
      calls.push({ name, props, options });
      if (useFallback) return options?.fallback ?? null;
      return { type: "div", props: { "data-picker": "true" } };
    },
  });
  return { runtime, calls, mounted, overlay, dom };
}

test("project-add opens directory.browser and onPicked creates, migrates, expands and unhides", async () => {
  const created = [];
  const { runtime, calls, mounted, dom } = await makePickerRuntime(
    {
      workspaceGroupsData: groupsJson([
        { id: "g1", name: "甲组", workspaces: ["a"] },
        { id: "g2", name: "乙组", workspaces: ["ws-new"] },
      ]),
    },
    async (input) => {
      created.push(input);
      return { workspaceId: "workspace:ws-new", path: input.path, title: "New workspace" };
    },
    () => {
      const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }, { key: "b" }] });
      resetHiddenStorage();
      dom.storage.set(GROUP_STORAGE_KEY, JSON.stringify(["g1"]));
      writeHiddenWorkspaces(["ws-new"]);
      return dom;
    },
  );
  const header = headerOf(dom, "g1");
  assert.equal(header.getAttribute("aria-expanded"), "false", "g1 starts collapsed");
  assert.equal(calls[0].name, "directory.browser");
  assert.equal(calls[0].props.open, false);
  assert.deepEqual(Object.keys(calls[0].options), ["fallback"]);
  assert.equal(calls[0].options.fallback.__uiModPickerFallback, true, "sentinel identifies a missing host factory");

  const add = panelAction(header, "add-members");
  assert.ok(add);
  assert.equal(add.hasAttribute("aria-haspopup"), false);
  add.click();
  assert.equal(groupPanelOf(dom, "members"), null, "no legacy members dropdown");
  assert.equal(calls.at(-1).props.open, true);
  assert.equal(calls.at(-1).props.busy, false);

  calls.at(-1).props.onPicked("/work/new");
  assert.equal(calls.at(-1).props.busy, true, "busy flips before the create call settles");
  await tick();
  await tick();
  assert.deepEqual(created, [{ path: "/work/new" }]);
  const groups = JSON.parse(runtime.settings.workspaceGroupsData);
  assert.deepEqual(
    groups.find((group) => group.id === "g1").workspaces,
    ["a", "ws-new"],
    "the created workspace joins the target group",
  );
  assert.equal(groups.some((group) => group.id === "g2"), false, "it migrates out of its old group");
  assert.equal(headerOf(dom, "g1").getAttribute("aria-expanded"), "true", "the target group expands");
  assert.deepEqual(JSON.parse(dom.storage.get(GROUP_STORAGE_KEY)), []);
  assert.equal(readHiddenWorkspaces().size, 0, "an adopted hidden workspace becomes visible");
  assert.equal(calls.at(-1).props.open, false, "the picker closes after success");
  assert.equal(calls.at(-1).props.busy, false);

  mounted.unmount();
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
});

test("a missing directory.browser factory closes the picker instead of leaving it open", async () => {
  const created = [];
  const { runtime, calls, mounted, dom } = await makePickerRuntime(
    { workspaceGroupsData: groupsJson([{ id: "g1", name: "甲组", color: "teal", workspaces: ["a"] }]) },
    async (input) => {
      created.push(input);
      return { workspaceId: "ws-never" };
    },
    () => {
      const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }] });
      resetHiddenStorage();
      return dom;
    },
    true,
  );
  assert.equal(mounted.tree, null, "the fallback sentinel renders nothing");
  const add = panelAction(headerOf(dom, "g1"), "add-members");
  add.click();
  assert.equal(calls.at(-1).props.open, true, "the open request reached the factory slot");
  assert.equal(mounted.tree, null, "fallback still renders nothing");

  // The render-phase fallback reset must close the picker synchronously, so
  // the previously captured onPicked callback is now inert.
  calls.at(-1).props.onPicked("/work/new");
  await tick();
  await tick();
  assert.deepEqual(created, [], "a closed picker cannot create a workspace");
  mounted.unmount();
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
});

test("directory picker cancel, error and create rejection reset busy and close cleanly", async () => {
  let rejectCreate = true;
  const { runtime, calls, mounted, dom } = await makePickerRuntime(
    { workspaceGroupsData: groupsJson([{ id: "g1", name: "甲组", workspaces: ["a"] }]) },
    async () => {
      if (rejectCreate) throw new Error("host refused");
      return { workspaceId: "ws-later" };
    },
    () => {
      const dom = installWorkspaceGroupsDom({ workspaces: [{ key: "a" }] });
      resetHiddenStorage();
      return dom;
    },
  );
  const add = panelAction(headerOf(dom, "g1"), "add-members");
  const originalWarn = console.warn;
  const warnings = [];
  console.warn = (...args) => warnings.push(args.map(String).join(" "));

  try {
    add.click();
    calls.at(-1).props.onPicked("/work/fails");
    assert.equal(calls.at(-1).props.busy, true);
    await tick();
    await tick();
    assert.equal(calls.at(-1).props.open, false, "a rejected create still closes the picker");
    assert.equal(calls.at(-1).props.busy, false, "busy never sticks after a rejection");

    add.click();
    assert.equal(calls.at(-1).props.open, true);
    calls.at(-1).props.onCancel();
    assert.equal(calls.at(-1).props.open, false);
    assert.equal(calls.at(-1).props.busy, false);

    add.click();
    assert.equal(calls.at(-1).props.open, true);
    calls.at(-1).props.onError("chooser unavailable");
    assert.equal(calls.at(-1).props.open, false);
    assert.equal(calls.at(-1).props.busy, false);

    // A fresh request works after all three closing paths.
    rejectCreate = false;
    add.click();
    calls.at(-1).props.onPicked("/work/ok");
    await tick();
    await tick();
    assert.equal(calls.at(-1).props.open, false);
    assert.deepEqual(JSON.parse(runtime.settings.workspaceGroupsData)[0].workspaces, ["a", "ws-later"]);
  } finally {
    console.warn = originalWarn;
  }
  assert.ok(warnings.some((line) => line.includes("workspace create failed")), "a rejected create is logged, not thrown");
  assert.ok(warnings.some((line) => line.includes("directory picker failed")), "onError is logged, not thrown");
  mounted.unmount();
  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
});

test("workspaceGroups hot switch and plugin teardown dispose the shell.overlay slot", async () => {
  installWorkspaceGroupsDom({ workspaces: [{ key: "a" }] });
  const runtime = createRuntime();
  client.apply(runtime.ctx);
  assert.ok(runtime.slots["shell.overlay"]);

  const { face } = renderSlot(runtime, "settings.section");
  face.choose("workspaceGroups", false);
  assert.equal(runtime.slots["shell.overlay"], undefined, "no stray overlay slot while groups are off");
  face.choose("workspaceGroups", true);
  assert.ok(runtime.slots["shell.overlay"], "the slot comes back with the feature");

  for (const dispose of runtime.effects) if (typeof dispose === "function") dispose();
  assert.equal(runtime.slots["shell.overlay"], undefined, "plugin teardown removes the slot");
});
