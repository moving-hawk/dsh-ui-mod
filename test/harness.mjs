/**
 * A minimal stand-in for the DSH client runtime, just large enough to run this
 * plugin's `apply()` and render its components.
 *
 * It exists so the plugin can be tested without a browser or a Host: the three
 * services the plugin actually touches (slots, locale, theme, configForms) are
 * faked at their real interface, and everything else is left out on purpose —
 * if the plugin ever reaches for something outside that set, the test fails
 * instead of silently passing.
 */
import fs from "node:fs";
import path from "node:path";

const BUNDLE = new URL("..", import.meta.url).pathname;

/** Load the client bundle against a fake `window` and return its module. */
export function loadClient() {
  let registered = null;
  const previous = globalThis.window;
  globalThis.window = { __ModuleLoader__: { load: (mod) => { registered = mod; } } };
  try {
    new Function("window", fs.readFileSync(path.join(BUNDLE, "client.js"), "utf8"))(globalThis.window);
  } finally {
    if (previous !== undefined) globalThis.window = previous;
  }
  if (registered === null) throw new Error("client.js did not call window.__ModuleLoader__.load()");
  return registered;
}

/** Materialize the module with the two seeds the bundle requires. */
export function materialize(registered) {
  return registered.factory((id) => {
    if (id === "react") return { createElement: (type, props, ...children) => ({ type, props, children }) };
    if (id === "@deepseek-ai/dsh-client-store") return { defineStore: (spec) => ({ spec }) };
    throw new Error(`client.js required "${id}", which is not a seed this plugin may use`);
  });
}

/**
 * Build a fake runtime.
 *
 * @param overrides - settings values to start from (defaults match the schema).
 * @returns the runtime plus every observable the plugin produced.
 */
export function createRuntime(overrides = {}) {
  const settings = {
    light: "paper", dark: "soft", ink: "soft", heading: "full",
    emphasis: "deep", leading: "normal", chrome: true, shellColors: true, sessionBlocks: true, zebra: true, codeBorder: true,
    ...overrides,
  };
  const attributes = new Map();
  const styles = [];
  const writes = [];
  const tokenLayers = [];
  const slots = {};
  const effects = [];

  globalThis.document = {
    documentElement: {
      setAttribute: (name, value) => attributes.set(name, value),
      removeAttribute: (name) => attributes.delete(name),
      toggleAttribute: (name, on) => { if (on) attributes.set(name, ""); else attributes.delete(name); },
      hasAttribute: (name) => attributes.has(name),
    },
    createElement: () => ({
      dataset: {},
      textContent: "",
      remove() { const index = styles.indexOf(this); if (index >= 0) styles.splice(index, 1); },
    }),
    head: {
      appendChild(node) { styles.push(node); },
    },
  };

  let listener = null;
  const form = {
    getSnapshot: () => ({ value: settings, writable: true, revision: writes.length }),
    subscribe: (fn) => { listener = fn; return () => { listener = null; }; },
    set: async (field, value) => { writes.push([field, value]); settings[field] = value; return true; },
  };

  const ctx = {
    effect: (fn) => { const dispose = fn(); effects.push(dispose); return dispose; },
    locale: { register: () => () => {}, bind: (ns) => (key) => `${ns}:${key}` },
    configForms: { get: () => form },
    theme: { overrideTokens: (source, tokens) => { tokenLayers.push({ source, tokens }); return () => {}; } },
    slots: {
      inject: (_key, register) => register(),
      register: (options, Component) => { slots[options.name] = { options, Component }; },
    },
  };

  return { ctx, settings, attributes, styles, writes, tokenLayers, slots, effects, form, notify: () => listener && listener() };
}

/** Turn the fake element tree into HTML. Function components are invoked. */
export function render(node, t = (key) => key) {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map((child) => render(child, t)).join("");
  if (typeof node === "string" || typeof node === "number") return String(node);
  const { type, props, children } = node;
  if (typeof type === "function") {
    return render(type({ ...props, children: children?.length === 1 ? children[0] : children }), t);
  }
  const attributes = Object.entries(props ?? {})
    .filter(([name, value]) => name !== "key" && typeof value !== "function")
    .map(([name, value]) => {
      if (value === undefined || value === null || value === false) return "";
      if (name === "className") return ` class="${value}"`;
      if (value === true) return ` ${name}`;
      return ` ${name}="${value}"`;
    })
    .join("");
  return `<${type}${attributes}>${(children ?? []).map((child) => render(child, t)).join("")}</${type}>`;
}

/** Render one registration with a store selector over the current settings. */
export function renderSlot(runtime, slotName) {
  const entry = runtime.slots[slotName];
  if (entry === undefined) throw new Error(`slot "${slotName}" was not registered`);
  const state = { ...runtime.settings, writable: true, revision: 0 };
  const useStore = (selector) => selector(state);
  const actions = { sync() {}, pick() {} };
  const face = entry.options.inject(actions);
  const tree = entry.Component({ t: (key) => key, useStore, close() {}, ...face });
  return { html: render(tree), face, actions };
}
