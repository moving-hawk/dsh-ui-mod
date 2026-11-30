/**
 * The two stylesheets this plugin owns.
 *
 * `buildSurfaceCss()` is the half that cannot be expressed as tokens: the
 * shipped Markdown sheet hardcodes `strong { font-weight: 600 }`, headings
 * inherit the body ink token, and stripes/borders/`::marker` have no token at
 * all. Those rules are scoped to the Markdown container and switched by
 * `<html data-rs-*>` attributes, so disabling the plugin simply removes them
 * and the shipped look returns.
 *
 * `buildUiCss()` styles only the Settings entries. It uses the host's
 * `--dsw-alias-*`, `--dsw-radius-*` and `--dsw-font-family` design tokens, so
 * the rows match DSH's own preference rows in both themes.
 */
import {
  ACCENT_SWATCHES,
  DARK_SWATCHES,
  HEADING_INK_DARK,
  HEADING_INK_LIGHT,
  LIGHT_SWATCHES,
  STRONG_INK_DARK,
  STRONG_INK_LIGHT,
} from "./palettes.ts";

/** `<html>` attributes that switch the rule-driven layers on. */
export const ATTR = Object.freeze({
  reasoningScroll: "data-rs-reasoning-scroll",
  composerHeight: "data-rs-composer-height",
} as const);

/** Markdown containers this plugin may style: the real transcript and the preview. */
const SCOPE = ':is([class*="_markdown_"], [data-markdown-variant], .rs-previewBody)';

/** The expanded reasoning body the official UI renders. */
const REASONING_BODY = '[data-variant="think"][data-expanded] [data-slot="conversation.chat.reasoning.body"]';
/** The official container for the whole tool-call step group. */
const PROCESS_GROUP_BODY = "[data-step-process-body]";
/** The official composer seat, where `--dsh-composer-text-max-height` lives. */
const COMPOSER_SEAT = "[data-composer-seat]";

/** The class names the Settings components render. */
export const CLASS = Object.freeze({
  page: "rs-page",
  head: "rs-head",
  lead: "rs-lead",
  reset: "rs-reset",
  section: "rs-section",
  sectionTitle: "rs-sectionTitle",
  group: "rs-group",
  groupText: "rs-groupText",
  title: "rs-title",
  desc: "rs-desc",
  control: "rs-control",
  seg: "rs-seg",
  segBtn: "rs-segBtn",
  segBtnOn: "rs-segBtnOn",
  segMark: "rs-segMark",
  dot: "rs-dot",
  switch: "rs-switch",
  switchOn: "rs-switchOn",
  switchTrack: "rs-switchTrack",
  switchKnob: "rs-switchKnob",
  switchText: "rs-switchText",
  notice: "rs-notice",
  subagentBadge: "rs-subagentBadge",
  subagentText: "rs-subagentText",
  subagentEffort: "rs-subagentEffort",
  hoverModel: "rs-hoverModel",
  hoverModelLabel: "rs-hoverModelLabel",
  hoverModelValue: "rs-hoverModelValue",
  preview: "rs-preview",
  previewLabel: "rs-previewLabel",
  previewBody: "rs-previewBody",
  previewLink: "rs-previewLink",
} as const);

/** Class names for the right-sidebar Settings and Plugins panels. */
export const SB_CLASS = Object.freeze({
  root: "rs-sb-root",
  nav: "rs-sb-nav",
  navBtn: "rs-sb-navBtn",
  navBtnOn: "rs-sb-navBtnOn",
  body: "rs-sb-body",
  toolbar: "rs-sb-toolbar",
  toolbarRow: "rs-sb-toolbarRow",
  search: "rs-sb-search",
  filterGroup: "rs-sb-filterGroup",
  btn: "rs-sb-btn",
  btnOn: "rs-sb-btnOn",
  btnDanger: "rs-sb-btnDanger",
  banner: "rs-sb-banner",
  bannerError: "rs-sb-bannerError",
  bannerText: "rs-sb-bannerText",
  bannerClose: "rs-sb-bannerClose",
  list: "rs-sb-list",
  card: "rs-sb-card",
  cardHead: "rs-sb-cardHead",
  cardInfo: "rs-sb-cardInfo",
  cardTitleRow: "rs-sb-cardTitleRow",
  cardTitle: "rs-sb-cardTitle",
  cardMeta: "rs-sb-cardMeta",
  cardDesc: "rs-sb-cardDesc",
  cardActions: "rs-sb-cardActions",
  badge: "rs-sb-badge",
  badgeOfficial: "rs-sb-badgeOfficial",
  badgeError: "rs-sb-badgeError",
  diag: "rs-sb-diag",
  details: "rs-sb-details",
  detailsTitle: "rs-sb-detailsTitle",
  detailsActions: "rs-sb-detailsActions",
  rowList: "rs-sb-rowList",
  row: "rs-sb-row",
  rowInfo: "rs-sb-rowInfo",
  rowName: "rs-sb-rowName",
  rowPhase: "rs-sb-rowPhase",
  inlineHead: "rs-sb-inlineHead",
  inlineTitle: "rs-sb-inlineTitle",
  empty: "rs-sb-empty",
} as const);

