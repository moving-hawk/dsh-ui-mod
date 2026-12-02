/**
 * Colour tables and the token map.
 *
 * The plugin paints the page in two layers, and every table below belongs to
 * exactly one of them:
 *
 *   - `theme.overrideTokens()` receives a `{ light, dark }` pair per CSS custom
 *     property. Surfaces, ink, accents, syntax, chrome and the Markdown line
 *     height all travel through it.
 *   - `buildSurfaceCss()` (styles.js) adds the handful of rules that are not
 *     tokenised: emphasis weight, heading ink, borders and stripes.
 *
 * All colours are contrast-verified against every surface they can appear on;
 * `test/plugin.test.mjs` walks the full light × dark × accent × ink matrix, so a
 * new value that fails WCAG fails the suite instead of shipping.
 */
import type {
  AccentId,
  ColorTable,
  DarkPreset,
  InkLevel,
  LeadingLevel,
  LightPreset,
  Settings,
  TokenMap,
} from "./types.ts";
import { ACCENT_IDS } from "./schema.ts";

// ── Syntax highlighting ──────────────────────────────────────────────────────
/**
 * `--shiki-*` variables for fenced code blocks.
 *
 * Shiki runs with the `css-variables` theme and emits spans such as
 * `style="color:var(--shiki-token-keyword)"`, so overriding these variables
 * repaints a block without re-highlighting it. The shipped palette was designed
 * for a white page; this one keeps the semantic hues but pulls saturation down
 * toward the native blue-gray family. Every colour clears 4.5:1 on every code
 * block surface used below.
 *
 * `--shiki-background` is a `var()` reference on purpose: the block's real
 * background is `--dsw-alias-markdown-code-block`, which differs per preset.
 * Pinning a literal paints a visible seam on every surface except the one the
 * literal was copied from.
 */
export const SYNTAX: { light: ColorTable; dark: ColorTable } = {
  light: {
    "--shiki-foreground": "#23272C",
    "--shiki-background": "var(--dsw-alias-markdown-code-block)",
    "--shiki-token-constant": "#0F6674",
    "--shiki-token-string": "#2F6B3F",
    "--shiki-token-string-expression": "#2A6B57",
    "--shiki-token-comment": "#5D6570",
    "--shiki-token-keyword": "#2456C4",
    "--shiki-token-parameter": "#8A5A16",
    "--shiki-token-function": "#6D4AA5",
    "--shiki-token-punctuation": "#5B6067",
    "--shiki-token-link": "var(--dsw-alias-link)",
  },
  dark: {
    "--shiki-foreground": "#DDE1E7",
    "--shiki-background": "var(--dsw-alias-markdown-code-block)",
    "--shiki-token-constant": "#66C2CE",
    "--shiki-token-string": "#86CC8A",
    "--shiki-token-string-expression": "#7FD0AD",
    "--shiki-token-comment": "#8B939E",
    "--shiki-token-keyword": "#8FB3FF",
    "--shiki-token-parameter": "#DCAE72",
    "--shiki-token-function": "#C0A6EE",
    "--shiki-token-punctuation": "#A7ADB6",
    "--shiki-token-link": "var(--dsw-alias-link)",
  },
};

// ── Surfaces ────────────────────────────────────────────────────────────────
/**
 * Light surfaces.
 *
 * `mist` (default) is the native blue-gray paper: a white-raised layer ladder
 * over a slightly cool base. `paper` is the warm alternative; its raised and
 * recessed surfaces are re-derived rather than only the base, because the
 * shipped code block is brighter than paper and code would otherwise appear to
 * float. The shipped link (`#4176E6`) and inline-code plate are both defects on
 * white (4.23:1 and 1.01:1), so every preset carries corrected values.
 */
