/**
 * Visual workspace hiding (left sidebar).
 *
 * A hidden workspace is never removed from the official data: this module only
 * marks its top-level tree segment with `data-ui-mod-hidden-workspace="true"`
 * and lets the stylesheet collapse it. Sessions, search results, status
 * aggregation and the currently open conversation are left completely alone.
 *
 * The persisted keys live in `localStorage` under
 * `dsh-ui-mod:workspace-hidden:v1`; both reads and writes are guarded so a
 * browser with storage disabled simply loses the memory of the choice.
 *
 * The controller also owns the toolbar button in the official
 * `[data-sidebar-workspace-header]` action cluster. React may rebuild that
 * header at any time, so every sync pass re-attaches the button; `dispose()`
 * reverses every DOM change this module made.
 */
import { ATTR, WG_CLASS, WH_CLASS } from "./styles.ts";
import type { Translate, WorkspaceHideItem } from "./types.ts";

export const HIDDEN_STORAGE_KEY = "dsh-ui-mod:workspace-hidden:v1";
/** Group-controller attributes the segment discovery must skip. */
export const GROUP_HEADER_ATTR = "data-ui-mod-workspace-group-header";
export const GROUP_RAIL_ATTR = "data-ui-mod-workspace-group-rail";
/** Short aliases used by the grouping controller's existing attribute names. */
export const HEADER_ATTR = GROUP_HEADER_ATTR;
export const RAIL_ATTR = GROUP_RAIL_ATTR;
export const ROW_KEY_ATTR = "data-row-key";
export const WORKSPACE_ROW_PREFIX = "workspace:";

const HIDE_TREE_SELECTOR = '[role="tree"]';
const HEADER_SELECTOR = "[data-sidebar-workspace-header]";
const HIDE_ACTION_ATTR = "data-ui-mod-workspace-hide-action";
const KEY_ATTR = "data-ui-mod-workspace-hide-key";
const BUTTON_ATTR = "data-ui-mod-workspace-hide-button";
/** Inline hide button mounted in the official `ProjectRow` action cluster. */
export const ROW_BUTTON_ATTR = "data-ui-mod-workspace-hide-row-button";
export const ROW_KEY_DATA_ATTR = "data-ui-mod-workspace-key";
const PANEL_ATTR = "data-ui-mod-workspace-hide-menu";
/** Stable element id used by `aria-controls` while the manager is open. */
const PANEL_ID = "dsh-ui-mod-workspace-hide-menu";
/** Shared, official-aligned popover geometry (12px viewport guard, 4px gap). */
export const POPOVER_EDGE_MARGIN = 12;
export const POPOVER_GAP = 4;
/** The single tooltip bubble uses the official sidebar's 500ms hover delay. */
export const TOOLTIP_DELAY_MS = 500;
export const TOOLTIP_ATTR = "data-ui-mod-tooltip";
export const TOOLTIP_POPUP_ATTR = "data-ui-mod-tooltip-popup";
const HIDE_MENU_WIDTH = 228;
const HIDE_MENU_HEIGHT = 268;

/** Structural rectangle accepted by `positionPopover` (also models a pointer). */
export interface PopoverRect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  /** Optional because a pointer-only rect has no box of its own. */
  readonly width?: number;
  readonly height?: number;
}

/**
 * Place an already-mounted, already-filled popover against an anchor rect.
 * Real measurements win; the fallbacks only cover empty/zero boxes (e.g. a
 * freshly created element or a headless DOM without layout). Alignment is
 * `end` (right edges) or `start` (left edges); both are clamped inside the
 * official 12px viewport safe area, and a panel that cannot fit below an
 * anchor flips above it when that side has room.
 * The stacking order comes from the `.ui-mod-workspace-group-panel` stylesheet
 * (or the tooltip's own rule); this helper only owns geometry.
 */
export function positionPopover(
  panel: HTMLElement,
  anchorRect: PopoverRect,
  align: "start" | "end",
  fallbackWidth = 0,
  fallbackHeight = 0,
): void {
  const measured = typeof panel.getBoundingClientRect === "function" ? panel.getBoundingClientRect() : null;
  const width = measured && typeof measured.width === "number" && measured.width > 0 ? measured.width : fallbackWidth;
  const height = measured && typeof measured.height === "number" && measured.height > 0 ? measured.height : fallbackHeight;
  const viewportWidth =
    typeof window !== "undefined" && typeof window.innerWidth === "number" ? window.innerWidth : 0;
  const viewportHeight =
    typeof window !== "undefined" && typeof window.innerHeight === "number" ? window.innerHeight : 0;
  // A DOMRect always carries right/bottom; a minimal headless DOM may expose
  // only left/top + width/height, so derive the missing edges.
  const left = typeof anchorRect.left === "number" ? anchorRect.left : 0;
  const right = typeof anchorRect.right === "number" ? anchorRect.right : left + (anchorRect.width ?? 0);
  const top = typeof anchorRect.top === "number" ? anchorRect.top : 0;
  const bottom = typeof anchorRect.bottom === "number" ? anchorRect.bottom : top + (anchorRect.height ?? 0);
  const rawX = align === "end" ? right - width : left;
  const rawY = bottom + POPOVER_GAP;
  const above = top - POPOVER_GAP - height;
  const overflowsBelow = viewportHeight > 0 && rawY + height > viewportHeight - POPOVER_EDGE_MARGIN;
  const y =
    overflowsBelow && above >= POPOVER_EDGE_MARGIN
      ? above
      : viewportHeight > 0
        ? Math.max(POPOVER_EDGE_MARGIN, Math.min(rawY, Math.max(POPOVER_EDGE_MARGIN, viewportHeight - height - POPOVER_EDGE_MARGIN)))
        : rawY;
  const x =
    viewportWidth > 0
      ? Math.max(POPOVER_EDGE_MARGIN, Math.min(rawX, Math.max(POPOVER_EDGE_MARGIN, viewportWidth - width - POPOVER_EDGE_MARGIN)))
      : rawX;
  panel.style.position = "fixed";
  panel.style.left = `${x}px`;
  panel.style.top = `${y}px`;
}

