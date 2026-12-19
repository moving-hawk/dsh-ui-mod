/**
 * The two stylesheets this plugin owns.
 *
 * `buildSurfaceCss()` is the half that cannot be expressed as tokens: the
 * shipped Markdown sheet hardcodes `strong { font-weight: 600 }`, headings
 * inherit the body ink token, and stripes/borders/`::marker` have no token at
 * all. Those rules are scoped to the Markdown container and switched by
 * `<html data-ui-mod-*>` attributes, so disabling the plugin simply removes them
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
import { ACCENT_IDS } from "./schema.ts";

/** `<html>` attributes that switch the rule-driven layers on. */
export const ATTR = Object.freeze({
  reasoningScroll: "data-ui-mod-reasoning-scroll",
  composerHeight: "data-ui-mod-composer-height",
  workspaceGroups: "data-ui-mod-workspace-groups",
  hideNewSession: "data-ui-mod-hide-new-session",
  sidebarNavBottom: "data-ui-mod-sidebar-nav-bottom",
  hiddenPanel: "data-ui-mod-hidden-panel",
  hiddenWorkspace: "data-ui-mod-hidden-workspace",
  hiddenWorkspaceCluster: "data-ui-mod-workspace-hide-cluster",
} as const);

/**
 * Markdown containers this plugin may style: the chat transcript and the preview.
 *
 * DSH's slot renderer wraps `conversation.chat.flow` in a
 * `[data-slot="conversation.chat.flow"]` anchor (`display: contents`) and
 * documents that anchor as the stable seam for out-of-tree styles; ui-chat's
 * own scroll code queries the same anchor. Every assistant and reasoning body
 * hangs below it, while plugin details, plan previews, question cards and the
 * document preview render Markdown elsewhere — scoping here keeps their shipped
 * typography untouched instead of restyling every `_markdown` container.
 *
 * CSS Modules in DSH's client packages are built with the `[hash]_[local]`
 * pattern, so the transcript root lands in the DOM as `SywfEa_markdown`, and
 * the compact variant appends `…_compact` as a second class
 * (`…_markdown …_compact`): the suffix form matches the body variant and the
 * mid-class form matches compact. `.ui-mod-previewBody` keeps the offline
 * preview and the Settings live preview self-styled.
 */
const CHAT_FLOW = '[data-slot="conversation.chat.flow"]';
const SCOPE = `:is(${CHAT_FLOW} [class$="_markdown"], ${CHAT_FLOW} [class*="_markdown "], .ui-mod-previewBody)`;

/**
 * The expanded reasoning scroll box.
 *
 * `[data-slot="conversation.chat.reasoning.body"]` is the slot's anchor wrapper
 * and is deliberately `display: contents`, so it can never be a scroll box:
 * `max-height`/`overflow` on it are inert. The element that actually clips is
 * the `div.thinkBody` the official row renders around the anchor — it also owns
 * the native left indent (`padding-left: 22px + font delta`), which this plugin
 * must leave untouched.
 */
const REASONING_BODY_SLOT = '[data-slot="conversation.chat.reasoning.body"]';
const REASONING_BODY = `[data-variant="think"][data-expanded] div:has(> ${REASONING_BODY_SLOT})`;
/** The official container for the whole tool-call step group. */
const PROCESS_GROUP_BODY = "[data-step-process-body]";
/** The official composer seat, where `--dsh-composer-text-max-height` lives. */
const COMPOSER_SEAT = "[data-composer-seat]";

/** The class names the Settings components render. */
export const CLASS = Object.freeze({
  page: "ui-mod-page",
  head: "ui-mod-head",
  lead: "ui-mod-lead",
  reset: "ui-mod-reset",
  section: "ui-mod-section",
  sectionTitle: "ui-mod-sectionTitle",
  group: "ui-mod-group",
  groupText: "ui-mod-groupText",
  title: "ui-mod-title",
  desc: "ui-mod-desc",
  control: "ui-mod-control",
  seg: "ui-mod-seg",
  segBtn: "ui-mod-segBtn",
  segBtnOn: "ui-mod-segBtnOn",
  segMark: "ui-mod-segMark",
  dot: "ui-mod-dot",
  switch: "ui-mod-switch",
  switchOn: "ui-mod-switchOn",
  switchTrack: "ui-mod-switchTrack",
  switchKnob: "ui-mod-switchKnob",
  switchText: "ui-mod-switchText",
  notice: "ui-mod-notice",
  hoverModel: "ui-mod-hoverModel",
  hoverModelLabel: "ui-mod-hoverModelLabel",
  hoverModelValue: "ui-mod-hoverModelValue",
  modelLabel: "ui-mod-model-label",
  modelProvider: "ui-mod-model-provider",
  modelSep: "ui-mod-model-sep",
  modelName: "ui-mod-model-name",
  modelBadge: "ui-mod-model-badge",
  modelMenu: "ui-mod-model-menu",
  modelMenuName: "ui-mod-model-menu-name",
  modelMenuProvider: "ui-mod-model-menu-provider",
  preview: "ui-mod-preview",
  previewLabel: "ui-mod-previewLabel",
  previewBody: "ui-mod-previewBody",
  previewLink: "ui-mod-previewLink",
  directSettings: "ui-mod-direct-settings",
  directSettingsIcon: "ui-mod-direct-settings-icon",
  directSettingsLabel: "ui-mod-direct-settings-label",
} as const);

/** Class names for the right-sidebar Settings panel. */
export const SB_CLASS = Object.freeze({
  root: "ui-mod-sidebar-root",
  nav: "ui-mod-sidebar-nav",
  navBtn: "ui-mod-sidebar-navBtn",
  navBtnOn: "ui-mod-sidebar-navBtnOn",
  body: "ui-mod-sidebar-body",
  empty: "ui-mod-sidebar-empty",
} as const);

