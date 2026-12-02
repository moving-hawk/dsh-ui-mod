/**
 * Left-sidebar workspace groups.
 *
 * The official sidebar renders every top-level workspace as a `.groupSection`
 * div that is a direct child of one `[role="tree"]` element (flat lists and the
 * search tree have different shapes and are therefore left alone). This
 * controller groups those sections **visually** with CSS Flex `order`:
 *
 *   - the tree gets `data-rs-wsg-tree="true"` (and `display: flex` in the
 *     stylesheet); every non-empty group gets a plugin-owned header row
 *     `[data-rs-wsg-header="<groupId>"]` at `order = i * 1000`, and its
 *     workspace sections get `data-rs-wsg-member="<groupId>"` at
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
 *     (before/after it), following the official `workspaceGroupHalf` rule.
 *
 * `dispose()` (or switching the feature off) removes every node, every
 * `data-rs-wsg-*` attribute and every inline `style.order`, so the official
 * markup is byte-identical again.
 */
import { ACCENT_IDS, normalizeWorkspaceGroupsData } from "./schema.ts";
import { WG_CLASS } from "./styles.ts";
import type { AccentId, Translate, WorkspaceGroupDef } from "./types.ts";

export interface WorkspaceGroupsOptions {
  /** Read the persisted JSON blob (already normalized by `schema.ts`). */
  readonly getData: () => string;
  /** Persist a new JSON blob; the caller routes it through the settings form. */
  readonly setData: (next: string) => void;
  readonly t: Translate;
  /** Called after a layout-affecting change so the host can refresh dependants. */
  readonly onLayoutChange?: () => void;
}

export type WorkspaceGroupsHandle = (() => void) & { refresh: () => void };

const TREE_SELECTOR = '[role="tree"]';
const ROW_KEY_ATTR = "data-row-key";
const WORKSPACE_ROW_PREFIX = "workspace:";
const TREE_ATTR = "data-rs-wsg-tree";
const HEADER_ATTR = "data-rs-wsg-header";
const MEMBER_ATTR = "data-rs-wsg-member";
const COLLAPSED_ATTR = "data-rs-wsg-collapsed";
const SELECTED_ATTR = "data-rs-wsg-selected";
const COLOR_ATTR = "data-rs-wsg-color";
const END_ATTR = "data-rs-wsg-end";
const DROP_ATTR = "data-rs-wsg-drop";
const MENU_ATTR = "data-rs-wsg-menu";
const CARD_ATTR = "data-rs-wsg-card";
const ACTION_ATTR = "data-rs-wsg-action";
const PICK_ATTR = "data-rs-wsg-pick";
const DOT_ATTR = "data-rs-wsg-dot";
const NAME_INPUT_ATTR = "data-rs-wsg-name-input";
const STORAGE_KEY = "dsh-ui-mod:workspace-groups-collapsed:v1";
/** Gap between two groups in the Flex order space; also the member stride. */
const GROUP_ORDER_STRIDE = 1000;
/** Sorts below every group so ungrouped workspaces stay last, in tree order. */
const UNGROUPED_BASE = 100000;
const DEFAULT_COLOR: AccentId = "blue";
const MENU_WIDTH = 216;
const MENU_HEIGHT = 232;
const CARD_WIDTH = 236;
const CARD_HEIGHT = 188;
const EDGE_MARGIN = 8;

interface TreeSegment {
  /** Direct child of `[role="tree"]` that owns one top-level workspace. */
  el: HTMLElement;
  /** Workspace key without the `workspace:` prefix. */
  key: string;
  /** The `[data-row-key^="workspace:"]` row inside the segment. */
  row: HTMLElement;
}

type DropKind = "into" | "before" | "after";

/** Element children without depending on a live `HTMLCollection`. */
function childElements(el: Element): Element[] {
  if (el.children) return Array.from(el.children);
  return Array.from(el.childNodes ?? []).filter((node): node is Element => node.nodeType === 1);
}