/** One CSS rule block, indented for a readable generated stylesheet. */
const rule = (selector: string, body: string): string => `${selector} {\n${body}\n}`;

/**
 * The rule-driven half of the plugin: Markdown hierarchy, emphasis, heading
 * ink, structural colour, zebra stripes, code-block borders, reasoning-chain
 * scroll and composer height.
 */
export function buildSurfaceCss(): string {
  const blocks: string[] = [];

  // Ink variables, keyed off the colour scheme the presenter sets on <body>.
  blocks.push(
    rule(":root", `  --dsh-rs-heading-ink: ${HEADING_INK_LIGHT};\n  --dsh-rs-strong-ink: ${STRONG_INK_LIGHT};`),
    rule(
      "body[data-ds-dark-theme]",
      `  --dsh-rs-heading-ink: ${HEADING_INK_DARK};\n  --dsh-rs-strong-ink: ${STRONG_INK_DARK};`,
    ),
  );

  // ── Typography and emphasis (always on) ─────────────────────────────────
  blocks.push(
    rule(`${SCOPE} :is(h1,h2,h3,h4,h5,h6)`, "  color: var(--dsh-rs-heading-ink);"),
    // CJK Regular→Bold is roughly one device pixel at 14px; the darker ink is
    // the second channel that keeps emphasis visible when the face lacks 700.
    rule(`${SCOPE} strong,\n${SCOPE} b`, "  font-weight: 700;\n  color: var(--dsh-rs-strong-ink);"),
    rule(
      `${SCOPE} :is(h1,h2,h3,h4,h5,h6) :is(strong,b)`,
      "  font-weight: inherit;\n  color: inherit;",
    ),
    rule(`${SCOPE} :is(h1,h2,h3)`, "  margin: 28px 0 12px;\n  line-height: 1.3;\n  scroll-margin-top: 20px;"),
    rule(`${SCOPE} :is(h4,h5,h6)`, "  margin: 18px 0 8px;\n  line-height: 1.35;\n  scroll-margin-top: 20px;"),
    rule(
      `${SCOPE} blockquote`,
      [
        "  margin: 12px 0 0;",
        "  padding: 8px 12px;",
        "  border-left-color: var(--dsh-rs-accent);",
        "  border-radius: var(--dsw-radius-xs);",
        "  color: var(--dsh-rs-quote-ink);",
        "  background: var(--dsh-rs-accent-wash);",
      ].join("\n"),
    ),
    rule(
      `${SCOPE} table th`,
      "  background: var(--dsw-alias-bg-module-platform);\n  border-bottom-color: var(--dsh-rs-accent);",
    ),
    rule(
      `${SCOPE} [data-code-block-banner]`,
      "  background: var(--dsw-alias-markdown-code-block-banner);\n  border-bottom: .5px solid var(--dsh-rs-divider);",
    ),
  );

  // ── Structural colour (always on; neutral accent turns it grey) ─────────
  blocks.push(
    rule(
      `${SCOPE} :not(pre) > code`,
      "  color: var(--dsh-rs-inline-ink);\n  border: 1px solid var(--dsh-rs-inline-border);",
    ),
    rule(`${SCOPE} li::marker`, "  color: var(--dsh-rs-accent);"),
    rule(`${SCOPE} hr`, "  background: var(--dsh-rs-divider);"),
    rule(`${SCOPE} table td`, "  border-bottom-color: var(--dsh-rs-divider);"),
    rule(
      `${SCOPE} [data-code-block-banner],\n${SCOPE} [data-code-block-banner] :is(span,div)`,
      "  color: var(--dsh-rs-banner-ink);",
    ),
  );

  // ── Built-in reading defaults (no scattered switches) ──────────────────
  blocks.push(
    rule(`${SCOPE} table tbody tr:nth-child(even)`, "  background: var(--dsh-rs-stripe);"),
    rule(
      `${SCOPE} .md-code-block`,
      ["  border: .5px solid var(--dsh-rs-rule);", "  border-radius: var(--dsw-radius-sm);", "  overflow: hidden;"].join(
        "\n",
      ),
    ),
  );

  // ── Reasoning chain scroll ─────────────────────────────────────────────
  // The official scrollbar.css owns the `::-webkit-scrollbar*` skin and keys
  // it off custom properties. Never declare `scrollbar-width`/`scrollbar-color`
  // here: Chromium drops the whole WebKit skin on that element. The inner
  // reasoning body gets a lighter 4px bar; the outer step group a steadier 6px
  // one, so the two remain visually distinct.
  const REASONING_LEVELS = ["compact", "medium", "tall"] as const;
  const REASONING_HEIGHT: Record<string, number> = { compact: 240, medium: 360, tall: 520 };
  blocks.push(
    rule(
      `html:is(${REASONING_LEVELS.map((level) => `[${ATTR.reasoningScroll}="${level}"]`).join(", ")}) ${REASONING_BODY}`,
      [
        "  overflow-y: auto;",
        "  overscroll-behavior-y: auto;",
        "  padding-right: 8px;",
        "  --dsh-scrollbar-width: 4px;",
        "  --dsh-scrollbar-thumb-border: 0px;",
        "  --dsh-scrollbar-track-margin: 4px;",
        "  --dsh-scrollbar-thumb: color-mix(in srgb, var(--dsh-rs-accent) 28%, var(--dsw-alias-scrollbar-bg-l2));",
        "  --dsh-scrollbar-thumb-hover: color-mix(in srgb, var(--dsh-rs-accent) 55%, var(--dsw-alias-scrollbar-hover-l2));",
      ].join("\n"),
    ),
  );
  for (const level of REASONING_LEVELS) {
    blocks.push(
      rule(
        `html[${ATTR.reasoningScroll}="${level}"] ${REASONING_BODY}`,
        `  max-height: ${REASONING_HEIGHT[level]}px;`,
      ),
    );
  }

  // The outer step group scrolls on its own; keep its bar clear of the inner
  // one with a small padding gap.
  blocks.push(
    rule(
      PROCESS_GROUP_BODY,
      [
        "  --dsh-scrollbar-width: 6px;",
        "  --dsh-scrollbar-thumb-border: 1px;",
        "  --dsh-scrollbar-track-margin: 6px;",
        "  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);",
        "  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);",
        "  padding-right: 4px;",
      ].join("\n"),
    ),
  );

  // ── Composer height ────────────────────────────────────────────────────
  // The official maximum is declared on the composer seat itself, not on
  // <body>, so it must be overridden at higher specificity. `default` emits
  // nothing and keeps the official 336px (14 lines × 24px).
  const COMPOSER_HEIGHT: Record<string, number> = { compact: 144, medium: 240, tall: 480 };
  for (const [level, height] of Object.entries(COMPOSER_HEIGHT)) {
    blocks.push(
      rule(
        `html[${ATTR.composerHeight}="${level}"] ${COMPOSER_SEAT}`,
        `  --dsh-composer-text-max-height: ${height}px;`,
      ),
    );
  }

  return blocks.join("\n\n");
}