/** Class names for the left-sidebar workspace group controller. */
export const WG_CLASS = Object.freeze({
  header: "ui-mod-workspace-group-header",
  arrow: "ui-mod-workspace-group-arrow",
  loader: "ui-mod-workspace-group-loader",
  name: "ui-mod-workspace-group-name",
  count: "ui-mod-workspace-group-count",
  actions: "ui-mod-workspace-group-actions",
  iconBtn: "ui-mod-workspace-group-iconBtn",
  panel: "ui-mod-workspace-group-panel",
  menu: "ui-mod-workspace-group-menu",
  card: "ui-mod-workspace-group-card",
  cardHeader: "ui-mod-workspace-group-cardHeader",
  cardTitle: "ui-mod-workspace-group-cardTitle",
  cardDeleteBtn: "ui-mod-workspace-group-cardDeleteBtn",
  dots: "ui-mod-workspace-group-dots",
  dotBtn: "ui-mod-workspace-group-dotBtn",
  dot: "ui-mod-workspace-group-dot",
  label: "ui-mod-workspace-group-label",
  item: "ui-mod-workspace-group-item",
  itemIcon: "ui-mod-workspace-group-itemIcon",
  itemDot: "ui-mod-workspace-group-itemDot",
  itemName: "ui-mod-workspace-group-itemName",
  separator: "ui-mod-workspace-group-separator",
  primary: "ui-mod-workspace-group-primary",
  actionsRow: "ui-mod-workspace-group-panelActions",
  input: "ui-mod-workspace-group-input",
  cancelBtn: "ui-mod-workspace-group-cancelBtn",
  doneBtn: "ui-mod-workspace-group-doneBtn",
} as const);

/** Class names for the workspace visibility manager's toolbar button and menu. */
export const WH_CLASS = Object.freeze({
  button: "ui-mod-workspace-hide-button",
  rowButton: "ui-mod-workspace-hide-rowButton",
  list: "ui-mod-workspace-hide-list",
  check: "ui-mod-workspace-hide-check",
} as const);

/** Class names for the initial System prompt disclosure row. */
export const SP_CLASS = Object.freeze({
  root: "ui-mod-system-prompt",
  toggle: "ui-mod-system-prompt-toggle",
  leading: "ui-mod-system-prompt-leading",
  iconIdle: "ui-mod-system-prompt-iconIdle",
  chevronHover: "ui-mod-system-prompt-chevronHover",
  title: "ui-mod-system-prompt-title",
  sep: "ui-mod-system-prompt-sep",
  chars: "ui-mod-system-prompt-chars",
  collapse: "ui-mod-system-prompt-collapse",
  collapseInner: "ui-mod-system-prompt-collapseInner",
  body: "ui-mod-system-prompt-body",
  bar: "ui-mod-system-prompt-bar",
  copy: "ui-mod-system-prompt-copy",
  pre: "ui-mod-system-prompt-pre",
} as const);

/** One CSS rule block, indented for a readable generated stylesheet. */
const rule = (selector: string, body: string): string => `${selector} {\n${body}\n}`;

/**
 * The rule-driven half of the plugin: Markdown hierarchy, emphasis, heading
 * ink, structural colour, zebra stripes, borderless code cards, reasoning-chain
 * scroll and composer height.
 */
