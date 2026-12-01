/**
 * Auto-expand collapsed workspace session groups so the left-side scrollbar
 * CSS can display every session without wrapping or reparenting React DOM.
 */

export type WorkspaceScrollHandle = (() => void) & { refresh: () => void };

const OVERFLOW_COLLAPSED_SELECTOR = 'button[data-row-key^="overflow:"][aria-expanded="false"]';
const OVERFLOW_ANY_SELECTOR = 'button[data-row-key^="overflow:"]';
const MAX_CLICKS_PER_GROUP = 30;

function isOverflowButton(node: Node | null): boolean {
  if (!node || node.nodeType !== 1) return false;
  const el = node as Element;
  if (el.tagName !== "BUTTON") return false;
  const rowKey = el.getAttribute?.("data-row-key");
  return typeof rowKey === "string" && rowKey.startsWith("overflow:");
}

function nodeMatchesOrContainsOverflowButton(node: Node): boolean {
  if (node.nodeType !== 1) return false;
  if (isOverflowButton(node)) return true;
  const el = node as Element;
  if (typeof el.querySelector === "function") return el.querySelector(OVERFLOW_ANY_SELECTOR) !== null;
  if (typeof el.querySelectorAll === "function") return el.querySelectorAll(OVERFLOW_ANY_SELECTOR).length > 0;
  return false;
}

/**
 * Observe `document.body` and click collapsed workspace overflow buttons
 * (`button[data-row-key^="overflow:"][aria-expanded="false"]`) so all sessions
 * remain visible inside the scrollable workspace container.
 *
 * Each `data-row-key` is capped at `MAX_CLICKS_PER_GROUP` consecutive clicks
 * to prevent infinite loops if a button never transitions to expanded.
 */
export function installWorkspaceSessionAutoExpand(): WorkspaceScrollHandle {
  if (
    typeof document === "undefined" ||
    typeof MutationObserver === "undefined" ||
    !document.body ||
    typeof document.body.querySelectorAll !== "function"
  ) {
    const noop: WorkspaceScrollHandle = Object.assign(() => {}, { refresh: () => {} });
    return noop;
  }

  const clickCounts = new Map<string, number>();
  let scheduled = false;
  let disposed = false;

  const expandAll = (): void => {
    if (disposed || !document.body || typeof document.body.querySelectorAll !== "function") return;
    const buttons = Array.from(document.body.querySelectorAll<HTMLButtonElement>(OVERFLOW_COLLAPSED_SELECTOR));
    const activeKeys = new Set<string>();

    for (const button of buttons) {
      const key = button.getAttribute("data-row-key") ?? "";
      activeKeys.add(key);
      const count = clickCounts.get(key) ?? 0;
      if (count >= MAX_CLICKS_PER_GROUP) continue;
      clickCounts.set(key, count + 1);
      if (typeof button.click === "function") button.click();
    }

    for (const key of Array.from(clickCounts.keys())) {
      if (!activeKeys.has(key)) clickCounts.delete(key);
    }
  };

  const shouldSchedule = (records: MutationRecord[]): boolean => {
    if (!Array.isArray(records) || records.length === 0) return true;
    let bodyHasCollapsed: boolean | null = null;
    const hasCollapsed = (): boolean => {
      if (bodyHasCollapsed === null) {
        bodyHasCollapsed =
          typeof document.body.querySelector === "function"
            ? document.body.querySelector(OVERFLOW_COLLAPSED_SELECTOR) !== null
            : document.body.querySelectorAll(OVERFLOW_COLLAPSED_SELECTOR).length > 0;
      }
      return bodyHasCollapsed;
    };

    for (const mutation of records) {
      if (mutation.type === "attributes") {
        if (isOverflowButton(mutation.target)) return true;
        continue;
      }
      if (mutation.type === "childList") {
        if (hasCollapsed()) return true;
        for (const added of Array.from(mutation.addedNodes ?? [])) {
          if (nodeMatchesOrContainsOverflowButton(added)) return true;
        }
        if (clickCounts.size > 0) {
          for (const removed of Array.from(mutation.removedNodes ?? [])) {
            if (nodeMatchesOrContainsOverflowButton(removed)) return true;
          }
        }
        continue;
      }
      return true;
    }
    return false;
  };

  const scheduleExpand = (): void => {
    if (disposed || scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      if (disposed) return;
      expandAll();
    });
  };

  expandAll();

  const observer = new MutationObserver((records) => {
    if (shouldSchedule(records)) scheduleExpand();
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-expanded"],
  });

  const dispose: WorkspaceScrollHandle = Object.assign(
    () => {
      disposed = true;
      scheduled = false;
      observer.disconnect();
      clickCounts.clear();
    },
    { refresh: expandAll },
  );
  return dispose;
}