export const LIGHT_PRESETS: Partial<Record<LightPreset, ColorTable>> = {
  mist: {
    "--dsw-alias-bg-base": "#F4F6FA",
    "--dsw-specific-input-major": "#FFFFFF",
    "--dsw-alias-bg-layer-1": "#FFFFFF",
    "--dsw-alias-bg-layer-2": "#FFFFFF",
    "--dsw-alias-bg-layer-3": "#FFFFFF",
    "--dsw-alias-bg-overlay": "#ECF0F5",
    "--dsw-alias-bg-module-platform": "#EEF2F7",
    "--dsw-alias-bg-document-preview": "#ECF0F5",
    "--dsw-specific-sidebar-fill": "#F0F3F8",
    "--dsw-alias-link": "#2563EB",
    "--dsw-alias-markdown-code-block": "#EEF2F7",
    "--dsw-alias-markdown-code-segment-selected": "#FFFFFF",
    "--dsw-alias-markdown-code-segment-unselected": "#ECF0F5",
    "--dsw-alias-interactive-bg-hover-solid": "#ECF0F5",
    "--dsw-menu-surface-fill": "#f4f6fa94",
    "--dsw-alias-menu-group-header-fill": "#f4f6faf0",
  },
  paper: {
    "--dsw-alias-bg-base": "#F9F7F2",
    "--dsw-specific-input-major": "#FFFDF9",
    "--dsw-alias-bg-layer-1": "#FFFDF9",
    "--dsw-alias-bg-layer-2": "#FFFFFF",
    "--dsw-alias-bg-layer-3": "#FFFFFF",
    "--dsw-alias-bg-overlay": "#EFEBE2",
    "--dsw-alias-bg-module-platform": "#F1EDE4",
    "--dsw-alias-bg-document-preview": "#EAE5DA",
    "--dsw-specific-sidebar-fill": "#F2EEE5",
    "--dsw-alias-link": "#2F63CF",
    "--dsw-alias-markdown-code-block": "#F1EDE4",
    "--dsw-alias-markdown-code-segment-selected": "#FFFDF9",
    "--dsw-alias-markdown-code-segment-unselected": "#EFEBE2",
    "--dsw-alias-interactive-bg-hover-solid": "#EFEBE2",
    "--dsw-menu-surface-fill": "#f9f7f294",
    "--dsw-alias-menu-group-header-fill": "#f9f7f2f0",
  },
  sage: {
    "--dsw-alias-bg-base": "#F3F6F4",
    "--dsw-specific-input-major": "#FFFFFF",
    "--dsw-alias-bg-layer-1": "#FFFFFF",
    "--dsw-alias-bg-layer-2": "#FFFFFF",
    "--dsw-alias-bg-layer-3": "#FFFFFF",
    "--dsw-alias-bg-overlay": "#E9F0EB",
    "--dsw-alias-bg-module-platform": "#EBF0ED",
    "--dsw-alias-bg-document-preview": "#E7EEE9",
    "--dsw-specific-sidebar-fill": "#EFF4F0",
    "--dsw-alias-link": "#1F6B5A",
    "--dsw-alias-markdown-code-block": "#EBF0ED",
    "--dsw-alias-markdown-code-segment-selected": "#FFFFFF",
    "--dsw-alias-markdown-code-segment-unselected": "#E9F0EB",
    "--dsw-alias-interactive-bg-hover-solid": "#E9F0EB",
    "--dsw-menu-surface-fill": "#f3f6f494",
    "--dsw-alias-menu-group-header-fill": "#f3f6f4f0",
  },
};

/**
 * Dark surfaces.
 *
 * `soft` lifts the shipped base (`#151517`, L* 6.8) to `#1A1C21` and steps up
 * roughly L* 3 per layer. `midnight` is a deliberately blue night surface —
 * same luminance ladder, hue pushed toward the accent family — for readers who
 * want colour in dark mode without turning the page into a theme.
 */
