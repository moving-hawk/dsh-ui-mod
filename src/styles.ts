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
  workspaceSessionScroll: "data-rs-ws-scroll",
  workspaceGroups: "data-rs-workspace-groups",
  hideNewSession: "data-rs-hide-new-session",
  hiddenPanel: "data-rs-hidden-panel",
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
  modelLabel: "rs-model-label",
  modelProvider: "rs-model-provider",
  modelSep: "rs-model-sep",
  modelName: "rs-model-name",
  modelBadge: "rs-model-badge",
  modelMenu: "rs-model-menu",
  modelMenuName: "rs-model-menu-name",
  modelMenuProvider: "rs-model-menu-provider",
  preview: "rs-preview",
  previewLabel: "rs-previewLabel",
  previewBody: "rs-previewBody",
  previewLink: "rs-previewLink",
  directSettings: "rs-direct-settings",
  directSettingsIcon: "rs-direct-settings-icon",
  directSettingsLabel: "rs-direct-settings-label",
} as const);

/** Class names for the right-sidebar Settings panel. */
export const SB_CLASS = Object.freeze({
  root: "rs-sb-root",
  nav: "rs-sb-nav",
  navBtn: "rs-sb-navBtn",
  navBtnOn: "rs-sb-navBtnOn",
  body: "rs-sb-body",
  empty: "rs-sb-empty",
} as const);

/** Class names for the left-sidebar workspace group controller. */
export const WG_CLASS = Object.freeze({
  header: "rs-wsg-header",
  arrow: "rs-wsg-arrow",
  name: "rs-wsg-name",
  count: "rs-wsg-count",
  actions: "rs-wsg-actions",
  iconBtn: "rs-wsg-iconBtn",
  assign: "rs-wsg-assign",
  popover: "rs-wsg-popover",
  popoverHead: "rs-wsg-popoverHead",
  item: "rs-wsg-item",
  itemOn: "rs-wsg-itemOn",
  primary: "rs-wsg-primary",
  input: "rs-wsg-input",
} as const);

