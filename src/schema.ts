/**
 * The single source of truth for the plugin's eighteen settings.
 *
 * `src/host.ts` builds the Host schema from `createConfig`; `tools/build.mjs`
 * inlines it into `client.js`; the tests compare schema, bundle patch and both
 * locale files against it. Keep this module dependency-free: `createConfig`
 * receives Schemastery as an argument so it also runs in the browser bundle.
 */
import type {
  AccentId,
  ComposerHeightLevel,
  DarkPreset,
  FieldOptions,
  InkLevel,
  LeadingLevel,
  LightPreset,
  ReasoningScrollLevel,
  SchemaNode,
  SchemasteryLike,
  Settings,
  SettingsField,
  WorkspaceGroupDef,
} from "./types.ts";

export const LIGHT_IDS: readonly LightPreset[] = ["mist", "paper", "sage", "stock"];
export const DARK_IDS: readonly DarkPreset[] = ["soft", "midnight", "dusk", "stock"];
/** `neutral` is the colourless option: it replaces the old chrome/tint switches. */
export const ACCENT_IDS: readonly AccentId[] = ["blue", "teal", "emerald", "amber", "plum", "neutral"];
export const INK_IDS: readonly InkLevel[] = ["soft", "medium", "deep"];
export const LEADING_IDS: readonly LeadingLevel[] = ["compact", "normal", "loose"];
export const REASONING_SCROLL_IDS: readonly ReasoningScrollLevel[] = ["off", "compact", "medium", "tall"];
export const COMPOSER_HEIGHT_IDS: readonly ComposerHeightLevel[] = ["compact", "medium", "default", "tall"];

/** The single source of truth for the plugin's eighteen settings. */
export const FIELD_OPTIONS: FieldOptions = Object.freeze({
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
  workspaceGroups: null,
  workspaceGroupsData: "string",
  sidebarDirectSettings: null,
  hideSidebarNewSession: null,
  hiddenSidebarPanels: "string",
  hideWorkspaces: null,
  instantSidebarToggle: null,
});

export const DEFAULTS: Settings = Object.freeze({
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
  workspaceGroups: true,
  workspaceGroupsData: "",
  sidebarDirectSettings: true,
  hideSidebarNewSession: true,
  hiddenSidebarPanels: "",
  hideWorkspaces: true,
  instantSidebarToggle: true,
});

/** Field names in schema order; reset and tests walk this list. */
export const FIELD_NAMES: readonly SettingsField[] = Object.freeze(Object.keys(DEFAULTS) as SettingsField[]);