export const DARK_PRESETS: Partial<Record<DarkPreset, ColorTable>> = {
  soft: {
    "--dsw-alias-bg-base": "#1A1D23",
    "--dsw-specific-input-major": "#23262D",
    "--dsw-alias-bg-layer-1": "#23262D",
    "--dsw-alias-bg-layer-2": "#282B33",
    "--dsw-alias-bg-layer-3": "#2E313A",
    "--dsw-alias-bg-module-platform": "#23262D",
    "--dsw-alias-bg-document-preview": "#1A1D23",
    "--dsw-specific-sidebar-fill": "#171A1F",
    "--dsw-alias-link": "#7AA6FF",
    "--dsw-alias-markdown-code-block": "#1F2228",
    "--dsw-alias-markdown-code-segment-selected": "#2A2D35",
    "--dsw-alias-markdown-code-segment-unselected": "#1F2228",
    "--dsw-alias-interactive-bg-hover-solid": "#262A31",
    "--dsw-menu-surface-fill": "#3c404773",
    "--dsw-alias-menu-group-header-fill": "#2c2f36f0",
  },
  midnight: {
    "--dsw-alias-bg-base": "#141923",
    "--dsw-specific-input-major": "#1B2130",
    "--dsw-alias-bg-layer-1": "#1B2130",
    "--dsw-alias-bg-layer-2": "#212839",
    "--dsw-alias-bg-layer-3": "#293044",
    "--dsw-alias-bg-module-platform": "#1B2130",
    "--dsw-alias-bg-document-preview": "#141923",
    "--dsw-specific-sidebar-fill": "#11151E",
    "--dsw-alias-link": "#8AB4FF",
    "--dsw-alias-markdown-code-block": "#181D29",
    "--dsw-alias-markdown-code-segment-selected": "#272E40",
    "--dsw-alias-markdown-code-segment-unselected": "#181D29",
    "--dsw-alias-interactive-bg-hover-solid": "#252C3D",
    "--dsw-menu-surface-fill": "#2b314090",
    "--dsw-alias-menu-group-header-fill": "#232936f0",
  },
  dusk: {
    "--dsw-alias-bg-base": "#1C1A19",
    "--dsw-specific-input-major": "#252220",
    "--dsw-alias-bg-layer-1": "#252220",
    "--dsw-alias-bg-layer-2": "#2E2A27",
    "--dsw-alias-bg-layer-3": "#36312D",
    "--dsw-alias-bg-module-platform": "#252220",
    "--dsw-alias-bg-document-preview": "#1C1A19",
    "--dsw-specific-sidebar-fill": "#191716",
    "--dsw-alias-link": "#9FB9E8",
    "--dsw-alias-markdown-code-block": "#211E1C",
    "--dsw-alias-markdown-code-segment-selected": "#2E2A27",
    "--dsw-alias-markdown-code-segment-unselected": "#211E1C",
    "--dsw-alias-interactive-bg-hover-solid": "#2B2825",
    "--dsw-menu-surface-fill": "#3c383473",
    "--dsw-alias-menu-group-header-fill": "#2c2926f0",
  },
};

/**
 * Shipped expressions for the tokens a preset repaints.
 *
 * `overrideTokens` needs a `{ light, dark }` pair per token, so a token that
 * only one side redefines needs the other side's shipped value to fill the
 * pair. Keeping the expressions (rather than resolved hex) means a future sheet
 * that re-points a static still flows into the untouched side. `stock` emits no
 * surface preset of its own, so both selectors emit nothing and the base theme
 * stays free to change — except for the link, which is corrected below.
 */
export const STOCK_LIGHT: ColorTable = {
  "--dsw-alias-bg-base": "var(--dsw-static-neutral-bluish-00)",
  "--dsw-specific-input-major": "var(--dsw-static-neutral-bluish-00)",
  "--dsw-alias-bg-layer-1": "var(--dsw-static-neutral-bluish-00)",
  "--dsw-alias-bg-layer-2": "var(--dsw-static-neutral-bluish-00)",
  "--dsw-alias-bg-layer-3": "var(--dsw-static-neutral-bluish-00)",
  "--dsw-alias-bg-overlay": "var(--dsw-static-neutral-bluish-150)",
  "--dsw-alias-bg-module-platform": "var(--dsw-static-neutral-bluish-60)",
  "--dsw-alias-bg-document-preview": "var(--dsw-static-neutral-bluish-100)",
  "--dsw-specific-sidebar-fill": "var(--dsw-static-neutral-bluish-50)",
  "--dsw-alias-link": "var(--dsw-static-deepseek-500)",
  "--dsw-alias-markdown-code-block": "var(--dsw-static-neutral-bluish-50)",
  "--dsw-alias-markdown-code-segment-selected": "var(--dsw-static-neutral-bluish-00)",
  "--dsw-alias-markdown-code-segment-unselected": "var(--dsw-static-neutral-bluish-75)",
  "--dsw-alias-interactive-bg-hover-solid": "var(--dsw-static-neutral-bluish-75)",
  "--dsw-menu-surface-fill": "#f8f9fa94",
  "--dsw-alias-menu-group-header-fill": "#f8f9faf0",
};