export function buildSurfaceCss(): string {
  const blocks: string[] = [];

  // Ink and fold-motion variables, keyed off the colour scheme on <body>.
  blocks.push(
    rule(
      ":root",
      [
        `  --dsh-ui-mod-heading-ink: ${HEADING_INK_LIGHT};`,
        `  --dsh-ui-mod-strong-ink: ${STRONG_INK_LIGHT};`,
        "  --dsh-ui-mod-fold-duration: 180ms;",
        "  --dsh-ui-mod-fold-ease: cubic-bezier(0.2, 0, 0, 1);",
      ].join("\n"),
    ),
    rule(
      "body[data-ds-dark-theme]",
      `  --dsh-ui-mod-heading-ink: ${HEADING_INK_DARK};\n  --dsh-ui-mod-strong-ink: ${STRONG_INK_DARK};`,
    ),
  );

  // ── Typography and emphasis (always on) ─────────────────────────────────
  blocks.push(
    rule(`${SCOPE} :is(h1,h2,h3,h4,h5,h6)`, "  color: var(--dsh-ui-mod-heading-ink);"),
    // CJK Regular→Bold is roughly one device pixel at 14px; the darker ink is
    // the second channel that keeps emphasis visible when the face lacks 700.
    rule(`${SCOPE} strong,\n${SCOPE} b`, "  font-weight: 700;\n  color: var(--dsh-ui-mod-strong-ink);"),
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
        "  border-left-color: var(--dsh-ui-mod-accent);",
        "  border-radius: var(--dsw-radius-xs);",
        "  color: var(--dsh-ui-mod-quote-ink);",
        "  background: var(--dsh-ui-mod-accent-wash);",
      ].join("\n"),
    ),
    rule(
      `${SCOPE} table th`,
      "  background: var(--dsw-alias-bg-module-platform);\n  border-bottom-color: var(--dsh-ui-mod-accent);",
    ),
    rule(
      `${SCOPE} [data-code-block-banner]`,
      "  background: var(--dsw-alias-markdown-code-block-banner);\n  border-bottom: .5px solid var(--dsh-ui-mod-divider);",
    ),
  );

  // ── Structural colour (always on; neutral accent turns it grey) ─────────
  blocks.push(
    rule(
      `${SCOPE} :not(pre) > code`,
      "  color: var(--dsh-ui-mod-inline-ink);\n  border: 1px solid var(--dsh-ui-mod-inline-border);",
    ),
    rule(`${SCOPE} li::marker`, "  color: var(--dsh-ui-mod-accent);"),
    rule(`${SCOPE} hr`, "  background: var(--dsh-ui-mod-divider);"),
    rule(`${SCOPE} table td`, "  border-bottom-color: var(--dsh-ui-mod-divider);"),
    rule(
      `${SCOPE} [data-code-block-banner],\n${SCOPE} [data-code-block-banner] :is(span,div)`,
      "  color: var(--dsh-ui-mod-banner-ink);",
    ),
  );

  // ── Built-in reading defaults (no scattered switches) ──────────────────
  // The code card is deliberately absent here: the shipped stylesheet already
  // owns its plate, radius and (absent) outline, so the plugin adds nothing.
  blocks.push(
    rule(`${SCOPE} table tbody tr:nth-child(even)`, "  background: var(--dsh-ui-mod-stripe);"),
  );

  // ── Reasoning chain scroll ─────────────────────────────────────────────
  // The official scrollbar.css owns the `::-webkit-scrollbar*` skin and keys
  // it off custom properties. Never declare `scrollbar-width`/`scrollbar-color`
  // here: Chromium drops the whole WebKit skin on that element. The inner
  // reasoning body gets a lighter 4px bar; the outer step group a steadier 6px
  // one, so the two remain visually distinct. Only `padding-right` is touched:
  // the wrapper's `padding-left` is the official indent and must survive.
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
        "  --dsh-scrollbar-thumb: color-mix(in srgb, var(--dsh-ui-mod-accent) 28%, var(--dsw-alias-scrollbar-bg-l2));",
        "  --dsh-scrollbar-thumb-hover: color-mix(in srgb, var(--dsh-ui-mod-accent) 55%, var(--dsw-alias-scrollbar-hover-l2));",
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

  // ── Left-sidebar cleanup ──────────────────────────────────────────────────
  blocks.push(
    rule(
      `html[${ATTR.hideNewSession}="on"] [data-slot="sidebar"] div:has(> [data-slot="sidebar.session.action"])`,
      "  display: none !important;",
    ),
    rule(`[${ATTR.hiddenPanel}="true"]`, "  display: none !important;"),
  );

  // ── Bottom-pinned sidebar navigation ──────────────────────────────────────
  // Pure CSS rearrangement, no DOM moves: the official expanded sidebar puts
  // the panel list (`nav`) in grid row 2 and the workspace region in row 4 of
  // `[data-sidebar-scrollport]`. Move the workspace to row 2 (`1fr`) so it
  // fills the remaining height and scrolls inside the official list seat, and
  // pin the nav to row 4 directly above the foot area.
  const navBottomScope = `html[${ATTR.sidebarNavBottom}="on"]`;
  const navBottomSidebar = `${navBottomScope} [data-slot="sidebar"]`;
  const navBottomScrollport = `${navBottomSidebar} [data-sidebar-scrollport]:has(> nav)`;
  const navHidden = `[${ATTR.hiddenPanel}="true"]`;
  // `hiddenSidebarPanels` hid every top item: the nav has no box, so drop its
  // reserved bottom row and gap instead of leaving blank space.
  blocks.push(
    rule(
      navBottomScrollport,
      "  grid-template-rows: 8px minmax(0, 1fr) 2px max-content;",
    ),
    rule(
      `${navBottomSidebar} [data-sidebar-scrollport]:has(> nav${navHidden})`,
      "  grid-template-rows: 8px minmax(0, 1fr);",
    ),
  );

  // The workspace browser root is capped by the official `max-height: 100cqh`
  // (relative to the `container-type: size` scroll region) and is `flex: none`.
  // Its grid row is already the available height here, so let it fill that row
  // and keep the official list seat as the scroller.
  blocks.push(
    rule(
      `${navBottomScrollport} > nav:not(${navHidden})`,
      "  grid-row: 4;\n  margin: 8px 0 0;",
    ),
    rule(
      `${navBottomScrollport} > nav + div`,
      "  grid-row: 2;\n  min-height: 0;",
    ),
    rule(
      `${navBottomScrollport} > nav + div > [data-slot="sidebar.workspaces"] > :has(> [data-sidebar-workspace-header])`,
      "  flex: 1 1 0%;\n  min-height: 0;\n  height: auto;\n  max-height: none;",
    ),
  );

  // The bottom fade (a sibling of the scrollport) is absolutely positioned at
  // the scroll region's bottom and would paint over the moved nav.
  blocks.push(
    rule(
      `${navBottomSidebar} [data-sidebar-scrollport]:has(> nav:not(${navHidden})) + [class*="_scrollFade"]`,
      "  display: none;",
    ),
  );

  // Collapsed rail: `scrollArea` is a plain vertical flex column without
  // `data-sidebar-scrollport`. Excluding that attribute keeps the rule off the
  // expanded layout during the 150ms collapse transition; swapping `order`
  // puts the nav under the workspace region, still above the foot area.
  const navBottomCollapsed = `${navBottomScope} [data-sidebar-collapsed] [data-slot="sidebar"] div:has(> nav:not(${navHidden})):not([data-sidebar-scrollport])`;
  blocks.push(
    rule(
      `${navBottomCollapsed} > nav`,
      "  order: 2;\n  margin: 12px 0 0;",
    ),
    rule(
      `${navBottomCollapsed} > nav + div`,
      "  order: 1;\n  min-height: 0;",
    ),
  );

  // ── Hidden workspaces (left sidebar) ───────────────────────────────────────
  // Pure visual removal: the official row, its sessions and every observable
  // remain in the React tree. Only the top-level segment is collapsed.
  blocks.push(
    rule(`[${ATTR.hiddenWorkspace}="true"]`, "  display: none !important;"),
    // The official `.headerActions` cluster is capped at 60px: two 28px
    // buttons plus their 4px gap already fill it, so a third button would have
    // zero visible width. Widen our marked cluster only while the official
    // `headerActionsHidden` state is absent; its collapse to 0 must still win.
    rule(
      `[${ATTR.hiddenWorkspaceCluster}]:not([class*="headerActionsHidden"])`,
      "  max-width: 96px;",
    ),
    // The official toolbar button uses a hashed class; this is the fallback
    // with the same 28px geometry and token-driven hover/focus affordance.
    rule(
      `.${WH_CLASS.button}`,
      [
        "  appearance: none;",
        "  flex: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  width: 28px;",
        "  height: 28px;",
        "  padding: 0;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-sm);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-secondary);",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(`.${WH_CLASS.button} > svg`, "  display: block;\n  width: 16px;\n  height: 16px;"),
    // The collapsed rail uses the official 36px control box with 18px primary
    // ink (figma rail spec); expanded keeps the 28px header-action geometry.
    rule(
      `[data-sidebar-collapsed] .${WH_CLASS.button}`,
      [
        "  width: 36px;",
        "  height: 36px;",
        "  border-radius: var(--dsw-radius-md);",
        "  color: var(--dsw-alias-label-primary);",
      ].join("\n"),
    ),
    rule(
      `[data-sidebar-collapsed] .${WH_CLASS.button} > svg`,
      "  width: 18px;\n  height: 18px;",
    ),
    // Inline row action, geometrically identical to the official 24px row
    // icon button (negative margin keeps the 16px layout footprint).
    rule(
      `.${WH_CLASS.rowButton}`,
      [
        "  appearance: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  width: 24px;",
        "  height: 24px;",
        "  margin: -4px;",
        "  padding: 0;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-xs);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-tertiary);",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(`.${WH_CLASS.rowButton} > svg`, "  display: block;"),
    rule(`.${WH_CLASS.rowButton}:hover`, "  color: var(--dsw-alias-label-primary);"),
    rule(
      `.${WH_CLASS.rowButton}:focus-visible`,
      "  outline: 1.5px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -1px;",
    ),
    rule(
      `.${WH_CLASS.button}:hover`,
      "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);",
    ),
    rule(
      `.${WH_CLASS.button}:focus-visible`,
      "  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: -2px;",
    ),
    rule(
      `.${WH_CLASS.list}`,
      [
        "  max-height: 260px;",
        "  overflow-y: auto;",
        "  --dsh-scrollbar-width: 6px;",
        "  --dsh-scrollbar-thumb-border: 1px;",
        "  --dsh-scrollbar-track-margin: 4px;",
        "  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);",
        "  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);",
      ].join("\n"),
    ),
    rule(
      `.${WH_CLASS.check}`,
      [
        "  flex: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  width: 14px;",
        "  height: 14px;",
        "  margin-inline-start: auto;",
        "  color: var(--dsw-alias-label-primary);",
        "  font-size: 14px;",
        "  line-height: 20px;",
        "  text-align: center;",
      ].join("\n"),
    ),
  );

  // ── Workspace groups (left sidebar) ───────────────────────────────────────
  // Grouping is purely visual: the controller only sets `data-ui-mod-workspace-group-*`
  // markers and inline `order`, so this stylesheet owns the whole look. The
  // tree becomes a flex column so `order` can reorder the official group
  // sections without wrapping or reparenting a single React node.
  //
  // Hierarchy is carried by a 2.5px colour rail on the leading edge plus
  // vertical rhythm — never by an indent, so a narrow sidebar keeps its width.
  const wsgScope = `html[${ATTR.workspaceGroups}="on"]`;
  const wsgTree = `${wsgScope} [role="tree"][data-ui-mod-workspace-group-tree="true"]`;
  const wsgHeader = `${wsgTree} > [data-ui-mod-workspace-group-header]`;
  /** The hand-drawn ring only draws while the native loader is unavailable. */
  const wsgCssRing = `${wsgTree}:not([data-ui-mod-workspace-group-native-loader="true"])`;
  const wsgRail = `${wsgTree} > [data-ui-mod-workspace-group-rail]`;
  /** Any workspace row inside the tree, relative to the selected section. */
  const wsgRowDesc = `[data-row-key^="workspace:"]`;

  // The ongoing loader mirrors the official `StateDot` (`OngoingLoader`): one
  // faint full ring as the track, plus a single bright arc turning once per
  // 1.5s. Both layers are pseudo-elements on the slot the official row already
  // owns, so a collapsed group header and a collapsed workdir row spin exactly
  // like a running session row instead of inventing a second look.
  const SPIN_EDGE = "14px";
  // The official border is `edge / 12` (1.1667px), but a masked gradient ring
  // rasterises heavier than a border at the same nominal width; 1.05px measures
  // the same effective stroke as the official arc at 2x.
  const SPIN_STROKE = "1.05px";
  // The official loader insets its ring by `edge / 16` inside the 14px seat,
  // so the painted circle is 12.25px wide, not 14px.
  const SPIN_RING = `calc(${SPIN_EDGE} - 2 * calc(${SPIN_EDGE} / 16))`;
  const loaderRules = (target: string): string[] => [
    rule(`${target}::before`, [
      "  content: \"\";",
      "  position: absolute;",
      "  inset: 0;",
      "  margin: auto;",
      "  box-sizing: border-box;",
      `  width: ${SPIN_RING};`,
      `  height: ${SPIN_RING};`,
      "  border-radius: 999px;",
      "  color: var(--dsw-alias-label-tertiary);",
      `  border: ${SPIN_STROKE} solid currentColor;`,
      "  opacity: 0.25;",
      "  pointer-events: none;",
    ].join("\n")),
    rule(`${target}::after`, [
      "  content: \"\";",
      "  position: absolute;",
      "  inset: 0;",
      "  margin: auto;",
      "  box-sizing: border-box;",
      `  width: ${SPIN_RING};`,
      `  height: ${SPIN_RING};`,
      "  border-radius: 999px;",
      "  color: var(--dsw-alias-label-tertiary);",
      "  background: conic-gradient(transparent 0deg 236deg, currentColor 236deg 360deg);",
      // Longhands only: the `mask` shorthand is not parsed by every Chromium
      // the app runs on, and a rejected shorthand would drop the arc mask
      // silently. An opaque stop keeps the ring, the transparent inner stop
      // punches the hole out.
      `  -webkit-mask-image: radial-gradient(farthest-side, transparent calc(100% - ${SPIN_STROKE}), #000 calc(100% - ${SPIN_STROKE}));`,
      `  mask-image: radial-gradient(farthest-side, transparent calc(100% - ${SPIN_STROKE}), #000 calc(100% - ${SPIN_STROKE}));`,
      "  animation: dsh-ui-mod-workspace-group-spin 1.5s linear infinite;",
      "  pointer-events: none;",
    ].join("\n")),
  ];

  // Each accent reused verbatim from `palettes.ts`: the rail takes the accent
  // itself, the tint the low-alpha wash of the same accent.
  for (const id of ACCENT_IDS) {
    blocks.push(
      rule(
        `${wsgScope} [data-ui-mod-workspace-group-color="${id}"],\n${wsgScope} [data-ui-mod-workspace-group-dot="${id}"]`,
        `  --dsh-ui-mod-workspace-group-bar: var(--dsh-ui-mod-workspace-group-${id});\n  --dsh-ui-mod-workspace-group-tint: var(--dsh-ui-mod-workspace-group-${id}-wash);`,
      ),
    );
  }

  blocks.push(
    rule(
      wsgTree,
      [
        "  display: flex;",
        "  flex-direction: column;",
        "  min-width: 0;",
        // The rail elements are absolutely positioned children of the tree, so
        // the tree is their offsetParent.
        "  position: relative;",
        "  overflow-anchor: none;",
      ].join("\n"),
    ),
    // One continuous rail per group: the controller owns a single absolutely
    // positioned pill per visible group and animates `top`/`height`, so the
    // colour never stretches out of step with the official row animations.
    rule(
      wsgRail,
      [
        "  position: absolute;",
        "  left: 2px;",
        "  width: 2.5px;",
        "  border-radius: 999px;",
        "  background: var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-state-business-primary));",
        "  pointer-events: none;",
        "  z-index: 1;",
        "  transition: top var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), height var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
      ].join("\n"),
    ),
    // During a fold/expand the controller re-measures every rail each frame.
    // The transition would restart on every write and leave the pill trailing
    // the member max-height animation, so drop it for the animating tree.
    rule(
      `${wsgTree}[data-ui-mod-workspace-group-animating="true"] > [data-ui-mod-workspace-group-rail]`,
      "  transition: none;",
    ),
    rule(
      wsgHeader,
      [
        "  position: relative;",
        "  display: flex;",
        "  align-items: center;",
        "  gap: 4px;",
        "  box-sizing: border-box;",
        "  min-height: 28px;",
        "  margin: 6px 0 0;",
        "  padding: 0 6px 0 8px;",
        "  border-radius: 6px;",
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
        "  background: var(--dsh-ui-mod-workspace-group-tint, var(--dsw-alias-interactive-bg-hover));",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader}:hover > .${WG_CLASS.actions},\n${wsgHeader}:focus-within > .${WG_CLASS.actions}`,
      "  display: inline-flex;",
    ),
    rule(
      `${wsgHeader}:focus-visible`,
      [
        "  outline: 2px solid var(--dsw-alias-state-business-primary);",
        "  outline-offset: -2px;",
      ].join("\n"),
    ),
    // The chevron is a plugin-owned SVG that rotates between the two states.
    rule(
      `${wsgHeader} > .${WG_CLASS.arrow}`,
      [
        "  position: relative;",
        "  flex: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  width: 14px;",
        "  height: 14px;",
        "  color: inherit;",
        "  transform: rotate(90deg);",
        "  transition: transform var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
      ].join("\n"),
    ),
    rule(`${wsgHeader}[aria-expanded="false"] > .${WG_CLASS.arrow}`, "  transform: rotate(0deg);"),
    // Collapsed group status indicator inside the chevron slot (hidden on hover/focus-visible).
    `@keyframes dsh-ui-mod-workspace-group-spin {\n  from {\n    transform: rotate(0deg);\n  }\n  to {\n    transform: rotate(360deg);\n  }\n}`,
    rule(
      `${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow} > svg`,
      "  opacity: 0;",
    ),
    ...loaderRules(
      `${wsgCssRing} > [data-ui-mod-workspace-group-header][aria-expanded="false"][data-ui-mod-workspace-group-status="ongoing"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}`,
    ),
    rule(
      `${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="error"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after,\n${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="warning"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after,\n${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="done"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after`,
      [
        "  content: \"\";",
        "  position: absolute;",
        "  inset: 0;",
        "  margin: auto;",
        "  width: 6px;",
        "  height: 6px;",
        "  border-radius: 999px;",
        "  pointer-events: none;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="error"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after`,
      "  background: var(--dsw-alias-state-error-primary);",
    ),
    rule(
      `${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="warning"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after`,
      "  background: var(--dsw-alias-state-warn-primary);",
    ),
    rule(
      `${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="done"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after`,
      "  background: var(--dsw-alias-state-success-primary);",
    ),
    // Collapsed workdir status indicator on the official row's first icon slot
    // (no DOM injection). The solid dot parks in the folder glyph's empty
    // top-right notch; its top edge sits level with the glyph's highest pixel
    // (the icon is 16px centred in a 20px slot, so that edge is 2px down), so
    // the badge never pokes above the icon.
    rule(
      `${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status] > span:first-child`,
      "  position: relative;",
    ),
    rule(
      `${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="ongoing"]:not(:hover) > span:first-child > svg`,
      "  opacity: 0;",
    ),
    ...loaderRules(
      `${wsgCssRing} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="ongoing"]:not(:hover) > span:first-child`,
    ),
    rule(
      `${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="error"]:not(:hover) > span:first-child::after,\n${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="warning"]:not(:hover) > span:first-child::after,\n${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="done"]:not(:hover) > span:first-child::after`,
      [
        "  content: \"\";",
        "  position: absolute;",
        "  right: -1px;",
        "  top: 2px;",
        "  box-sizing: border-box;",
        "  width: 7px;",
        "  height: 7px;",
        "  border-radius: 999px;",
        "  border: 1.5px solid var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-layer-1));",
        "  pointer-events: none;",
      ].join("\n"),
    ),
    rule(
      `${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="error"]:not(:hover) > span:first-child::after`,
      "  background: var(--dsw-alias-state-error-primary);",
    ),
    rule(
      `${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="warning"]:not(:hover) > span:first-child::after`,
      "  background: var(--dsw-alias-state-warn-primary);",
    ),
    rule(
      `${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="done"]:not(:hover) > span:first-child::after`,
      "  background: var(--dsw-alias-state-success-primary);",
    ),
    // Native ongoing loader containers. One lives inside the chevron slot of a
    // collapsed header, one is absolutely positioned over a collapsed workdir
    // row's icon slot (the official row is never touched). Both hold a real
    // official `StateDot`, so their ring is the shipped component's own.
    // Only the header loader is centred by CSS inside the chevron slot. The
    // workdir overlay is sized and placed by the controller; giving it
    // `inset`/`margin: auto` here would centre it in the whole tree.
    rule(
      `.${WG_CLASS.arrow} > .${WG_CLASS.loader}`,
      [
        "  position: absolute;",
        "  inset: 0;",
        "  margin: auto;",
        "  width: 14px;",
        "  height: 14px;",
        "  display: flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  pointer-events: none;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader}:hover > .${WG_CLASS.arrow} > .${WG_CLASS.loader},\n${wsgHeader}:focus-visible > .${WG_CLASS.arrow} > .${WG_CLASS.loader}`,
      "  opacity: 0;",
    ),
    rule(
      `[data-ui-mod-workspace-group-loader]`,
      [
        "  position: absolute;",
        // No inset, no auto margins and no transition: the controller owns
        // left/top and re-measures every frame, so any CSS nudge would lag.
        "  margin: 0;",
        "  display: flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  pointer-events: none;",
        "  z-index: 1;",
      ].join("\n"),
    ),
    rule(`[data-ui-mod-workspace-group-loader][data-ui-mod-workspace-group-hidden="true"]`, "  opacity: 0;"),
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
        "  min-width: 14px;",
        "  color: var(--dsw-alias-label-tertiary);",
        "  font-size: 11px;",
        "  line-height: 16px;",
        "  font-weight: 500;",
        "  font-variant-numeric: tabular-nums;",
        "  text-align: center;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader} > .${WG_CLASS.actions}`,
      [
        "  display: none;",
        "  flex: none;",
        "  align-items: center;",
        "  gap: 12px;",
        "  margin-inline-start: auto;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader} .${WG_CLASS.iconBtn}`,
      [
        "  appearance: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  width: 24px;",
        "  height: 24px;",
        "  margin: -4px;",
        "  padding: 0;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-xs);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-tertiary);",
        "  font: inherit;",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(
      `${wsgHeader} .${WG_CLASS.iconBtn}:hover`,
      "  color: var(--dsw-alias-label-primary);",
    ),
    rule(
      `${wsgHeader} .${WG_CLASS.iconBtn}:focus-visible`,
      "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -2px;",
    ),
    rule(
      `${wsgTree} > [data-ui-mod-workspace-group-member]`,
      [
        "  transition: max-height var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
      ].join("\n"),
    ),
    rule(
      `${wsgTree} > [data-ui-mod-workspace-group-member][data-ui-mod-workspace-group-animating="true"]`,
      "  overflow: hidden;",
    ),
    rule(
      `${wsgTree} > [data-ui-mod-workspace-group-member][data-ui-mod-workspace-group-collapsed="true"]`,
      [
        "  max-height: 0;",
        "  opacity: 0;",
        "  overflow: hidden;",
        "  pointer-events: none;",
        "  margin-top: 0;",
        "  margin-bottom: 0;",
        "  padding-top: 0;",
        "  padding-bottom: 0;",
      ].join("\n"),
    ),
    rule(
      `${wsgTree} > [data-ui-mod-workspace-group-member][data-ui-mod-workspace-group-collapsed="true"]:not([data-ui-mod-workspace-group-animating="true"])`,
      "  visibility: hidden;",
    ),
    // Selected workspaces: the official soft fill plus a hairline edge, no badge.
    rule(
      `${wsgTree} > [data-ui-mod-workspace-group-selected="true"] ${wsgRowDesc}`,
      [
        "  background: var(--dsw-alias-interactive-bg-hover);",
        "  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2);",
        "  border-radius: var(--dsw-radius-sm);",
      ].join("\n"),
    ),
    // Group end: breathing room only. A hairline here would fight the rounded
    // rail and the header's rounded corners.
    rule(
      `${wsgTree} > [data-ui-mod-workspace-group-end="true"]`,
      "  margin-bottom: 6px;",
    ),
    // Drop markers follow the official `workspaceDropBefore/After` line style.
    // Markers are painted on the header (before a group) or on a member row
    // (after a group), so the marker element must be a containing block.
    rule(
      `${wsgTree} > [data-ui-mod-workspace-group-drop]`,
      "  position: relative;",
    ),
    rule(
      `${wsgTree} > [data-ui-mod-workspace-group-drop="before"]::after,\n${wsgTree} > [data-ui-mod-workspace-group-drop="after"]::after`,
      [
        "  content: \"\";",
        "  position: absolute;",
        "  z-index: 2;",
        "  inset-inline: 0;",
        "  height: 2px;",
        "  border-radius: 1px;",
        "  background: var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-state-business-primary));",
        "  pointer-events: none;",
      ].join("\n"),
    ),
    rule(`${wsgTree} > [data-ui-mod-workspace-group-drop="before"]::after`, "  top: -3px;"),
    rule(`${wsgTree} > [data-ui-mod-workspace-group-drop="after"]::after`, "  bottom: -3px;"),
    // A top-level insertion is not membership: use the default accent instead
    // of the target group's rail colour. Group-internal before/after keeps it.
    rule(
      `${wsgTree} > [data-ui-mod-workspace-group-drop][data-ui-mod-workspace-group-drop-top="true"]::after`,
      "  background: var(--dsw-alias-state-business-primary);",
    ),
    rule(
      `${wsgHeader}[data-ui-mod-workspace-group-drop="into"]`,
      [
        "  color: var(--dsw-alias-label-primary);",
        "  background: var(--dsh-ui-mod-workspace-group-tint, var(--dsw-alias-interactive-bg-hover));",
        "  box-shadow: inset 0 0 0 1px var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-state-business-primary));",
      ].join("\n"),
    ),
    // ── Floating panel: aligned with the official ViewOptionsMenu ─────────
    // Plastered across the visibility manager, group context menu and group
    // card so all three read as one DSH surface; the card keeps its own width
    // and 8px padding override below.
    rule(
      `.${WG_CLASS.panel}`,
      [
        "  position: fixed;",
        "  z-index: 2147483000;",
        "  box-sizing: border-box;",
        "  display: flex;",
        "  flex-direction: column;",
        "  gap: 0;",
        "  padding: 4px;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-lg);",
        "  background: var(--dsw-menu-surface-fill, var(--dsw-alias-bg-layer-1));",
        "  backdrop-filter: var(--dsw-menu-backdrop-filter);",
        "  box-shadow: var(--dsw-elevation-prominent);",
        "  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);",
        "  font-family: var(--dsw-font-family);",
        "  font-size: 13px;",
        "  line-height: 20px;",
        "  color: var(--dsw-alias-label-primary);",
        "  user-select: none;",
      ].join("\n"),
    ),
    rule(`.${WG_CLASS.menu}`, "  min-width: 200px;\n  max-width: 260px;"),
    // Compact dialog variant of the menu surface: same elevation/tokens, but
    // its own padding and row rhythm so the header and footer are self-contained.
    rule(`.${WG_CLASS.card}`, "  width: 248px;\n  gap: 10px;\n  padding: 12px;"),
    rule(
      `.${WG_CLASS.cardHeader}`,
      "  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;",
    ),
    rule(
      `.${WG_CLASS.cardTitle}`,
      [
        "  padding: 0;",
        "  color: var(--dsw-alias-label-primary);",
        "  font-size: 13px;",
        "  line-height: 20px;",
        "  font-weight: 500;",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.cardDeleteBtn}`,
      [
        "  appearance: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  width: 24px;",
        "  height: 24px;",
        "  margin: -4px;",
        "  padding: 0;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-sm);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-tertiary);",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.cardDeleteBtn}:hover`,
      "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-state-error-primary);",
    ),
    rule(
      `.${WG_CLASS.cardDeleteBtn}:focus-visible`,
      "  outline: 1.5px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -1px;",
    ),
    rule(
      `.${WG_CLASS.label}`,
      [
        "  padding: 3px 8px;",
        "  color: var(--dsw-alias-label-tertiary);",
        "  font-size: 11px;",
        "  line-height: 15px;",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.item}`,
      [
        "  appearance: none;",
        "  display: flex;",
        "  align-items: center;",
        "  gap: 6px;",
        "  width: 100%;",
        "  min-height: 30px;",
        "  box-sizing: border-box;",
        "  padding: 4px 8px;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-md);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-primary);",
        "  font: inherit;",
        "  font-size: 13px;",
        "  line-height: 20px;",
        "  text-align: start;",
        "  white-space: nowrap;",
        "  overflow: hidden;",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.item}:hover,\n.${WG_CLASS.item}:focus-visible`,
      "  background: var(--dsw-alias-interactive-bg-hover);\n  outline: none;",
    ),
    rule(
      `.${WG_CLASS.item}:disabled,\n.${WG_CLASS.item}[aria-disabled="true"]`,
      "  opacity: .4;\n  cursor: not-allowed;",
    ),
    rule(
      `.${WG_CLASS.itemIcon}`,
      [
        "  flex: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  width: 14px;",
        "  height: 14px;",
        "  color: var(--dsw-alias-menu-icon);",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.separator}`,
      [
        "  height: .5px;",
        "  margin: 3px 8px;",
        "  background: var(--dsw-alias-border-l2);",
      ].join("\n"),
    ),
    rule(`.${WG_CLASS.primary}`, "  font-weight: 500;"),
    rule(
      `.${WG_CLASS.itemDot}`,
      [
        "  flex: none;",
        "  width: 8px;",
        "  height: 8px;",
        "  border-radius: 999px;",
        "  background: var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-label-tertiary));",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.itemName}`,
      "  flex: 1 1 auto;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;",
    ),
    // Six 14px dots; the selected one carries a compact double ring.
    rule(
      `.${WG_CLASS.dots}`,
      "  display: flex;\n  align-items: center;\n  gap: 8px;",
    ),
    rule(
      `.${WG_CLASS.dotBtn}`,
      [
        "  appearance: none;",
        "  display: inline-flex;",
        "  align-items: center;",
        "  justify-content: center;",
        "  width: 22px;",
        "  height: 22px;",
        "  padding: 0;",
        "  border: 0;",
        "  border-radius: 999px;",
        "  background: transparent;",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.dot}`,
      [
        "  width: 14px;",
        "  height: 14px;",
        "  border-radius: 999px;",
        "  background: var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-label-tertiary));",
        "  transition: transform .12s ease;",
      ].join("\n"),
    ),
    rule(`.${WG_CLASS.dotBtn}:hover .${WG_CLASS.dot}`, "  transform: scale(1.12);"),
    rule(
      `.${WG_CLASS.dotBtn}[aria-pressed="true"] .${WG_CLASS.dot}`,
      [
        "  box-shadow: 0 0 0 2px var(--dsw-alias-bg-layer-2),",
        "    0 0 0 3.5px var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-label-tertiary));",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.dotBtn}:focus-visible`,
      "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 1px;",
    ),
    rule(
      `.${WG_CLASS.actionsRow}`,
      [
        "  display: flex;",
        "  align-items: center;",
        "  justify-content: flex-end;",
        "  gap: 8px;",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.cancelBtn}`,
      [
        "  appearance: none;",
        "  height: 28px;",
        "  padding: 0 12px;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-sm);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-secondary);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsw-alias-border-l3);",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.cancelBtn}:hover`,
      "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);",
    ),
    rule(
      `.${WG_CLASS.doneBtn}`,
      [
        "  appearance: none;",
        "  height: 28px;",
        "  padding: 0 12px;",
        "  border: 0;",
        "  border-radius: var(--dsw-radius-sm);",
        "  background: var(--dsw-alias-button-primary-fill);",
        "  color: var(--dsw-alias-label-primary-foreground);",
        "  font: inherit;",
        "  font-size: 12px;",
        "  line-height: 18px;",
        "  font-weight: 500;",
        "  cursor: pointer;",
      ].join("\n"),
    ),
    rule(`.${WG_CLASS.doneBtn}:hover`, "  background: var(--dsw-alias-button-primary-hover);"),
    rule(
      `.${WG_CLASS.input}`,
      [
        "  box-sizing: border-box;",
        "  width: 100%;",
        "  height: 32px;",
        "  padding: 0 10px;",
        "  border: 0.5px solid var(--dsw-alias-border-l4);",
        "  border-radius: var(--dsw-radius-md);",
        "  background: transparent;",
        "  color: var(--dsw-alias-label-primary);",
        "  font: inherit;",
        "  font-size: 13px;",
        "  line-height: 20px;",
        "  outline: none;",
      ].join("\n"),
    ),
    rule(
      `.${WG_CLASS.input}:focus`,
      "  border-color: var(--dsw-alias-state-business-primary);",
    ),
    rule(`.${WG_CLASS.input}::placeholder`, "  color: var(--dsw-alias-label-tertiary);"),
  );

  blocks.push(
    [
      "@media (prefers-reduced-motion: reduce) {",
      `  ${rule(":root", "    --dsh-ui-mod-fold-duration: 0ms;")}`,
      `  ${rule(
        `${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="ongoing"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after,\n  ${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="ongoing"]:not(:hover) > span:first-child::after`,
        "    animation: none;",
      )}`,
      "}",
    ].join("\n"),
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
    // Model row in the details body of the official subagent activity HoverCard.
    // The card uses `surface="theme"`, so sizes and the label token follow
    // PanelDetails.module.css (`.line`): the row reads as one of the card's own
    // lines rather than as a widget.
    rule(
      `.${CLASS.hoverModel}`,
      [
        "  display: flex;",
        "  gap: 4px;",
        "  min-width: 0;",
        "  color: var(--dsw-alias-label-secondary);",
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
      'button:has([data-ui-mod-model-placement="menu"])',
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
        "  border-left: 2px solid var(--dsh-ui-mod-divider);",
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
      "  text-align: left;\n  padding: 5px 8px;\n  border-bottom: 1px solid var(--dsh-ui-mod-divider);",
    ),
    rule(
      `.${CLASS.previewBody} th`,
      "  background: var(--dsw-alias-bg-module-platform);\n  border-bottom-color: var(--dsh-ui-mod-divider);\n  font-weight: 600;",
    ),
  );

  // Syntax-preview spans. Class-based rather than inline styles so the preview
  // markup stays declarative and the palette is defined in one place.
  const PREVIEW_TOKENS: Record<string, string> = {
    "ui-mod-tok-keyword": "--shiki-token-keyword",
    "ui-mod-tok-string": "--shiki-token-string",
    "ui-mod-tok-fn": "--shiki-token-function",
    "ui-mod-tok-comment": "--shiki-token-comment",
    "ui-mod-tok-num": "--shiki-token-constant",
    "ui-mod-tok-punc": "--shiki-token-punctuation",
    "ui-mod-tok-param": "--shiki-token-parameter",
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
        "  transition: color var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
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
      "  display: inline-flex;\n  opacity: 1;\n  transition: opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
    ),
    rule(
      `.${SP_CLASS.chevronHover}`,
      [
        "  position: absolute;",
        "  inset: 0;",
        "  margin: auto;",
        "  opacity: 0;",
        "  transform: rotate(0deg);",
        "  transition: opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), transform var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.toggle}:hover .${SP_CLASS.iconIdle},\n.${SP_CLASS.root}[data-open="true"] .${SP_CLASS.iconIdle}`,
      "  opacity: 0;",
    ),
    rule(
      `.${SP_CLASS.toggle}:hover .${SP_CLASS.chevronHover},\n.${SP_CLASS.root}[data-open="true"] .${SP_CLASS.chevronHover}`,
      "  opacity: 1;",
    ),
    rule(
      `.${SP_CLASS.root}[data-open="true"] .${SP_CLASS.chevronHover}`,
      "  transform: rotate(180deg);",
    ),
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
      `.${SP_CLASS.collapse}`,
      [
        "  display: grid;",
        "  grid-template-rows: 0fr;",
        "  opacity: 0;",
        "  visibility: hidden;",
        "  transition: grid-template-rows var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), visibility 0ms linear var(--dsh-ui-mod-fold-duration, 180ms);",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.root}[data-open="true"] > .${SP_CLASS.collapse}`,
      [
        "  grid-template-rows: 1fr;",
        "  opacity: 1;",
        "  visibility: visible;",
        "  transition: grid-template-rows var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), visibility 0ms linear 0ms;",
      ].join("\n"),
    ),
    rule(
      `.${SP_CLASS.collapseInner}`,
      "  min-height: 0;\n  overflow: hidden;",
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
        "  --dsh-scrollbar-thumb: color-mix(in srgb, var(--dsh-ui-mod-accent) 28%, var(--dsw-alias-scrollbar-bg-l2));",
        "  --dsh-scrollbar-thumb-hover: color-mix(in srgb, var(--dsh-ui-mod-accent) 55%, var(--dsw-alias-scrollbar-hover-l2));",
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

  // Single delegated tooltip bubble. Mirrors the official Tooltip.module.css
  // (including the 500ms hover delay handled in `installOfficialTooltip`) with
  // no border, shadow or arrow; position/left/top are set inline per trigger.
  blocks.push(
    rule(
      "[data-ui-mod-tooltip-popup]",
      [
        "  position: fixed;",
        "  z-index: 1100;",
        "  pointer-events: none;",
        "  background: var(--dsw-alias-tooltip-bg);",
        "  color: var(--dsw-alias-tooltip-label);",
        "  font-size: 13px;",
        "  line-height: 20px;",
        "  padding: 3px 7px;",
        "  border-radius: var(--dsw-radius-sm);",
        "  white-space: pre-line;",
        "  max-width: min(50vw, calc(100vw - 24px));",
        "  overflow-wrap: break-word;",
      ].join("\n"),
    ),
  );

  return blocks.join("\n\n");
}
