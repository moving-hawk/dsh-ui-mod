/**
 * Left-sidebar workspace groups.
 *
 * The official sidebar renders every workspace as a `.groupSection` div that is
 * a direct child of one `[role="tree"]` element (flat lists and the search tree
 * have different shapes and are therefore left alone). This controller groups
 * those top-level workspace sections **visually** with CSS Flex `order`:
 *
 *   - the tree gets `data-rs-wsg-tree="true"` (and `display: flex` in the
 *     stylesheet), every non-empty group gets a plugin-owned header row
 *     `[data-rs-wsg-header="<groupId>"]` at `order = i * 2`, and its workspace
 *     sections get `data-rs-wsg-member="<groupId>"` at `order = i * 2 + 1`;
 *   - ungrouped workspaces keep their original relative order at
 *     `order = 10000`, without a header.
 *
 * Nothing is wrapped or reparented: the only inserted nodes are the controller's
 * own header rows, one assign button per workspace row and one floating popover
 * appended to `document.body`. `dispose()` (or switching the feature off)
 * removes every node, every `data-rs-wsg-*` attribute and every inline
 * `style.order`, so the official markup is byte-identical again.
 */
import { normalizeWorkspaceGroupsData } from "./schema.ts";
import { WG_CLASS } from "./styles.ts";
import type { Translate, WorkspaceGroupDef } from "./types.ts";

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
const WORKSPACE_ROW_PREFIX = "workspace:";
const TREE_ATTR = "data-rs-wsg-tree";
const HEADER_ATTR = "data-rs-wsg-header";
const MEMBER_ATTR = "data-rs-wsg-member";
const COLLAPSED_ATTR = "data-rs-wsg-collapsed";
const ASSIGN_ATTR = "data-rs-wsg-assign-btn";
const POPOVER_ATTR = "data-rs-wsg-popover";
const ACTION_ATTR = "data-rs-wsg-action";
const PICK_ATTR = "data-rs-wsg-pick";
const NEW_INPUT_ATTR = "data-rs-wsg-new-input";
const RENAME_INPUT_ATTR = "data-rs-wsg-rename-input";
const STORAGE_KEY = "dsh-ui-mod:workspace-groups-collapsed:v1";
/** Sorts below every group so ungrouped workspaces stay last, in tree order. */
const UNGROUPED_ORDER = 10000;
const POPOVER_WIDTH = 220;
const POPOVER_HEIGHT = 240;
const MAX_TITLE_LENGTH = 48;

interface TreeSegment {
  /** Direct child of `[role="tree"]` that owns one top-level workspace. */
  el: HTMLElement;
  /** Workspace key without the `workspace:` prefix. */
  key: string;
  /** The `[data-row-key^="workspace:"]` row inside the segment. */
  row: HTMLElement;
}

/** Element children without depending on a live `HTMLCollection`. */
function childElements(el: Element): Element[] {
  if (el.children) return Array.from(el.children);
  return Array.from(el.childNodes ?? []).filter((node): node is Element => node.nodeType === 1);
}

function readRowKey(el: Element): string | null {
  const value = el.getAttribute?.("data-row-key");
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
      groups.push({ id: record.id, name: record.name, workspaces });
    }
    return groups;
  } catch {
    return [];
  }
}

function serializeGroups(groups: readonly WorkspaceGroupDef[]): string {
  return groups.length === 0 ? "" : JSON.stringify(groups);
}