export const STOCK_DARK: ColorTable = {
  "--dsw-alias-bg-base": "var(--dsw-static-neutral-bluish-950)",
  "--dsw-specific-input-major": "var(--dsw-static-neutral-bluish-875)",
  "--dsw-alias-bg-layer-1": "var(--dsw-static-neutral-bluish-875)",
  "--dsw-alias-bg-layer-2": "var(--dsw-static-neutral-bluish-850)",
  "--dsw-alias-bg-layer-3": "var(--dsw-static-neutral-bluish-800)",
  "--dsw-alias-bg-overlay": "var(--dsw-static-neutral-bluish-700)",
  "--dsw-alias-bg-module-platform": "var(--dsw-static-neutral-bluish-800)",
  "--dsw-alias-bg-document-preview": "var(--dsw-static-neutral-bluish-950)",
  "--dsw-specific-sidebar-fill": "var(--dsw-static-neutral-bluish-900)",
  "--dsw-alias-link": "var(--dsw-static-deepseek-400)",
  "--dsw-alias-markdown-code-block": "var(--dsw-static-neutral-bluish-900)",
  "--dsw-alias-markdown-code-segment-selected": "var(--dsw-static-neutral-bluish-800)",
  "--dsw-alias-markdown-code-segment-unselected": "var(--dsw-static-neutral-bluish-900)",
  "--dsw-alias-interactive-bg-hover-solid": "var(--dsw-static-neutral-bluish-800)",
  "--dsw-menu-surface-fill": "#43454a73",
  "--dsw-alias-menu-group-header-fill": "#303136f0",
};

/**
 * The shipped link is 4.23:1 on white, below the 4.5:1 body-text minimum, so
 * even the `stock` surface gets a corrected pair rather than inheriting it.
 */
export const STOCK_LINK_LIGHT = "#2F5FD0";
export const STOCK_LINK_DARK = "#8AB4FF";

/** Resolved values of the shipped statics `stock` refers to (used by the tests). */
export const SHIPPED: Readonly<{
  light: { page: string; codeBlock: string };
  dark: { page: string; codeBlock: string };
}> = Object.freeze({
  light: { page: "#FFFFFF", codeBlock: "#F9FAFB" },
  dark: { page: "#151517", codeBlock: "#1B1B1C" },
});

// ── Ink ─────────────────────────────────────────────────────────────────────
/**
 * Body ink levels, independent of the surface. Five label tokens move together
 * so the hierarchy survives a level change: primary, primary-dimmed, secondary,
 * tertiary and caption. Even the softest caption clears 4.5:1 on every surface.
 */
export const INK_PRESETS: Record<InkLevel, { light: readonly string[]; dark: readonly string[] }> = {
  soft: {
    light: ["#23272C", "#1B1F24", "#5B6067", "#626A75", "#6A717C"],
    dark: ["#DDE1E7", "#E9ECF1", "#A7ADB6", "#9AA1AC", "#8A929D"],
  },
  medium: {
    light: ["#1B1F24", "#151A1F", "#525A66", "#5A626E", "#646C78"],
    dark: ["#E9ECF1", "#F2F4F8", "#B6BCC4", "#A9B0BA", "#9CA4AF"],
  },
  deep: {
    light: ["#0F1115", "#0B0E12", "#4A5057", "#535B66", "#5D6672"],
    dark: ["#F9FAFB", "#FFFFFF", "#CFD3D6", "#C2C7CC", "#B6BCC3"],
  },
};

/** Token order the ink triples fill: primary, dimmed, secondary, tertiary, caption. */
export const INK_TOKENS: readonly string[] = [
  "--dsw-alias-label-primary",
  "--dsw-alias-label-primary-dimmed",
  "--dsw-alias-label-secondary",
  "--dsw-alias-label-tertiary",
  "--dsw-alias-label-caption",
];

