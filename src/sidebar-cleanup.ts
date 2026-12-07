/**
 * Left-sidebar cleanup helpers: dynamic discovery of `sidebar.panellist`
 * items and non-destructive DOM hiding of selected top navigation items and
 * the "More" button.
 */
import { ATTR } from "./styles.ts";
import type { ClientContext, SidebarPanelOption, StoredSlotEntry } from "./types.ts";

export interface HiddenPanelSpecs {
  readonly hideMore: boolean;
  readonly hiddenLabels: ReadonlySet<string>;
}

export type SidebarPanelHiderDisposer = (() => void) & { refresh: () => void };

const SIDEBAR_NAV_SELECTOR = '[data-slot="sidebar"] nav';
const MORE_BUTTON_SELECTOR = 'button[aria-haspopup="menu"]';

/** Parse a comma-separated list of hidden panel ids into normalized unique tokens. */
export function parseHiddenSidebarPanels(value: string): string[] {
  if (typeof value !== "string" || value === "") return [];
  const seen = new Set<string>();
  const tokens: string[] = [];
  for (const part of value.split(",")) {
    const token = part.trim();
    if (token === "" || /\s/.test(token) || seen.has(token)) continue;
    seen.add(token);
    tokens.push(token);
  }
  return tokens;
}

/** Toggle one panel id inside the comma-separated `hiddenSidebarPanels` string. */
export function toggleHiddenSidebarPanel(current: string, panelId: string): string {
  const id = typeof panelId === "string" ? panelId.trim() : "";
  if (id === "" || /\s/.test(id)) return parseHiddenSidebarPanels(current).join(",");
  const list = parseHiddenSidebarPanels(current);
  const index = list.indexOf(id);
  if (index >= 0) {
    list.splice(index, 1);
  } else {
    list.push(id);
  }
  return list.join(",");
}

function readSlotEntries(ctx: ClientContext, name: string): readonly StoredSlotEntry[] {
  return ctx.slots.entriesOfSlot?.(name) ?? ctx.slots.entries?.(name) ?? [];
}

function resolveEntryLabel(entry: StoredSlotEntry, fallbackId: string): string {
  const rawLabel = entry.options?.label;
  if (typeof rawLabel === "function") {
    try {
      const resolved = rawLabel();
      if (typeof resolved === "string" && resolved.trim() !== "") return resolved.trim();
    } catch {
      return fallbackId;
    }
  } else if (typeof rawLabel === "string" && rawLabel.trim() !== "") {
    return rawLabel.trim();
  }
  return fallbackId;
}

/**
 * Discover all currently registered top sidebar panel entries in display order,
 * appending the synthetic `"more"` entry at the end.
 */
export function discoverSidebarPanels(ctx: ClientContext, moreLabel: string): SidebarPanelOption[] {
  const rawEntries = readSlotEntries(ctx, "sidebar.panellist");
  const collected: Array<SidebarPanelOption & { index: number }> = [];
  const seen = new Set<string>();
  for (let index = 0; index < rawEntries.length; index += 1) {
    const entry = rawEntries[index];
    if (!entry) continue;
    const id = entry.options?.id;
    if (typeof id !== "string" || id === "" || id === "more" || seen.has(id)) continue;
    seen.add(id);
    const order = typeof entry.options?.order === "number" ? entry.options.order : 0;
    collected.push({
      id,
      label: resolveEntryLabel(entry, id),
      order,
      index,
    });
  }
  collected.sort((a, b) => (a.order !== b.order ? a.order - b.order : a.index - b.index));
  const result: SidebarPanelOption[] = collected.map(({ id, label, order }) => ({ id, label, order }));
  result.push({
    id: "more",
    label: typeof moreLabel === "string" && moreLabel.trim() !== "" ? moreLabel.trim() : "More",
    order: Number.POSITIVE_INFINITY,
  });
  return result;
}

/** Resolve hidden panel ids into the active-locale labels and More flag. */
export function resolveHiddenPanelSpecs(ctx: ClientContext, hiddenCsv: string): HiddenPanelSpecs {
  const hiddenIds = new Set(parseHiddenSidebarPanels(hiddenCsv));
  const hideMore = hiddenIds.has("more");
  const hiddenLabels = new Set<string>();
  if (hiddenIds.size > 0) {
    for (const entry of readSlotEntries(ctx, "sidebar.panellist")) {
      const id = entry?.options?.id;
      if (typeof id !== "string" || id === "" || !hiddenIds.has(id)) continue;
      hiddenLabels.add(resolveEntryLabel(entry, id));
    }
  }
  return { hideMore, hiddenLabels };
}