/**
 * Observe `[role="tree"]` containers, apply the Flex-`order` grouping, and mount
 * the assign button, the group headers and the single floating popover.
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
  const assignByRow = new Map<HTMLElement, HTMLElement>();
  const segmentEls = new Set<HTMLElement>();
  const orderEls = new Set<HTMLElement>();
  const treeEls = new Set<HTMLElement>();

  let popover: HTMLElement | null = null;
  let popoverKey: string | null = null;
  let popoverMode: "list" | "create" = "list";
  let popoverTitle = "";
  let popoverInput: HTMLElement | null = null;
  let renameInput: HTMLElement | null = null;
  let renamingId: string | null = null;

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

  const assignWorkspace = (groupId: string, workspaceKey: string): void => {
    const groups = readGroups(options.getData);
    const next: WorkspaceGroupDef[] = [];
    for (const group of groups) {
      if (group.id === groupId) {
        if (!group.workspaces.includes(workspaceKey)) {
          next.push({ id: group.id, name: group.name, workspaces: [...group.workspaces, workspaceKey] });
        } else {
          next.push(group);
        }
        continue;
      }
      const remains = group.workspaces.filter((key) => key !== workspaceKey);
      if (remains.length > 0) next.push({ id: group.id, name: group.name, workspaces: remains });
    }
    commitGroups(next);
  };

  const unassignWorkspace = (workspaceKey: string): void => {
    const groups = readGroups(options.getData);
    const next: WorkspaceGroupDef[] = [];
    for (const group of groups) {
      const remains = group.workspaces.filter((key) => key !== workspaceKey);
      if (remains.length === 0) continue;
      next.push({ id: group.id, name: group.name, workspaces: remains });
    }
    commitGroups(next);
  };

  const createGroup = (name: string, workspaceKey: string): void => {
    const groups = readGroups(options.getData);
    const base = `g${Date.now().toString(36)}`;
    let id = base;
    let counter = 1;
    while (groups.some((group) => group.id === id)) {
      id = `${base}-${counter}`;
      counter += 1;
    }
    const trimmed = name.trim();
    const next = [
      ...groups.map((group) => ({
        id: group.id,
        name: group.name,
        workspaces: group.workspaces.filter((key) => key !== workspaceKey),
      })),
      { id, name: trimmed === "" ? label("workspaceGroups.untitled") : trimmed, workspaces: [workspaceKey] },
    ].filter((group) => group.workspaces.length > 0);
    commitGroups(next);
  };

  const renameGroup = (groupId: string, name: string): void => {
    const trimmed = name.trim();
    if (trimmed === "") return;
    const groups = readGroups(options.getData);
    commitGroups(groups.map((group) => (group.id === groupId ? { ...group, name: trimmed } : group)));
  };

  const removeGroup = (groupId: string): void => {
    const groups = readGroups(options.getData);
    commitGroups(groups.filter((group) => group.id !== groupId));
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

  // ── Assign buttons ────────────────────────────────────────────────────────
  const ensureAssignButton = (row: HTMLElement): void => {
    const existing = assignByRow.get(row);
    if (existing && existing.parentNode === row) return;
    if (existing) removeNode(existing);
    const button = createElement("button");
    button.setAttribute("type", "button");
    button.setAttribute(ASSIGN_ATTR, readRowKey(row)?.slice(WORKSPACE_ROW_PREFIX.length) ?? "");
    button.setAttribute("aria-label", label("workspaceGroups.assign"));
    button.setAttribute("title", label("workspaceGroups.assign"));
    button.className = WG_CLASS.assign;
    button.textContent = "+";
    row.appendChild(button);
    assignByRow.set(row, button);
    layoutChanged = true;
  };

  // ── Headers ───────────────────────────────────────────────────────────────
  const renderHeader = (
    header: HTMLElement,
    group: WorkspaceGroupDef,
    count: number,
    isCollapsed: boolean,
  ): HTMLElement | null => {
    const renaming = renamingId === group.id;
    // While renaming, keep the live input (value, selection, focus) untouched.
    if (renaming && renameInput && renameInput.parentNode === header) return renameInput;
    const contentKey = `${group.name}|${count}|${isCollapsed ? 1 : 0}|${renaming ? 1 : 0}`;
    if (headerContentKey.get(header) === contentKey) return null;
    headerContentKey.set(header, contentKey);

    header.setAttribute("role", "button");
    header.setAttribute("tabindex", "0");
    header.setAttribute("aria-expanded", isCollapsed ? "false" : "true");
    header.setAttribute("aria-label", group.name);
    if (isCollapsed) header.setAttribute(COLLAPSED_ATTR, "true");
    else header.removeAttribute(COLLAPSED_ATTR);

    clearChildren(header);
    const arrow = createElement("span");
    arrow.className = WG_CLASS.arrow;
    arrow.setAttribute("aria-hidden", "true");
    header.appendChild(arrow);

    if (renaming) {
      const input = createElement("input");
      input.setAttribute(RENAME_INPUT_ATTR, "true");
      input.setAttribute("type", "text");
      input.setAttribute("value", group.name);
      (input as HTMLInputElement).value = group.name;
      input.className = WG_CLASS.input;
      header.appendChild(input);
      const cancel = createElement("button");
      cancel.setAttribute("type", "button");
      cancel.setAttribute(ACTION_ATTR, "rename-cancel");
      cancel.className = WG_CLASS.iconBtn;
      cancel.setAttribute("aria-label", label("workspaceGroups.cancel"));
      cancel.textContent = "×";
      header.appendChild(cancel);
      renameInput = input;
      return input;
    }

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
    const rename = createElement("button");
    rename.setAttribute("type", "button");
    rename.setAttribute(ACTION_ATTR, "rename");
    rename.className = WG_CLASS.iconBtn;
    rename.setAttribute("aria-label", label("workspaceGroups.rename"));
    rename.setAttribute("title", label("workspaceGroups.rename"));
    rename.textContent = "✎";
    const remove = createElement("button");
    remove.setAttribute("type", "button");
    remove.setAttribute(ACTION_ATTR, "delete");
    remove.className = WG_CLASS.iconBtn;
    remove.setAttribute("aria-label", label("workspaceGroups.delete"));
    remove.setAttribute("title", label("workspaceGroups.delete"));
    remove.textContent = "×";
    actions.appendChild(rename);
    actions.appendChild(remove);
    header.appendChild(actions);
    return null;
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

  // ── Popover ───────────────────────────────────────────────────────────────
  const closePopover = (): void => {
    if (popover) removeNode(popover);
    popover = null;
    popoverKey = null;
    popoverMode = "list";
    popoverInput = null;
    popoverTitle = "";
  };

  const popoverItem = (text: string, attrs: Record<string, string>, className: string): HTMLButtonElement => {
    const button = createElement("button");
    button.setAttribute("type", "button");
    button.className = className;
    for (const [name, value] of Object.entries(attrs)) button.setAttribute(name, value);
    button.textContent = text;
    return button;
  };

  const renderPopover = (): void => {
    if (!popover || popoverKey === null) return;
    const workspaceKey = popoverKey;
    clearChildren(popover);
    popoverInput = null;

    const head = createElement("div");
    head.className = WG_CLASS.popoverHead;
    head.textContent = popoverTitle === "" ? workspaceKey : popoverTitle;
    popover.appendChild(head);

    if (popoverMode === "create") {
      const input = createElement("input");
      input.setAttribute(NEW_INPUT_ATTR, "true");
      input.setAttribute("type", "text");
      input.setAttribute("placeholder", label("workspaceGroups.newPlaceholder"));
      input.className = WG_CLASS.input;
      popover.appendChild(input);
      popoverInput = input;
      popover.appendChild(
        popoverItem(label("workspaceGroups.create"), { [ACTION_ATTR]: "create" }, `${WG_CLASS.item} ${WG_CLASS.primary}`),
      );
      popover.appendChild(
        popoverItem(label("workspaceGroups.cancel"), { [ACTION_ATTR]: "cancel" }, WG_CLASS.item),
      );
      return;
    }

    const groups = readGroups(options.getData);
    const current = groups.find((group) => group.workspaces.includes(workspaceKey));
    for (const group of groups) {
      const picked = current?.id === group.id;
      popover.appendChild(
        popoverItem(
          `${picked ? "✓ " : ""}${group.name}`,
          { [ACTION_ATTR]: "assign", [PICK_ATTR]: group.id },
          picked ? `${WG_CLASS.item} ${WG_CLASS.itemOn}` : WG_CLASS.item,
        ),
      );
    }
    if (current) {
      popover.appendChild(
        popoverItem(label("workspaceGroups.remove"), { [ACTION_ATTR]: "remove" }, WG_CLASS.item),
      );
    }
    popover.appendChild(popoverItem(label("workspaceGroups.new"), { [ACTION_ATTR]: "new" }, WG_CLASS.item));
  };

  const openPopover = (workspaceKey: string, event: Event): void => {
    closePopover();
    const point = event as MouseEvent;
    const x = typeof point.clientX === "number" ? point.clientX : 0;
    const y = typeof point.clientY === "number" ? point.clientY : 0;
    popover = createElement("div");
    popover.setAttribute(POPOVER_ATTR, "true");
    popover.setAttribute("role", "menu");
    popover.className = WG_CLASS.popover;
    popover.style.position = "fixed";
    const viewportWidth = typeof window !== "undefined" && typeof window.innerWidth === "number" ? window.innerWidth : 0;
    const viewportHeight = typeof window !== "undefined" && typeof window.innerHeight === "number" ? window.innerHeight : 0;
    const left = viewportWidth > 0 ? Math.max(4, Math.min(x, viewportWidth - POPOVER_WIDTH - 8)) : x;
    const top = viewportHeight > 0 ? Math.max(4, Math.min(y + 18, viewportHeight - POPOVER_HEIGHT)) : y + 18;
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
    popoverTitle = "";
    const row = findRowByKey(workspaceKey);
    if (row) {
      const title = (row.textContent ?? "").trim();
      if (title !== "") popoverTitle = title.slice(0, MAX_TITLE_LENGTH);
    }
    popoverKey = workspaceKey;
    popoverMode = "list";
    renderPopover();
    body.appendChild(popover);
  };

  const findRowByKey = (workspaceKey: string): HTMLElement | null => {
    const key = `${WORKSPACE_ROW_PREFIX}${workspaceKey}`;
    for (const row of assignByRow.keys()) {
      if (readRowKey(row) === key) return row;
    }
    return null;
  };

  const startCreateMode = (): void => {
    if (!popover) return;
    popoverMode = "create";
    renderPopover();
    const input = popoverInput as HTMLInputElement | null;
    if (input && typeof input.focus === "function") {
      input.focus();
      input.select?.();
    }
  };

  const startRename = (groupId: string): void => {
    renameInput = null;
    renamingId = groupId;
    for (const map of headersByTree.values()) {
      const header = map.get(groupId);
      if (!header) continue;
      const group = readGroups(options.getData).find((item) => item.id === groupId);
      if (!group) continue;
      const input = renderHeader(header, group, group.workspaces.length, collapsed.has(groupId));
      if (input && typeof (input as HTMLInputElement).focus === "function") {
        (input as HTMLInputElement).focus();
        (input as HTMLInputElement).select?.();
      }
      break;
    }
  };

  const commitRename = (groupId: string): void => {
    const input = renameInput as HTMLInputElement | null;
    renamingId = null;
    renameInput = null;
    if (!input) return;
    const value = typeof input.value === "string" ? input.value : (input.textContent ?? "");
    renameGroup(groupId, value);
    syncAll();
  };

  const cancelRename = (): void => {
    renamingId = null;
    renameInput = null;
    syncAll();
  };

  const handlePopoverAction = (target: HTMLElement): void => {
    if (popoverKey === null) return;
    const workspaceKey = popoverKey;
    const action = target.getAttribute(ACTION_ATTR);
    if (action === "assign") {
      const groupId = target.getAttribute(PICK_ATTR);
      if (groupId) assignWorkspace(groupId, workspaceKey);
      closePopover();
      return;
    }
    if (action === "remove") {
      unassignWorkspace(workspaceKey);
      closePopover();
      return;
    }
    if (action === "new") {
      startCreateMode();
      return;
    }
    if (action === "cancel") {
      popoverMode = "list";
      renderPopover();
      return;
    }
    if (action === "create") {
      const input = popoverInput as HTMLInputElement | null;
      const value = input && typeof input.value === "string" ? input.value : "";
      createGroup(value, workspaceKey);
      closePopover();
    }
  };

  const handleHeaderClick = (header: HTMLElement, target: HTMLElement): void => {
    const groupId = header.getAttribute(HEADER_ATTR);
    if (!groupId) return;
    const actionHolder = closestAttr(target, ACTION_ATTR);
    const action = actionHolder?.getAttribute(ACTION_ATTR) ?? null;
    if (action === "rename") {
      startRename(groupId);
      return;
    }
    if (action === "delete") {
      removeGroup(groupId);
      return;
    }
    if (action === "rename-cancel") {
      cancelRename();
      return;
    }
    toggleGroup(groupId);
  };

  // ── Event handling ────────────────────────────────────────────────────────
  const onClick = (event: Event): void => {
    if (disposed) return;
    const target = event.target as Node | null;
    if (!target || target.nodeType !== 1) {
      closePopover();
      return;
    }
    const element = target as HTMLElement;
    if (popover && isInside(element, popover)) {
      event.preventDefault?.();
      event.stopPropagation?.();
      const actionHolder = closestAttr(element, ACTION_ATTR);
      if (actionHolder) handlePopoverAction(actionHolder);
      return;
    }
    const assign = closestAttr(element, ASSIGN_ATTR);
    if (assign) {
      event.preventDefault?.();
      event.stopPropagation?.();
      const workspaceKey = assign.getAttribute(ASSIGN_ATTR) ?? "";
      if (workspaceKey !== "") openPopover(workspaceKey, event);
      return;
    }
    const header = closestAttr(element, HEADER_ATTR);
    if (header) {
      event.preventDefault?.();
      event.stopPropagation?.();
      closePopover();
      handleHeaderClick(header, element);
      return;
    }
    closePopover();
  };

  const onKeyDown = (event: Event): void => {
    if (disposed) return;
    const key = (event as KeyboardEvent).key;
    const target = event.target as Node | null;
    if (key === "Escape") {
      if (popover) {
        event.preventDefault?.();
        event.stopPropagation?.();
        closePopover();
        return;
      }
      if (renamingId !== null) {
        event.preventDefault?.();
        event.stopPropagation?.();
        cancelRename();
      }
      return;
    }
    if (!target || target.nodeType !== 1) return;
    if (key === "Enter") {
      if (popover && popoverMode === "create") {
        event.preventDefault?.();
        event.stopPropagation?.();
        const input = popoverInput as HTMLInputElement | null;
        const value = input && typeof input.value === "string" ? input.value : "";
        if (popoverKey !== null) createGroup(value, popoverKey);
        closePopover();
        return;
      }
      if (renamingId !== null && renameInput && isInside(target, renameInput)) {
        event.preventDefault?.();
        event.stopPropagation?.();
        commitRename(renamingId);
        return;
      }
    }
    const element = target as HTMLElement;
    if (isTextInput(element) || renamingId !== null) return;
    if (key !== "Enter" && key !== " ") return;
    const header = closestAttr(element, HEADER_ATTR);
    if (!header || closestAttr(element, ACTION_ATTR)) return;
    event.preventDefault?.();
    event.stopPropagation?.();
    const groupId = header.getAttribute(HEADER_ATTR);
    if (groupId) toggleGroup(groupId);
  };

  const onRenameBlur = (): void => {
    if (renamingId === null) return;
    // Commit on blur so a click elsewhere never leaves the header half-edited.
    commitRename(renamingId);
  };

  const attachRenameBlur = (input: HTMLElement | null): void => {
    if (!input) return;
    input.addEventListener("blur", onRenameBlur);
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
      if (!segmentByKey.has(segment.key)) segmentByKey.set(segment.key, segment);
    }

    const claimed = new Set<TreeSegment>();
    const active: Array<{ group: WorkspaceGroupDef; members: TreeSegment[] }> = [];
    for (const group of groups) {
      const members: TreeSegment[] = [];
      for (const key of group.workspaces) {
        const segment = segmentByKey.get(key);
        if (!segment || claimed.has(segment)) continue;
        claimed.add(segment);
        members.push(segment);
      }
      if (members.length > 0) active.push({ group, members });
    }

    const liveGroupIds = new Set<string>();
    for (let index = 0; index < active.length; index += 1) {
      const entry = active[index];
      if (!entry) continue;
      const { group, members } = entry;
      liveGroupIds.add(group.id);
      const isCollapsed = collapsed.has(group.id);
      const header = ensureHeader(tree, group.id);
      if (setOrder(header, index * 2)) layoutChanged = true;
      for (const member of members) {
        segmentEls.add(member.el);
        if (member.el.getAttribute(MEMBER_ATTR) !== group.id) {
          member.el.setAttribute(MEMBER_ATTR, group.id);
          layoutChanged = true;
        }
        if (isCollapsed) {
          if (member.el.getAttribute(COLLAPSED_ATTR) !== "true") {
            member.el.setAttribute(COLLAPSED_ATTR, "true");
            layoutChanged = true;
          }
        } else if (member.el.hasAttribute(COLLAPSED_ATTR)) {
          member.el.removeAttribute(COLLAPSED_ATTR);
          layoutChanged = true;
        }
        if (setOrder(member.el, index * 2 + 1)) layoutChanged = true;
        orderEls.add(member.el);
        ensureAssignButton(member.row);
      }
      const input = renderHeader(header, group, members.length, isCollapsed);
      attachRenameBlur(input);
    }

    const map = headersByTree.get(tree);
    if (map) {
      for (const [groupId, header] of Array.from(map.entries())) {
        if (liveGroupIds.has(groupId)) continue;
        removeNode(header);
        headerContentKey.delete(header);
        map.delete(groupId);
        layoutChanged = true;
      }
    }

    for (const segment of segments) {
      if (!claimed.has(segment)) {
        segmentEls.add(segment.el);
        if (segment.el.hasAttribute(MEMBER_ATTR)) {
          segment.el.removeAttribute(MEMBER_ATTR);
          layoutChanged = true;
        }
        if (segment.el.hasAttribute(COLLAPSED_ATTR)) {
          segment.el.removeAttribute(COLLAPSED_ATTR);
          layoutChanged = true;
        }
        // Ungrouped sections keep their original relative order, below every group.
        if (setOrder(segment.el, UNGROUPED_ORDER)) layoutChanged = true;
        orderEls.add(segment.el);
        ensureAssignButton(segment.row);
      }
    }

    for (const child of childElements(tree)) {
      if (child.hasAttribute?.(HEADER_ATTR)) continue;
      if (segments.some((segment) => segment.el === child)) continue;
      // Non-segment children (empty state, drop indicators) stay at the bottom.
      if (setOrder(child as HTMLElement, UNGROUPED_ORDER)) layoutChanged = true;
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

    for (const tree of trees) {
      if (!tree || tree.nodeType !== 1) continue;
      const segments = collectSegments(tree);
      if (segments.length === 0) {
        teardownTree(tree);
        continue;
      }
      liveTrees.add(tree);
      applyTree(tree, segments, groups);
    }

    for (const tree of Array.from(headersByTree.keys())) {
      if (!liveTrees.has(tree)) teardownTree(tree);
    }
    for (const tree of Array.from(treeEls)) {
      if (!liveTrees.has(tree)) teardownTree(tree);
    }

    // Drop buttons whose workspace row is gone (React re-rendered or was removed).
    for (const [row, button] of Array.from(assignByRow.entries())) {
      let reachable = false;
      for (const tree of liveTrees) {
        if (isInside(row, tree)) {
          reachable = true;
          break;
        }
      }
      if (reachable) continue;
      removeNode(button);
      assignByRow.delete(row);
    }

    if (popoverKey !== null && !findRowByKey(popoverKey)) closePopover();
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
    for (const [row, button] of Array.from(assignByRow.entries())) {
      if (!isInside(row, tree)) continue;
      removeNode(button);
      assignByRow.delete(row);
    }
    for (const el of Array.from(segmentEls)) {
      if (!isInside(el, tree)) continue;
      el.removeAttribute?.(MEMBER_ATTR);
      el.removeAttribute?.(COLLAPSED_ATTR);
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
      el.hasAttribute?.(POPOVER_ATTR) ||
      el.hasAttribute?.(ASSIGN_ATTR) ||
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
  body.addEventListener("keydown", onKeyDown, true);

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
      body.removeEventListener?.("keydown", onKeyDown, true);
      closePopover();
      for (const map of headersByTree.values()) {
        for (const header of map.values()) removeNode(header);
      }
      headersByTree.clear();
      for (const button of assignByRow.values()) removeNode(button);
      assignByRow.clear();
      for (const el of segmentEls) {
        el.removeAttribute?.(MEMBER_ATTR);
        el.removeAttribute?.(COLLAPSED_ATTR);
      }
      segmentEls.clear();
      for (const el of orderEls) clearOrder(el);
      orderEls.clear();
      for (const tree of treeEls) tree.removeAttribute?.(TREE_ATTR);
      treeEls.clear();
      renameInput = null;
      renamingId = null;
      popoverInput = null;
    },
    {
      refresh: () => {
        if (!disposed) syncAll();
      },
    },
  );
  return dispose;
}