/** Heading ink, always the full-strength end of the scale regardless of body ink. */
export const HEADING_INK_LIGHT = "#0F1115";
export const HEADING_INK_DARK = "#F9FAFB";

/** Emphasised run ink; one step past the deepest body level. */
export const STRONG_INK_LIGHT = "#0B0E12";
export const STRONG_INK_DARK = "#FFFFFF";

/**
 * Markdown leading, expressed the way the shipped sheet expresses it: a `font`
 * shorthand whose size tracks the user's content font size and whose
 * line-height adds the same delta, so the ratio survives a font-size change.
 */
export const LEADING: Record<LeadingLevel, string> = {
  compact: "calc(21px + var(--dsh-content-font-delta))",
  normal: "calc(24px + var(--dsh-content-font-delta))",
  loose: "calc(28px + var(--dsh-content-font-delta))",
};

// ── Accent ──────────────────────────────────────────────────────────────────
/**
 * Structural accent families. `accent` paints the page's scaffolding — the
 * blockquote rule, list markers, the table header underline — and tints inline
 * code, which is the one inline object that needs its own ink. Links keep the
 * surface's blue: "structural" and "clickable" must never blur.
 *
 * These are single triples per scheme rather than one per surface. The values
 * are dark enough that all three light plates and all three dark plates clear
 * 4.5:1 for inline code and 3:1 for the structural line, which is what keeps
 * the combination matrix small enough to verify exhaustively.
 */
export interface AccentTokens {
  accent: string;
  inlineInk: string;
  inlineBorder: string;
  /** 6–8% light / 10–12% dark wash for quote and code plates. */
  wash: string;
  /** User-message bubble tint and its slightly stronger selected state. */
  bubble: string;
  bubbleHighlight: string;
}

export const ACCENTS: Record<AccentId, { light: AccentTokens; dark: AccentTokens }> = {
  blue: {
    light: {
      accent: "#4176E6",
      inlineInk: "#2F4A63",
      inlineBorder: "#D3DAE2",
      wash: "#F0F4FD",
      bubble: "#F0F4FD",
      bubbleHighlight: "#E5EDFB",
    },
    dark: {
      accent: "#7AA6FF",
      inlineInk: "#A9C7FF",
      inlineBorder: "#3A404C",
      wash: "#1E2635",
      bubble: "#1E2635",
      bubbleHighlight: "#232D40",
    },
  },
  teal: {
    light: {
      accent: "#146F76",
      inlineInk: "#1D5B60",
      inlineBorder: "#C6DDDF",
      wash: "#EDF5F4",
      bubble: "#EDF5F4",
      bubbleHighlight: "#E1EFED",
    },
    dark: {
      accent: "#5FC7C0",
      inlineInk: "#9BE0DB",
      inlineBorder: "#2F4446",
      wash: "#1B2A2C",
      bubble: "#1B2A2C",
      bubbleHighlight: "#203336",
    },
  },
  emerald: {
    light: {
      accent: "#2F6F4E",
      inlineInk: "#24583E",
      inlineBorder: "#CBE0D3",
      wash: "#EDF5F0",
      bubble: "#EDF5F0",
      bubbleHighlight: "#E1EFE7",
    },
    dark: {
      accent: "#72C290",
      inlineInk: "#A7E3BB",
      inlineBorder: "#2E4537",
      wash: "#1C2B22",
      bubble: "#1C2B22",
      bubbleHighlight: "#213328",
    },
  },
  amber: {
    light: {
      accent: "#9A5B0A",
      inlineInk: "#6E4512",
      inlineBorder: "#E2D2B9",
      wash: "#FAF4EA",
      bubble: "#FAF4EA",
      bubbleHighlight: "#F5EBD9",
    },
    dark: {
      accent: "#D9A45F",
      inlineInk: "#EFC98F",
      inlineBorder: "#4A3A28",
      wash: "#2B2319",
      bubble: "#2B2319",
      bubbleHighlight: "#33291D",
    },
  },
  plum: {
    light: {
      accent: "#6E4FA8",
      inlineInk: "#4E3A7A",
      inlineBorder: "#D8CCE8",
      wash: "#F4F0FA",
      bubble: "#F4F0FA",
      bubbleHighlight: "#EAE2F5",
    },
    dark: {
      accent: "#B9A0E8",
      inlineInk: "#D5C2F5",
      inlineBorder: "#403652",
      wash: "#251F31",
      bubble: "#251F31",
      bubbleHighlight: "#2C253A",
    },
  },
  neutral: {
    light: {
      accent: "#6B7280",
      inlineInk: "#3F444B",
      inlineBorder: "#D5D8DD",
      wash: "#F3F4F6",
      bubble: "#F2F3F5",
      bubbleHighlight: "#E8EAED",
    },
    dark: {
      accent: "#9AA1AC",
      inlineInk: "#C4CBD5",
      inlineBorder: "#3F444C",
      wash: "#22252A",
      bubble: "#23262B",
      bubbleHighlight: "#2A2E34",
    },
  },
};