function getElementChildren(el: Element): Element[] {
  if (el.children) return Array.from(el.children);
  return Array.from(el.childNodes ?? []).filter((node): node is Element => node.nodeType === 1);
}

function isMoreMenuItem(el: Element): boolean {
  if (el.tagName === "BUTTON" && el.getAttribute?.("aria-haspopup") === "menu") return true;
  return typeof el.querySelector === "function" && el.querySelector(MORE_BUTTON_SELECTOR) !== null;
}

function readItemLabel(el: Element): string {
  const btn =
    el.tagName === "BUTTON"
      ? el
      : typeof el.querySelector === "function"
        ? (el.querySelector("button[aria-label]") ?? el.querySelector("button"))
        : null;
  if (!btn) return "";
  const ariaLabel = btn.getAttribute?.("aria-label");
  if (typeof ariaLabel === "string" && ariaLabel.trim() !== "") return ariaLabel.trim();
  return (btn.textContent ?? "").trim();
}

function isInsideSidebarSlot(node: Node | null): boolean {
  let cursor: Node | null = node;
  while (cursor) {
    if (cursor.nodeType === 1 && (cursor as Element).getAttribute?.("data-slot") === "sidebar") {
      return true;
    }
    cursor = cursor.parentNode;
  }
  return false;
}

function nodeMatchesOrContainsSidebarNav(node: Node): boolean {
  if (node.nodeType !== 1) return false;
  const el = node as Element;
  if (el.tagName === "NAV") return true;
  if (el.getAttribute?.("data-slot") === "sidebar") return true;
  if (typeof el.querySelector === "function") {
    return el.querySelector(SIDEBAR_NAV_SELECTOR) !== null || el.querySelector("nav") !== null;
  }
  return false;
}

function hasRelevantSidebarNavMutation(records: MutationRecord[]): boolean {
  for (const record of records) {
    if (isInsideSidebarSlot(record.target)) return true;
    for (const node of Array.from(record.addedNodes ?? [])) {
      if (nodeMatchesOrContainsSidebarNav(node)) return true;
    }
    for (const node of Array.from(record.removedNodes ?? [])) {
      if (nodeMatchesOrContainsSidebarNav(node)) return true;
    }
  }
  return false;
}

/**
 * Mark hidden top sidebar panel items (and the `<nav>` container when every
 * item is hidden) with `data-ui-mod-hidden-panel="true"`, without wrapping or
 * reparenting React-owned DOM nodes.
 */
export function installSidebarPanelHider({
  getHiddenSpecs,
}: {
  getHiddenSpecs: () => HiddenPanelSpecs;
}): SidebarPanelHiderDisposer {
  if (
    typeof document === "undefined" ||
    typeof MutationObserver === "undefined" ||
    !document.body ||
    typeof document.querySelectorAll !== "function"
  ) {
    return Object.assign(() => {}, { refresh: () => {} });
  }

  let disposed = false;
  let scheduled = false;

  const setHiddenAttr = (el: Element, hidden: boolean): void => {
    if (hidden) {
      if (el.getAttribute?.(ATTR.hiddenPanel) !== "true") {
        el.setAttribute?.(ATTR.hiddenPanel, "true");
      }
    } else if (el.hasAttribute?.(ATTR.hiddenPanel)) {
      el.removeAttribute?.(ATTR.hiddenPanel);
    }
  };

  const apply = (): void => {
    if (disposed) return;
    const { hideMore, hiddenLabels } = getHiddenSpecs();
    const navs = Array.from(document.querySelectorAll(SIDEBAR_NAV_SELECTOR));
    for (const nav of navs) {
      const children = getElementChildren(nav);
      let hiddenCount = 0;
      for (const child of children) {
        const shouldHide = isMoreMenuItem(child)
          ? hideMore === true
          : (() => {
              const label = readItemLabel(child);
              return label !== "" && hiddenLabels.has(label);
            })();
        setHiddenAttr(child, shouldHide);
        if (shouldHide) hiddenCount += 1;
      }
      setHiddenAttr(nav, children.length > 0 && hiddenCount === children.length);
    }
  };

  const scheduleRefresh = (): void => {
    if (disposed || scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      if (!disposed) apply();
    });
  };

  const observer = new MutationObserver((records) => {
    if (disposed) return;
    if (records.length === 0 || hasRelevantSidebarNavMutation(records)) {
      scheduleRefresh();
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
  apply();

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    scheduled = false;
    observer.disconnect();
    for (const el of Array.from(document.querySelectorAll(`[${ATTR.hiddenPanel}]`))) {
      el.removeAttribute?.(ATTR.hiddenPanel);
    }
  };

  return Object.assign(dispose, { refresh: apply });
}
