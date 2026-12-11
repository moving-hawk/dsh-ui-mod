/**
 * Left-sidebar workspace groups.
 *
 * The official sidebar renders every top-level workspace as a `.groupSection`
 * div that is a direct child of one `[role="tree"]` element (flat lists and the
 * search tree have different shapes and are therefore left alone). This
 * controller groups those sections **visually** with CSS Flex `order`:
 *
 *   - the tree gets `data-ui-mod-workspace-group-tree="true"` (and `display: flex` in the
 *     stylesheet); every non-empty group gets a plugin-owned header row
 *     `[data-ui-mod-workspace-group-header="<groupId>"]` at `order = i * 1000`, and its
 *     workspace sections get `data-ui-mod-workspace-group-member="<groupId>"` at
 *     `order = i * 1000 + memberIndex + 1`;
 *   - ungrouped workspaces keep their original relative order at
 *     `order = 100000 + i`, without a header.
 *
 * Nothing is wrapped or reparented: the only inserted nodes are the controller's
 * own header rows and at most one floating panel (a context menu or the group
 * card) appended to `document.body`. The workspace row itself is untouched, so
 * the official `···` menu and the “new session” button stay exactly as shipped.
 *
 * Interaction surface:
 *   - click a header: collapse/expand the whole group (persisted in
 *     `localStorage`); `···` on hover or a right click opens the group card;
 *   - `Shift`/`Ctrl`/`Meta` click a workspace row: toggle its selection;
 *     right click then assigns the selection to a group;
 *   - drag a workspace onto a header (into the group) or onto another workspace
 *     (before/after it), following the official `workspaceGroupHalf` rule;
 *   - drag a group header onto another group's upper/lower half to move the
 *     whole group before/after it.
 *
 * The colour rail is one absolutely positioned pill per visible group
 * (`[data-ui-mod-workspace-group-rail="<groupId>"]`) measured from the header and the last
 * visible member and animated through CSS transitions, so it grows and shrinks
 * with the official row animation instead of being spliced out of per-section
 * pseudo elements.
 *
 * `dispose()` (or switching the feature off) removes every node, every
 * `data-ui-mod-workspace-group-*` attribute and every inline `style.order`, so the official
 * markup is byte-identical again.
 */
import { ACCENT_IDS, normalizeWorkspaceGroupsData } from "./schema.ts";
import { WG_CLASS, WH_CLASS } from "./styles.ts";
import {
  collectWorkspaceSegments,
  createSpriteIcon,
  HEADER_ATTR,
  RAIL_ATTR,
  ROW_KEY_ATTR,
  WORKSPACE_ROW_PREFIX,
} from "./workspace-hide.ts";
import type { SegmentLike } from "./workspace-hide.ts";
import type { AccentId, HostSessionStatusMap, HostSessionSummary, HostSessionsListSnapshot, HostWorkspacesListSnapshot, Translate, WorkspaceGroupDef } from "./types.ts";

export type CollapsedStatus = "ongoing" | "error" | "warning" | "done";

/**
 * Mount one official `StateDot` into `container`. Provided by the generated
 * Client factory prelude (see `tools/build.mjs`); `null` when the optional
 * `react-dom/client` or primitives modules are absent, in which case the
 * stylesheet's pure-CSS ring stays in charge.
 */
declare const mountNativeOngoingLoader: ((container: HTMLElement) => () => void) | null;

const STATUS_PRIORITY: Readonly<Record<CollapsedStatus, number>> = {
  done: 1,
  error: 2,
  ongoing: 3,
  warning: 4,
};

function pickHigherStatus(a: CollapsedStatus | null, b: CollapsedStatus | null): CollapsedStatus | null {
  if (a === null) return b;
  if (b === null) return a;
  return STATUS_PRIORITY[a] >= STATUS_PRIORITY[b] ? a : b;
}

/** Structural comparison so an identical recomputed map never triggers a resync. */
function sameStatuses(
  left: ReadonlyMap<string, CollapsedStatus>,
  right: ReadonlyMap<string, CollapsedStatus>,
): boolean {
  if (left === right) return true;
  if (left.size !== right.size) return false;
  for (const [key, status] of left) {
    if (right.get(key) !== status) return false;
  }
  return true;
}

/** Pending interaction kinds surfaced as warning dots by DSH's `tree.ts`. */
function isVisiblePendingKind(kind: string | undefined): boolean {
  return kind === "approval" || kind === "plan-review" || kind === "question";
}

function toArchivedSet(archived: readonly string[] | undefined): ReadonlySet<string> {
  if (!Array.isArray(archived) || archived.length === 0) return new Set();
  return new Set(archived.filter((id): id is string => typeof id === "string"));
}

/**
 * Determine the collapsed status of a single session, skipping archived/blank
 * sessions and bubbling up any running child subagent as `"ongoing"` via
 * `sessions.list.byId` `parentId` scanning (rather than `projectionsBySession`).
 *
 * A blocking interaction outranks live activity, mirroring the official row's
 * primary status (`Rows.tsx` `sessionStatuses()` returns the pending dot before
 * the running dot). An approval request or question keeps the Agent in its
 * `running` phase while the tool awaits the answer, so checking `running` first
 * would mask the only signal that needs the user to act.
 */
export function aggregateSessionStatus(
  sessionId: string,
  statusMap: HostSessionStatusMap | null | undefined,
  sessionsSnapshot: HostSessionsListSnapshot | null | undefined,
  archivedSet?: ReadonlySet<string>,
  childrenByParent?: ReadonlyMap<string, readonly { readonly id: string; readonly summary: HostSessionSummary }[]>,
): CollapsedStatus | null {
  if (!sessionId || archivedSet?.has(sessionId)) return null;
  const summary = sessionsSnapshot?.byId?.[sessionId];
  if (summary?.blank === true) return null;
  const status = statusMap?.get(sessionId);

  if (isVisiblePendingKind(status?.pendingInteraction?.kind)) return "warning";

  if ((status?.running ?? summary?.running) === true) return "ongoing";

  const children = childrenByParent?.get(sessionId);
  if (children) {
    for (const child of children) {
      if (archivedSet?.has(child.id) || child.summary.blank === true) continue;
      const childStatus = statusMap?.get(child.id);
      if ((childStatus?.running ?? child.summary.running) === true) return "ongoing";
    }
  } else if (sessionsSnapshot?.byId) {
    for (const [subId, sub] of Object.entries(sessionsSnapshot.byId)) {
      if (!sub || sub.parentId !== sessionId) continue;
      if (archivedSet?.has(subId) || sub.blank === true) continue;
      const subStatus = statusMap?.get(subId);
      if ((subStatus?.running ?? sub.running) === true) return "ongoing";
    }
  }

  if (status?.completionUnread === true && status.completionFailed === true) return "error";
  if (status?.completionUnread === true && !status.completionFailed) return "done";
  return null;
}

/**
 * Aggregate per-workspace collapsed status from the three optional Host
 * observables (`uiSession.sessionStatus`, `sessions.list`, `workspaces.list`).
 * Keys in the returned map are `workspaceId` values without the `workspace:`
 * prefix.
 */
export function aggregateWorkspaceStatuses(
  statusMap: HostSessionStatusMap | null | undefined,
  sessionsSnapshot: HostSessionsListSnapshot | null | undefined,
  workspacesSnapshot: HostWorkspacesListSnapshot | null | undefined,
): Map<string, CollapsedStatus> {
  const result = new Map<string, CollapsedStatus>();
  const items = workspacesSnapshot?.items;
  if (!Array.isArray(items) || items.length === 0) return result;

  const archivedSet = toArchivedSet(workspacesSnapshot?.archivedSessionIds);
  const byId = sessionsSnapshot?.byId;
  const childrenByParent = new Map<string, { id: string; summary: HostSessionSummary }[]>();
  const sessionsByCwd = new Map<string, string[]>();
  const accounted = new Set<string>();

  for (const item of items) {
    if (!item || !Array.isArray(item.sessionIds)) continue;
    for (const id of item.sessionIds) {
      if (typeof id === "string" && id !== "") accounted.add(id);
    }
  }

  if (byId) {
    for (const [id, summary] of Object.entries(byId)) {
      if (!summary) continue;
      if (typeof summary.parentId === "string" && summary.parentId !== "") {
        let list = childrenByParent.get(summary.parentId);
        if (!list) {
          list = [];
          childrenByParent.set(summary.parentId, list);
        }
        list.push({ id, summary });
      }
      if (
        summary.origin !== "subagent" &&
        summary.origin !== "side" &&
        typeof summary.cwd === "string" &&
        summary.cwd !== ""
      ) {
        let list = sessionsByCwd.get(summary.cwd);
        if (!list) {
          list = [];
          sessionsByCwd.set(summary.cwd, list);
        }
        list.push(id);
      }
    }
  }

  for (const item of items) {
    if (!item) continue;
    const rawKey = typeof item.workspaceId === "string" ? item.workspaceId : "";
    if (rawKey === "") continue;
    const wsKey = rawKey.startsWith(WORKSPACE_ROW_PREFIX) ? rawKey.slice(WORKSPACE_ROW_PREFIX.length) : rawKey;
    if (wsKey === "") continue;

    const sessionIds = new Set<string>();
    if (Array.isArray(item.sessionIds)) {
      for (const id of item.sessionIds) {
        if (typeof id === "string" && id !== "") sessionIds.add(id);
      }
    }
    if (typeof item.path === "string" && item.path !== "") {
      const matched = sessionsByCwd.get(item.path);
      if (matched) {
        for (const id of matched) {
          if (!accounted.has(id)) sessionIds.add(id);
        }
      }
    }

    let best: CollapsedStatus | null = null;
    for (const sessionId of sessionIds) {
      best = pickHigherStatus(best, aggregateSessionStatus(sessionId, statusMap, sessionsSnapshot, archivedSet, childrenByParent));
      if (best === "warning") break;
    }
    if (best !== null) result.set(wsKey, best);
  }

  return result;
}

/** Aggregate the highest-priority collapsed status across a group's member workspaces. */
export function aggregateGroupStatus(
  workspaceKeys: readonly string[],
  workspaceStatuses: ReadonlyMap<string, CollapsedStatus>,
): CollapsedStatus | null {
  let best: CollapsedStatus | null = null;
  for (const key of workspaceKeys) {
    const status = workspaceStatuses.get(key) ?? null;
    best = pickHigherStatus(best, status);
    if (best === "warning") break;
  }
  return best;
}

export interface WorkspaceGroupsOptions {
  /** Read the persisted JSON blob (already normalized by `schema.ts`). */
  readonly getData: () => string;
  /** Persist a new JSON blob; the caller routes it through the settings form. */
  readonly setData: (next: string) => void;
  readonly t: Translate;
  /** Called after a layout-affecting change so the host can refresh dependants. */
  readonly onLayoutChange?: () => void;
  /** Optional initial/live workspace status map for collapsed indicators. */
  readonly getStatuses?: () => ReadonlyMap<string, CollapsedStatus>;
  /** True when a workspace is visually hidden by the visibility manager. */
  readonly isWorkspaceHidden?: (key: string) => boolean;
  /** Subscribe to hide/unhide changes so the grouping can drop hidden members. */
  readonly subscribeHidden?: (fn: () => void) => () => void;
  /** Restore every hidden workspace of a group from its header shortcut. */
  readonly unhideWorkspaces?: (keys: readonly string[]) => void;
  /** Hide the current multi-selection from the group context menu. */
  readonly hideWorkspaces?: (keys: readonly string[]) => void;
  /** Gate the menu entry so a disabled visibility feature leaves no dead item. */
  readonly canHideWorkspaces?: () => boolean;
}

export type WorkspaceGroupsHandle = (() => void) & {
  refresh: () => void;
  setStatuses: (next: ReadonlyMap<string, CollapsedStatus>) => void;
};