/** Unwrap a Schemastery `.volatile()` value; plain config values pass through. */
function unwrap(value: unknown): unknown {
  if (value !== null && typeof value === "object" && "get" in value) {
    const getter = (value as { get?: unknown }).get;
    if (typeof getter === "function") return (getter as () => unknown)();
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
function readLegacyAccent(raw: unknown): Settings["accent"] | null {
  if (raw === null || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  if (unwrap(record.accent) !== undefined) return null;
  return unwrap(record.chrome) === false || unwrap(record.tint) === "off" ? "neutral" : null;
}

/** Normalize a comma-separated panel id list: trim, drop invalid/empty tokens, and deduplicate. */
export function normalizeHiddenSidebarPanels(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(",")) {
    const token = part.trim();
    if (token === "" || /\s/.test(token) || seen.has(token)) continue;
    seen.add(token);
    result.push(token);
  }
  return result.join(",");
}

/**
 * Normalize the JSON blob that stores left-sidebar workspace groups.
 *
 * Accepts only `Array<{ id: string; name: string; color?: AccentId; workspaces: string[] }>`:
 * unknown shapes, empty input and malformed JSON all collapse to `""` (the
 * documented default). Group ids are unique, a workspace key may belong to at
 * most one group, an unknown `color` falls back to `blue`, and a group that
 * ends up empty is dropped. The serialized form is stable (fixed key order,
 * `color` always written) so repeated normalization is idempotent.
 */
export function normalizeWorkspaceGroupsData(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const text = raw.trim();
  if (text === "") return "";

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return "";
  }
  if (!Array.isArray(parsed)) return "";

  const seenIds = new Set<string>();
  const seenWorkspaces = new Set<string>();
  const groups: WorkspaceGroupDef[] = [];
  for (const item of parsed) {
    if (item === null || typeof item !== "object" || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    const id = typeof record.id === "string" ? record.id.trim() : "";
    if (id === "" || /\s/.test(id) || seenIds.has(id)) continue;
    const name = typeof record.name === "string" ? record.name.trim() : "";
    const color =
      typeof record.color === "string" && (ACCENT_IDS as readonly string[]).includes(record.color)
        ? (record.color as AccentId)
        : "blue";
    const workspaces: string[] = [];
    if (Array.isArray(record.workspaces)) {
      for (const entry of record.workspaces) {
        const key = typeof entry === "string" ? entry.trim() : "";
        if (key === "" || /\s/.test(key) || seenWorkspaces.has(key)) continue;
        seenWorkspaces.add(key);
        workspaces.push(key);
      }
    }
    if (workspaces.length === 0) continue;
    seenIds.add(id);
    const rawSlot = record.slot;
    const slot =
      typeof rawSlot === "number" && Number.isInteger(rawSlot) && rawSlot >= 0 ? rawSlot : undefined;
    const group: WorkspaceGroupDef = { id, name: name === "" ? id : name, color, workspaces };
    if (slot !== undefined) group.slot = slot;
    groups.push(group);
  }
  return groups.length === 0 ? "" : JSON.stringify(groups);
}

/**
 * Normalize any free-form settings field owned by the Client.
 *
 * The schema only says "string"; each field still has its own canonical shape,
 * so `readField` and the Client's write path share this single dispatch instead
 * of applying the comma-list normalization to the JSON-backed field.
 */
export function normalizeStringField(field: SettingsField, raw: unknown): string {
  return field === "workspaceGroupsData" ? normalizeWorkspaceGroupsData(raw) : normalizeHiddenSidebarPanels(raw);
}

/** Read one field from a config snapshot, falling back to its default. */
export function readField<K extends SettingsField>(raw: unknown, field: K): Settings[K] {
  const source = raw !== null && typeof raw === "object" ? (raw as Record<string, unknown>)[field] : undefined;
  const value = unwrap(source);
  const allowed = FIELD_OPTIONS[field] as readonly Settings[K][] | null | "string";
  if (allowed === null) {
    return (typeof value === "boolean" ? value : DEFAULTS[field]) as Settings[K];
  }
  if (allowed === "string") {
    return (typeof value === "string" ? normalizeStringField(field, value) : DEFAULTS[field]) as Settings[K];
  }
  return (allowed.includes(value as Settings[K]) ? value : DEFAULTS[field]) as Settings[K];
}

/** Resolve a complete, validated settings object from a config snapshot. */
export function readSettings(raw: unknown): Settings {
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
    workspaceGroups: readField(raw, "workspaceGroups"),
    workspaceGroupsData: readField(raw, "workspaceGroupsData"),
    sidebarDirectSettings: readField(raw, "sidebarDirectSettings"),
    hideSidebarNewSession: readField(raw, "hideSidebarNewSession"),
    hiddenSidebarPanels: readField(raw, "hiddenSidebarPanels"),
    hideWorkspaces: readField(raw, "hideWorkspaces"),
    instantSidebarToggle: readField(raw, "instantSidebarToggle"),
  };
}

/** True when every field still equals its default. */
export function isDefaultSettings(settings: Settings): boolean {
  return FIELD_NAMES.every((field) => settings[field] === DEFAULTS[field]);
}

/** The fields whose current value differs from the default, in schema order. */
export function changedFields(settings: Settings): SettingsField[] {
  return FIELD_NAMES.filter((field) => settings[field] !== DEFAULTS[field]);
}

/** Build the Host-side Schemastery schema; every field is `.volatile()`. */
export function createConfig(z: SchemasteryLike): unknown {
  const oneOf = (values: readonly unknown[]): SchemaNode => z.union(values.map((value) => z.const(value)));
  const shape: Record<string, SchemaNode> = {};
  for (const field of FIELD_NAMES) {
    const allowed = FIELD_OPTIONS[field] as readonly unknown[] | null | "string";
    const base = allowed === null ? z.boolean() : allowed === "string" ? z.string() : oneOf(allowed);
    shape[field] = base.default(DEFAULTS[field]).volatile();
  }
  return z.object(shape);
}