/** The 8px dot colours for the accent options (mid-luminance, both themes). */
export const ACCENT_SWATCHES: Readonly<Record<AccentId, string>> = Object.freeze({
  blue: "#4F7FE0",
  teal: "#2A8F92",
  emerald: "#3E8B64",
  amber: "#B06B1E",
  plum: "#7E5BAE",
  neutral: "#7C828C",
});

/** Base tones for the light-surface swatch dots. */
export const LIGHT_SWATCHES: Readonly<Record<LightPreset, string>> = Object.freeze({
  mist: "#F4F6FA",
  paper: "#F9F7F2",
  sage: "#F3F6F4",
  stock: "#FFFFFF",
});

/** Base tones for the dark-surface swatch dots. */
export const DARK_SWATCHES: Readonly<Record<DarkPreset, string>> = Object.freeze({
  soft: "#1A1D23",
  midnight: "#141923",
  dusk: "#1C1A19",
  stock: "#151517",
});

// ── Chrome ──────────────────────────────────────────────────────────────────
/**
 * Everything that is neither body text nor a heading, per surface.
 *
 * A divider is punctuation between blocks (around 1.5–2:1); a rule is a
 * container edge, where WCAG 1.4.11's 3:1 genuinely applies — at less than that
 * the reader cannot tell "this is code" from "this is prose". The accent is the
 * page's scaffolding and shares the rule's 3:1 floor.
 *
 * Inline-code plates and code-block banners track the surface's temperature:
 * a warm sand plate on the cool mist page reads as a stain. The two dark
 * surfaces get their own plates for the same reason.
 */
