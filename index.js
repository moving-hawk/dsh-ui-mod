/**
 * Host half of `dsh-ui-mod` — GENERATED FILE, do not edit.
 *
 * Source: src/schema.ts + src/host.ts
 * Build:  npm run build      Check: node tools/build.mjs --check
 *
 * Version: 0.6.0
 *
 * The generated file is self-contained: only the Schemastery import remains at
 * runtime, so installing the plugin never requires TypeScript.
 */
import z from "@deepseek-ai/schemastery";

// ── src/schema.ts ────────────────────────────────────────────

const LIGHT_IDS = ["mist", "paper", "sage", "stock"];
const DARK_IDS = ["soft", "midnight", "dusk", "stock"];
/** `neutral` is the colourless option: it replaces the old chrome/tint switches. */
const ACCENT_IDS = ["blue", "teal", "emerald", "amber", "plum", "neutral"];
const INK_IDS = ["soft", "medium", "deep"];
const LEADING_IDS = ["compact", "normal", "loose"];
const REASONING_SCROLL_IDS = ["off", "compact", "medium", "tall"];
const COMPOSER_HEIGHT_IDS = ["compact", "medium", "default", "tall"];
/** The single source of truth for the plugin's fifteen settings. */
const FIELD_OPTIONS = Object.freeze({
    light: LIGHT_IDS,
    dark: DARK_IDS,
    accent: ACCENT_IDS,
    ink: INK_IDS,
    leading: LEADING_IDS,
    reasoningScroll: REASONING_SCROLL_IDS,
    composerHeight: COMPOSER_HEIGHT_IDS,
    subagentModel: null,
    showModelProvider: null,
    stepAutoAccordion: null,
    showSystemPrompt: null,
    workspaceSessionScroll: null,
    sidebarDirectSettings: null,
    hideSidebarNewSession: null,
    hiddenSidebarPanels: "string",
});
const DEFAULTS = Object.freeze({
    light: "mist",
    dark: "soft",
    accent: "blue",
    ink: "soft",
    leading: "normal",
    reasoningScroll: "medium",
    composerHeight: "default",
    subagentModel: true,
    showModelProvider: true,
    stepAutoAccordion: true,
    showSystemPrompt: true,
    workspaceSessionScroll: true,
    sidebarDirectSettings: true,
    hideSidebarNewSession: true,
    hiddenSidebarPanels: "",
});
/** Field names in schema order; reset and tests walk this list. */
const FIELD_NAMES = Object.freeze(Object.keys(DEFAULTS));
/** Unwrap a Schemastery `.volatile()` value; plain config values pass through. */
function unwrap(value) {
    if (value !== null && typeof value === "object" && "get" in value) {
        const getter = value.get;
        if (typeof getter === "function")
            return getter();
    }
    return value;
}
/**
 * Map the pre-0.6 colour switches onto `accent: "neutral"`.
 *
 * `chrome: false` and `tint: "off"` both meant "no colour in the structure".
 * The mapping only applies when `accent` is absent, so an explicit choice is
 * never overridden. All other removed fields are ignored silently by
 * `readSettings` because they are no longer read.
 */
function readLegacyAccent(raw) {
    if (raw === null || typeof raw !== "object")
        return null;
    const record = raw;
    if (unwrap(record.accent) !== undefined)
        return null;
    return unwrap(record.chrome) === false || unwrap(record.tint) === "off" ? "neutral" : null;
}
/** Normalize a comma-separated panel id list: trim, drop invalid/empty tokens, and deduplicate. */
function normalizeHiddenSidebarPanels(raw) {
    if (typeof raw !== "string")
        return "";
    const seen = new Set();
    const result = [];
    for (const part of raw.split(",")) {
        const token = part.trim();
        if (token === "" || /\s/.test(token) || seen.has(token))
            continue;
        seen.add(token);
        result.push(token);
    }
    return result.join(",");
}
/** Read one field from a config snapshot, falling back to its default. */
function readField(raw, field) {
    const source = raw !== null && typeof raw === "object" ? raw[field] : undefined;
    const value = unwrap(source);
    const allowed = FIELD_OPTIONS[field];
    if (allowed === null) {
        return (typeof value === "boolean" ? value : DEFAULTS[field]);
    }
    if (allowed === "string") {
        return (typeof value === "string" ? normalizeHiddenSidebarPanels(value) : DEFAULTS[field]);
    }
    return (allowed.includes(value) ? value : DEFAULTS[field]);
}
/** Resolve a complete, validated settings object from a config snapshot. */
function readSettings(raw) {
    return {
        light: readField(raw, "light"),
        dark: readField(raw, "dark"),
        accent: readLegacyAccent(raw) ?? readField(raw, "accent"),
        ink: readField(raw, "ink"),
        leading: readField(raw, "leading"),
        reasoningScroll: readField(raw, "reasoningScroll"),
        composerHeight: readField(raw, "composerHeight"),
        subagentModel: readField(raw, "subagentModel"),
        showModelProvider: readField(raw, "showModelProvider"),
        stepAutoAccordion: readField(raw, "stepAutoAccordion"),
        showSystemPrompt: readField(raw, "showSystemPrompt"),
        workspaceSessionScroll: readField(raw, "workspaceSessionScroll"),
        sidebarDirectSettings: readField(raw, "sidebarDirectSettings"),
        hideSidebarNewSession: readField(raw, "hideSidebarNewSession"),
        hiddenSidebarPanels: readField(raw, "hiddenSidebarPanels"),
    };
}
/** True when every field still equals its default. */
function isDefaultSettings(settings) {
    return FIELD_NAMES.every((field) => settings[field] === DEFAULTS[field]);
}
/** The fields whose current value differs from the default, in schema order. */
function changedFields(settings) {
    return FIELD_NAMES.filter((field) => settings[field] !== DEFAULTS[field]);
}
/** Build the Host-side Schemastery schema; every field is `.volatile()`. */
function createConfig(z) {
    const oneOf = (values) => z.union(values.map((value) => z.const(value)));
    const shape = {};
    for (const field of FIELD_NAMES) {
        const allowed = FIELD_OPTIONS[field];
        const base = allowed === null ? z.boolean() : allowed === "string" ? z.string() : oneOf(allowed);
        shape[field] = base.default(DEFAULTS[field]).volatile();
    }
    return z.object(shape);
}

// ── src/host.ts ──────────────────────────────────────────────

/**
 * Host half of `dsh-ui-mod`.
 *
 * The Host owns exactly one thing here: the persisted settings schema. Every
 * field is `.volatile()`, which lets a Settings change take effect without
 * remounting the entry. The schema itself lives in `src/schema.ts`, shared
 * verbatim with the Client build, so the Host, the bundle patch and the
 * Settings page cannot drift.
 *
 * `tools/build.mjs` transpiles this file and `schema.ts` into a self-contained
 * root `index.js`; only the Schemastery import remains at runtime.
 */
export const Config = createConfig(z);
/** No host-side services are needed; the schema is the whole Host half. */
export function apply() { }