export function buildUiCss(): string {
  const blocks: string[] = [];

  blocks.push(
    rule(
      `.${CLASS.page}`,
      [
        "  display: flex;",
        "  flex-direction: column;",
        "  width: 100%;",
        "  min-width: 0;",
        "  font-family: var(--dsw-font-family);",
        "  color: var(--dsw-alias-label-primary);",
      ].join("\n"),
    ),
    rule(`.${CLASS.head}`, "  display: flex;\n  align-items: flex-start;\n  gap: 12px;\n  margin: 0 0 4px;"),
    rule(
      `.${CLASS.lead}`,
      "  flex: 1;\n  margin: 0;\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-tertiary);",
    ),
    // A quiet ghost button: it is a recovery action, not the page's purpose.
    rule(
      `.${CLASS.reset}`,
      [
        "  appearance: none;",
        "  flex: none;",
        "  margin: 0;",
        "  padding: 4px 10px;",
        "  border: .5px solid var(--dsw-alias-border-l2);",
        "  border-radius: var(--dsw-radius-sm);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-secondary);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  white-space: nowrap;",
        "  cursor: pointer;",
        "  transition: background .15s, color .15s, border-color .15s;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.reset}:hover:not(:disabled)`,
      [
        "  background: var(--dsw-alias-interactive-bg-hover);",
        "  border-color: var(--dsw-alias-border-l3);",
        "  color: var(--dsw-alias-label-primary);",
      ].join("\n"),
    ),
    rule(`.${CLASS.reset}:disabled`, "  opacity: .5;\n  cursor: default;"),
    rule(`.${CLASS.section}`, "  display: flex;\n  flex-direction: column;\n  min-width: 0;"),
    rule(
      `.${CLASS.sectionTitle}`,
      [
        "  margin: 10px 0 0;",
        "  padding: 0 0 2px;",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  font-weight: 600;",
        "  letter-spacing: .01em;",
        "  color: var(--dsw-alias-label-secondary);",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.group}`,
      [
        "  display: flex;",
        "  align-items: center;",
        "  flex-wrap: wrap;",
        "  gap: 8px;",
        "  padding: 14px 0;",
        "  border-bottom: .5px solid var(--dsw-alias-border-l2);",
        "  min-width: 0;",
      ].join("\n"),
    ),
    rule(`.${CLASS.group}:last-child`, "  border-bottom: 0;"),
    rule(
      `.${CLASS.groupText}`,
      "  display: flex;\n  flex-direction: column;\n  flex: 1 1 200px;\n  gap: 4px;\n  min-width: 0;\n  padding-right: 16px;",
    ),
    rule(`.${CLASS.title}`, "  font-size: 14px;\n  line-height: 22px;\n  font-weight: 400;"),
    rule(
      `.${CLASS.desc}`,
      "  font-size: 12px;\n  line-height: 18px;\n  font-weight: 400;\n  color: var(--dsw-alias-label-tertiary);",
    ),
    rule(`.${CLASS.control}`, "  display: inline-flex;\n  flex: none;"),
    rule(
      `.${CLASS.seg}`,
      [
        "  display: flex;",
        "  flex-wrap: wrap;",
        "  justify-content: flex-end;",
        "  gap: 4px;",
        "  padding: 2px;",
        "  border-radius: var(--dsw-radius-md);",
        "  background: var(--dsw-alias-bg-module-platform);",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.segBtn}`,
      [
        "  display: inline-flex;",
        "  align-items: center;",
        "  gap: 5px;",
        "  appearance: none;",
        "  box-sizing: border-box;",
        "  padding: 4px 10px;",
        "  border-radius: var(--dsw-radius-xs);",
        "  border: 0;",
        "  background: transparent;",
        "  cursor: pointer;",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  color: var(--dsw-alias-label-secondary);",
        "  white-space: nowrap;",
        "  transition: background .15s, color .15s;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.segBtn}:hover:not(:disabled)`,
      "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);",
    ),
    rule(`.${CLASS.segBtn}:disabled`, "  opacity: .55;\n  cursor: not-allowed;"),
    rule(
      `.${CLASS.segBtnOn}`,
      [
        "  background: var(--dsw-alias-bg-layer-2);",
        "  color: var(--dsw-alias-label-primary);",
        "  box-shadow: inset 0 0 0 1px var(--dsw-alias-label-tertiary);",
        "  font-weight: 600;",
      ].join("\n"),
    ),
    rule(`.${CLASS.segMark}`, "  font-size: 11px;\n  line-height: 1;"),
    // 8px colour dot: a hint for the accent row, never the only cue.
    rule(
      `.${CLASS.dot}`,
      [
        "  flex: none;",
        "  width: 8px;",
        "  height: 8px;",
        "  box-sizing: border-box;",
        "  box-shadow: 0 0 0 1px var(--dsw-alias-border-l4);",
        "  border-radius: 50%;",
      ].join("\n"),
    ),
    // Focus ring on every interactive control, including the ghost button.
    rule(
      `.${CLASS.segBtn}:focus-visible,\n.${CLASS.switch}:focus-visible,\n.${CLASS.reset}:focus-visible`,
      "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 2px;",
    ),
    // Boolean control: track + knob is the affordance; the on/off word beside
    // it is the non-colour cue, and role="switch" carries the state for AT.
    rule(
      `.${CLASS.switch}`,
      [
        "  appearance: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  gap: 8px;",
        "  padding: 2px;",
        "  border: 0;",
        "  background: transparent;",
        "  cursor: pointer;",
        "  font: inherit;",
        "  color: var(--dsw-alias-label-secondary);",
      ].join("\n"),
    ),
    rule(`.${CLASS.switch}:disabled`, "  opacity: .55;\n  cursor: not-allowed;"),
    rule(
      `.${CLASS.switchTrack}`,
      [
        "  position: relative;",
        "  width: 34px;",
        "  height: 20px;",
        "  border-radius: 999px;",
        "  border: 1px solid var(--dsw-alias-border-l3);",
        "  background: var(--dsw-alias-bg-module-platform);",
        "  transition: background .15s, border-color .15s;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.switchKnob}`,
      [
        "  position: absolute;",
        "  top: 2px;",
        "  left: 2px;",
        "  width: 14px;",
        "  height: 14px;",
        "  border-radius: 50%;",
        "  background: var(--dsw-alias-label-secondary);",
        "  transition: left .15s, background .15s;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.switchOn} .${CLASS.switchTrack}`,
      "  background: var(--dsw-alias-state-business-tertiary);\n  border-color: var(--dsw-alias-state-business-primary);",
    ),
    rule(
      `.${CLASS.switchOn} .${CLASS.switchKnob}`,
      "  left: 16px;\n  background: var(--dsw-alias-state-business-primary);",
    ),
    rule(`.${CLASS.switchText}`, "  font-size: 12px;\n  line-height: 18px;\n  min-width: 2em;\n  text-align: left;"),
    // Loading / read-only / failure notice. An icon plus words, never colour alone.
    rule(
      `.${CLASS.notice}`,
      [
        "  display: flex;",
        "  gap: 6px;",
        "  align-items: baseline;",
        "  margin: 6px 0 10px;",
        "  padding: 8px 10px;",
        "  border-left: 2px solid var(--dsw-alias-label-tertiary);",
        "  background: var(--dsw-alias-bg-module-platform);",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  color: var(--dsw-alias-label-secondary);",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.notice}::before`,
      [
        "  content: 'i';",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  flex: none;",
        "  width: 14px;",
        "  height: 14px;",
        "  border-radius: 50%;",
        "  border: 1px solid currentColor;",
        "  font-size: 10px;",
        "  font-weight: 600;",
      ].join("\n"),
    ),
    // Inline read-only model indicator in the official input-bar position. It
    // copies the official ModelSelect's typography exactly: transparent, no
    // border, 13/20 secondary ink, no chevron and no pointer cursor.
    rule(
      `.${CLASS.subagentBadge}`,
      [
        "  display: inline-flex;",
        "  align-items: center;",
        "  box-sizing: border-box;",
        "  height: 28px;",
        "  padding: 0 8px;",
        "  max-width: 360px;",
        "  min-width: 0;",
        "  border: none;",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-secondary);",
        "  font-family: var(--dsw-font-family);",
        "  font-size: 13px;",
        "  line-height: 20px;",
        "  font-weight: 400;",
        "  cursor: default;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.subagentText}`,
      "  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;",
    ),
    rule(`.${CLASS.subagentEffort}`, "  flex: none;\n  margin-left: 4px;\n  color: var(--dsw-alias-label-caption);"),
    // Model row inside the official subagent HoverCard. Sizes and the token
    // follow PanelDetails.module.css, so the row reads as one of the card's own
    // lines rather than as a widget.
    rule(
      `.${CLASS.hoverModel}`,
      [
        "  display: flex;",
        "  gap: 4px;",
        "  min-width: 0;",
        "  color: var(--dsw-alias-hovercard-label-secondary);",
        "  font-size: 12px;",
        "  line-height: 16px;",
        "  overflow-wrap: anywhere;",
      ].join("\n"),
    ),
    rule(`.${CLASS.hoverModelLabel}`, "  flex: none;"),
    rule(
      `.${CLASS.hoverModelValue}`,
      [
        "  min-width: 0;",
        "  font-family: var(--ds-font-family-code);",
        "  font-size: 11px;",
        "  overflow-wrap: anywhere;",
      ].join("\n"),
    ),
    // Live preview card. It renders with the real tokens, so it needs no state
    // of its own; the Markdown rules inside it come from buildSurfaceCss().
    rule(
      `.${CLASS.preview}`,
      [
        "  margin: 6px 0 14px;",
        "  padding: 14px 16px;",
        "  border: .5px solid var(--dsw-alias-border-l2);",
        "  border-radius: var(--dsw-radius-md);",
        "  background: var(--dsw-alias-bg-base);",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.previewLabel}`,
      [
        "  font-size: 11px;",
        "  line-height: 16px;",
        "  letter-spacing: .02em;",
        "  text-transform: uppercase;",
        "  color: var(--dsw-alias-label-caption);",
        "  margin-bottom: 6px;",
      ].join("\n"),
    ),
    rule(`.${CLASS.previewBody}`, "  font: var(--dsw-font-markdown-base);\n  color: var(--dsw-alias-label-primary);"),
    rule(`.${CLASS.previewBody} h3`, "  font-size: 1.15em;\n  line-height: 1.35;\n  margin: 0 0 8px;"),
    rule(`.${CLASS.previewBody} p`, "  margin: 8px 0 0;"),
    rule(
      `.${CLASS.previewLink}`,
      "  color: var(--dsw-alias-link);\n  text-decoration: underline;\n  text-underline-offset: 2px;",
    ),
    rule(
      `.${CLASS.previewBody} blockquote`,
      [
        "  margin: 10px 0 0;",
        "  padding: 6px 10px 6px 12px;",
        "  border-left: 2px solid var(--dsh-rs-divider);",
        "  border-radius: var(--dsw-radius-xs);",
        "  background: var(--dsw-alias-bg-module-platform);",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.previewBody} :not(pre) > code`,
      [
        "  font-family: var(--ds-font-family-code);",
        "  font-size: .875em;",
        "  background: var(--dsw-alias-markdown-inline-code);",
        "  border-radius: var(--dsw-radius-xs);",
        "  padding: 0 5px;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.previewBody} pre`,
      [
        "  margin: 10px 0 0;",
        "  padding: 10px 12px;",
        "  overflow: auto;",
        "  background: var(--dsw-alias-markdown-code-block);",
        "  border-radius: var(--dsw-radius-sm);",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.previewBody} pre code`,
      "  font-family: var(--ds-font-family-code);\n  font-size: .875em;\n  background: transparent;\n  border: 0;\n  padding: 0;",
    ),
    rule(`.${CLASS.previewBody} pre code .line`, "  display: block;"),
    rule(
      `.${CLASS.previewBody} .md-code-block-banner`,
      "  padding: 0 10px;\n  min-height: 22px;\n  font-size: 11px;\n  line-height: 22px;",
    ),
    rule(
      `.${CLASS.previewBody} table`,
      "  width: 100%;\n  border-collapse: collapse;\n  margin: 10px 0 0;\n  font-size: .95em;",
    ),
    rule(
      `.${CLASS.previewBody} :is(th,td)`,
      "  text-align: left;\n  padding: 5px 8px;\n  border-bottom: 1px solid var(--dsh-rs-divider);",
    ),
    rule(
      `.${CLASS.previewBody} th`,
      "  background: var(--dsw-alias-bg-module-platform);\n  border-bottom-color: var(--dsh-rs-divider);\n  font-weight: 600;",
    ),
  );

  // Syntax-preview spans. Class-based rather than inline styles so the preview
  // markup stays declarative and the palette is defined in one place.
  const PREVIEW_TOKENS: Record<string, string> = {
    "rs-tok-keyword": "--shiki-token-keyword",
    "rs-tok-string": "--shiki-token-string",
    "rs-tok-fn": "--shiki-token-function",
    "rs-tok-comment": "--shiki-token-comment",
    "rs-tok-num": "--shiki-token-constant",
    "rs-tok-punc": "--shiki-token-punctuation",
    "rs-tok-param": "--shiki-token-parameter",
  };
  for (const [className, variable] of Object.entries(PREVIEW_TOKENS)) {
    blocks.push(rule(`.${className}`, `  color: var(${variable});`));
  }

  // Accent swatches. Colours come from ACCENT_SWATCHES, so adding a family is
  // one entry in palettes.js, not a second place to forget.
  for (const [name, hex] of Object.entries(ACCENT_SWATCHES)) {
    blocks.push(rule(`.${CLASS.dot}-${name}`, `  background: ${hex};`));
  }
  // Surface swatches are namespaced: `stock` means white in light and near-black
  // in dark, so the two families cannot share a class name.
  for (const [name, hex] of Object.entries(LIGHT_SWATCHES)) {
    blocks.push(rule(`.${CLASS.dot}-light-${name}`, `  background: ${hex};`));
  }
  for (const [name, hex] of Object.entries(DARK_SWATCHES)) {
    blocks.push(rule(`.${CLASS.dot}-dark-${name}`, `  background: ${hex};`));
  }

  // ── Right-sidebar Settings & Plugins panels ─────────────────────────────
  blocks.push(
    rule(
      `.${SB_CLASS.root}`,
      [
        "  display: flex;",
        "  flex-direction: column;",
        "  width: 100%;",
        "  height: 100%;",
        "  min-width: 0;",
        "  min-height: 0;",
        "  overflow: hidden;",
        "  font-family: var(--dsw-font-family);",
        "  color: var(--dsw-alias-label-primary);",
        "  background: var(--dsw-alias-bg-base);",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.nav}`,
      [
        "  display: flex;",
        "  flex-wrap: wrap;",
        "  align-items: center;",
        "  gap: 4px;",
        "  flex: none;",
        "  padding: 8px 12px;",
        "  border-bottom: .5px solid var(--dsw-alias-border-l2);",
        "  background: var(--dsw-alias-bg-layer-1);",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.navBtn}`,
      [
        "  appearance: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  box-sizing: border-box;",
        "  padding: 4px 10px;",
        "  border: .5px solid transparent;",
        "  border-radius: var(--dsw-radius-sm);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-secondary);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  white-space: nowrap;",
        "  cursor: pointer;",
        "  transition: background .15s, color .15s, border-color .15s;",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.navBtn}:hover:not(:disabled)`,
      "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);",
    ),
    rule(
      `.${SB_CLASS.navBtnOn}`,
      [
        "  background: var(--dsw-alias-bg-module-platform);",
        "  border-color: var(--dsw-alias-border-l3);",
        "  color: var(--dsw-alias-label-primary);",
        "  font-weight: 600;",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.body}`,
      [
        "  flex: 1;",
        "  min-width: 0;",
        "  min-height: 0;",
        "  overflow-y: auto;",
        "  padding: 12px 14px;",
        "  box-sizing: border-box;",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.toolbar}`,
      [
        "  display: flex;",
        "  flex-direction: column;",
        "  gap: 8px;",
        "  flex: none;",
        "  padding: 10px 12px;",
        "  border-bottom: .5px solid var(--dsw-alias-border-l2);",
        "  background: var(--dsw-alias-bg-layer-1);",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.toolbarRow}`,
      "  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;",
    ),
    rule(
      `.${SB_CLASS.search}`,
      [
        "  flex: 1 1 140px;",
        "  min-width: 0;",
        "  height: 28px;",
        "  padding: 0 10px;",
        "  box-sizing: border-box;",
        "  border: .5px solid var(--dsw-alias-border-l2);",
        "  border-radius: var(--dsw-radius-sm);",
        "  background: var(--dsw-alias-bg-module-platform);",
        "  color: var(--dsw-alias-label-primary);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 18px;",
      ].join("\n"),
    ),
    rule(`.${SB_CLASS.search}::placeholder`, "  color: var(--dsw-alias-label-caption);"),
    rule(
      `.${SB_CLASS.filterGroup}`,
      [
        "  display: inline-flex;",
        "  align-items: center;",
        "  gap: 2px;",
        "  padding: 2px;",
        "  border-radius: var(--dsw-radius-sm);",
        "  background: var(--dsw-alias-bg-module-platform);",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.btn}`,
      [
        "  appearance: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  gap: 4px;",
        "  box-sizing: border-box;",
        "  padding: 4px 9px;",
        "  border: .5px solid var(--dsw-alias-border-l2);",
        "  border-radius: var(--dsw-radius-sm);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-secondary);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  white-space: nowrap;",
        "  cursor: pointer;",
        "  transition: background .15s, color .15s, border-color .15s;",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.btn}:hover:not(:disabled)`,
      "  background: var(--dsw-alias-interactive-bg-hover);\n  border-color: var(--dsw-alias-border-l3);\n  color: var(--dsw-alias-label-primary);",
    ),
    rule(`.${SB_CLASS.btn}:disabled`, "  opacity: .5;\n  cursor: not-allowed;"),
    rule(
      `.${SB_CLASS.btnOn}`,
      [
        "  background: var(--dsw-alias-bg-layer-2);",
        "  border-color: var(--dsw-alias-border-l3);",
        "  color: var(--dsw-alias-label-primary);",
        "  font-weight: 600;",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.btnDanger}`,
      "  border-color: var(--dsw-alias-state-error-primary, #d93025);\n  color: var(--dsw-alias-state-error-primary, #d93025);",
    ),
    rule(
      `.${SB_CLASS.navBtn}:focus-visible,\n.${SB_CLASS.btn}:focus-visible,\n.${SB_CLASS.search}:focus-visible,\n.${SB_CLASS.bannerClose}:focus-visible`,
      "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 2px;",
    ),
    rule(
      `.${SB_CLASS.banner}`,
      [
        "  display: flex;",
        "  align-items: center;",
        "  justify-content: space-between;",
        "  gap: 8px;",
        "  margin: 0 0 10px;",
        "  padding: 8px 10px;",
        "  border-left: 2px solid var(--dsw-alias-state-business-primary);",
        "  border-radius: var(--dsw-radius-xs);",
        "  background: var(--dsw-alias-bg-module-platform);",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  color: var(--dsw-alias-label-secondary);",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.bannerError}`,
      "  border-left-color: var(--dsw-alias-state-error-primary, #d93025);\n  color: var(--dsw-alias-label-primary);",
    ),
    rule(`.${SB_CLASS.bannerText}`, "  flex: 1;\n  min-width: 0;\n  overflow-wrap: anywhere;"),
    rule(
      `.${SB_CLASS.bannerClose}`,
      [
        "  appearance: none;",
        "  flex: none;",
        "  padding: 2px 6px;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-xs);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-tertiary);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(`.${SB_CLASS.list}`, "  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  min-width: 0;"),
    rule(
      `.${SB_CLASS.card}`,
      [
        "  display: flex;",
        "  flex-direction: column;",
        "  gap: 8px;",
        "  padding: 10px 12px;",
        "  border: .5px solid var(--dsw-alias-border-l2);",
        "  border-radius: var(--dsw-radius-md);",
        "  background: var(--dsw-alias-bg-layer-1);",
        "  min-width: 0;",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.cardHead}`,
      "  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 8px;\n  min-width: 0;",
    ),
    rule(`.${SB_CLASS.cardInfo}`, "  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;"),
    rule(
      `.${SB_CLASS.cardTitleRow}`,
      "  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;",
    ),
    rule(
      `.${SB_CLASS.cardTitle}`,
      "  font-size: 13px;\n  line-height: 20px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n  overflow-wrap: anywhere;",
    ),
    rule(
      `.${SB_CLASS.cardMeta}`,
      "  font-family: var(--ds-font-family-code);\n  font-size: 11px;\n  line-height: 16px;\n  color: var(--dsw-alias-label-tertiary);\n  overflow-wrap: anywhere;",
    ),
    rule(
      `.${SB_CLASS.cardDesc}`,
      "  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-secondary);\n  overflow-wrap: anywhere;",
    ),
    rule(
      `.${SB_CLASS.cardActions}`,
      "  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex: none;",
    ),
    rule(
      `.${SB_CLASS.badge}`,
      [
        "  display: inline-flex;",
        "  align-items: center;",
        "  padding: 1px 6px;",
        "  border-radius: 999px;",
        "  background: var(--dsw-alias-bg-module-platform);",
        "  border: .5px solid var(--dsw-alias-border-l2);",
        "  font-size: 11px;",
        "  line-height: 16px;",
        "  color: var(--dsw-alias-label-secondary);",
        "  white-space: nowrap;",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.badgeOfficial}`,
      "  border-color: var(--dsw-alias-state-business-primary);\n  color: var(--dsw-alias-state-business-primary);",
    ),
    rule(
      `.${SB_CLASS.badgeError}`,
      "  border-color: var(--dsw-alias-state-error-primary, #d93025);\n  color: var(--dsw-alias-state-error-primary, #d93025);",
    ),
    rule(
      `.${SB_CLASS.diag}`,
      [
        "  padding: 6px 8px;",
        "  border-radius: var(--dsw-radius-xs);",
        "  border-left: 2px solid var(--dsw-alias-state-error-primary, #d93025);",
        "  background: var(--dsw-alias-bg-module-platform);",
        "  font-family: var(--ds-font-family-code);",
        "  font-size: 11px;",
        "  line-height: 16px;",
        "  color: var(--dsw-alias-label-secondary);",
        "  overflow-wrap: anywhere;",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.details}`,
      [
        "  display: flex;",
        "  flex-direction: column;",
        "  gap: 8px;",
        "  padding-top: 8px;",
        "  border-top: .5px solid var(--dsw-alias-border-l2);",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.detailsTitle}`,
      "  font-size: 11px;\n  line-height: 16px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-tertiary);",
    ),
    rule(
      `.${SB_CLASS.detailsActions}`,
      "  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;",
    ),
    rule(`.${SB_CLASS.rowList}`, "  display: flex;\n  flex-direction: column;\n  gap: 6px;"),
    rule(
      `.${SB_CLASS.row}`,
      [
        "  display: flex;",
        "  align-items: center;",
        "  justify-content: space-between;",
        "  gap: 8px;",
        "  padding: 6px 8px;",
        "  border-radius: var(--dsw-radius-sm);",
        "  background: var(--dsw-alias-bg-module-platform);",
        "  min-width: 0;",
      ].join("\n"),
    ),
    rule(`.${SB_CLASS.rowInfo}`, "  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;"),
    rule(
      `.${SB_CLASS.rowName}`,
      "  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-primary);\n  overflow-wrap: anywhere;",
    ),
    rule(
      `.${SB_CLASS.rowPhase}`,
      "  font-family: var(--ds-font-family-code);\n  font-size: 11px;\n  line-height: 16px;\n  color: var(--dsw-alias-label-tertiary);",
    ),
    rule(
      `.${SB_CLASS.inlineHead}`,
      [
        "  display: flex;",
        "  align-items: center;",
        "  gap: 8px;",
        "  flex: none;",
        "  padding: 8px 12px;",
        "  border-bottom: .5px solid var(--dsw-alias-border-l2);",
        "  background: var(--dsw-alias-bg-layer-1);",
      ].join("\n"),
    ),
    rule(
      `.${SB_CLASS.inlineTitle}`,
      "  font-size: 13px;\n  line-height: 20px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;",
    ),
    rule(
      `.${SB_CLASS.empty}`,
      "  padding: 24px 12px;\n  text-align: center;\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-tertiary);",
    ),
  );

  // Narrow settings pages: the row becomes a stack, controls go full width.
  blocks.push(
    `@media (max-width: 560px) {\n${[
      rule(`.${CLASS.group}`, "    flex-direction: column;\n    align-items: stretch;\n    gap: 8px;"),
      rule(`.${CLASS.groupText}`, "    padding-right: 0;"),
      rule(`.${CLASS.control},\n  .${CLASS.seg}`, "    width: 100%;"),
      rule(`.${CLASS.seg}`, "    justify-content: flex-start;"),
      rule(`.${CLASS.switch}`, "    align-self: flex-start;"),
      rule(`.${CLASS.preview}`, "    padding: 12px;"),
    ]
      .map((block) => block.replace(/^/gm, "  "))
      .join("\n")}\n}`,
  );

  return blocks.join("\n\n");
}
