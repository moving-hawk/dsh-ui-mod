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
  for (const key of ["light", "dark", "ink", "heading", "emphasis", "leading", "zebra", "codeBorder"]) {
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
  for (const name of ["data-rs-emphasis", "data-rs-heading", "data-rs-zebra", "data-rs-code-border"]) {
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
  assert.equal(unwrap(parsed.zebra), true);
  assert.equal(unwrap(parsed.codeBorder), true);
  assert.throws(() => Config({ light: "chartreuse" }));
});

test("bundle patch config covers every schema field", () => {
  const patch = fs.readFileSync(path.join(BUNDLE, "cordis.patch.yml"), "utf8");
  for (const key of ["light", "dark", "ink", "heading", "emphasis", "leading", "zebra", "codeBorder"]) {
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