export const CHROME: {
  light: Record<LightPreset, ColorTable>;
  dark: Record<DarkPreset, ColorTable>;
} = {
  light: {
    mist: {
      "--dsw-alias-markdown-inline-code": "#EDF1F6",
      "--dsw-alias-markdown-code-block-banner": "#E9EEF4",
      "--dsw-alias-markdown-citation": "#EDF1F6",
      "--dsw-alias-markdown-tag": "#E7EDF4",
      "--dsw-alias-markdown-placeholder": "#E9EEF4",
      "--dsh-rs-rule": "#7A838F",
      "--dsh-rs-divider": "#C1C7D0",
      "--dsh-rs-quote-ink": "#4A525D",
      "--dsh-rs-banner-ink": "#46525E",
      "--dsh-rs-stripe": "#ECF0F5",
    },
    paper: {
      "--dsw-alias-markdown-inline-code": "#F1EDE4",
      "--dsw-alias-markdown-code-block-banner": "#EAE5DA",
      "--dsw-alias-markdown-citation": "#F1EDE4",
      "--dsw-alias-markdown-tag": "#ECE6DA",
      "--dsw-alias-markdown-placeholder": "#EDE8DD",
      "--dsh-rs-rule": "#7C8591",
      "--dsh-rs-divider": "#C6C1B6",
      "--dsh-rs-quote-ink": "#4C4A44",
      "--dsh-rs-banner-ink": "#554C40",
      "--dsh-rs-stripe": "#F2EEE5",
    },
    sage: {
      "--dsw-alias-markdown-inline-code": "#EBF0ED",
      "--dsw-alias-markdown-code-block-banner": "#E5EDE7",
      "--dsw-alias-markdown-citation": "#EBF0ED",
      "--dsw-alias-markdown-tag": "#E6EEE9",
      "--dsw-alias-markdown-placeholder": "#E7EFEA",
      "--dsh-rs-rule": "#75857C",
      "--dsh-rs-divider": "#C0CCC4",
      "--dsh-rs-quote-ink": "#46514A",
      "--dsh-rs-banner-ink": "#45574C",
      "--dsh-rs-stripe": "#EAF0EC",
    },
    stock: {
      "--dsw-alias-markdown-inline-code": "#F2F0EB",
      "--dsw-alias-markdown-code-block-banner": "#F4F2ED",
      "--dsw-alias-markdown-citation": "#F4F2ED",
      "--dsw-alias-markdown-tag": "#F3F1EC",
      "--dsw-alias-markdown-placeholder": "#F4F2ED",
      "--dsh-rs-rule": "#7C8591",
      "--dsh-rs-divider": "#C3C9D2",
      "--dsh-rs-quote-ink": "#4A525D",
      "--dsh-rs-banner-ink": "#46525E",
      "--dsh-rs-stripe": "#F7F7F5",
    },
  },
  dark: {
    soft: {
      "--dsw-alias-markdown-inline-code": "#272A32",
      "--dsw-alias-markdown-code-block-banner": "#262A31",
      "--dsw-alias-markdown-citation": "#262A32",
      "--dsw-alias-markdown-tag": "#2A2E36",
      "--dsw-alias-markdown-placeholder": "#242830",
      "--dsh-rs-rule": "#6B7480",
      "--dsh-rs-divider": "#4A505A",
      "--dsh-rs-quote-ink": "#B0B8C2",
      "--dsh-rs-banner-ink": "#C4CBD5",
      "--dsh-rs-stripe": "#202329",
    },
    midnight: {
      "--dsw-alias-markdown-inline-code": "#202634",
      "--dsw-alias-markdown-code-block-banner": "#232A38",
      "--dsw-alias-markdown-citation": "#232A38",
      "--dsw-alias-markdown-tag": "#272E3E",
      "--dsw-alias-markdown-placeholder": "#1E2431",
      "--dsh-rs-rule": "#6E7886",
      "--dsh-rs-divider": "#454F60",
      "--dsh-rs-quote-ink": "#B4BDCA",
      "--dsh-rs-banner-ink": "#C8D0DB",
      "--dsh-rs-stripe": "#1A1F2A",
    },
    dusk: {
      "--dsw-alias-markdown-inline-code": "#282422",
      "--dsw-alias-markdown-code-block-banner": "#2B2724",
      "--dsw-alias-markdown-citation": "#2B2724",
      "--dsw-alias-markdown-tag": "#302B27",
      "--dsw-alias-markdown-placeholder": "#242120",
      "--dsh-rs-rule": "#7C736B",
      "--dsh-rs-divider": "#4F4842",
      "--dsh-rs-quote-ink": "#C2BAB2",
      "--dsh-rs-banner-ink": "#D2C9C0",
      "--dsh-rs-stripe": "#221F1D",
    },
    stock: {
      "--dsw-alias-markdown-inline-code": "#262626",
      "--dsw-alias-markdown-code-block-banner": "#242424",
      "--dsw-alias-markdown-citation": "#242424",
      "--dsw-alias-markdown-tag": "#292929",
      "--dsw-alias-markdown-placeholder": "#222222",
      "--dsh-rs-rule": "#6B7480",
      "--dsh-rs-divider": "#4A505A",
      "--dsh-rs-quote-ink": "#B0B8C2",
      "--dsh-rs-banner-ink": "#C4CBD5",
      "--dsh-rs-stripe": "#1C1C1E",
    },
  },
};

// ── Token map ───────────────────────────────────────────────────────────────
/**
 * Fold every selection into the `{ light, dark }` pair map
 * `theme.overrideTokens()` requires.
 *
 * Order matters for readability and for intent: surface first, then the ink
 * triple, then accent, syntax and finally chrome. A later write
 * wins, so ink always overrides a surface preset that happens to mention a label
 * token (none do today), and chrome plates always win over the surface's
 * markdown plate because chrome is the owner of that token.
 */