const TREE_SELECTOR = '[role="tree"]';
const TREE_ATTR = "data-ui-mod-workspace-group-tree";
const MEMBER_ATTR = "data-ui-mod-workspace-group-member";
const COLLAPSED_ATTR = "data-ui-mod-workspace-group-collapsed";
const ANIMATING_ATTR = "data-ui-mod-workspace-group-animating";
const SELECTED_ATTR = "data-ui-mod-workspace-group-selected";
const COLOR_ATTR = "data-ui-mod-workspace-group-color";
const END_ATTR = "data-ui-mod-workspace-group-end";
const STATUS_ATTR = "data-ui-mod-workspace-group-status";
const DROP_ATTR = "data-ui-mod-workspace-group-drop";
const MENU_ATTR = "data-ui-mod-workspace-group-menu";
const CARD_ATTR = "data-ui-mod-workspace-group-card";
const GROUP_PANEL_ATTR = "data-ui-mod-workspace-group-panel";
const ACTION_ATTR = "data-ui-mod-workspace-group-action";
const PICK_ATTR = "data-ui-mod-workspace-group-pick";
const DOT_ATTR = "data-ui-mod-workspace-group-dot";
const NAME_INPUT_ATTR = "data-ui-mod-workspace-group-name-input";
const LOADER_ATTR = "data-ui-mod-workspace-group-loader";
const NATIVE_ATTR = "data-ui-mod-workspace-group-native-loader";
const HIDDEN_ATTR = "data-ui-mod-workspace-group-hidden";
const LOADER_CLASS = "ui-mod-workspace-group-loader";
const STORAGE_KEY = "dsh-ui-mod:workspace-groups-collapsed:v1";
/** One flex-order step per rendered block; members sit inside one block. */
const GROUP_ORDER_STRIDE = 1000;
const DEFAULT_COLOR: AccentId = "blue";
const MENU_WIDTH = 216;
const MENU_HEIGHT = 232;
const CARD_WIDTH = 236;
const CARD_HEIGHT = 188;
const EDGE_MARGIN = 8;
/** Fallback cleanup delay after the 180ms CSS fold transition. */
const FOLD_CLEANUP_MS = 220;

type TreeSegment = SegmentLike;

type DropKind = "into" | "before" | "after";

/** Where one rail hangs: its header, its visible members and collapse state. */
interface RailSource {
  header: HTMLElement;
  members: HTMLElement[];
  collapsed: boolean;
}

/** Element children without depending on a live `HTMLCollection`. */
function childElements(el: Element): Element[] {
  if (el.children) return Array.from(el.children);
  return Array.from(el.childNodes ?? []).filter((node): node is Element => node.nodeType === 1);
}

function isInside(node: Node, ancestor: Node): boolean {
  let cursor: Node | null = node;
  while (cursor) {
    if (cursor === ancestor) return true;
    cursor = cursor.parentNode;
  }
  return false;
}

function createElement<K extends keyof HTMLElementTagNameMap>(tag: K): HTMLElementTagNameMap[K] {
  return document.createElement(tag);
}

function createSvgElement(tag: string): Element {
  if (typeof document.createElementNS === "function") {
    return document.createElementNS("http://www.w3.org/2000/svg", tag);
  }
  return document.createElement(tag as "div");
}

function clearChildren(el: Element): void {
  for (const child of Array.from(el.childNodes ?? [])) el.removeChild(child);
}

function removeNode(node: Element | null): void {
  if (!node) return;
  if (typeof node.remove === "function") node.remove();
  else node.parentNode?.removeChild(node);
}

function setOrder(el: HTMLElement, order: number): boolean {
  const next = String(order);
  if (el.style && el.style.order === next) return false;
  if (el.style) el.style.order = next;
  return true;
}

function clearOrder(el: HTMLElement): void {
  if (!el.style) return;
  if (typeof el.style.removeProperty === "function") el.style.removeProperty("order");
  else delete (el.style as unknown as Record<string, unknown>).order;
}

function clearMaxHeight(el: HTMLElement): void {
  if (!el.style) return;
  if (typeof el.style.removeProperty === "function") el.style.removeProperty("max-height");
  else delete (el.style as unknown as Record<string, unknown>).maxHeight;
}

function prefersReducedMotion(): boolean {
  try {
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches === true
    );
  } catch {
    return false;
  }
}

/** Walk up from `node` (inclusive) and return the first element carrying `attr`. */
function closestAttr(node: Node | null, attr: string): HTMLElement | null {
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

function setAttr(el: Element, name: string, value: string): boolean {
  if (el.getAttribute?.(name) === value) return false;
  el.setAttribute?.(name, value);
  return true;
}

function removeAttr(el: Element, name: string): boolean {
  if (!el.hasAttribute?.(name)) return false;
  el.removeAttribute?.(name);
  return true;
}

function readCollapsed(): Set<string> {
  try {
    if (typeof localStorage === "undefined") return new Set();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (typeof raw !== "string" || raw === "") return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const ids = new Set<string>();
    for (const entry of parsed) {
      if (typeof entry === "string" && entry !== "") ids.add(entry);
    }
    return ids;
  } catch {
    return new Set();
  }
}

function writeCollapsed(ids: ReadonlySet<string>): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // Storage may be unavailable (private mode, quota); grouping still works.
  }
}

function isTextInput(target: Element): boolean {
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || (target as HTMLElement).isContentEditable === true;
}

function accentOf(value: unknown): AccentId {
  return typeof value === "string" && (ACCENT_IDS as readonly string[]).includes(value)
    ? (value as AccentId)
    : DEFAULT_COLOR;
}

/** Read a layout metric defensively; unknown sources count as zero. */
function num(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** True when `el` is a vertically scrollable container. */
function isScrollableY(el: HTMLElement): boolean {
  if (typeof el.scrollTop !== "number") return false;
  let overflowY = "";
  if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
    try {
      const style = window.getComputedStyle(el);
      overflowY = style?.overflowY || style?.overflow || "";
    } catch {
      overflowY = "";
    }
  }
  if (overflowY === "" && el.style) {
    overflowY = el.style.overflowY || el.style.overflow || "";
  }
  if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") return true;
  const scrollH = num(el.scrollHeight);
  const clientH = num(el.clientHeight);
  return clientH > 0 && scrollH > clientH && overflowY !== "hidden" && overflowY !== "clip";
}

/** Walk up from `el` to find the nearest vertically scrollable ancestor. */
function findScrollContainer(el: HTMLElement | null): HTMLElement | null {
  let cursor: Node | null = el ? el.parentNode : null;
  while (cursor) {
    if (cursor.nodeType === 1) {
      const candidate = cursor as HTMLElement;
      if (isScrollableY(candidate)) return candidate;
    }
    cursor = cursor.parentNode;
  }
  return null;
}

function readGroups(getData: () => string): WorkspaceGroupDef[] {
  const normalized = normalizeWorkspaceGroupsData(getData());
  if (normalized === "") return [];
  try {
    const parsed: unknown = JSON.parse(normalized);
    if (!Array.isArray(parsed)) return [];
    const groups: WorkspaceGroupDef[] = [];
    for (const item of parsed) {
      if (item === null || typeof item !== "object") continue;
      const record = item as Record<string, unknown>;
      if (typeof record.id !== "string" || typeof record.name !== "string" || !Array.isArray(record.workspaces)) {
        continue;
      }
      const workspaces = record.workspaces.filter((key): key is string => typeof key === "string");
      const group: WorkspaceGroupDef = {
        id: record.id,
        name: record.name,
        color: accentOf(record.color),
        workspaces,
      };
      if (typeof record.slot === "number") group.slot = record.slot;
      groups.push(group);
    }
    return groups;
  } catch {
    return [];
  }
}

/** Serialize with a fixed key order so a written blob is already canonical. */
function serializeGroups(groups: readonly WorkspaceGroupDef[]): string {
  if (groups.length === 0) return "";
  return JSON.stringify(
    groups.map((group) => {
      const record: Record<string, unknown> = {
        id: group.id,
        name: group.name,
        color: group.color ?? DEFAULT_COLOR,
        workspaces: group.workspaces,
      };
      if (group.slot !== undefined) record.slot = group.slot;
      return record;
    }),
  );
}