/**
 * One delegated, single-instance tooltip bubble matching the official
 * `Tooltip.module.css`: no border, no shadow, no arrow. Hover/focus targets are
 * found through `data-ui-mod-tooltip` so React may rebuild the trigger at any
 * time; pointer, click, Escape and scroll dismiss it immediately.
 */
export function installOfficialTooltip(doc: Document): () => void {
  if (
    !doc ||
    !doc.body ||
    typeof doc.body.addEventListener !== "function" ||
    typeof doc.createElement !== "function"
  ) {
    return () => {};
  }
  const body = doc.body;
  let node: HTMLElement | null = null;
  let anchor: HTMLElement | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let disposed = false;

  const clearTimer = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };
  const hide = (): void => {
    clearTimer();
    if (node) hideRemoveNode(node);
    node = null;
    anchor = null;
  };
  const place = (trigger: HTMLElement): void => {
    if (!node || disposed) return;
    const rect: { left?: number; right?: number; top?: number; bottom?: number; width?: number; height?: number } =
      typeof trigger.getBoundingClientRect === "function"
        ? trigger.getBoundingClientRect()
        : { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };
    const rectBottom = typeof rect.bottom === "number"
      ? rect.bottom
      : (typeof rect.top === "number" ? rect.top : 0) + (typeof rect.height === "number" ? rect.height : 0);
    const measured = typeof node.getBoundingClientRect === "function" ? node.getBoundingClientRect() : null;
    const width = measured && typeof measured.width === "number" && measured.width > 0 ? measured.width : 0;
    const height = measured && typeof measured.height === "number" && measured.height > 0 ? measured.height : 0;
    const end = trigger.getAttribute("data-ui-mod-tooltip-align") === "end";
    const rawX = end
      ? (rect.right ?? 0) - width
      : (rect.left ?? 0) + (rect.width ?? 0) / 2 - width / 2;
    const rawY = rectBottom + 8;
    const viewportWidth =
      typeof window !== "undefined" && typeof window.innerWidth === "number" ? window.innerWidth : 0;
    const viewportHeight =
      typeof window !== "undefined" && typeof window.innerHeight === "number" ? window.innerHeight : 0;
    const x =
      viewportWidth > 0
        ? Math.max(POPOVER_EDGE_MARGIN, Math.min(rawX, Math.max(POPOVER_EDGE_MARGIN, viewportWidth - width - POPOVER_EDGE_MARGIN)))
        : rawX;
    const y =
      viewportHeight > 0
        ? Math.max(POPOVER_EDGE_MARGIN, Math.min(rawY, Math.max(POPOVER_EDGE_MARGIN, viewportHeight - height - POPOVER_EDGE_MARGIN)))
        : rawY;
    node.style.position = "fixed";
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
  };
  const show = (trigger: HTMLElement): void => {
    if (disposed) return;
    node = doc.createElement("div");
    node.setAttribute("role", "tooltip");
    node.setAttribute(TOOLTIP_POPUP_ATTR, "true");
    node.textContent = trigger.getAttribute(TOOLTIP_ATTR) ?? "";
    body.appendChild(node);
    place(trigger);
  };
  const schedule = (trigger: HTMLElement): void => {
    if (disposed || (anchor === trigger && node !== null)) return;
    hide();
    anchor = trigger;
    timer = setTimeout(() => {
      timer = null;
      if (!disposed && anchor === trigger) {
        // A React rebuild may have dropped the trigger during the delay; a
        // detached node would otherwise render a stray bubble at (12, 12).
        if (trigger.isConnected === false) {
          hide();
          return;
        }
        show(trigger);
      }
    }, TOOLTIP_DELAY_MS);
  };
  const targetOf = (event: Event, related: boolean): HTMLElement | null =>
    hideClosestAttr(
      related
        ? ((event as MouseEvent).relatedTarget ?? null) as unknown as Node | null
        : (event.target as unknown as Node | null),
      TOOLTIP_ATTR,
    );

  const handlers: readonly [string, (event: Event) => void][] = [
    ["mouseover", (event) => {
      const target = targetOf(event, false);
      if (target) schedule(target);
    }],
    ["mouseout", (event) => {
      const left = targetOf(event, false);
      if (left && left !== targetOf(event, true)) hide();
    }],
    ["focusin", (event) => {
      const target = targetOf(event, false);
      if (target) schedule(target);
    }],
    ["focusout", (event) => {
      const left = targetOf(event, false);
      if (left && left !== targetOf(event, true)) hide();
    }],
    ["pointerdown", () => hide()],
    ["click", () => hide()],
    ["keydown", (event) => {
      if ((event as KeyboardEvent).key === "Escape") hide();
    }],
  ];
  for (const [name, handler] of handlers) body.addEventListener(name, handler, true);
  const onScroll = (): void => hide();
  if (typeof doc.addEventListener === "function") doc.addEventListener("scroll", onScroll, true);
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("scroll", onScroll, true);
  }

  return () => {
    if (disposed) return;
    disposed = true;
    hide();
    for (const [name, handler] of handlers) body.removeEventListener?.(name, handler, true);
    if (typeof doc.removeEventListener === "function") doc.removeEventListener("scroll", onScroll, true);
    if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
      window.removeEventListener("scroll", onScroll, true);
    }
  };
}