export function buildTokenMap(settings: Settings): TokenMap {
  const tokens: TokenMap = {};
  const put = (name: string, light?: string, dark?: string): void => {
    const lightValue = light ?? STOCK_LIGHT[name] ?? STOCK_DARK[name];
    const darkValue = dark ?? STOCK_DARK[name] ?? STOCK_LIGHT[name];
    if (lightValue === undefined || darkValue === undefined) return;
    tokens[name] = { light: lightValue, dark: darkValue };
  };

  const lightPreset: ColorTable = LIGHT_PRESETS[settings.light] ?? {};
  const darkPreset: ColorTable = DARK_PRESETS[settings.dark] ?? {};
  for (const name of new Set([...Object.keys(lightPreset), ...Object.keys(darkPreset)])) {
    put(name, lightPreset[name], darkPreset[name]);
  }

  // The input card must float even for `stock`: publish it explicitly so the
  // token exists when neither preset emits surface keys.
  put(
    "--dsw-specific-input-major",
    lightPreset["--dsw-specific-input-major"],
    darkPreset["--dsw-specific-input-major"],
  );

  // The link is always published: `stock` must not fall back to the shipped
  // link, which measures 4.23:1 on white.
  put(
    "--dsw-alias-link",
    settings.light === "stock" ? STOCK_LINK_LIGHT : lightPreset["--dsw-alias-link"],
    settings.dark === "stock" ? STOCK_LINK_DARK : darkPreset["--dsw-alias-link"],
  );

  const ink = INK_PRESETS[settings.ink] ?? INK_PRESETS.soft;
  INK_TOKENS.forEach((name, index) => {
    const lightValue = ink.light[index];
    const darkValue = ink.dark[index];
    if (lightValue !== undefined && darkValue !== undefined) put(name, lightValue, darkValue);
  });

  const accent = ACCENTS[settings.accent] ?? ACCENTS.blue;
  put("--dsh-rs-accent", accent.light.accent, accent.dark.accent);
  put("--dsh-rs-inline-ink", accent.light.inlineInk, accent.dark.inlineInk);
  put("--dsh-rs-inline-border", accent.light.inlineBorder, accent.dark.inlineBorder);
  put("--dsh-rs-accent-wash", accent.light.wash, accent.dark.wash);
  put("--dsw-specific-bubble", accent.light.bubble, accent.dark.bubble);
  put("--dsw-specific-bubble-highlight", accent.light.bubbleHighlight, accent.dark.bubbleHighlight);

  // Every accent is published for the left-sidebar group rail, independent of
  // the selected accent: a group keeps its own colour while the page accent
  // changes. `-wash` is the low-alpha plate the card and hover states use.
  for (const id of ACCENT_IDS) {
    const table = ACCENTS[id];
    put(`--dsh-rs-wsg-${id}`, table.light.accent, table.dark.accent);
    put(`--dsh-rs-wsg-${id}-wash`, table.light.wash, table.dark.wash);
  }

  // `--shiki-*` variables are not DSH tokens, but they travel through the same
  // layer: the presenter writes them onto <body>, where shiki's inline lookups
  // resolve, and unloading the plugin removes them with everything else.
  for (const [name, light] of Object.entries(SYNTAX.light)) put(name, light, SYNTAX.dark[name]);
  // Chrome plates follow the surface; the accent-derived values are already in.
  const chrome: ColorTable = CHROME.light[settings.light] ?? CHROME.light.mist;
  const darkChrome: ColorTable = CHROME.dark[settings.dark] ?? CHROME.dark.soft;
  for (const [name, light] of Object.entries(chrome)) put(name, light, darkChrome[name]);

  const leading = LEADING[settings.leading] ?? LEADING.normal;
  const shorthand = (size: string): string => `${size} / ${leading} var(--dsw-font-family)`;
  put(
    "--dsw-font-markdown-base",
    shorthand("var(--dsh-content-font-size,14px)"),
    shorthand("var(--dsh-content-font-size,14px)"),
  );
  put(
    "--dsw-font-markdown-base-strong",
    `600 ${shorthand("var(--dsh-content-font-size,14px)")}`,
    `600 ${shorthand("var(--dsh-content-font-size,14px)")}`,
  );

  return tokens;
}