/** The chevron used by a group header; rotates with `aria-expanded`. */
function createChevron(): Element {
  const svg = createSvgElement("svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("width", "12");
  svg.setAttribute("height", "12");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = createSvgElement("path");
  path.setAttribute("d", "M6.2 3.6 10.4 8l-4.2 4.4");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.7");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  svg.appendChild(path);
  return svg;
}

/**
 * Observe `[role="tree"]` containers, apply the Flex-`order` grouping, mount the
 * group headers and the single floating panel (context menu or group card).
 */
export function installWorkspaceGroups(options: WorkspaceGroupsOptions): WorkspaceGroupsHandle {
  if (
    typeof document === "undefined" ||
    typeof MutationObserver === "undefined" ||
    !document.body ||
    typeof document.body.querySelectorAll !== "function" ||
    typeof document.body.addEventListener !== "function"
  ) {
    return Object.assign(() => {}, { refresh: () => {}, setStatuses: () => {} });
  }

  const body = document.body;
  let disposed = false;
  let scheduled = false;
  let collapsed = readCollapsed();
  let layoutChanged = false;
  let workspaceStatuses: ReadonlyMap<string, CollapsedStatus> = options.getStatuses?.() ?? new Map();

  const headersByTree = new Map<HTMLElement, Map<string, HTMLElement>>();
  const railsByTree = new Map<HTMLElement, Map<string, HTMLElement>>();
  const railSources = new Map<HTMLElement, RailSource>();
  const memberAnimCleanup = new Map<HTMLElement, () => void>();
  const headerContentKey = new WeakMap<HTMLElement, string>();
  const segmentByRow = new Map<HTMLElement, TreeSegment>();
  const segmentByEl = new Map<HTMLElement, TreeSegment>();
  const segmentEls = new Set<HTMLElement>();
  const statusRows = new Set<HTMLElement>();
  const orderEls = new Set<HTMLElement>();
  const treeEls = new Set<HTMLElement>();
  const selected = new Set<string>();

  let panel: HTMLElement | null = null;
  let panelKind: "menu" | "card" | "members" | "hidden" | null = null;
  let panelGroupId: string | null = null;
  let panelKeys: string[] = [];
  /** Card target; `null` means “create a new group”. */
  let cardGroupId: string | null = null;
  let cardColor: AccentId = DEFAULT_COLOR;
  let cardInput: HTMLInputElement | null = null;

  let lastAnchor: { x: number; y: number } = { x: EDGE_MARGIN, y: EDGE_MARGIN };
  /** Pending `requestAnimationFrame` handle for rail measuring. */
  let railFrame: number | null = null;
  /** Pending frame and remaining budget of the loader chase loop. */
  let loaderFrame: number | null = null;
  let loaderFramesLeft = 0;
  /** Disposer for an in-flight fold/expand scroll-anchoring loop. */
  let cancelScrollAnchor: (() => void) | null = null;

  let dragKey: string | null = null;
  let dragGroupId: string | null = null;
  let dropEl: HTMLElement | null = null;
  let dropKind: DropKind | null = null;
  /** Target group of a group drag; `null` for a workspace drag. */
  let dropGroupId: string | null = null;
  /** Original tree index of the ungrouped row a group drag targets. */
  let dropSlot: number | null = null;

  /** Slot each visible group is currently rendered at; drives group drags. */
  const resolvedSlots = new Map<string, number>();

  const label = (key: string): string => {
    const text = options.t(key);
    return typeof text === "string" && text !== "" ? text : key;
  };

  // ── Data mutations ────────────────────────────────────────────────────────
  const commitGroups = (next: readonly WorkspaceGroupDef[]): void => {
    layoutChanged = true;
    options.setData(serializeGroups(next));
    syncAll();
  };

  /** Drop keys from every group and from `keep` when it ends up empty. */
  const withoutKeys = (
    groups: readonly WorkspaceGroupDef[],
    keys: ReadonlySet<string>,
  ): WorkspaceGroupDef[] => {
    const next: WorkspaceGroupDef[] = [];
    for (const group of groups) {
      const remains = group.workspaces.filter((key) => !keys.has(key));
      if (remains.length === 0) continue;
      next.push({ ...group, workspaces: remains });
    }
    return next;
  };

  /** Tree slot of the first live workspace among `keys`; `0` when none is live. */
  const slotForKeys = (keys: readonly string[]): number => {
    for (const key of keys) {
      let best: number | null = null;
      for (const segment of segmentByEl.values()) {
        if (segment.key !== key) continue;
        if (best === null || segment.index < best) best = segment.index;
      }
      if (best !== null) return best;
    }
    return 0;
  };

  const assignKeysToGroup = (groupId: string, keys: readonly string[]): void => {
    const moving = new Set(keys);
    const groups = withoutKeys(readGroups(options.getData), moving);
    let found = false;
    const next = groups.map((group) => {
      if (group.id !== groupId) return group;
      found = true;
      return { ...group, workspaces: [...group.workspaces, ...keys.filter((key) => !group.workspaces.includes(key))] };
    });
    if (found) commitGroups(next);
  };

  const ungroupKeys = (keys: readonly string[]): void => {
    commitGroups(withoutKeys(readGroups(options.getData), new Set(keys)));
  };

  /** Move one workspace to the end of `groupId` (or out of every group). */
  const moveWorkspace = (workspaceKey: string, groupId: string | null, index?: number): void => {
    if (groupId === null) {
      ungroupKeys([workspaceKey]);
      return;
    }
    const groups = withoutKeys(readGroups(options.getData), new Set([workspaceKey]));
    const next = groups.map((group) => {
      if (group.id !== groupId) return group;
      const members = [...group.workspaces];
      const at = index === undefined ? members.length : Math.max(0, Math.min(index, members.length));
      members.splice(at, 0, workspaceKey);
      return { ...group, workspaces: members };
    });
    commitGroups(next);
  };

  const createGroup = (name: string, color: AccentId, keys: readonly string[]): void => {
    const groups = withoutKeys(readGroups(options.getData), new Set(keys));
    const base = `g${Date.now().toString(36)}`;
    let id = base;
    let counter = 1;
    while (groups.some((group) => group.id === id)) {
      id = `${base}-${counter}`;
      counter += 1;
    }
    const trimmed = name.trim();
    const next: WorkspaceGroupDef[] = [
      ...groups,
      {
        id,
        name: trimmed === "" ? label("workspaceGroups.untitled") : trimmed,
        color,
        slot: slotForKeys(keys),
        workspaces: [...keys],
      },
    ];
    commitGroups(next);
  };

  const updateGroup = (groupId: string, name: string, color: AccentId): void => {
    const trimmed = name.trim();
    const groups = readGroups(options.getData);
    const current = groups.find((group) => group.id === groupId);
    if (!current) return;
    const nextName = trimmed === "" ? current.name : trimmed;
    if (nextName === current.name && color === current.color) return;
    commitGroups(groups.map((group) => (group.id === groupId ? { ...group, name: nextName, color } : group)));
  };

  const dissolveGroup = (groupId: string): void => {
    commitGroups(readGroups(options.getData).filter((group) => group.id !== groupId));
  };

  const cancelMemberAnim = (el: HTMLElement): void => {
    const cleanup = memberAnimCleanup.get(el);
    if (cleanup) cleanup();
  };

  /**
   * Animate a member section smoothly between expanded (`max-height: none`)
   * and collapsed (`max-height: 0`). Restores `max-height: none` after
   * expanding so nested sessions inside a workspace are never clipped.
   */
  const startMemberAnim = (el: HTMLElement, collapsing: boolean): void => {
    cancelMemberAnim(el);
    if (disposed || !el.style || prefersReducedMotion()) return;
    const height = Math.max(num(el.scrollHeight), num(el.offsetHeight));
    if (height <= 0) return;

    setAttr(el, ANIMATING_ATTR, "true");
    if (collapsing) {
      el.style.maxHeight = `${height}px`;
      void el.offsetHeight;
      setAttr(el, COLLAPSED_ATTR, "true");
      clearMaxHeight(el);
    } else {
      el.style.maxHeight = "0px";
      removeAttr(el, COLLAPSED_ATTR);
      void el.offsetHeight;
      el.style.maxHeight = `${height}px`;
    }

    let done = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onEnd = (event: Event): void => {
      const prop = (event as TransitionEvent).propertyName;
      if (prop && prop !== "max-height") return;
      finish();
    };
    const finish = (): void => {
      if (done) return;
      done = true;
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      el.removeEventListener?.("transitionend", onEnd);
      clearMaxHeight(el);
      removeAttr(el, ANIMATING_ATTR);
      memberAnimCleanup.delete(el);
      if (!disposed) scheduleRails();
    };
    memberAnimCleanup.set(el, finish);
    el.addEventListener?.("transitionend", onEnd);
    timer = setTimeout(finish, FOLD_CLEANUP_MS);
  };

  const stopScrollAnchor = (): void => {
    const cancel = cancelScrollAnchor;
    cancelScrollAnchor = null;
    if (cancel) cancel();
  };

  /**
   * Keep the clicked group header pinned at its pre-toggle viewport Y while
   * the fold/expand layout and `max-height` transition run. Aborts immediately
   * if the user scrolls manually so the plugin never fights the scrollbar.
   */
  const startScrollAnchor = (header: HTMLElement, anchorTop: number, container: HTMLElement): void => {
    stopScrollAnchor();
    if (disposed || typeof header.getBoundingClientRect !== "function") return;

    let stopped = false;
    let rafId: number | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let expectedScrollTop = container.scrollTop;
    const startedAt = Date.now();

    const onUserScroll = (): void => {
      stop();
    };

    const stop = (): void => {
      if (stopped) return;
      stopped = true;
      if (rafId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafId);
      }
      rafId = null;
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      container.removeEventListener?.("wheel", onUserScroll, true);
      container.removeEventListener?.("touchmove", onUserScroll, true);
      if (cancelScrollAnchor === stop) cancelScrollAnchor = null;
    };

    const compensate = (): void => {
      if (stopped || disposed) return;
      if (Math.abs(container.scrollTop - expectedScrollTop) > 0.5) {
        stop();
        return;
      }
      const delta = header.getBoundingClientRect().top - anchorTop;
      if (Math.abs(delta) > 0.5) {
        container.scrollTop += delta;
        expectedScrollTop = container.scrollTop;
      }
    };

    cancelScrollAnchor = stop;
    container.addEventListener?.("wheel", onUserScroll, { passive: true, capture: true });
    container.addEventListener?.("touchmove", onUserScroll, { passive: true, capture: true });

    compensate();

    const step = (): void => {
      rafId = null;
      if (stopped || disposed) return;
      compensate();
      if (stopped) return;
      if (Date.now() - startedAt >= FOLD_CLEANUP_MS) {
        stop();
        return;
      }
      if (typeof requestAnimationFrame === "function") {
        rafId = requestAnimationFrame(step);
      } else {
        stop();
      }
    };

    if (typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(step);
    }
    timer = setTimeout(() => {
      compensate();
      stop();
    }, FOLD_CLEANUP_MS);
  };

  const findHeaderForGroup = (groupId: string): HTMLElement | null => {
    for (const map of headersByTree.values()) {
      const header = map.get(groupId);
      if (header) return header;
    }
    return null;
  };

  const toggleGroup = (groupId: string, anchorHeader?: HTMLElement): void => {
    const header = anchorHeader ?? findHeaderForGroup(groupId);
    const scrollContainer = header ? findScrollContainer(header) : null;
    const anchorTop =
      header && scrollContainer && typeof header.getBoundingClientRect === "function"
        ? header.getBoundingClientRect().top
        : null;

    const collapsing = !collapsed.has(groupId);
    for (const map of railsByTree.values()) {
      const rail = map.get(groupId);
      if (!rail) continue;
      const source = railSources.get(rail);
      if (!source) continue;
      for (const member of source.members) startMemberAnim(member, collapsing);
    }
    const next = new Set(collapsed);
    if (collapsing) next.add(groupId);
    else next.delete(groupId);
    collapsed = next;
    writeCollapsed(next);
    layoutChanged = true;
    syncAll();

    if (header && scrollContainer && anchorTop !== null) {
      startScrollAnchor(header, anchorTop, scrollContainer);
    }
  };

  // ── Selection ─────────────────────────────────────────────────────────────
  const setSelected = (key: string, on: boolean): void => {
    if (on) selected.add(key);
    else selected.delete(key);
  };

  const clearSelection = (): void => {
    if (selected.size === 0) return;
    selected.clear();
    syncAll();
  };

  const toggleSelection = (key: string): void => {
    setSelected(key, !selected.has(key));
    closePanel();
    syncAll();
  };

  // ── Tree discovery ────────────────────────────────────────────────────────
  // `collectWorkspaceSegments()` lives in `workspace-hide.ts` so the hider
  // and the grouping controller can never drift into two discovery rules.
  const collectSegments = (tree: HTMLElement): TreeSegment[] => collectWorkspaceSegments(tree);
  const isHidden = (key: string): boolean => options.isWorkspaceHidden?.(key) === true;

  // ── Native ongoing loader ─────────────────────────────────────────────────
  // Optional upgrade path: when the host exposes `react-dom/client` and the
  // primitives module, every collapsed ongoing indicator is an actual official
  // `StateDot` rendered into a plugin-owned container, so the ring is
  // pixel-identical and follows the shipped component automatically. The tree
  // carries `data-ui-mod-workspace-group-native-loader="true"` so the stylesheet drops its
  // hand-drawn ring and keeps only the icon-hiding rules.
  const nativeMount = typeof mountNativeOngoingLoader === "function" ? mountNativeOngoingLoader : null;

  interface NativeLoaderRecord {
    node: HTMLElement;
    row: HTMLElement | null;
    unmount: () => void;
  }

  /** Group-header loaders, keyed by the header that owns the chevron slot. */
  const headerLoaders = new Map<HTMLElement, NativeLoaderRecord>();
  /** Row overlays, one map per tree so teardown can clear them in one go. */
  const loadersByTree = new Map<HTMLElement, Map<string, NativeLoaderRecord>>();
  /** Workspace key whose overlay is currently suppressed by a pointer. */
  let hoveredLoaderKey: string | null = null;

  const createLoaderNode = (): HTMLElement => {
    const node = createElement("span");
    node.className = LOADER_CLASS;
    node.setAttribute("aria-hidden", "true");
    return node;
  };

  const mountHeaderLoader = (header: HTMLElement): void => {
    if (nativeMount === null || headerLoaders.has(header)) return;
    const arrow = (childElements(header)[0] as HTMLElement | undefined) ?? null;
    if (!arrow) return;
    const node = createLoaderNode();
    arrow.appendChild(node);
    headerLoaders.set(header, { node, row: null, unmount: nativeMount(node) });
  };

  const unmountHeaderLoader = (header: HTMLElement): void => {
    const record = headerLoaders.get(header);
    if (!record) return;
    headerLoaders.delete(header);
    record.unmount();
    removeNode(record.node);
  };

  const syncHeaderLoader = (header: HTMLElement, isCollapsed: boolean, status: CollapsedStatus | null): void => {
    if (nativeMount !== null && isCollapsed && status === "ongoing") mountHeaderLoader(header);
    else unmountHeaderLoader(header);
  };

  const mountRowLoader = (tree: HTMLElement, key: string, row: HTMLElement): void => {
    if (nativeMount === null) return;
    let map = loadersByTree.get(tree);
    if (!map) {
      map = new Map<string, NativeLoaderRecord>();
      loadersByTree.set(tree, map);
    }
    if (map.has(key)) return;
    const node = createLoaderNode();
    node.setAttribute(LOADER_ATTR, key);
    tree.appendChild(node);
    const record: NativeLoaderRecord = { node, row, unmount: nativeMount(node) };
    map.set(key, record);
    positionRowLoader(tree, record);
    if (hoveredLoaderKey === key) setAttr(node, HIDDEN_ATTR, "true");
  };

  const unmountRowLoader = (tree: HTMLElement, key: string): void => {
    const map = loadersByTree.get(tree);
    const record = map?.get(key);
    if (!map || !record) return;
    map.delete(key);
    record.unmount();
    removeNode(record.node);
    if (map.size === 0) loadersByTree.delete(tree);
    if (hoveredLoaderKey === key) hoveredLoaderKey = null;
  };

  const clearTreeLoaders = (tree: HTMLElement): void => {
    const map = loadersByTree.get(tree);
    if (!map) return;
    for (const [key, record] of Array.from(map.entries())) {
      record.unmount();
      removeNode(record.node);
      map.delete(key);
    }
    loadersByTree.delete(tree);
    hoveredLoaderKey = null;
  };

  /**
   * Whether `el` is really painted: a row inside a clipped fold (an ancestor
   * with `height: 0; overflow: hidden`) still reports a box, so the overlay
   * would float over unrelated rows unless that ancestor is checked too.
   */
  const isRenderedInTree = (el: HTMLElement, tree: HTMLElement): boolean => {
    let cursor: HTMLElement | null = el;
    while (cursor !== null && cursor !== tree) {
      if (typeof cursor.getClientRects === "function" && cursor.getClientRects().length === 0) return false;
      if (typeof getComputedStyle === "function") {
        const style = getComputedStyle(cursor);
        if (style.visibility === "hidden" || style.display === "none") return false;
      }
      if (cursor !== el && cursor.clientHeight === 0 && cursor.scrollHeight > 0) return false;
      cursor = cursor.parentElement;
    }
    return true;
  };

  /** Centre the overlay on the row's first icon slot, in tree coordinates. */
  const positionRowLoader = (tree: HTMLElement, record: NativeLoaderRecord): void => {
    const row = record.row;
    if (!row) return;
    const slot = (childElements(row)[0] as HTMLElement | undefined) ?? row;
    const treeRect = tree.getBoundingClientRect?.();
    const slotRect = slot.getBoundingClientRect?.();
    let left: number;
    let top: number;
    let width: number;
    let height: number;
    if (treeRect && slotRect) {
      left = slotRect.left - treeRect.left;
      top = slotRect.top - treeRect.top;
      width = slotRect.width;
      height = slotRect.height;
    } else {
      left = num(slot.offsetLeft);
      top = num(slot.offsetTop);
      width = num(slot.offsetWidth);
      height = num(slot.offsetHeight);
    }
    if (!record.node.style) return;
    // A row with no box (hidden tree, collapsed member, zero-height during a
    // fold) must not park its overlay at the tree origin, and a row clipped by
    // a folded ancestor must not float over its neighbours.
    if ((width === 0 && height === 0) || !isRenderedInTree(slot, tree)) {
      record.node.style.visibility = "hidden";
      return;
    }
    record.node.style.visibility = "visible";
    record.node.style.left = `${left}px`;
    record.node.style.top = `${top}px`;
    record.node.style.width = `${width}px`;
    record.node.style.height = `${height}px`;
  };

  const positionLoaders = (tree: HTMLElement): void => {
    const map = loadersByTree.get(tree);
    if (!map) return;
    for (const record of map.values()) positionRowLoader(tree, record);
  };

  /** Walk up from an event target to the workspace row it belongs to. */
  const workspaceRowFrom = (target: EventTarget | null): HTMLElement | null => {
    let cursor = target as Node | null;
    while (cursor) {
      if (cursor.nodeType === 1) {
        const el = cursor as HTMLElement;
        const key = el.getAttribute?.(ROW_KEY_ATTR);
        if (typeof key === "string" && key.startsWith(WORKSPACE_ROW_PREFIX)) return el;
      }
      cursor = cursor.parentNode;
    }
    return null;
  };

  /** Suppress the overlay under the pointer so it never covers the chevron. */
  const setHoveredLoader = (key: string | null): void => {
    if (key === hoveredLoaderKey) return;
    hoveredLoaderKey = key;
    for (const map of loadersByTree.values()) {
      for (const [loaderKey, record] of map) {
        if (loaderKey === key) setAttr(record.node, HIDDEN_ATTR, "true");
        else removeAttr(record.node, HIDDEN_ATTR);
      }
    }
  };

  const onPointerOver = (event: Event): void => {
    const row = workspaceRowFrom(event.target);
    const key = row?.getAttribute(ROW_KEY_ATTR) ?? null;
    setHoveredLoader(key === null ? null : key.slice(WORKSPACE_ROW_PREFIX.length));
  };

  const onPointerOut = (event: Event): void => {
    const from = workspaceRowFrom(event.target);
    const to = workspaceRowFrom((event as MouseEvent).relatedTarget ?? null);
    if (from !== null && from === to) return;
    setHoveredLoader(null);
  };

  // ── Headers ───────────────────────────────────────────────────────────────
  const renderHeader = (
    header: HTMLElement,
    group: WorkspaceGroupDef,
    count: number,
    isCollapsed: boolean,
    hiddenCount = 0,
  ): void => {
    const color = group.color ?? DEFAULT_COLOR;
    const contentKey = `${group.name}|${count}|${isCollapsed ? 1 : 0}|${color}|${hiddenCount}`;
    setAttr(header, "role", "button");
    setAttr(header, "tabindex", "0");
    setAttr(header, "aria-expanded", isCollapsed ? "false" : "true");
    setAttr(header, "aria-label", group.name);
    setAttr(header, COLOR_ATTR, color);
    // The header is the drag handle for the whole group.
    setAttr(header, "draggable", "true");
    if (isCollapsed) setAttr(header, COLLAPSED_ATTR, "true");
    else removeAttr(header, COLLAPSED_ATTR);
    if (headerContentKey.get(header) === contentKey) return;
    headerContentKey.set(header, contentKey);

    // The loader lives inside the chevron slot, so its React root must go
    // before the slot is rebuilt.
    unmountHeaderLoader(header);
    clearChildren(header);
    const arrow = createElement("span");
    arrow.className = WG_CLASS.arrow;
    arrow.setAttribute("aria-hidden", "true");
    arrow.appendChild(createChevron());
    header.appendChild(arrow);

    const name = createElement("span");
    name.className = WG_CLASS.name;
    name.textContent = group.name;
    header.appendChild(name);

    const badge = createElement("span");
    badge.className = WG_CLASS.count;
    badge.setAttribute("data-ui-mod-workspace-group-count", "true");
    badge.textContent = String(count);
    header.appendChild(badge);

    const actions = createElement("span");
    actions.className = WG_CLASS.actions;
    // Fixed order: add members → manage hidden → edit group. All three use
    // the same official-sized icon button and the sprite icons shipped by
    // ui-theme; no text glyphs or hand-drawn paths.
    const add = createElement("button");
    add.setAttribute("type", "button");
    add.setAttribute(ACTION_ATTR, "add-members");
    add.className = WG_CLASS.iconBtn;
    add.setAttribute("aria-label", label("workspaceGroups.addMembers"));
    add.setAttribute("title", label("workspaceGroups.addMembers"));
    add.setAttribute("aria-haspopup", "menu");
    add.appendChild(createSpriteIcon("plus-outline", 14));
    actions.appendChild(add);

    if (hiddenCount > 0) {
      const manage = createElement("button");
      manage.setAttribute("type", "button");
      manage.setAttribute(ACTION_ATTR, "manage-hidden");
      manage.className = WG_CLASS.iconBtn;
      const manageLabel = `${label("workspaceHide.manageHidden")} (${hiddenCount})`;
      manage.setAttribute("aria-label", manageLabel);
      manage.setAttribute("title", manageLabel);
      manage.setAttribute("aria-haspopup", "menu");
      manage.appendChild(createSpriteIcon("eye-off-outline", 14));
      actions.appendChild(manage);
    }

    const more = createElement("button");
    more.setAttribute("type", "button");
    more.setAttribute(ACTION_ATTR, "edit");
    more.className = WG_CLASS.iconBtn;
    more.setAttribute("aria-label", label("workspaceGroups.edit"));
    more.setAttribute("title", label("workspaceGroups.edit"));
    more.setAttribute("aria-haspopup", "dialog");
    more.appendChild(createSpriteIcon("ellipsis-outline", 14));
    actions.appendChild(more);
    header.appendChild(actions);
  };

  const ensureHeader = (tree: HTMLElement, groupId: string): HTMLElement => {
    let map = headersByTree.get(tree);
    if (!map) {
      map = new Map<string, HTMLElement>();
      headersByTree.set(tree, map);
    }
    const existing = map.get(groupId);
    if (existing && existing.parentNode === tree) return existing;
    if (existing) removeNode(existing);
    const header = createElement("div");
    header.setAttribute(HEADER_ATTR, groupId);
    header.className = WG_CLASS.header;
    tree.appendChild(header);
    map.set(groupId, header);
    layoutChanged = true;
    return header;
  };

  // ── Colour rails ──────────────────────────────────────────────────────────
  /** One absolutely positioned pill per visible group; created lazily. */
  const ensureRail = (tree: HTMLElement, groupId: string, color: AccentId): HTMLElement => {
    let map = railsByTree.get(tree);
    if (!map) {
      map = new Map<string, HTMLElement>();
      railsByTree.set(tree, map);
    }
    const existing = map.get(groupId);
    if (existing && existing.parentNode === tree) {
      if (setAttr(existing, COLOR_ATTR, color)) layoutChanged = true;
      return existing;
    }
    if (existing) {
      railSources.delete(existing);
      removeNode(existing);
    }
    const rail = createElement("div");
    rail.setAttribute(RAIL_ATTR, groupId);
    rail.setAttribute(COLOR_ATTR, color);
    rail.setAttribute("aria-hidden", "true");
    // Fade in on the first measurement so a fresh rail never pops.
    if (rail.style) rail.style.opacity = "0";
    tree.appendChild(rail);
    map.set(groupId, rail);
    layoutChanged = true;
    return rail;
  };

  const setRailSpan = (rail: HTMLElement, top: number, height: number): void => {
    if (!rail.style) return;
    rail.style.top = `${Math.round(top * 10) / 10}px`;
    rail.style.height = `${Math.round(height * 10) / 10}px`;
    if (rail.style.opacity !== "1") rail.style.opacity = "1";
  };

  /**
   * Collapsed: the pill sits inside the header, `5px` off both rounded ends.
   * Expanded: it starts under the header and ends `4px` above the last member.
   */
  const positionRail = (rail: HTMLElement, source: RailSource): void => {
    const headerTop = num(source.header.offsetTop);
    const headerHeight = num(source.header.offsetHeight);
    if (source.collapsed) {
      setRailSpan(rail, headerTop + 5, Math.max(8, headerHeight - 10));
      return;
    }
    const last = source.members[source.members.length - 1];
    const top = headerTop + 4;
    const bottom = last ? num(last.offsetTop) + num(last.offsetHeight) - 4 : headerTop + headerHeight - 4;
    setRailSpan(rail, top, Math.max(8, bottom - top));
  };

  const positionRails = (tree: HTMLElement): void => {
    const map = railsByTree.get(tree);
    if (map) {
      for (const rail of map.values()) {
        const source = railSources.get(rail);
        if (source) positionRail(rail, source);
      }
    }
    // Loader overlays ride the same measurement pass, so they track the
    // official fold animation frame for frame.
    positionLoaders(tree);
  };

  const positionAllRails = (): void => {
    for (const tree of Array.from(new Set([...railsByTree.keys(), ...loadersByTree.keys()]))) positionRails(tree);
  };

  /**
   * Re-measure the workdir overlays frame by frame. ResizeObserver only fires
   * when a box changes size, while the official collapse/expand glides rows
   * with transforms and height transitions; a bounded chase keeps the circle
   * glued to its slot for the whole ~300ms window and then stops.
   */
  const chaseLoaders = (): void => {
    if (nativeMount === null || loadersByTree.size === 0) return;
    if (typeof requestAnimationFrame !== "function") return;
    loaderFramesLeft = Math.max(loaderFramesLeft, 20);
    if (loaderFrame !== null) return;
    const step = (): void => {
      loaderFrame = null;
      positionAllRails();
      loaderFramesLeft -= 1;
      if (loaderFramesLeft > 0) loaderFrame = requestAnimationFrame(step);
    };
    loaderFrame = requestAnimationFrame(step);
  };

  const scheduleRails = (): void => {
    if (disposed || railFrame !== null) return;
    chaseLoaders();
    if (typeof requestAnimationFrame !== "function") {
      positionAllRails();
      return;
    }
    railFrame = requestAnimationFrame(() => {
      railFrame = null;
      if (!disposed) positionAllRails();
    });
  };

  /**
   * Member rows and headers are re-measured when the official animation resizes
   * them, so the rail grows and shrinks with the same 180ms curve.
   */
  const resizeObserver =
    typeof ResizeObserver === "function" ? new ResizeObserver(() => scheduleRails()) : null;

  const syncRailObservers = (): void => {
    if (!resizeObserver) return;
    resizeObserver.disconnect();
    for (const [tree, map] of railsByTree) {
      resizeObserver.observe(tree);
      for (const rail of map.values()) {
        const source = railSources.get(rail);
        if (!source) continue;
        resizeObserver.observe(source.header);
        for (const member of source.members) resizeObserver.observe(member);
      }
    }
  };

  // ── Floating panel (context menu and group card) ───────────────────────────
  const closePanel = (): void => {
    if (panel) removeNode(panel);
    panel = null;
    panelKind = null;
    panelGroupId = null;
    panelKeys = [];
    cardGroupId = null;
    cardInput = null;
  };

  /** Anchor for the next panel: a pointer event, a row rect, or the last spot. */
  const anchorPanel = (
    el: HTMLElement,
    width: number,
    height: number,
    anchor: HTMLElement | null,
    event?: Event,
  ): void => {
    const point = event as MouseEvent | undefined;
    const viewportWidth = typeof window !== "undefined" && typeof window.innerWidth === "number" ? window.innerWidth : 0;
    const viewportHeight = typeof window !== "undefined" && typeof window.innerHeight === "number" ? window.innerHeight : 0;
    const rect =
      anchor && typeof anchor.getBoundingClientRect === "function" ? anchor.getBoundingClientRect() : null;
    const atPoint = typeof point?.clientX === "number";
    // A header `···` (no pointer event) opens the card under the header's
    // trailing edge; a right click opens it at the pointer.
    const rawX = atPoint
      ? (point?.clientX ?? 0)
      : rect
        ? rect.left + rect.width - width
        : lastAnchor.x;
    const rawY = atPoint ? (point?.clientY ?? 0) + 4 : rect ? rect.top + rect.height + 2 : lastAnchor.y;
    const x = viewportWidth > 0 ? Math.max(EDGE_MARGIN, Math.min(rawX, viewportWidth - width - EDGE_MARGIN)) : rawX;
    const y = viewportHeight > 0 ? Math.max(EDGE_MARGIN, Math.min(rawY, viewportHeight - height - EDGE_MARGIN)) : rawY;
    lastAnchor = { x, y };
    el.style.position = "fixed";
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.zIndex = "2147483000";
  };

  const panelButton = (attrs: Record<string, string>, className: string, text: string): HTMLButtonElement => {
    const button = createElement("button");
    button.setAttribute("type", "button");
    button.className = className;
    for (const [name, value] of Object.entries(attrs)) button.setAttribute(name, value);
    if (text !== "") button.textContent = text;
    return button;
  };

  /** One shared menu row: 14px sprite icon, name, trailing sprite check. */
  const spriteMenuRow = (
    attrs: Record<string, string>,
    glyph: string,
    name: string,
    checked: boolean,
  ): HTMLButtonElement => {
    const item = panelButton(attrs, WG_CLASS.item, "");
    const icon = createElement("span");
    icon.className = WG_CLASS.itemIcon;
    icon.setAttribute("aria-hidden", "true");
    icon.appendChild(createSpriteIcon(glyph, 14));
    item.appendChild(icon);
    const text = createElement("span");
    text.className = WG_CLASS.itemName;
    text.textContent = name;
    item.appendChild(text);
    const check = createElement("span");
    check.className = WH_CLASS.check;
    check.setAttribute("aria-hidden", "true");
    if (checked) check.appendChild(createSpriteIcon("check-outline", 14));
    item.appendChild(check);
    return item;
  };

  /** Display name for a key: top-level segment row text, falling back to the key. */
  const segmentTitle = (key: string): string => {
    for (const segment of segmentByEl.values()) {
      if (segment.key !== key) continue;
      const text = typeof segment.row.textContent === "string" ? segment.row.textContent.trim() : "";
      if (text !== "") return text;
    }
    return key;
  };

  /** A small filled circle; the group colour comes from the CSS variable. */
  const colorDot = (color: AccentId, className: string): HTMLElement => {
    const dot = createElement("span");
    dot.className = className;
    dot.setAttribute("aria-hidden", "true");
    dot.setAttribute(DOT_ATTR, color);
    return dot;
  };

  const renderMenu = (): void => {
    if (!panel) return;
    clearChildren(panel);

    panel.appendChild(
      panelButton(
        { [ACTION_ATTR]: "new-group" },
        `${WG_CLASS.item} ${WG_CLASS.primary}`,
        label("workspaceGroups.new"),
      ),
    );

    const groups = readGroups(options.getData);
    if (groups.length > 0) {
      const caption = createElement("div");
      caption.className = WG_CLASS.label;
      caption.textContent = label("workspaceGroups.into");
      panel.appendChild(caption);
      for (const group of groups) {
        const item = panelButton({ [ACTION_ATTR]: "assign", [PICK_ATTR]: group.id }, WG_CLASS.item, "");
        item.appendChild(colorDot(group.color ?? DEFAULT_COLOR, WG_CLASS.itemDot));
        const text = createElement("span");
        text.className = WG_CLASS.itemName;
        text.textContent = group.name;
        item.appendChild(text);
        panel.appendChild(item);
      }
    }

    const hideable = panelKeys.filter((key) => !isHidden(key));
    if (
      hideable.length > 0 &&
      options.hideWorkspaces !== undefined &&
      options.canHideWorkspaces?.() !== false
    ) {
      const text =
        hideable.length > 1
          ? label("workspaceHide.hideMany").replace("{count}", String(hideable.length))
          : label("workspaceHide.hide");
      panel.appendChild(panelButton({ [ACTION_ATTR]: "hide-workspaces" }, WG_CLASS.item, text));
    }

    const grouped = groups.some((group) => panelKeys.some((key) => group.workspaces.includes(key)));
    if (grouped) {
      panel.appendChild(
        panelButton({ [ACTION_ATTR]: "remove" }, WG_CLASS.item, label("workspaceGroups.remove")),
      );
    }
  };

  const paintCardDots = (): void => {
    if (!panel) return;
    for (const node of Array.from(panel.querySelectorAll?.(`[${DOT_ATTR}]`) ?? [])) {
      const el = node as HTMLElement;
      const color = el.getAttribute(DOT_ATTR);
      const on = color === cardColor;
      setAttr(el, "aria-pressed", on ? "true" : "false");
      if (on) setAttr(el, "data-ui-mod-workspace-group-dot-on", "true");
      else removeAttr(el, "data-ui-mod-workspace-group-dot-on");
    }
  };

  const renderCard = (): void => {
    if (!panel) return;
    clearChildren(panel);
    const groups = readGroups(options.getData);
    const group = cardGroupId === null ? null : groups.find((item) => item.id === cardGroupId) ?? null;
    if (cardGroupId !== null && group === null) {
      closePanel();
      return;
    }
    cardColor = group?.color ?? cardColor;
    const title = createElement("div");
    title.className = WG_CLASS.cardTitle;
    title.textContent = label(group ? "workspaceGroups.cardEdit" : "workspaceGroups.cardNew");
    panel.appendChild(title);

    const dots = createElement("div");
    dots.className = WG_CLASS.dots;
    for (const color of ACCENT_IDS) {
      const button = createElement("button");
      button.setAttribute("type", "button");
      button.setAttribute(ACTION_ATTR, "color");
      button.setAttribute(DOT_ATTR, color);
      button.setAttribute("aria-label", label(`workspaceGroups.color.${color}`));
      button.className = WG_CLASS.dotBtn;
      const dot = colorDot(color, WG_CLASS.dot);
      button.appendChild(dot);
      dots.appendChild(button);
    }
    panel.appendChild(dots);

    const input = createElement("input");
    input.setAttribute("type", "text");
    input.setAttribute(NAME_INPUT_ATTR, "true");
    input.setAttribute("placeholder", label("workspaceGroups.namePlaceholder"));
    input.setAttribute("aria-label", label("workspaceGroups.name"));
    input.className = WG_CLASS.input;
    input.value = group?.name ?? "";
    panel.appendChild(input);
    cardInput = input;

    const actions = createElement("div");
    actions.className = WG_CLASS.actionsRow;
    actions.appendChild(panelButton({ [ACTION_ATTR]: "cancel" }, WG_CLASS.item, label("workspaceGroups.cancel")));
    actions.appendChild(
      panelButton({ [ACTION_ATTR]: "save" }, `${WG_CLASS.item} ${WG_CLASS.primary}`, label("workspaceGroups.done")),
    );
    panel.appendChild(actions);

    if (group) {
      panel.appendChild(
        panelButton(
          { [ACTION_ATTR]: "dissolve" },
          `${WG_CLASS.item} ${WG_CLASS.danger}`,
          label("workspaceGroups.dissolve"),
        ),
      );
    }
    paintCardDots();
    if (typeof input.focus === "function") {
      input.focus();
      input.select?.();
    }
  };

  const openMenu = (keys: readonly string[], event: Event): void => {
    closePanel();
    panel = createElement("div");
    panel.setAttribute(MENU_ATTR, "true");
    panel.setAttribute("role", "menu");
    panel.className = `${WG_CLASS.panel} ${WG_CLASS.menu}`;
    panelKeys = [...keys];
    panelKind = "menu";
    renderMenu();
    body.appendChild(panel);
    anchorPanel(panel, MENU_WIDTH, MENU_HEIGHT, null, event);
  };

  const openCard = (groupId: string | null, anchor: HTMLElement | null, event?: Event): void => {
    closePanel();
    panel = createElement("div");
    panel.setAttribute(CARD_ATTR, groupId ?? "");
    panel.setAttribute("role", "dialog");
    panel.className = `${WG_CLASS.panel} ${WG_CLASS.card}`;
    panelKind = "card";
    cardGroupId = groupId;
    const group = groupId === null ? null : readGroups(options.getData).find((item) => item.id === groupId);
    cardColor = group?.color ?? DEFAULT_COLOR;
    body.appendChild(panel);
    renderCard();
    anchorPanel(panel, CARD_WIDTH, CARD_HEIGHT, anchor, event);
  };

  /** `+` on a header: top-level rows that are visible and not yet in the group. */
  const renderMembers = (): void => {
    if (!panel) return;
    const group = panelGroupId === null ? null : readGroups(options.getData).find((item) => item.id === panelGroupId);
    if (!group) {
      closePanel();
      return;
    }
    clearChildren(panel);
    const caption = createElement("div");
    caption.className = WG_CLASS.label;
    caption.textContent = label("workspaceGroups.addMembers");
    panel.appendChild(caption);

    const seen = new Set<string>();
    const candidates = Array.from(segmentByEl.values())
      .filter((segment) => {
        if (seen.has(segment.key) || isHidden(segment.key) || group.workspaces.includes(segment.key)) return false;
        seen.add(segment.key);
        return true;
      })
      .sort((a, b) => a.index - b.index);
    if (candidates.length === 0) {
      const empty = createElement("div");
      empty.className = WG_CLASS.label;
      empty.textContent = label("workspaceGroups.addMembersEmpty");
      panel.appendChild(empty);
      return;
    }
    for (const segment of candidates) {
      panel.appendChild(
        spriteMenuRow(
          { [ACTION_ATTR]: "add-member", [PICK_ATTR]: segment.key },
          "folder-close",
          segmentTitle(segment.key),
          false,
        ),
      );
    }
  };

  /** Eye-off on a header: only this group's hidden members, restorable in place. */
  const renderHidden = (): void => {
    if (!panel) return;
    const group = panelGroupId === null ? null : readGroups(options.getData).find((item) => item.id === panelGroupId);
    if (!group) {
      closePanel();
      return;
    }
    clearChildren(panel);
    const caption = createElement("div");
    caption.className = WG_CLASS.label;
    caption.textContent = label("workspaceHide.manageHidden");
    panel.appendChild(caption);

    const keys = group.workspaces.filter(isHidden);
    if (keys.length === 0) {
      const empty = createElement("div");
      empty.className = WG_CLASS.label;
      empty.textContent = label("workspaceHide.manageHiddenEmpty");
      panel.appendChild(empty);
      return;
    }
    for (const key of keys) {
      panel.appendChild(
        spriteMenuRow(
          { [ACTION_ATTR]: "unhide-member", [PICK_ATTR]: key },
          "folder-close",
          segmentTitle(key),
          false,
        ),
      );
    }
    const separator = createElement("div");
    separator.className = WG_CLASS.separator;
    separator.setAttribute("aria-hidden", "true");
    panel.appendChild(separator);
    const all = panelButton(
      { [ACTION_ATTR]: "unhide-group-hidden" },
      `${WG_CLASS.item} ${WG_CLASS.primary}`,
      label("workspaceHide.unhideAll"),
    );
    panel.appendChild(all);
  };

  const openGroupPanel = (kind: "members" | "hidden", groupId: string, anchor: HTMLElement): void => {
    closePanel();
    panel = createElement("div");
    panel.setAttribute(GROUP_PANEL_ATTR, kind);
    panel.setAttribute("role", "menu");
    panel.className = `${WG_CLASS.panel} ${WG_CLASS.menu}`;
    panelKind = kind;
    panelGroupId = groupId;
    body.appendChild(panel);
    if (kind === "members") renderMembers();
    else renderHidden();
    anchorPanel(panel, MENU_WIDTH, MENU_HEIGHT, anchor);
  };

  const refreshPanel = (): void => {
    if (!panel) return;
    if (panelKind === "members") renderMembers();
    else if (panelKind === "hidden") renderHidden();
    else if (panelKind === "menu") renderMenu();
  };

  const cardNameValue = (): string => {
    const input = cardInput;
    return input && typeof input.value === "string" ? input.value : "";
  };

  const commitCard = (): void => {
    const name = cardNameValue();
    const color = cardColor;
    const groupId = cardGroupId;
    const keys = [...panelKeys];
    closePanel();
    if (groupId === null) {
      if (keys.length === 0) return;
      createGroup(name, color, keys);
      clearSelection();
      return;
    }
    updateGroup(groupId, name, color);
  };

  const handlePanelAction = (target: HTMLElement): void => {
    const action = target.getAttribute(ACTION_ATTR);
    if (action === "close") {
      closePanel();
      return;
    }
    if (panelKind === "card") {
      if (action === "color") {
        cardColor = accentOf(target.getAttribute(DOT_ATTR));
        paintCardDots();
        return;
      }
      if (action === "cancel") {
        closePanel();
        return;
      }
      if (action === "save") {
        commitCard();
        return;
      }
      if (action === "dissolve") {
        const groupId = cardGroupId;
        closePanel();
        if (groupId !== null) dissolveGroup(groupId);
      }
      return;
    }
    if (panelKind === "members") {
      const groupId = panelGroupId;
      const key = target.getAttribute(PICK_ATTR);
      if (action === "add-member" && groupId && key) {
        assignKeysToGroup(groupId, [key]);
        refreshPanel();
      }
      return;
    }
    if (panelKind === "hidden") {
      const key = target.getAttribute(PICK_ATTR);
      if (action === "unhide-member" && key) {
        options.unhideWorkspaces?.([key]);
        refreshPanel();
        return;
      }
      if (action === "unhide-group-hidden" && panelGroupId !== null) {
        const group = readGroups(options.getData).find((item) => item.id === panelGroupId);
        const keys = group?.workspaces.filter(isHidden) ?? [];
        if (keys.length > 0) options.unhideWorkspaces?.(keys);
        refreshPanel();
      }
      return;
    }
    if (action === "new-group") {
      const keys = [...panelKeys];
      openCard(null, null);
      panelKeys = keys;
      return;
    }
    if (action === "assign") {
      const groupId = target.getAttribute(PICK_ATTR);
      const keys = [...panelKeys];
      closePanel();
      if (groupId) {
        assignKeysToGroup(groupId, keys);
        clearSelection();
      }
      return;
    }
    if (action === "hide-workspaces") {
      const keys = [...panelKeys];
      closePanel();
      options.hideWorkspaces?.(keys);
      clearSelection();
      return;
    }
    if (action === "remove") {
      const keys = [...panelKeys];
      closePanel();
      ungroupKeys(keys);
      clearSelection();
    }
  };

  // ── Interaction ───────────────────────────────────────────────────────────
  const emitClick = (event: Event): boolean => {
    return (event as MouseEvent).button === undefined || (event as MouseEvent).button === 0;
  };

  const onClick = (event: Event): void => {
    if (disposed) return;
    const target = event.target as Node | null;
    if (!target || target.nodeType !== 1) {
      closePanel();
      return;
    }
    const element = target as HTMLElement;
    if (panel && isInside(element, panel)) {
      event.preventDefault?.();
      event.stopPropagation?.();
      const holder = closestAttr(element, ACTION_ATTR);
      if (holder) handlePanelAction(holder);
      return;
    }
    const header = closestAttr(element, HEADER_ATTR);
    if (header) {
      event.preventDefault?.();
      event.stopPropagation?.();
      const groupId = header.getAttribute(HEADER_ATTR) ?? "";
      const holder = closestAttr(element, ACTION_ATTR);
      const action = holder?.getAttribute(ACTION_ATTR) ?? null;
      closePanel();
      if (action === "edit") {
        openCard(groupId === "" ? null : groupId, header);
        return;
      }
      if (action === "add-members" && groupId !== "" && holder) {
        openGroupPanel("members", groupId, holder);
        return;
      }
      if (action === "manage-hidden" && groupId !== "" && holder) {
        openGroupPanel("hidden", groupId, holder);
        return;
      }
      if (groupId !== "") toggleGroup(groupId, header);
      return;
    }
    const row = closestAttr(element, ROW_KEY_ATTR);
    const segment = row ? segmentByRow.get(row) : undefined;
    if (segment) {
      if (!emitClick(event)) return;
      if ((event as MouseEvent).shiftKey === true || (event as MouseEvent).ctrlKey === true || (event as MouseEvent).metaKey === true) {
        event.preventDefault?.();
        event.stopPropagation?.();
        toggleSelection(segment.key);
        return;
      }
      closePanel();
      clearSelection();
      return;
    }
    closePanel();
    clearSelection();
  };

  const onContextMenu = (event: Event): void => {
    if (disposed) return;
    const target = event.target as Node | null;
    if (!target || target.nodeType !== 1) return;
    const element = target as HTMLElement;
    if (panel && isInside(element, panel)) {
      event.preventDefault?.();
      return;
    }
    const header = closestAttr(element, HEADER_ATTR);
    if (header) {
      event.preventDefault?.();
      event.stopPropagation?.();
      const groupId = header.getAttribute(HEADER_ATTR) ?? "";
      openCard(groupId === "" ? null : groupId, header, event);
      return;
    }
    const row = closestAttr(element, ROW_KEY_ATTR);
    const segment = row ? segmentByRow.get(row) : undefined;
    if (segment) {
      event.preventDefault?.();
      event.stopPropagation?.();
      if (!selected.has(segment.key)) {
        selected.clear();
        selected.add(segment.key);
        syncAll();
      }
      openMenu([...selected], event);
      return;
    }
    closePanel();
  };

  const onKeyDown = (event: Event): void => {
    if (disposed) return;
    const key = (event as KeyboardEvent).key;
    const target = event.target as Node | null;
    if (key === "Escape") {
      if (panel) {
        event.preventDefault?.();
        event.stopPropagation?.();
        closePanel();
        return;
      }
      if (selected.size > 0) {
        event.preventDefault?.();
        event.stopPropagation?.();
        clearSelection();
      }
      return;
    }
    if (!target || target.nodeType !== 1) return;
    if (key === "Enter" && panelKind === "card" && cardInput && isInside(target, cardInput)) {
      event.preventDefault?.();
      event.stopPropagation?.();
      commitCard();
      return;
    }
    const element = target as HTMLElement;
    if (isTextInput(element) || panel !== null) return;
    if (key !== "Enter" && key !== " ") return;
    const header = closestAttr(element, HEADER_ATTR);
    if (!header || closestAttr(element, ACTION_ATTR)) return;
    event.preventDefault?.();
    event.stopPropagation?.();
    const groupId = header.getAttribute(HEADER_ATTR);
    if (groupId) toggleGroup(groupId, header);
  };

  // ── Drag and drop ─────────────────────────────────────────────────────────
  const clearDropMarker = (): void => {
    if (dropEl) removeAttr(dropEl, DROP_ATTR);
    dropEl = null;
    dropKind = null;
    dropGroupId = null;
    dropSlot = null;
  };

  const setDropMarker = (el: HTMLElement, kind: DropKind): void => {
    if (dropEl === el && dropKind === kind) return;
    if (dropEl && dropEl !== el) removeAttr(dropEl, DROP_ATTR);
    dropEl = el;
    dropKind = kind;
    el.setAttribute?.(DROP_ATTR, kind);
  };

  const resetDrag = (): void => {
    dragKey = null;
    dragGroupId = null;
    clearDropMarker();
  };

  /** The header (and the last visible member) of a rendered group. */
  const groupAnchor = (groupId: string): { header: HTMLElement; last: HTMLElement | null } | null => {
    for (const map of railsByTree.values()) {
      const rail = map.get(groupId);
      if (!rail) continue;
      const source = railSources.get(rail);
      if (!source) continue;
      return {
        header: source.header,
        // A collapsed group ends at its header; its members are hidden.
        last: source.collapsed ? null : source.members[source.members.length - 1] ?? null,
      };
    }
    return null;
  };

  /** Official `workspaceGroupHalf` rule: the pointer's half of `el`'s box. */
  const halfOf = (el: HTMLElement, event: Event): DropKind => {
    const rect = typeof el.getBoundingClientRect === "function" ? el.getBoundingClientRect() : null;
    const pointer = num((event as MouseEvent).clientY);
    return rect && pointer >= rect.top + rect.height / 2 ? "after" : "before";
  };

  /** The top-level segment under a drag target, whatever node the pointer hits. */
  const segmentAt = (node: Node | null): TreeSegment | null => {
    let cursor: Node | null = node;
    while (cursor) {
      if (cursor.nodeType === 1) {
        const el = cursor as HTMLElement;
        const byEl = segmentByEl.get(el);
        if (byEl) return byEl;
        const byRow = segmentByRow.get(el);
        if (byRow) return byRow;
      }
      cursor = cursor.parentNode;
    }
    return null;
  };

  const onDragStart = (event: Event): void => {
    if (disposed) return;
    const target = event.target as Node | null;
    if (!target || target.nodeType !== 1) return;
    // A group header drags the whole group; the official rows stay untouched.
    const header = closestAttr(target, HEADER_ATTR);
    const draggedGroup = header?.getAttribute(HEADER_ATTR) ?? "";
    if (draggedGroup !== "") {
      event.stopPropagation?.();
      dragGroupId = draggedGroup;
      dragKey = null;
      clearDropMarker();
      return;
    }
    const segment = segmentAt(target);
    if (!segment) return;
    dragKey = segment.key;
    dragGroupId = null;
    clearDropMarker();
  };

  const onDragOver = (event: Event): void => {
    if (disposed) return;
    const target = event.target as Node | null;
    if (!target || target.nodeType !== 1) return;
    const element = target as HTMLElement;

    if (dragGroupId !== null) {
      const header = closestAttr(element, HEADER_ATTR);
      const segment = header ? null : segmentAt(target);
      const targetGroupId = header
        ? header.getAttribute(HEADER_ATTR)
        : (segment?.el.getAttribute(MEMBER_ATTR) ?? null);
      if (targetGroupId) {
        if (targetGroupId === dragGroupId) {
          clearDropMarker();
          return;
        }
        const anchor = groupAnchor(targetGroupId);
        if (!anchor) return;
        event.preventDefault?.();
        const kind = halfOf(header ?? segment?.row ?? anchor.header, event);
        dropGroupId = targetGroupId;
        dropSlot = null;
        setDropMarker(kind === "after" ? (anchor.last ?? anchor.header) : anchor.header, kind);
        return;
      }
      // Otherwise the whole group may land among the ungrouped workspaces.
      if (!segment || segment.el.getAttribute(MEMBER_ATTR)) {
        clearDropMarker();
        return;
      }
      event.preventDefault?.();
      const kind = halfOf(segment.row, event);
      dropGroupId = null;
      dropSlot = segment.index;
      setDropMarker(segment.el, kind);
      return;
    }

    if (dragKey === null) return;
    const header = closestAttr(element, HEADER_ATTR);
    if (header) {
      event.preventDefault?.();
      setDropMarker(header, "into");
      return;
    }
    const segment = segmentAt(target);
    if (!segment) return;
    event.preventDefault?.();
    setDropMarker(segment.el, halfOf(segment.row, event));
  };

  /**
   * Move a whole group to the target block, persisting the new slot so the
   * position survives a reload.
   */
  const placeGroup = (
    groupId: string,
    targetGroupId: string | null,
    targetSlot: number | null,
    kind: DropKind,
  ): void => {
    const groups = readGroups(options.getData);
    const from = groups.findIndex((group) => group.id === groupId);
    const moved = groups[from];
    if (!moved) return;
    const rest = groups.filter((group) => group.id !== groupId);
    let slot: number;
    let insertAt = rest.length;
    if (targetGroupId !== null) {
      const index = rest.findIndex((group) => group.id === targetGroupId);
      if (index === -1) return;
      slot = resolvedSlots.get(targetGroupId) ?? rest[index]?.slot ?? 0;
      insertAt = kind === "before" ? index : index + 1;
    } else if (targetSlot !== null) {
      // An ungrouped row is an insertion point in the original tree order.
      slot = Math.max(0, kind === "before" ? targetSlot : targetSlot + 1);
    } else {
      return;
    }
    const next = [...rest];
    next.splice(insertAt, 0, { ...moved, slot });
    const unchanged = next.every(
      (group, index) => group.id === groups[index]?.id && group.slot === groups[index]?.slot,
    );
    if (unchanged) return;
    commitGroups(next);
  };

  const onDrop = (event: Event): void => {
    if (disposed) return;
    if (dragGroupId !== null) {
      const groupId = dragGroupId;
      const targetGroupId = dropGroupId;
      const targetSlot = dropSlot;
      const kind = dropKind;
      event.preventDefault?.();
      event.stopPropagation?.();
      resetDrag();
      if (kind === "before" || kind === "after") placeGroup(groupId, targetGroupId, targetSlot, kind);
      return;
    }
    if (dragKey === null || dropEl === null || dropKind === null) {
      resetDrag();
      return;
    }
    event.preventDefault?.();
    event.stopPropagation?.();
    const workspaceKey = dragKey;
    const target = dropEl;
    const kind = dropKind;
    resetDrag();

    if (kind === "into") {
      const groupId = target.getAttribute(HEADER_ATTR);
      if (groupId) moveWorkspace(workspaceKey, groupId);
      return;
    }
    const segment = segmentByEl.get(target) ?? segmentAt(target);
    if (!segment) return;
    const groupId = target.getAttribute(MEMBER_ATTR);
    if (!groupId) {
      moveWorkspace(workspaceKey, null);
      return;
    }
    const group = readGroups(options.getData).find((item) => item.id === groupId);
    const members = group?.workspaces ?? [];
    const index = members.indexOf(segment.key);
    const at = index === -1 ? members.length : kind === "before" ? index : index + 1;
    moveWorkspace(workspaceKey, groupId, at);
  };

  const onDragEnd = (): void => {
    resetDrag();
  };

  // ── Applying the grouping ─────────────────────────────────────────────────
  const applyTree = (tree: HTMLElement, segments: TreeSegment[], groups: readonly WorkspaceGroupDef[]): void => {
    treeEls.add(tree);
    if (tree.getAttribute(TREE_ATTR) !== "true") {
      tree.setAttribute(TREE_ATTR, "true");
      layoutChanged = true;
    }
    // Tell the stylesheet whether the shipped StateDot is available; the CSS
    // ring only draws while this attribute is absent.
    if (nativeMount !== null) setAttr(tree, NATIVE_ATTR, "true");
    else removeAttr(tree, NATIVE_ATTR);

    const segmentByKey = new Map<string, TreeSegment>();
    for (const segment of segments) {
      segmentByRow.set(segment.row, segment);
      segmentByEl.set(segment.el, segment);
      if (!segmentByKey.has(segment.key)) segmentByKey.set(segment.key, segment);
    }

    const claimed = new Set<string>();
    const active: Array<{ group: WorkspaceGroupDef; members: TreeSegment[]; slot: number }> = [];
    for (const group of groups) {
      const members: TreeSegment[] = [];
      let firstIndex: number | null = null;
      for (const key of group.workspaces) {
        if (claimed.has(key)) continue;
        const segment = segmentByKey.get(key);
        if (!segment) continue;
        claimed.add(key);
        if (firstIndex === null) firstIndex = segment.index;
        // Hidden members are still claimed so they never reappear as ungrouped
        // rows, but they take no part in counting, rails or status bubbling.
        if (isHidden(key)) continue;
        members.push(segment);
      }
      // A group whose every member is hidden keeps its header, so the group
      // can still be restored from the sidebar.
      if (firstIndex === null) continue;
      // A group is anchored to the tree slot of its first selected workspace;
      // a group without a stored slot sits exactly where that workspace was.
      const wanted = group.slot ?? firstIndex ?? segments.length;
      active.push({ group, members, slot: Math.max(0, Math.min(wanted, segments.length)) });
    }

    for (const segment of segments) {
      segmentEls.add(segment.el);
      if (isHidden(segment.key)) {
        cancelMemberAnim(segment.el);
        let cleaned = false;
        cleaned = removeAttr(segment.el, MEMBER_ATTR) || cleaned;
        cleaned = removeAttr(segment.el, COLOR_ATTR) || cleaned;
        cleaned = removeAttr(segment.el, COLLAPSED_ATTR) || cleaned;
        cleaned = removeAttr(segment.el, END_ATTR) || cleaned;
        cleaned = removeAttr(segment.el, SELECTED_ATTR) || cleaned;
        if (cleaned) layoutChanged = true;
        clearOrder(segment.el);
        orderEls.delete(segment.el);
        removeAttr(segment.row, STATUS_ATTR);
        statusRows.delete(segment.row);
        continue;
      }
      const isSelected = selected.has(segment.key);
      const selectionFlipped = isSelected
        ? setAttr(segment.el, SELECTED_ATTR, "true")
        : removeAttr(segment.el, SELECTED_ATTR);
      if (selectionFlipped) layoutChanged = true;
      const rowCollapsed = segment.row.getAttribute?.("aria-expanded") === "false";
      const wsStatus = rowCollapsed ? (workspaceStatuses.get(segment.key) ?? null) : null;
      if (wsStatus !== null) {
        setAttr(segment.row, STATUS_ATTR, wsStatus);
        statusRows.add(segment.row);
      } else {
        removeAttr(segment.row, STATUS_ATTR);
        statusRows.delete(segment.row);
      }
    }

    // Interleave group blocks with the ungrouped rows. A group anchored at slot
    // `s` renders before the row whose original index is `s`, so a slot reads
    // like an insertion point in the original tree order and two groups may
    // share one slot (definition order breaks the tie).
    type Block = {
      slot: number;
      rank: number;
      tie: number;
      entry: { group: WorkspaceGroupDef; members: TreeSegment[] } | null;
      segment: TreeSegment | null;
    };
    const blocks: Block[] = [];
    for (let index = 0; index < active.length; index += 1) {
      const entry = active[index];
      if (!entry) continue;
      blocks.push({ slot: entry.slot, rank: 0, tie: index, entry: { group: entry.group, members: entry.members }, segment: null });
    }
    for (const segment of segments) {
      if (claimed.has(segment.key) || isHidden(segment.key)) continue;
      blocks.push({ slot: segment.index, rank: 1, tie: segment.index, entry: null, segment });
    }
    blocks.sort((a, b) => a.slot - b.slot || a.rank - b.rank || a.tie - b.tie);

    const liveGroupIds = new Set<string>();
    /** Rows that should carry a native overlay after this pass. */
    const desiredLoaders = new Set<string>();
    const wantsLoader = (key: string, row: HTMLElement): boolean =>
      row.getAttribute?.("aria-expanded") === "false" && workspaceStatuses.get(key) === "ongoing";
    let cursor = 0;
    for (const block of blocks) {
      const base = cursor * GROUP_ORDER_STRIDE;
      if (block.segment) {
        const segment = block.segment;
        cancelMemberAnim(segment.el);
        removeAttr(segment.el, MEMBER_ATTR);
        removeAttr(segment.el, COLLAPSED_ATTR);
        removeAttr(segment.el, ANIMATING_ATTR);
        removeAttr(segment.el, COLOR_ATTR);
        removeAttr(segment.el, END_ATTR);
        if (setOrder(segment.el, base)) layoutChanged = true;
        orderEls.add(segment.el);
        if (wantsLoader(segment.key, segment.row)) desiredLoaders.add(segment.key);
        cursor += 1;
        continue;
      }
      const entry = block.entry;
      if (!entry) continue;
      const { group, members } = entry;
      const color = group.color ?? DEFAULT_COLOR;
      const isCollapsed = collapsed.has(group.id);
      liveGroupIds.add(group.id);
      resolvedSlots.set(group.id, block.slot);

      const header = ensureHeader(tree, group.id);
      if (setOrder(header, base)) layoutChanged = true;
      orderEls.add(header);
      const headerEnd = isCollapsed ? setAttr(header, END_ATTR, "true") : removeAttr(header, END_ATTR);
      if (headerEnd) layoutChanged = true;
      const hiddenCount = group.workspaces.filter(
        (key) => segmentByKey.has(key) && isHidden(key),
      ).length;
      renderHeader(header, group, members.length, isCollapsed, hiddenCount);
      const groupStatus = isCollapsed
        ? aggregateGroupStatus(
            members.map((member) => member.key),
            workspaceStatuses,
          )
        : null;
      if (groupStatus !== null) setAttr(header, STATUS_ATTR, groupStatus);
      else removeAttr(header, STATUS_ATTR);
      syncHeaderLoader(header, isCollapsed, groupStatus);

      const rail = ensureRail(tree, group.id, color);
      railSources.set(rail, {
        header,
        members: members.map((member) => member.el),
        collapsed: isCollapsed,
      });

      for (let memberIndex = 0; memberIndex < members.length; memberIndex += 1) {
        const member = members[memberIndex];
        if (!member) continue;
        const isLast = memberIndex === members.length - 1;
        segmentEls.add(member.el);
        if (setOrder(member.el, base + memberIndex + 1)) layoutChanged = true;
        orderEls.add(member.el);
        if (setAttr(member.el, MEMBER_ATTR, group.id)) layoutChanged = true;
        if (setAttr(member.el, COLOR_ATTR, color)) layoutChanged = true;
        // A collapsed group hides its members, so their overlays must not
        // float over rows nobody can see.
        if (!isCollapsed && wantsLoader(member.key, member.row)) desiredLoaders.add(member.key);
        const hidden = isCollapsed ? setAttr(member.el, COLLAPSED_ATTR, "true") : removeAttr(member.el, COLLAPSED_ATTR);
        if (hidden) layoutChanged = true;
        const ends = isLast && !isCollapsed ? setAttr(member.el, END_ATTR, "true") : removeAttr(member.el, END_ATTR);
        if (ends) layoutChanged = true;
      }
      cursor += members.length + 1;
    }

    const map = headersByTree.get(tree);
    if (map) {
      for (const [groupId, header] of Array.from(map.entries())) {
        if (liveGroupIds.has(groupId)) continue;
        removeNode(header);
        headerContentKey.delete(header);
        map.delete(groupId);
        if (orderEls.delete(header)) layoutChanged = true;
        layoutChanged = true;
      }
    }

    const railMap = railsByTree.get(tree);
    if (railMap) {
      for (const [groupId, rail] of Array.from(railMap.entries())) {
        if (liveGroupIds.has(groupId)) continue;
        removeNode(rail);
        railSources.delete(rail);
        railMap.delete(groupId);
        layoutChanged = true;
      }
    }

    for (const child of childElements(tree)) {
      if (child.hasAttribute?.(HEADER_ATTR)) continue;
      if (child.hasAttribute?.(RAIL_ATTR)) continue;
      if (child.hasAttribute?.(LOADER_ATTR)) continue;
      if (segments.some((segment) => segment.el === child)) continue;
      // Non-segment children (empty state, drop indicators) stay at the bottom.
      if (setOrder(child as HTMLElement, (cursor + 1) * GROUP_ORDER_STRIDE)) layoutChanged = true;
      orderEls.add(child as HTMLElement);
    }

    // Reconcile overlays once the group visibility is final: anything that
    // left the ongoing state, expanded, or moved under a collapsed group is
    // unmounted here, and only visible ongoing rows gain one.
    for (const key of Array.from(loadersByTree.get(tree)?.keys() ?? [])) {
      if (!desiredLoaders.has(key)) unmountRowLoader(tree, key);
    }
    for (const segment of segments) {
      if (!desiredLoaders.has(segment.key)) continue;
      mountRowLoader(tree, segment.key, segment.row);
    }

    scheduleRails();
    chaseLoaders();
  };

  const syncAll = (): void => {
    if (disposed) return;
    layoutChanged = false;
    const trees =
      typeof document.querySelectorAll === "function"
        ? Array.from(document.querySelectorAll<HTMLElement>(TREE_SELECTOR))
        : [];
    const groups = readGroups(options.getData);
    resolvedSlots.clear();
    const liveTrees = new Set<HTMLElement>();
    const liveRows = new Set<HTMLElement>();
    const liveSegments = new Set<HTMLElement>();
    const liveKeys = new Set<string>();

    for (const tree of trees) {
      if (!tree || tree.nodeType !== 1) continue;
      const segments = collectSegments(tree);
      if (segments.length === 0) {
        teardownTree(tree);
        continue;
      }
      liveTrees.add(tree);
      for (const segment of segments) {
        liveRows.add(segment.row);
        liveSegments.add(segment.el);
        liveKeys.add(segment.key);
      }
      applyTree(tree, segments, groups);
    }

    for (const row of Array.from(segmentByRow.keys())) {
      if (!liveRows.has(row)) segmentByRow.delete(row);
    }
    for (const el of Array.from(segmentByEl.keys())) {
      if (!liveSegments.has(el)) segmentByEl.delete(el);
    }
    for (const tree of Array.from(headersByTree.keys())) {
      if (!liveTrees.has(tree)) teardownTree(tree);
    }
    for (const tree of Array.from(treeEls)) {
      if (!liveTrees.has(tree)) teardownTree(tree);
    }

    if (selected.size > 0) {
      let pruned = false;
      for (const key of Array.from(selected)) {
        if (liveKeys.has(key)) continue;
        selected.delete(key);
        pruned = true;
      }
      if (pruned && panelKind === "menu") closePanel();
    }

    if (panelKind === "card" && cardGroupId !== null && !groups.some((group) => group.id === cardGroupId)) {
      closePanel();
    }
    if (
      (panelKind === "members" || panelKind === "hidden") &&
      panelGroupId !== null &&
      !groups.some((group) => group.id === panelGroupId)
    ) {
      closePanel();
    }
    syncRailObservers();
    if (layoutChanged) options.onLayoutChange?.();
  };

  const teardownTree = (tree: HTMLElement): void => {
    stopScrollAnchor();
    clearTreeLoaders(tree);
    const map = headersByTree.get(tree);
    if (map) {
      for (const header of map.values()) {
        unmountHeaderLoader(header);
        removeNode(header);
        headerContentKey.delete(header);
      }
      headersByTree.delete(tree);
    }
    const railMap = railsByTree.get(tree);
    if (railMap) {
      for (const rail of railMap.values()) {
        removeNode(rail);
        railSources.delete(rail);
      }
      railsByTree.delete(tree);
    }
    for (const el of Array.from(segmentEls)) {
      if (!isInside(el, tree)) continue;
      cancelMemberAnim(el);
      removeAttr(el, MEMBER_ATTR);
      removeAttr(el, COLLAPSED_ATTR);
      removeAttr(el, ANIMATING_ATTR);
      removeAttr(el, COLOR_ATTR);
      removeAttr(el, END_ATTR);
      removeAttr(el, SELECTED_ATTR);
      clearMaxHeight(el);
      segmentEls.delete(el);
    }
    for (const row of Array.from(statusRows)) {
      if (!isInside(row, tree)) continue;
      removeAttr(row, STATUS_ATTR);
      statusRows.delete(row);
    }
    for (const el of Array.from(orderEls)) {
      if (!isInside(el, tree)) continue;
      clearOrder(el);
      orderEls.delete(el);
    }
    tree.removeAttribute?.(TREE_ATTR);
    tree.removeAttribute?.(NATIVE_ATTR);
    treeEls.delete(tree);
  };

  const scheduleSync = (): void => {
    if (disposed || scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      if (!disposed) syncAll();
    });
  };

  const isOwnNode = (node: Node): boolean => {
    if (node.nodeType !== 1) return false;
    const el = node as Element;
    return (
      el.hasAttribute?.(HEADER_ATTR) ||
      el.hasAttribute?.(RAIL_ATTR) ||
      el.hasAttribute?.(MENU_ATTR) ||
      el.hasAttribute?.(CARD_ATTR) ||
      el.hasAttribute?.(GROUP_PANEL_ATTR) ||
      el.hasAttribute?.(TREE_ATTR)
    );
  };

  const onMutations = (records: MutationRecord[]): void => {
    if (disposed) return;
    if (!Array.isArray(records) || records.length === 0) {
      scheduleSync();
      return;
    }
    for (const record of records) {
      if (record.type === "attributes") {
        if (record.target && isOwnNode(record.target)) continue;
        scheduleSync();
        return;
      }
      if (record.type !== "childList") {
        scheduleSync();
        return;
      }
      const changed = [...Array.from(record.addedNodes ?? []), ...Array.from(record.removedNodes ?? [])];
      if (changed.length === 0 || changed.some((node) => !isOwnNode(node))) {
        scheduleSync();
        return;
      }
    }
  };

  // ── Wiring ────────────────────────────────────────────────────────────────
  body.addEventListener("click", onClick, true);
  body.addEventListener("contextmenu", onContextMenu, true);
  body.addEventListener("keydown", onKeyDown, true);
  body.addEventListener("dragstart", onDragStart, true);
  body.addEventListener("dragover", onDragOver, true);
  body.addEventListener("drop", onDrop, true);
  body.addEventListener("dragend", onDragEnd, true);
  // A pointer resting on a row must hide its overlay before the official
  // folder→chevron swap shows through.
  body.addEventListener("mouseover", onPointerOver, true);
  body.addEventListener("mouseout", onPointerOut, true);

  const unsubscribeHidden = options.subscribeHidden?.(scheduleSync) ?? null;
  const observer = new MutationObserver(onMutations);
  observer.observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });

  syncAll();

  const dispose = Object.assign(
    () => {
      if (disposed) return;
      disposed = true;
      scheduled = false;
      stopScrollAnchor();
      if (railFrame !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(railFrame);
      railFrame = null;
      if (loaderFrame !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(loaderFrame);
      loaderFrame = null;
      loaderFramesLeft = 0;
      resizeObserver?.disconnect();
      observer.disconnect();
      unsubscribeHidden?.();
      body.removeEventListener?.("click", onClick, true);
      body.removeEventListener?.("contextmenu", onContextMenu, true);
      body.removeEventListener?.("keydown", onKeyDown, true);
      body.removeEventListener?.("dragstart", onDragStart, true);
      body.removeEventListener?.("dragover", onDragOver, true);
      body.removeEventListener?.("drop", onDrop, true);
      body.removeEventListener?.("dragend", onDragEnd, true);
      closePanel();
      resetDrag();
      body.removeEventListener?.("mouseover", onPointerOver, true);
      body.removeEventListener?.("mouseout", onPointerOut, true);
      for (const map of headersByTree.values()) {
        for (const header of map.values()) {
          unmountHeaderLoader(header);
          removeNode(header);
        }
      }
      headersByTree.clear();
      for (const map of loadersByTree.values()) {
        for (const record of map.values()) {
          record.unmount();
          removeNode(record.node);
        }
      }
      loadersByTree.clear();
      headerLoaders.clear();
      for (const map of railsByTree.values()) {
        for (const rail of map.values()) removeNode(rail);
      }
      railsByTree.clear();
      railSources.clear();
      resolvedSlots.clear();
      for (const cleanup of Array.from(memberAnimCleanup.values())) cleanup();
      memberAnimCleanup.clear();
      for (const el of segmentEls) {
        removeAttr(el, MEMBER_ATTR);
        removeAttr(el, COLLAPSED_ATTR);
        removeAttr(el, ANIMATING_ATTR);
        removeAttr(el, COLOR_ATTR);
        removeAttr(el, END_ATTR);
        removeAttr(el, SELECTED_ATTR);
        clearMaxHeight(el);
      }
      segmentEls.clear();
      for (const row of statusRows) removeAttr(row, STATUS_ATTR);
      statusRows.clear();
      for (const el of orderEls) clearOrder(el);
      orderEls.clear();
      for (const tree of treeEls) {
        tree.removeAttribute?.(TREE_ATTR);
        tree.removeAttribute?.(NATIVE_ATTR);
      }
      treeEls.clear();
      segmentByRow.clear();
      segmentByEl.clear();
      selected.clear();
    },
    {
      refresh: () => {
        if (!disposed) syncAll();
      },
      setStatuses: (next: ReadonlyMap<string, CollapsedStatus>) => {
        // Status snapshots republish on every turn boundary and list mutation;
        // identical content must not cost another full-DOM pass.
        if (sameStatuses(workspaceStatuses, next)) return;
        workspaceStatuses = next;
        if (!disposed) scheduleSync();
      },
    },
  );
  return dispose;
}