/** The shape shared with the grouping controller's slot-space bookkeeping. */
export interface SegmentLike {
  /** Direct child of `[role="tree"]` that owns one top-level workspace. */
  el: HTMLElement;
  /** Workspace key without the `workspace:` prefix. */
  key: string;
  /** The `[data-row-key^="workspace:"]` row inside the segment. */
  row: HTMLElement;
  /** Original tree position; the slot space every group is anchored in. */
  index: number;
}

export interface WorkspaceHideOptions {
  readonly t: Translate;
  /**
   * Official `workspaces.list` snapshot, or null when the service is absent.
   * It is both the prune authority and the title source; DOM row text is the
   * fallback when a title is missing.
   */
  readonly getWorkspaces?: () => readonly WorkspaceHideItem[] | null;
  readonly onLayoutChange?: () => void;
}

export interface WorkspaceHider {
  readonly hidden: ReadonlySet<string>;
  isHidden(key: string): boolean;
  hide(keys: Iterable<string>): void;
  unhide(keys: Iterable<string>): void;
  unhideAll(): void;
  subscribe(fn: () => void): () => void;
  refresh(): void;
  dispose(): void;
}

/** Strip the official row prefix so storage keys equal `workspaceId`. */
export function workspaceKeyOf(value: string): string {
  return value.startsWith(WORKSPACE_ROW_PREFIX) ? value.slice(WORKSPACE_ROW_PREFIX.length) : value;
}

function hideChildElements(el: Element): Element[] {
  if (el.children) return Array.from(el.children);
  return Array.from(el.childNodes ?? []).filter((node): node is Element => node.nodeType === 1);
}

function hideReadRowKey(el: Element): string | null {
  const value = el.getAttribute?.(ROW_KEY_ATTR);
  return typeof value === "string" ? value : null;
}

function hideCreateElement<K extends keyof HTMLElementTagNameMap>(tag: K): HTMLElementTagNameMap[K] {
  return document.createElement(tag);
}

function hideCreateSvgElement(tag: string): Element {
  if (typeof document.createElementNS === "function") {
    return document.createElementNS("http://www.w3.org/2000/svg", tag);
  }
  return document.createElement(tag as "div");
}

/**
 * Reference an official icon from the sprite ui-theme prepends to `body`.
 * No hand-drawn paths and no fill override here: the symbol carries its own
 * `currentColor` geometry.
 */
export function createSpriteIcon(glyph: string, size: number): Element {
  const svg = hideCreateSvgElement("svg");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = hideCreateSvgElement("use");
  use.setAttribute("href", `#dsw-icon-${glyph}-regular`);
  svg.appendChild(use);
  return svg;
}

function hideClearChildren(el: Element): void {
  for (const child of Array.from(el.childNodes ?? [])) el.removeChild(child);
}

function hideRemoveNode(node: Element | null): void {
  if (!node) return;
  if (typeof node.remove === "function") node.remove();
  else node.parentNode?.removeChild(node);
}

function hideSetAttr(el: Element, name: string, value: string): boolean {
  if (el.getAttribute?.(name) === value) return false;
  el.setAttribute?.(name, value);
  return true;
}

function hideRemoveAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute?.(name)) return false;
  el.removeAttribute?.(name);
  return true;
}

function hideClosestAttr(node: Node | null, attr: string): HTMLElement | null {
  let cursor: Node | null = node;
  while (cursor) {
    if (cursor.nodeType === 1) {
      const el = cursor as Element;
      if (el.hasAttribute?.(attr)) return el as HTMLElement;
    }
    cursor = cursor.parentNode;
  }
  return null;
}