function readRowKey(el: Element): string | null {
  const value = el.getAttribute?.(ROW_KEY_ATTR);
  return typeof value === "string" ? value : null;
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
      groups.push({ id: record.id, name: record.name, color: accentOf(record.color), workspaces });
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
    groups.map((group) => ({
      id: group.id,
      name: group.name,
      color: group.color ?? DEFAULT_COLOR,
      workspaces: group.workspaces,
    })),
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
    return Object.assign(() => {}, { refresh: () => {} });
  }

  const body = document.body;
  let disposed = false;
  let scheduled = false;
  let collapsed = readCollapsed();
  let layoutChanged = false;

  const headersByTree = new Map<HTMLElement, Map<string, HTMLElement>>();
  const headerContentKey = new WeakMap<HTMLElement, string>();
  const segmentByRow = new Map<HTMLElement, TreeSegment>();
  const segmentByEl = new Map<HTMLElement, TreeSegment>();
  const segmentEls = new Set<HTMLElement>();
  const orderEls = new Set<HTMLElement>();
  const treeEls = new Set<HTMLElement>();
  const selected = new Set<string>();

  let panel: HTMLElement | null = null;
  let panelKind: "menu" | "card" | null = null;
  let panelKeys: string[] = [];
  /** Card target; `null` means “create a new group”. */
  let cardGroupId: string | null = null;
  let cardColor: AccentId = DEFAULT_COLOR;
  let cardInput: HTMLInputElement | null = null;

  let lastAnchor: { x: number; y: number } = { x: EDGE_MARGIN, y: EDGE_MARGIN };

  let dragKey: string | null = null;
  let dropEl: HTMLElement | null = null;
  let dropKind: DropKind | null = null;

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
      { id, name: trimmed === "" ? label("workspaceGroups.untitled") : trimmed, color, workspaces: [...keys] },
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

  const toggleGroup = (groupId: string): void => {
    const next = new Set(collapsed);
    if (next.has(groupId)) next.delete(groupId);
    else next.add(groupId);
    collapsed = next;
    writeCollapsed(next);
    layoutChanged = true;
    syncAll();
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
  /** Find the top-level workspace row of a tree segment, skipping nested groups. */
  const findWorkspaceRow = (segment: HTMLElement): HTMLElement | null => {
    const own = readRowKey(segment);
    if (own !== null && own.startsWith(WORKSPACE_ROW_PREFIX)) return segment;
    const queue: Element[] = [segment];
    while (queue.length > 0) {
      const current = queue.shift();
      if (!current) break;
      for (const child of childElements(current)) {
        if (child.getAttribute?.("role") === "group") continue;
        if (child.hasAttribute?.(HEADER_ATTR)) continue;
        const key = readRowKey(child);
        if (key === null) {
          queue.push(child);
          continue;
        }
        if (key.startsWith(WORKSPACE_ROW_PREFIX)) return child as HTMLElement;
      }
    }
    return null;
  };

  const collectSegments = (tree: HTMLElement): TreeSegment[] => {
    const segments: TreeSegment[] = [];
    for (const child of childElements(tree)) {
      if (child.hasAttribute?.(HEADER_ATTR)) continue;
      const el = child as HTMLElement;
      const row = findWorkspaceRow(el);
      if (!row) continue;
      const key = readRowKey(row)?.slice(WORKSPACE_ROW_PREFIX.length) ?? "";
      if (key === "") continue;
      segments.push({ el, key, row });
    }
    return segments;
  };

  // ── Headers ───────────────────────────────────────────────────────────────
  const renderHeader = (
    header: HTMLElement,
    group: WorkspaceGroupDef,
    count: number,
    isCollapsed: boolean,
  ): void => {
    const color = group.color ?? DEFAULT_COLOR;
    const contentKey = `${group.name}|${count}|${isCollapsed ? 1 : 0}|${color}`;
    setAttr(header, "role", "button");
    setAttr(header, "tabindex", "0");
    setAttr(header, "aria-expanded", isCollapsed ? "false" : "true");
    setAttr(header, "aria-label", group.name);
    setAttr(header, COLOR_ATTR, color);
    if (isCollapsed) setAttr(header, COLLAPSED_ATTR, "true");
    else removeAttr(header, COLLAPSED_ATTR);
    if (headerContentKey.get(header) === contentKey) return;
    headerContentKey.set(header, contentKey);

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
    badge.setAttribute("data-rs-wsg-count", "true");
    badge.textContent = String(count);
    header.appendChild(badge);

    const actions = createElement("span");
    actions.className = WG_CLASS.actions;
    const more = createElement("button");
    more.setAttribute("type", "button");
    more.setAttribute(ACTION_ATTR, "edit");
    more.className = WG_CLASS.iconBtn;
    more.setAttribute("aria-label", label("workspaceGroups.edit"));
    more.setAttribute("title", label("workspaceGroups.edit"));
    more.setAttribute("aria-haspopup", "dialog");
    more.textContent = "···";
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

  // ── Floating panel (context menu and group card) ───────────────────────────
  const closePanel = (): void => {
    if (panel) removeNode(panel);
    panel = null;
    panelKind = null;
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
      if (on) setAttr(el, "data-rs-wsg-dot-on", "true");
      else removeAttr(el, "data-rs-wsg-dot-on");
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
      const action = closestAttr(element, ACTION_ATTR)?.getAttribute(ACTION_ATTR) ?? null;
      closePanel();
      if (action === "edit") {
        openCard(groupId === "" ? null : groupId, header);
        return;
      }
      if (groupId !== "") toggleGroup(groupId);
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
    if (groupId) toggleGroup(groupId);
  };

  // ── Drag and drop ─────────────────────────────────────────────────────────
  const clearDropMarker = (): void => {
    if (dropEl) removeAttr(dropEl, DROP_ATTR);
    dropEl = null;
    dropKind = null;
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
    clearDropMarker();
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
    const segment = segmentAt(target);
    if (!segment) return;
    dragKey = segment.key;
    clearDropMarker();
  };

  const onDragOver = (event: Event): void => {
    if (disposed || dragKey === null) return;
    const target = event.target as Node | null;
    if (!target || target.nodeType !== 1) return;
    const element = target as HTMLElement;
    const header = closestAttr(element, HEADER_ATTR);
    if (header) {
      event.preventDefault?.();
      setDropMarker(header, "into");
      return;
    }
    const segment = segmentAt(target);
    if (!segment) return;
    event.preventDefault?.();
    const rect = typeof segment.row.getBoundingClientRect === "function" ? segment.row.getBoundingClientRect() : null;
    const pointer = typeof (event as MouseEvent).clientY === "number" ? (event as MouseEvent).clientY : 0;
    const half = rect && pointer >= rect.top + rect.height / 2 ? "after" : "before";
    setDropMarker(segment.el, half);
  };

  const onDrop = (event: Event): void => {
    if (disposed) return;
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

    const segmentByKey = new Map<string, TreeSegment>();
    for (const segment of segments) {
      segmentByRow.set(segment.row, segment);
      segmentByEl.set(segment.el, segment);
      if (!segmentByKey.has(segment.key)) segmentByKey.set(segment.key, segment);
    }

    const claimed = new Set<string>();
    const active: Array<{ group: WorkspaceGroupDef; members: TreeSegment[] }> = [];
    for (const group of groups) {
      const members: TreeSegment[] = [];
      for (const key of group.workspaces) {
        if (claimed.has(key)) continue;
        const segment = segmentByKey.get(key);
        if (!segment) continue;
        claimed.add(key);
        members.push(segment);
      }
      if (members.length > 0) active.push({ group, members });
    }

    const liveGroupIds = new Set<string>();
    for (let index = 0; index < active.length; index += 1) {
      const entry = active[index];
      if (!entry) continue;
      const { group, members } = entry;
      const color = group.color ?? DEFAULT_COLOR;
      const base = index * GROUP_ORDER_STRIDE;
      const isCollapsed = collapsed.has(group.id);
      liveGroupIds.add(group.id);

      const header = ensureHeader(tree, group.id);
      if (setOrder(header, base)) layoutChanged = true;
      orderEls.add(header);
      const headerEnd = isCollapsed ? setAttr(header, END_ATTR, "true") : removeAttr(header, END_ATTR);
      if (headerEnd) layoutChanged = true;
      renderHeader(header, group, members.length, isCollapsed);

      for (let memberIndex = 0; memberIndex < members.length; memberIndex += 1) {
        const member = members[memberIndex];
        if (!member) continue;
        const isLast = memberIndex === members.length - 1;
        segmentEls.add(member.el);
        if (setOrder(member.el, base + memberIndex + 1)) layoutChanged = true;
        orderEls.add(member.el);
        if (setAttr(member.el, MEMBER_ATTR, group.id)) layoutChanged = true;
        if (setAttr(member.el, COLOR_ATTR, color)) layoutChanged = true;
        const hidden = isCollapsed ? setAttr(member.el, COLLAPSED_ATTR, "true") : removeAttr(member.el, COLLAPSED_ATTR);
        if (hidden) layoutChanged = true;
        const ends = isLast && !isCollapsed ? setAttr(member.el, END_ATTR, "true") : removeAttr(member.el, END_ATTR);
        if (ends) layoutChanged = true;
      }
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

    for (let index = 0; index < segments.length; index += 1) {
      const segment = segments[index];
      if (!segment) continue;
      segmentEls.add(segment.el);
      const isSelected = selected.has(segment.key);
      const selectionFlipped = isSelected
        ? setAttr(segment.el, SELECTED_ATTR, "true")
        : removeAttr(segment.el, SELECTED_ATTR);
      if (selectionFlipped) layoutChanged = true;
      if (claimed.has(segment.key)) continue;
      removeAttr(segment.el, MEMBER_ATTR);
      removeAttr(segment.el, COLLAPSED_ATTR);
      removeAttr(segment.el, COLOR_ATTR);
      removeAttr(segment.el, END_ATTR);
      // Ungrouped sections keep their original relative order, below every group.
      if (setOrder(segment.el, UNGROUPED_BASE + index)) layoutChanged = true;
      orderEls.add(segment.el);
    }

    for (const child of childElements(tree)) {
      if (child.hasAttribute?.(HEADER_ATTR)) continue;
      if (segments.some((segment) => segment.el === child)) continue;
      // Non-segment children (empty state, drop indicators) stay at the bottom.
      if (setOrder(child as HTMLElement, UNGROUPED_BASE + segments.length + 1)) layoutChanged = true;
      orderEls.add(child as HTMLElement);
    }
  };

  const syncAll = (): void => {
    if (disposed) return;
    layoutChanged = false;
    const trees =
      typeof document.querySelectorAll === "function"
        ? Array.from(document.querySelectorAll<HTMLElement>(TREE_SELECTOR))
        : [];
    const groups = readGroups(options.getData);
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
    if (layoutChanged) options.onLayoutChange?.();
  };

  const teardownTree = (tree: HTMLElement): void => {
    const map = headersByTree.get(tree);
    if (map) {
      for (const header of map.values()) {
        removeNode(header);
        headerContentKey.delete(header);
      }
      headersByTree.delete(tree);
    }
    for (const el of Array.from(segmentEls)) {
      if (!isInside(el, tree)) continue;
      removeAttr(el, MEMBER_ATTR);
      removeAttr(el, COLLAPSED_ATTR);
      removeAttr(el, COLOR_ATTR);
      removeAttr(el, END_ATTR);
      removeAttr(el, SELECTED_ATTR);
      segmentEls.delete(el);
    }
    for (const el of Array.from(orderEls)) {
      if (!isInside(el, tree)) continue;
      clearOrder(el);
      orderEls.delete(el);
    }
    tree.removeAttribute?.(TREE_ATTR);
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
      el.hasAttribute?.(MENU_ATTR) ||
      el.hasAttribute?.(CARD_ATTR) ||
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

  const observer = new MutationObserver(onMutations);
  observer.observe(body, { childList: true, subtree: true });

  syncAll();

  const dispose = Object.assign(
    () => {
      if (disposed) return;
      disposed = true;
      scheduled = false;
      observer.disconnect();
      body.removeEventListener?.("click", onClick, true);
      body.removeEventListener?.("contextmenu", onContextMenu, true);
      body.removeEventListener?.("keydown", onKeyDown, true);
      body.removeEventListener?.("dragstart", onDragStart, true);
      body.removeEventListener?.("dragover", onDragOver, true);
      body.removeEventListener?.("drop", onDrop, true);
      body.removeEventListener?.("dragend", onDragEnd, true);
      closePanel();
      resetDrag();
      for (const map of headersByTree.values()) {
        for (const header of map.values()) removeNode(header);
      }
      headersByTree.clear();
      for (const el of segmentEls) {
        removeAttr(el, MEMBER_ATTR);
        removeAttr(el, COLLAPSED_ATTR);
        removeAttr(el, COLOR_ATTR);
        removeAttr(el, END_ATTR);
        removeAttr(el, SELECTED_ATTR);
      }
      segmentEls.clear();
      for (const el of orderEls) clearOrder(el);
      orderEls.clear();
      for (const tree of treeEls) tree.removeAttribute?.(TREE_ATTR);
      treeEls.clear();
      segmentByRow.clear();
      segmentByEl.clear();
      selected.clear();
    },
    {
      refresh: () => {
        if (!disposed) syncAll();
      },
    },
  );
  return dispose;
}