/** Class names for the initial System prompt disclosure row. */
export const SP_CLASS = Object.freeze({
  root: "rs-sysprompt",
  toggle: "rs-sysprompt-toggle",
  leading: "rs-sysprompt-leading",
  iconIdle: "rs-sysprompt-iconIdle",
  chevronHover: "rs-sysprompt-chevronHover",
  title: "rs-sysprompt-title",
  sep: "rs-sysprompt-sep",
  chars: "rs-sysprompt-chars",
  body: "rs-sysprompt-body",
  bar: "rs-sysprompt-bar",
  copy: "rs-sysprompt-copy",
  pre: "rs-sysprompt-pre",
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

  // ── Workspace session left-side scroll ──────────────────────────────────
  // Replaces the collapsed overflow button under each workspace group with a
  // local left-gutter scrollbar rail (mounted by `workspace-scroll.ts` when a
  // workspace has > 8 direct sessions) and a sticky workspace header. Direct
  // session rows yield `16px` via `margin-inline-start` (plus `4px`
  // `padding-inline-start`), so `.sessionRow` starts at `+16px` and with its
  // 3px transparent border (`background-clip: padding-box`) the visible
  // hover/selected bubble starts at `+19px`, the 16px leading `.slot` sits at
  // `+23..+39px` (dot center `+31px`), and the session title starts at
  // `+45px`. The rail spans `+4..+18px`
  // (`left: calc(var(--dsh-workspace-indent, 0px) + 4px); width: 14px`), ending
  // 1px before the `+19px` visible bubble. Inside the rail, the visual bar is
  // `2..3px` wide: at rest `left: 9px; width: 2px` (absolute `+13..+15px`,
  // aligned straight down from the folder icon's left edge), widening to
  // `left: 8.5px; width: 3px` on hover/proximity/drag (absolute `+12.5..+15.5px`,
  // leaving `8.5px` left and `2.5px` right grab margin inside the 14px rail and
  // a crisp `3.5px` visual gap before the `+19px` bubble). A 44px left gutter
  // band (`+0..+44px`, `workspace-scroll.ts`) wakes the rail and channels the
  // wheel without blocking `+18..+44px` (leaving visible session bubbles,
  // leading slot and status dot clickable); `overflow-y: hidden` keeps wheel
  // events over session titles (`>= +45px`) flowing to the outer sidebar.
  const wsScope = `html[${ATTR.workspaceSessionScroll}="on"]`;
  const wsGroup = `${wsScope} [data-rs-ws-group="scrollable"]`;
  const wsRail = `${wsGroup} > .rs-ws-rail`;
  blocks.push(
    rule(
      `${wsScope} button[data-row-key^="overflow:"]:not([data-rs-ws-overflow-visible="true"])`,
      "  display: none !important;",
    ),
    rule(
      wsGroup,
      [
        "  position: relative;",
        "  overflow-x: hidden;",
        "  overflow-y: hidden;",
      ].join("\n"),
    ),
    rule(
      `${wsGroup} > [data-rs-ws-header="true"]`,
      [
        "  position: sticky;",
        "  top: 0;",
        "  z-index: 3;",
        "  display: block;",
        "  background: var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-layer-1));",
      ].join("\n"),
    ),
    rule(
      `${wsGroup} > [data-row-key^="session:"],\n${wsGroup} > :not([data-rs-ws-group]):not([role="group"]) > [data-row-key^="session:"]`,
      [
        "  margin-inline-start: calc(var(--dsh-workspace-indent, 0px) + 16px);",
        "  padding-inline-start: 4px;",
      ].join("\n"),
    ),
    rule(
      wsRail,
      [
        "  position: absolute;",
        "  left: calc(var(--dsh-workspace-indent, 0px) + 4px);",
        "  width: 14px;",
        "  margin-top: 0 !important;",
        "  z-index: 2;",
        "  box-sizing: border-box;",
        "  cursor: default;",
        "  background: transparent !important;",
      ].join("\n"),
    ),
    rule(
      `${wsRail}::before`,
      [
        '  content: "";',
        "  position: absolute;",
        "  top: 0;",
        "  bottom: 0;",
        "  left: 9px;",
        "  width: 2px;",
        "  border-radius: 999px;",
        "  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 14%, transparent);",
        "  opacity: 0;",
        "  pointer-events: none;",
        "  transition: opacity 180ms ease, width 140ms ease, left 140ms ease, background-color 140ms ease;",
      ].join("\n"),
    ),
    // Hovering anywhere inside the scrollable workspace early-reveals a soft
    // track, so users do not have to hunt for the invisible rail.
    rule(
      `${wsGroup}:hover > .rs-ws-rail::before,\n${wsGroup}:hover > .rs-ws-rail > .rs-ws-thumb`,
      "  opacity: 0.45;",
    ),
    rule(
      `${wsRail}:hover::before,\n${wsRail}[data-rs-ws-proximity="true"]::before,\n${wsRail}[data-rs-ws-active="true"]::before,\n${wsRail}[data-rs-ws-dragging="true"]::before`,
      "  opacity: 1;",
    ),
    rule(
      `${wsRail} > .rs-ws-thumb`,
      [
        "  position: absolute;",
        "  top: 0;",
        "  left: 9px;",
        "  width: 2px;",
        "  border-radius: 999px;",
        "  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 55%, transparent);",
        "  opacity: 0;",
        "  transition: opacity 180ms ease, width 140ms ease, left 140ms ease, background-color 140ms ease;",
      ].join("\n"),
    ),
    rule(
      `${wsRail}:hover > .rs-ws-thumb,\n${wsRail}[data-rs-ws-proximity="true"] > .rs-ws-thumb,\n${wsRail}[data-rs-ws-active="true"] > .rs-ws-thumb,\n${wsRail}[data-rs-ws-dragging="true"] > .rs-ws-thumb`,
      "  opacity: 1;",
    ),
    rule(
      `${wsRail}:hover::before,\n${wsRail}[data-rs-ws-proximity="true"]::before,\n${wsRail}[data-rs-ws-dragging="true"]::before,\n${wsRail}:hover > .rs-ws-thumb,\n${wsRail}[data-rs-ws-proximity="true"] > .rs-ws-thumb,\n${wsRail}[data-rs-ws-dragging="true"] > .rs-ws-thumb`,
      [
        "  left: 8.5px;",
        "  width: 3px;",
      ].join("\n"),
    ),
    rule(
      `${wsRail}:hover > .rs-ws-thumb`,
      "  cursor: grab;",
    ),
    rule(
      `${wsRail} > .rs-ws-thumb:hover`,
      "  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 80%, transparent);",
    ),
    rule(
      `${wsRail}[data-rs-ws-dragging="true"]`,
      "  cursor: grabbing;",
    ),
    rule(
      `${wsRail}[data-rs-ws-dragging="true"] > .rs-ws-thumb`,
      [
        "  cursor: grabbing;",
        "  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 80%, transparent);",
      ].join("\n"),
    ),
  );

  // ── Left-sidebar cleanup ──────────────────────────────────────────────────
  blocks.push(
    rule(
      `html[${ATTR.hideNewSession}="on"] [data-slot="sidebar"] div:has(> [data-slot="sidebar.session.action"])`,
      "  display: none !important;",
    ),
    rule(`[${ATTR.hiddenPanel}="true"]`, "  display: none !important;"),
  );

  // ── Workspace groups (left sidebar) ───────────────────────────────────────
  // Grouping is purely visual: the controller only sets `data-rs-wsg-*`
  // markers and inline `order`, so this stylesheet owns the whole look. The
  // tree becomes a flex column so `order` can reorder the official group
  // sections without wrapping or reparenting a single React node.
  const wsgScope = `html[${ATTR.workspaceGroups}="on"]`;
  const wsgTree = `${wsgScope} [role="tree"][data-rs-wsg-tree="true"]`;
  const wsgHeader = `${wsgTree} > [data-rs-wsg-header]`;
  // Any workspace row inside the tree; the controller only mounts the button on
  // top-level rows, so nested child workspaces simply never match.
  const wsgRow = `${wsgTree} [data-row-key^="workspace:"]`;
  blocks.push(
    rule(
      wsgTree,
      [
        "  display: flex;",
        "  flex-direction: column;",
        "  min-width: 0;",
      ].join("\n"),
    ),
    rule(
      wsgHeader,
      [
        "  display: flex;",
        "  align-items: center;",
        "  gap: 6px;",
        "  box-sizing: border-box;",
        "  min-height: 28px;",
        "  padding: 0 8px 0 calc(var(--dsh-sidebar-row-padding, 8px) + var(--dsh-workspace-indent, 0px));",
        "  border-radius: var(--dsw-radius-md);",
        "  color: var(--dsw-alias-label-tertiary);",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  font-weight: 600;",
        "  cursor: pointer;",
        "  user-select: none;",
        "  background: transparent;",
        "  transition: color .15s, background-color .15s;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader}:hover`,
      [
        "  color: var(--dsw-alias-label-secondary);",
        "  background: var(--dsw-alias-interactive-bg-hover);",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader}:focus-visible`,
      [
        "  outline: 2px solid var(--dsw-alias-state-business-primary);",
        "  outline-offset: -2px;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader} > .${WG_CLASS.arrow}`,
      [
        "  flex: none;",
        "  width: 0;",
        "  height: 0;",
        "  border-top: 4px solid transparent;",
        "  border-bottom: 4px solid transparent;",
        "  border-left: 5px solid currentColor;",
        "  transform: rotate(90deg);",
        "  transition: transform .15s;",
      ].join("\n"),
    ),
    rule(`${wsgHeader}[aria-expanded="false"] > .${WG_CLASS.arrow}`, "  transform: rotate(0deg);"),
    rule(
      `${wsgHeader} > .${WG_CLASS.name}`,
      [
        "  flex: 0 1 auto;",
        "  min-width: 0;",
        "  overflow: hidden;",
        "  text-overflow: ellipsis;",
        "  white-space: nowrap;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader} > .${WG_CLASS.count}`,
      [
        "  flex: none;",
        "  min-width: 16px;",
        "  padding: 0 5px;",
        "  border-radius: 999px;",
        "  background: var(--dsw-alias-bg-module-platform);",
        "  color: var(--dsw-alias-label-tertiary);",
        "  font-size: 11px;",
        "  line-height: 16px;",
        "  text-align: center;",
        "  font-variant-numeric: tabular-nums;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader} > .${WG_CLASS.actions}`,
      [
        "  display: none;",
        "  flex: none;",
        "  align-items: center;",
        "  gap: 2px;",
        "  margin-inline-start: auto;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader}:hover > .${WG_CLASS.actions},\n${wsgHeader}:focus-within > .${WG_CLASS.actions}`,
      "  display: inline-flex;",
    ),
    rule(
      `${wsgHeader} .${WG_CLASS.iconBtn}`,
      [
        "  appearance: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  width: 18px;",
        "  height: 18px;",
        "  padding: 0;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-xs);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-tertiary);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 1;",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader} .${WG_CLASS.iconBtn}:hover`,
      [
        "  color: var(--dsw-alias-label-primary);",
        "  background: var(--dsw-alias-bg-module-platform);",
      ].join("\n"),
    ),
    // The assign affordance stays invisible until the workspace row is hovered
    // or focused, matching the official row actions instead of adding chrome.
    rule(
      `${wsgRow} > .${WG_CLASS.assign}`,
      [
        "  display: none;",
        "  flex: none;",
        "  align-items: center;",
        "  justify-content: center;",
        "  width: 18px;",
        "  height: 18px;",
        "  padding: 0;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-xs);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-tertiary);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 1;",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(
      `${wsgRow}:hover > .${WG_CLASS.assign},\n${wsgRow}:focus-within > .${WG_CLASS.assign}`,
      "  display: inline-flex;",
    ),
    rule(
      `${wsgRow} > .${WG_CLASS.assign}:hover`,
      [
        "  color: var(--dsw-alias-label-primary);",
        "  background: var(--dsw-alias-bg-module-platform);",
      ].join("\n"),
    ),
    rule(`${wsgScope} [data-rs-wsg-member][data-rs-wsg-collapsed="true"]`, "  display: none !important;"),
    rule(
      `${wsgScope} [data-rs-wsg-popover="true"]`,
      [
        "  position: fixed;",
        "  z-index: 2147483000;",
        "  box-sizing: border-box;",
        "  display: flex;",
        "  flex-direction: column;",
        "  gap: 2px;",
        "  min-width: 200px;",
        "  max-width: 280px;",
        "  padding: 6px;",
        "  border: .5px solid var(--dsw-alias-border-l2);",
        "  border-radius: var(--dsw-radius-md);",
        "  background: var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-layer-1));",
        "  box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);",
        "  font-family: var(--dsw-font-family);",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  color: var(--dsw-alias-label-primary);",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.popoverHead}`,
      [
        "  padding: 4px 8px;",
        "  color: var(--dsw-alias-label-tertiary);",
        "  font-size: 11px;",
        "  overflow: hidden;",
        "  text-overflow: ellipsis;",
        "  white-space: nowrap;",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.item}`,
      [
        "  appearance: none;",
        "  padding: 5px 8px;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-xs);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-primary);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  text-align: start;",
        "  white-space: nowrap;",
        "  overflow: hidden;",
        "  text-overflow: ellipsis;",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(`.${WG_CLASS.item}:hover`, "  background: var(--dsw-alias-interactive-bg-hover);"),
    rule(`.${WG_CLASS.itemOn}`, "  color: var(--dsw-alias-state-business-primary);"),
    rule(`.${WG_CLASS.primary}`, "  font-weight: 600;"),
    rule(
      `.${WG_CLASS.input}`,
      [
        "  box-sizing: border-box;",
        "  width: 100%;",
        "  padding: 4px 8px;",
        "  border: .5px solid var(--dsw-alias-border-l2);",
        "  border-radius: var(--dsw-radius-xs);",
        "  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-base));",
        "  color: var(--dsw-alias-label-primary);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  outline: none;",
      ].join("\n"),
    ),
    rule(`.${WG_CLASS.input}:focus`, "  border-color: var(--dsw-alias-state-business-primary);"),
  );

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
    rule(`.${CLASS.control}`, "  display: inline-flex;\n  flex: none;\n  max-width: 100%;"),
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
    // Inline provider / model label contributed to `conversation.input.model.label`.
    rule(
      `.${CLASS.modelLabel}`,
      [
        "  display: inline-flex;",
        "  align-items: baseline;",
        "  min-width: 0;",
        "  max-width: 100%;",
        "  vertical-align: baseline;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.modelProvider}`,
      [
        "  color: var(--dsw-alias-label-tertiary);",
        "  font-weight: 400;",
        "  flex-shrink: 1;",
        "  min-width: 0;",
        "  overflow: hidden;",
        "  text-overflow: ellipsis;",
        "  white-space: nowrap;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.modelSep}`,
      [
        "  margin: 0 3px;",
        "  opacity: 0.55;",
        "  flex-shrink: 0;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.modelName}`,
      [
        "  min-width: 0;",
        "  flex-shrink: 1;",
        "  overflow: hidden;",
        "  text-overflow: ellipsis;",
        "  white-space: nowrap;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.modelBadge}`,
      [
        "  flex: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  padding: 0 5px;",
        "  border-radius: 999px;",
        "  border: 0.5px solid var(--dsw-alias-border-l2);",
        "  background: var(--dsw-alias-bg-module-platform);",
        "  color: var(--dsw-alias-label-secondary);",
        "  font-size: 11px;",
        "  line-height: 16px;",
        "  font-weight: 500;",
        "  white-space: nowrap;",
      ].join("\n"),
    ),
    rule(`.${CLASS.modelBadge}:first-child`, "  margin-right: 4px;"),
    rule(`.${CLASS.modelBadge}:last-child`, "  margin-left: 4px;"),
    rule(
      `.${CLASS.modelMenu}`,
      [
        "  display: inline-flex;",
        "  flex-direction: column;",
        "  align-items: flex-end;",
        "  justify-content: center;",
        "  gap: 2px;",
        "  max-width: 100%;",
        "  min-width: 0;",
        "  vertical-align: middle;",
        "  text-align: right;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.modelMenuName}`,
      [
        "  display: inline-flex;",
        "  align-items: baseline;",
        "  max-width: 100%;",
        "  min-width: 0;",
        "  font-size: 12.5px;",
        "  line-height: 16px;",
        "  color: var(--dsw-alias-label-secondary);",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.modelMenuProvider}`,
      [
        "  max-width: 100%;",
        "  min-width: 0;",
        "  overflow: hidden;",
        "  text-overflow: ellipsis;",
        "  white-space: nowrap;",
        "  font-size: 11px;",
        "  line-height: 14px;",
        "  color: var(--dsw-alias-label-caption, var(--dsw-alias-label-tertiary));",
      ].join("\n"),
    ),
    rule(
      'button:has([data-rs-model-placement="menu"])',
      [
        "  height: auto !important;",
        "  min-height: 44px;",
        "  padding-top: 6px !important;",
        "  padding-bottom: 6px !important;",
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

  // ── Right-sidebar Settings panel ────────────────────────────────────────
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
      `.${SB_CLASS.navBtn}:focus-visible`,
      "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 2px;",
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
      `.${SB_CLASS.empty}`,
      "  padding: 24px 12px;\n  text-align: center;\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-tertiary);",
    ),
  );

  // Direct settings launcher in the sidebar footer.
  blocks.push(
    rule(
      `.${CLASS.directSettings}`,
      [
        "  appearance: none;",
        "  display: flex;",
        "  align-items: center;",
        "  justify-content: flex-start;",
        "  gap: var(--dsh-sidebar-label-gap, 6px);",
        "  flex: 1;",
        "  width: 100%;",
        "  min-width: 0;",
        "  height: 36px;",
        "  margin: 0;",
        "  padding: 0 calc(var(--dsh-sidebar-row-padding, 12px) - var(--dsh-sidebar-paint-inset, 3px));",
        "  box-sizing: border-box;",
        "  border: none;",
        "  border-inline: var(--dsh-sidebar-paint-inset, 3px) solid transparent;",
        "  border-radius: var(--dsw-radius-md);",
        "  background: padding-box padding-box;",
        "  color: var(--dsw-alias-label-primary);",
        "  font: inherit;",
        "  font-size: 14px;",
        "  line-height: 22px;",
        "  text-align: left;",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.directSettings}[data-collapsed="true"]`,
      [
        "  flex: none;",
        "  justify-content: center;",
        "  gap: 0;",
        "  width: 36px;",
        "  height: 36px;",
        "  padding: 0;",
        "  border-inline: 0;",
        "  background-clip: border-box;",
      ].join("\n"),
    ),
    rule(
      `.${CLASS.directSettings}:hover`,
      "  background-color: var(--dsw-alias-interactive-bg-hover);",
    ),
    rule(
      `.${CLASS.directSettings}:focus-visible`,
      "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -2px;",
    ),
    rule(
      `.${CLASS.directSettingsIcon}`,
      "  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;",
    ),
    rule(
      `.${CLASS.directSettingsLabel}`,
      "  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;",
    ),
  );

  // ── Initial System prompt disclosure row ──────────────────────────────────
  blocks.push(
    rule(
      `.${SP_CLASS.root}`,
      [
        "  display: flex;",
        "  flex-direction: column;",
        "  width: 100%;",
        "  min-width: 0;",
        "  font-family: var(--dsw-font-family);",
      ].join("\n"),
    ),
    rule(`.${SP_CLASS.root}[data-open="true"]`, "  padding-bottom: 4px;"),
    rule(
      `.${SP_CLASS.toggle}`,
      [
        "  appearance: none;",
        "  display: flex;",
        "  align-items: center;",
        "  width: 100%;",
        "  min-width: 0;",
        "  height: calc(24px + var(--dsh-content-font-delta, 0px));",
        "  padding: 0;",
        "  border: none;",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-tertiary);",
        "  font: inherit;",
        "  font-size: var(--dsh-content-font-size-secondary, 13px);",
        "  line-height: calc(24px + var(--dsh-content-font-delta, 0px));",
        "  text-align: left;",
        "  cursor: pointer;",
        "  transition: color 100ms ease;",
      ].join("\n"),
    ),
    rule(`.${SP_CLASS.toggle}:hover`, "  color: var(--dsw-alias-label-secondary);"),
    rule(
      `.${SP_CLASS.toggle}:focus-visible`,
      [
        "  outline: 2px solid var(--dsw-alias-state-business-primary);",
        "  outline-offset: 2px;",
        "  border-radius: var(--dsw-radius-xs);",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.leading}`,
      [
        "  position: relative;",
        "  flex: none;",
        "  width: calc(16px + var(--dsh-content-font-delta, 0px));",
        "  height: calc(16px + var(--dsh-content-font-delta, 0px));",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  margin-right: 6px;",
        "  color: inherit;",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.leading} svg`,
      [
        "  width: calc(14px + var(--dsh-content-font-delta, 0px));",
        "  height: calc(14px + var(--dsh-content-font-delta, 0px));",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.iconIdle}`,
      "  display: inline-flex;\n  opacity: 1;\n  transition: opacity 100ms ease;",
    ),
    rule(
      `.${SP_CLASS.chevronHover}`,
      "  position: absolute;\n  inset: 0;\n  margin: auto;\n  opacity: 0;\n  transition: opacity 100ms ease;",
    ),
    rule(`.${SP_CLASS.toggle}:hover .${SP_CLASS.iconIdle}`, "  opacity: 0;"),
    rule(`.${SP_CLASS.toggle}:hover .${SP_CLASS.chevronHover}`, "  opacity: 1;"),
    rule(
      `.${SP_CLASS.title}`,
      [
        "  flex: none;",
        "  font-size: var(--dsh-content-font-size-secondary, 13px);",
        "  line-height: calc(24px + var(--dsh-content-font-delta, 0px));",
        "  color: inherit;",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.sep}`,
      [
        "  flex: none;",
        "  width: 2px;",
        "  height: 2px;",
        "  margin: 0 8px;",
        "  border-radius: 1px;",
        "  background: var(--dsw-alias-label-caption);",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.chars}`,
      [
        "  flex: 1 1 auto;",
        "  min-width: 0;",
        "  overflow: hidden;",
        "  text-overflow: ellipsis;",
        "  white-space: nowrap;",
        "  font-size: var(--dsh-content-font-size-secondary, 13px);",
        "  line-height: calc(24px + var(--dsh-content-font-delta, 0px));",
        "  color: var(--dsw-alias-label-caption);",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.body}`,
      [
        "  box-sizing: border-box;",
        "  width: calc(100% - 22px - var(--dsh-content-font-delta, 0px));",
        "  margin: 4px 0 0 calc(22px + var(--dsh-content-font-delta, 0px));",
        "  padding: 8px 10px 10px 12px;",
        "  border: 0.5px solid var(--dsw-alias-border-l2);",
        "  border-radius: var(--dsw-radius-md);",
        "  background: var(--dsw-alias-markdown-code-block);",
        "  color: var(--dsw-alias-label-secondary);",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.bar}`,
      [
        "  display: flex;",
        "  align-items: center;",
        "  justify-content: flex-end;",
        "  margin-bottom: 4px;",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.copy}`,
      [
        "  appearance: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  padding: 2px 8px;",
        "  border: 0.5px solid var(--dsw-alias-border-l3);",
        "  border-radius: var(--dsw-radius-xs);",
        "  background: var(--dsw-alias-bg-module-platform);",
        "  color: var(--dsw-alias-label-secondary);",
        "  font-family: var(--dsw-font-family);",
        "  font-size: 11px;",
        "  line-height: 16px;",
        "  cursor: pointer;",
        "  transition: background 120ms ease, color 120ms ease, border-color 120ms ease;",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.copy}:hover`,
      "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);",
    ),
    rule(
      `.${SP_CLASS.copy}:focus-visible`,
      "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 2px;",
    ),
    rule(
      `.${SP_CLASS.pre}`,
      [
        "  margin: 0;",
        "  padding: 0 6px 0 0;",
        "  max-height: 280px;",
        "  overflow-y: auto;",
        "  overscroll-behavior-y: auto;",
        "  white-space: pre-wrap;",
        "  word-break: break-word;",
        "  font: 400 11.5px/17px var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);",
        "  color: var(--dsw-alias-label-secondary);",
        "  --dsh-scrollbar-width: 4px;",
        "  --dsh-scrollbar-thumb-border: 0px;",
        "  --dsh-scrollbar-track-margin: 4px;",
        "  --dsh-scrollbar-thumb: color-mix(in srgb, var(--dsh-rs-accent) 28%, var(--dsw-alias-scrollbar-bg-l2));",
        "  --dsh-scrollbar-thumb-hover: color-mix(in srgb, var(--dsh-rs-accent) 55%, var(--dsw-alias-scrollbar-hover-l2));",
      ].join("\n"),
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