function hideIsInside(node: Node, ancestor: Node): boolean {
  let cursor: Node | null = node;
  while (cursor) {
    if (cursor === ancestor) return true;
    cursor = cursor.parentNode;
  }
  return false;
}

/** Find the top-level workspace row of a tree segment, skipping nested groups. */
function findWorkspaceRow(segment: Element): HTMLElement | null {
  const own = hideReadRowKey(segment);
  if (own !== null && own.startsWith(WORKSPACE_ROW_PREFIX)) return segment as HTMLElement;
  const queue: Element[] = [segment];
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;
    for (const child of hideChildElements(current)) {
      if (child.getAttribute?.("role") === "group") continue;
      if (child.hasAttribute?.(GROUP_HEADER_ATTR)) continue;
      if (child.hasAttribute?.(GROUP_RAIL_ATTR)) continue;
      const key = hideReadRowKey(child);
      if (key === null) {
        queue.push(child);
        continue;
      }
      if (key.startsWith(WORKSPACE_ROW_PREFIX)) return child as HTMLElement;
    }
  }
  return null;
}

/** The single source of truth for top-level workspace segment discovery. */
export function collectWorkspaceSegments(tree: Element): SegmentLike[] {
  const segments: SegmentLike[] = [];
  for (const child of hideChildElements(tree)) {
    if (child.hasAttribute?.(GROUP_HEADER_ATTR)) continue;
    if (child.hasAttribute?.(GROUP_RAIL_ATTR)) continue;
    const el = child as HTMLElement;
    const row = findWorkspaceRow(el);
    if (!row) continue;
    const key = workspaceKeyOf(hideReadRowKey(row) ?? "");
    if (key === "") continue;
    segments.push({ el, key, row, index: segments.length });
  }
  return segments;
}

export function readHiddenWorkspaces(): Set<string> {
  try {
    if (typeof localStorage === "undefined") return new Set();
    const raw = localStorage.getItem(HIDDEN_STORAGE_KEY);
    if (typeof raw !== "string" || raw === "") return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const keys = new Set<string>();
    for (const entry of parsed) {
      if (typeof entry !== "string") continue;
      const key = workspaceKeyOf(entry.trim());
      if (key !== "") keys.add(key);
    }
    return keys;
  } catch {
    // Storage may be unavailable (private mode, quota): hiding still works.
    return new Set();
  }
}

export function writeHiddenWorkspaces(keys: Iterable<string>): void {
  try {
    if (typeof localStorage === "undefined") return;
    const unique = new Set<string>();
    for (const entry of keys) {
      if (typeof entry !== "string") continue;
      const key = workspaceKeyOf(entry.trim());
      if (key !== "") unique.add(key);
    }
    localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify([...unique]));
  } catch {
    // A failed write must never stop the visual state from applying.
  }
}

function clearInlineStyle(el: HTMLElement): void {
  if (!el.style) return;
  for (const name of ["position", "left", "top", "zIndex", "z-index", "width", "maxHeight", "max-height"]) {
    if (typeof el.style.removeProperty === "function") el.style.removeProperty(name);
    else delete (el.style as unknown as Record<string, unknown>)[name];
  }
}

function noopHider(): WorkspaceHider {
  const hidden = new Set<string>();
  return {
    hidden,
    isHidden: () => false,
    hide: () => {},
    unhide: () => {},
    unhideAll: () => {},
    subscribe: () => () => {},
    refresh: () => {},
    dispose: () => {},
  };
}

/**
 * Install the visibility controller. The returned handle is always usable,
 * even when the host has no DOM or `MutationObserver`.
 */
export function createWorkspaceHider(options: WorkspaceHideOptions): WorkspaceHider {
  if (
    typeof document === "undefined" ||
    typeof MutationObserver === "undefined" ||
    !document.body ||
    typeof document.body.querySelectorAll !== "function" ||
    typeof document.body.addEventListener !== "function"
  ) {
    return noopHider();
  }

  const body = document.body;
  const hidden = readHiddenWorkspaces();
  const listeners = new Set<() => void>();
  const marked = new Set<HTMLElement>();
  /** Official action clusters widened by our stylesheet; cleaned up on dispose. */
  const markedClusters = new Set<HTMLElement>();
  /** Plugin button keyed by the official header it was injected into. */
  const buttons = new Map<HTMLElement, HTMLButtonElement>();
  const buttonSlashed = new WeakMap<HTMLElement, boolean>();
  let disposed = false;
  let scheduled = false;
  let panel: HTMLElement | null = null;
  let panelAnchor: HTMLElement | null = null;
  let panelItems: readonly WorkspaceHideItem[] = [];
  let segments: readonly SegmentLike[] = [];

  const label = (key: string): string => {
    const text = options.t(key);
    return typeof text === "string" && text !== "" ? text : key;
  };

  const notify = (): void => {
    for (const listener of Array.from(listeners)) {
      try {
        listener();
      } catch (error) {
        console.error("dsh-ui-mod: workspace-hide listener failed", error);
      }
    }
  };

  function unmarkCluster(el: HTMLElement | null): void {
    if (!el || !markedClusters.has(el)) return;
    hideRemoveAttr(el, ATTR.hiddenWorkspaceCluster);
    markedClusters.delete(el);
  }

  /**
   * Mount one inline hide button per top-level workspace row, immediately
   * after the official `···` trigger and before the new-session button. The
   * official `span.rowActions` is never re-owned: we only insert our own node
   * and remove it again when the row disappears or stops being top-level.
   */
  const syncRowButtons = (topLevel: readonly SegmentLike[]): void => {
    const live = new Set<HTMLElement>();
    for (const segment of topLevel) {
      const trigger = segment.row.querySelector?.("button[data-context-menu-trigger]") as HTMLElement | null | undefined;
      if (!trigger) continue;
      // Real DOM wraps the trigger in a `display:contents` factory span; the
      // fake DOM has no wrapper. Anchor on the wrapper when present, but our
      // button always goes into the outer `span.rowActions` next to it.
      const anchor = trigger.parentElement?.hasAttribute?.("data-slot-factory")
        ? trigger.parentElement
        : trigger;
      const cluster = anchor.parentElement;
      if (!cluster) continue;
      let button = cluster.querySelector?.(`[${ROW_BUTTON_ATTR}]`) as HTMLElement | null | undefined;
      if (!button) {
        button = hideCreateElement("button");
        button.setAttribute("type", "button");
        button.setAttribute(ROW_BUTTON_ATTR, "true");
        button.className = WH_CLASS.rowButton;
        button.appendChild(createSpriteIcon("eye-off-outline", 14));
      }
      // Re-anchor on every sync: a React rebuild can move the factory wrapper
      // behind our button even when the button itself was not replaced.
      if (button.parentElement !== cluster || button.previousSibling !== anchor) {
        if (typeof cluster.insertBefore === "function") cluster.insertBefore(button, anchor.nextSibling ?? null);
        else cluster.appendChild(button);
      }
      hideSetAttr(button, ROW_KEY_DATA_ATTR, segment.key);
      hideSetAttr(button, "aria-label", label("workspaceHide.hide"));
      hideSetAttr(button, TOOLTIP_ATTR, label("workspaceHide.hide"));
      live.add(button);
    }
    if (typeof document.querySelectorAll === "function") {
      for (const node of Array.from(document.querySelectorAll<HTMLElement>(`[${ROW_BUTTON_ATTR}]`))) {
        if (!live.has(node)) hideRemoveNode(node);
      }
    }
  };

  const applyAttributes = (): void => {
    const trees =
      typeof document.querySelectorAll === "function"
        ? Array.from(document.querySelectorAll<HTMLElement>(HIDE_TREE_SELECTOR))
        : [];
    const found: SegmentLike[] = [];
    for (const tree of trees) {
      if (!tree || tree.nodeType !== 1) continue;
      found.push(...collectWorkspaceSegments(tree));
    }
    segments = found;
    syncRowButtons(found);

    // Prune against the official workspace list, never against the currently
    // rendered tree: an "only archived" or flat view legitimately omits some
    // workspaces while they still exist. Without the service, keep stale keys
    // rather than risking a false deletion.
    const service = options.getWorkspaces?.() ?? null;
    if (Array.isArray(service)) {
      const authoritative = new Set<string>();
      for (const item of service) {
        const key = workspaceKeyOf(item.key);
        if (key !== "") authoritative.add(key);
      }
      let pruned = false;
      for (const key of Array.from(hidden)) {
        if (authoritative.has(key)) continue;
        hidden.delete(key);
        pruned = true;
      }
      if (pruned) {
        writeHiddenWorkspaces(hidden);
        notify();
      }
    }

    const liveEls = new Set<HTMLElement>();
    let changed = false;
    for (const segment of found) {
      liveEls.add(segment.el);
      const next = hidden.has(segment.key) ? "true" : null;
      if (next === "true") changed = hideSetAttr(segment.el, ATTR.hiddenWorkspace, "true") || changed;
      else changed = hideRemoveAttr(segment.el, ATTR.hiddenWorkspace) || changed;
      if (next === "true") marked.add(segment.el);
    }
    for (const el of Array.from(marked)) {
      if (liveEls.has(el)) continue;
      changed = hideRemoveAttr(el, ATTR.hiddenWorkspace) || changed;
      marked.delete(el);
    }

    // A flat/session-only tree has no hideable segments, but a previously
    // hidden workspace can still be restored from an official title, so the
    // button follows the menu-item count rather than the segment count.
    const items = menuItems();
    const headers =
      items.length > 0 && typeof document.querySelectorAll === "function"
        ? Array.from(document.querySelectorAll<HTMLElement>(HEADER_SELECTOR))
        : [];
    const liveHeaders = new Set(headers);
    for (const [header, button] of Array.from(buttons.entries())) {
      if (liveHeaders.has(header) && button.parentNode !== null && hideIsInside(button, header)) continue;
      // A React rebuild may have dropped the anchored button; a menu left open
      // would otherwise float next to a node nobody can see any more.
      if (panelAnchor === button) closePanel();
      unmarkCluster(button.parentElement);
      hideRemoveNode(button);
      buttons.delete(header);
    }
    for (const header of headers) {
      let button = buttons.get(header);
      if (button && button.parentNode !== null && hideIsInside(button, header)) {
        updateButton(button);
        continue;
      }
      button = hideCreateElement("button");
      button.setAttribute("type", "button");
      button.setAttribute(BUTTON_ATTR, "true");
      button.className = WH_CLASS.button;
      button.setAttribute("aria-label", label("workspaceHide.menuLabel"));
      button.setAttribute(TOOLTIP_ATTR, label("workspaceHide.menuLabel"));
      button.setAttribute("aria-haspopup", "menu");
      if (panel !== null) button.setAttribute("aria-controls", PANEL_ID);
      button.setAttribute("aria-expanded", panel !== null && panelAnchor === button ? "true" : "false");
      button.appendChild(createSpriteIcon(hidden.size > 0 ? "eye-off-outline" : "eye-outline", 16));
      buttonSlashed.set(button, hidden.size > 0);
      const cluster = findActionCluster(header);
      // Official order: search → view options → visibility → add workspace.
      // A bare header with fewer than two actions has no "add" button to
      // precede, so it keeps the simple append fallback.
      const last = cluster.children[cluster.children.length - 1] ?? null;
      if (cluster.children.length >= 2) cluster.insertBefore(button, last);
      else cluster.appendChild(button);
      buttons.set(header, button);
    }
    if (items.length === 0 && panel !== null) closePanel();
    if (changed) options.onLayoutChange?.();
  };

  /**
   * Inject only into the official trailing action cluster; the workspace rows
   * stay untouched. The real header is `span.sectionLabel → div.searchSlot
   * (button + input) → div.headerActions`, so walking forward would drop the
   * button into the search pill. Scan direct children from the back for the
   * last node with a button and no input, then fall back to the last buttoned
   * div, then to the header itself.
   */
  const containsTag = (root: Element, tag: string): boolean => {
    const queue: Element[] = [root];
    while (queue.length > 0) {
      const current = queue.shift();
      if (!current) break;
      for (const child of hideChildElements(current)) {
        if (child.tagName === tag) return true;
        queue.push(child);
      }
    }
    return false;
  };

  const findActionCluster = (header: HTMLElement): HTMLElement => {
    const children = hideChildElements(header).filter((child) => child.tagName !== "BUTTON").reverse();
    const wanted = children.find(
      (child) => containsTag(child, "BUTTON") && !containsTag(child, "INPUT"),
    );
    const cluster = (wanted ??
      children.find((child) => child.tagName === "DIV" && containsTag(child, "BUTTON"))) as HTMLElement | undefined;
    if (!cluster) return header;
    // Only a real action cluster gets the widening marker; a bare header
    // fallback must not inherit the extra max-width.
    if (hideSetAttr(cluster, ATTR.hiddenWorkspaceCluster, "true")) {
      markedClusters.add(cluster);
    }
    return cluster;
  };

  const updateButton = (button: HTMLElement): void => {
    const slashed = hidden.size > 0;
    if (buttonSlashed.get(button) !== slashed) {
      hideClearChildren(button);
      button.appendChild(createSpriteIcon(slashed ? "eye-off-outline" : "eye-outline", 16));
      buttonSlashed.set(button, slashed);
    }
    hideSetAttr(button, "aria-expanded", panel !== null && panelAnchor === button ? "true" : "false");
    hideSetAttr(button, "aria-label", label("workspaceHide.menuLabel"));
    hideSetAttr(button, TOOLTIP_ATTR, label("workspaceHide.menuLabel"));
    if (panel !== null) hideSetAttr(button, "aria-controls", PANEL_ID);
    else hideRemoveAttr(button, "aria-controls");
  };

  const menuItems = (): readonly WorkspaceHideItem[] => {
    const service = options.getWorkspaces?.() ?? null;
    const list = Array.isArray(service) ? service : [];
    const titles = new Map<string, string>();
    for (const item of list) {
      const key = workspaceKeyOf(item.key);
      const title = typeof item.title === "string" ? item.title.trim() : "";
      if (key !== "" && title !== "" && !titles.has(key)) titles.set(key, title);
    }
    const result: WorkspaceHideItem[] = [];
    const seen = new Set<string>();
    // Top-level segments are the hideable set; their row text is the fallback
    // when the official view has no title yet.
    for (const segment of segments) {
      if (seen.has(segment.key)) continue;
      seen.add(segment.key);
      result.push({
        key: segment.key,
        title: titles.get(segment.key) ?? segment.row.textContent?.trim() ?? segment.key,
      });
    }
    // Keys hidden elsewhere (flat view, only-archived filter) remain restorable
    // from the official title. Unhidden non-segment workspaces are omitted:
    // they cannot be hidden from here, so listing them would be a dead action.
    for (const item of list) {
      const key = workspaceKeyOf(item.key);
      if (key === "" || seen.has(key) || !hidden.has(key)) continue;
      seen.add(key);
      result.push({ key, title: titles.get(key) ?? key });
    }
    return result;
  };

  const renderPanel = (): void => {
    if (!panel) return;
    hideClearChildren(panel);
    panelItems = menuItems();

    const caption = hideCreateElement("div");
    caption.className = WG_CLASS.label;
    caption.textContent = label("workspaceHide.sectionLabel");
    panel.appendChild(caption);

    const list = hideCreateElement("div");
    list.className = WH_CLASS.list;
    list.setAttribute("role", "group");
    if (panelItems.length === 0) {
      const empty = hideCreateElement("div");
      empty.className = WG_CLASS.label;
      empty.textContent = label("workspaceHide.empty");
      list.appendChild(empty);
    }
    for (const item of panelItems) {
      const visible = !hidden.has(item.key);
      const button = hideCreateElement("button");
      button.setAttribute("type", "button");
      button.setAttribute(HIDE_ACTION_ATTR, "toggle");
      button.setAttribute(KEY_ATTR, item.key);
      button.setAttribute("role", "menuitemcheckbox");
      button.setAttribute("aria-checked", visible ? "true" : "false");
      button.className = WG_CLASS.item;
      const icon = hideCreateElement("span");
      icon.className = WG_CLASS.itemIcon;
      icon.setAttribute("aria-hidden", "true");
      icon.appendChild(createSpriteIcon("folder-close", 14));
      button.appendChild(icon);
      const name = hideCreateElement("span");
      name.className = WG_CLASS.itemName;
      name.textContent = item.title || item.key;
      button.appendChild(name);
      const check = hideCreateElement("span");
      check.className = WH_CLASS.check;
      check.setAttribute("aria-hidden", "true");
      if (visible) check.appendChild(createSpriteIcon("check-outline", 14));
      button.appendChild(check);
      list.appendChild(button);
    }
    panel.appendChild(list);

    const separator = hideCreateElement("div");
    separator.className = WG_CLASS.separator;
    separator.setAttribute("aria-hidden", "true");
    panel.appendChild(separator);

    const unhideAll = hideCreateElement("button");
    unhideAll.setAttribute("type", "button");
    unhideAll.setAttribute(HIDE_ACTION_ATTR, "unhide-all");
    unhideAll.className = `${WG_CLASS.item} ${WG_CLASS.primary}`;
    const icon = hideCreateElement("span");
    icon.className = WG_CLASS.itemIcon;
    icon.setAttribute("aria-hidden", "true");
    icon.appendChild(createSpriteIcon("eye-outline", 14));
    unhideAll.appendChild(icon);
    const name = hideCreateElement("span");
    name.className = WG_CLASS.itemName;
    name.textContent = label("workspaceHide.unhideAll");
    unhideAll.appendChild(name);
    // `disabled` is a boolean attribute: disabled="false" still disables it.
    if (hidden.size === 0) unhideAll.setAttribute("disabled", "true");
    else unhideAll.removeAttribute("disabled");
    unhideAll.setAttribute("aria-disabled", hidden.size === 0 ? "true" : "false");
    panel.appendChild(unhideAll);
  };

  const closePanel = (): void => {
    if (panel !== null) {
      clearInlineStyle(panel);
      hideRemoveNode(panel);
      panel = null;
    }
    panelAnchor = null;
    panelItems = [];
    for (const button of buttons.values()) {
      hideSetAttr(button, "aria-expanded", "false");
      hideRemoveAttr(button, "aria-controls");
    }
  };

  const positionPanel = (anchor: HTMLElement): void => {
    if (!panel) return;
    const rect = anchor.getBoundingClientRect?.() ?? { top: 0, left: 0, right: 0, bottom: 0 };
    positionPopover(panel, rect, "end", HIDE_MENU_WIDTH, HIDE_MENU_HEIGHT);
  };

  const openPanel = (anchor: HTMLElement): void => {
    closePanel();
    panel = hideCreateElement("div");
    panel.setAttribute(PANEL_ATTR, "true");
    panel.setAttribute("id", PANEL_ID);
    panel.setAttribute("role", "menu");
    panel.className = `${WG_CLASS.panel} ${WG_CLASS.menu}`;
    panelAnchor = anchor;
    renderPanel();
    body.appendChild(panel);
    positionPanel(anchor);
    for (const button of buttons.values()) {
      hideSetAttr(button, "aria-expanded", button === anchor ? "true" : "false");
      if (button === anchor) hideSetAttr(button, "aria-controls", PANEL_ID);
      else hideRemoveAttr(button, "aria-controls");
    }
  };

  const handlePanelAction = (holder: HTMLElement): void => {
    const action = holder.getAttribute(HIDE_ACTION_ATTR);
    if (action === "toggle") {
      const key = workspaceKeyOf((holder.getAttribute(KEY_ATTR) ?? "").trim());
      if (key === "") return;
      if (hidden.has(key)) unhide([key]);
      else hide([key]);
      renderPanel();
      for (const button of buttons.values()) updateButton(button);
      return;
    }
    if (action === "unhide-all") {
      unhideAll();
      renderPanel();
      for (const button of buttons.values()) updateButton(button);
    }
  };

  const onBodyClick = (event: Event): void => {
    if (disposed) return;
    const target = event.target as Node | null;
    if (!target || target.nodeType !== 1) {
      closePanel();
      return;
    }
    const rowButton = hideClosestAttr(target, ROW_BUTTON_ATTR);
    if (rowButton) {
      event.preventDefault?.();
      event.stopPropagation?.();
      closePanel();
      const key = workspaceKeyOf((rowButton.getAttribute(ROW_KEY_DATA_ATTR) ?? "").trim());
      if (key !== "") hide([key]);
      return;
    }
    if (panel && hideIsInside(target, panel)) {
      event.preventDefault?.();
      event.stopPropagation?.();
      const holder = hideClosestAttr(target, HIDE_ACTION_ATTR);
      if (holder) handlePanelAction(holder);
      return;
    }
    const button = hideClosestAttr(target, BUTTON_ATTR);
    if (button && [...buttons.values()].includes(button as HTMLButtonElement)) {
      event.preventDefault?.();
      event.stopPropagation?.();
      if (panel && panelAnchor === button) closePanel();
      else openPanel(button);
      return;
    }
    closePanel();
  };

  const onKeyDown = (event: Event): void => {
    if (disposed || (event as KeyboardEvent).key !== "Escape" || panel === null) return;
    event.preventDefault?.();
    event.stopPropagation?.();
    closePanel();
  };

  const scheduleSync = (): void => {
    if (disposed || scheduled) return;
    scheduled = true;
    const run = (): void => {
      scheduled = false;
      if (!disposed) applyAttributes();
    };
    if (typeof queueMicrotask === "function") queueMicrotask(run);
    else void Promise.resolve().then(run);
  };

  const onMutations = (records: MutationRecord[]): void => {
    if (disposed) return;
    if (Array.isArray(records) && records.length > 0) {
      for (const record of records) {
        if (record.type !== "childList") continue;
        const changed = [...Array.from(record.addedNodes ?? []), ...Array.from(record.removedNodes ?? [])];
        if (changed.some((node) => node.nodeType === 1 && node !== panel)) {
          scheduleSync();
          return;
        }
      }
      return;
    }
    scheduleSync();
  };

  function hide(keys: Iterable<string>): void {
    if (disposed) return;
    let changed = false;
    for (const entry of keys) {
      const key = workspaceKeyOf(entry.trim());
      // Only a top-level workspace segment can be hidden. Nested subworkspaces
      // in workspace-tree and absent workspaces are silently ignored.
      if (key === "" || hidden.has(key) || !segments.some((segment) => segment.key === key)) continue;
      hidden.add(key);
      changed = true;
    }
    if (!changed) return;
    writeHiddenWorkspaces(hidden);
    applyAttributes();
    notify();
  }

  function unhide(keys: Iterable<string>): void {
    if (disposed) return;
    let changed = false;
    for (const entry of keys) {
      const key = workspaceKeyOf(entry.trim());
      if (!hidden.delete(key)) continue;
      changed = true;
    }
    if (!changed) return;
    writeHiddenWorkspaces(hidden);
    applyAttributes();
    notify();
  }

  function unhideAll(): void {
    if (disposed || hidden.size === 0) return;
    unhide([...hidden]);
  }

  const observer = new MutationObserver(onMutations);
  observer.observe(body, { childList: true, subtree: true });
  body.addEventListener("click", onBodyClick, true);
  body.addEventListener("keydown", onKeyDown, true);
  applyAttributes();

  const handle: WorkspaceHider = {
    hidden,
    isHidden: (key) => hidden.has(workspaceKeyOf(key)),
    hide,
    unhide,
    unhideAll,
    subscribe: (fn) => {
      if (disposed) return () => {};
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    refresh: () => {
      if (!disposed) applyAttributes();
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      scheduled = false;
      observer.disconnect();
      body.removeEventListener?.("click", onBodyClick, true);
      body.removeEventListener?.("keydown", onKeyDown, true);
      closePanel();
      for (const button of buttons.values()) {
        clearInlineStyle(button);
        hideRemoveNode(button);
      }
      buttons.clear();
      if (typeof document.querySelectorAll === "function") {
        for (const node of Array.from(document.querySelectorAll<HTMLElement>(`[${ROW_BUTTON_ATTR}]`))) {
          hideRemoveNode(node);
        }
      }
      for (const cluster of markedClusters) hideRemoveAttr(cluster, ATTR.hiddenWorkspaceCluster);
      markedClusters.clear();
      for (const el of marked) hideRemoveAttr(el, ATTR.hiddenWorkspace);
      marked.clear();
      segments = [];
      listeners.clear();
    },
  };
  return handle;
}
