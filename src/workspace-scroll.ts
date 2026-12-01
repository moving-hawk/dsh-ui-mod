/**
 * Auto-expand collapsed workspace session groups and mount a left-gutter
 * scrollbar rail for workspaces with more than 8 direct sessions, without
 * wrapping or reparenting any React-owned DOM nodes.
 */

export type WorkspaceScrollHandle = (() => void) & { refresh: () => void };

const OVERFLOW_COLLAPSED_SELECTOR = 'button[data-row-key^="overflow:"][aria-expanded="false"]';
const OVERFLOW_ANY_SELECTOR = 'button[data-row-key^="overflow:"]';
const WORKSPACE_ROW_SELECTOR = '[data-row-key^="workspace:"]';
const SESSION_ROW_SELECTOR = '[data-row-key^="session:"]';
const WS_GROUP_ATTR = "data-rs-ws-group";
const WS_HEADER_ATTR = "data-rs-ws-header";
const WS_RAIL_ATTR = "data-rs-ws-rail";
const WS_THUMB_ATTR = "data-rs-ws-thumb";
const WS_ACTIVE_ATTR = "data-rs-ws-active";
const WS_DRAGGING_ATTR = "data-rs-ws-dragging";
const WS_PROXIMITY_ATTR = "data-rs-ws-proximity";
const WS_OVERFLOW_VISIBLE_ATTR = "data-rs-ws-overflow-visible";
const WS_VISIBLE_SESSION_COUNT = 8;
const WS_DEFAULT_ROW_STEP = 34;
const WS_RAIL_INSET = 6;
const WS_PROXIMITY_WIDTH = 44;
const WS_ACTIVE_TIMEOUT_MS = 700;
const WS_MIN_THUMB_HEIGHT = 24;
const MAX_CLICKS_PER_GROUP = 30;

interface WorkspaceGroupMatch {
  groupEl: HTMLElement;
  headerChild: HTMLElement;
}

interface DirectSessionRow {
  childEl: HTMLElement;
  sessionEl: HTMLElement;
}

interface ManagedWorkspaceGroup {
  groupEl: HTMLElement;
  headerChild: HTMLElement;
  rail: HTMLDivElement;
  thumb: HTMLDivElement;
  sessionsTop: number;
  visibleSessionsHeight: number;
  rowStep: number;
  sessionCount: number;
  updateRail: () => void;
  cleanup: () => void;
}

function clampScroll(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function isOverflowButton(node: Node | null): boolean {
  if (!node || node.nodeType !== 1) return false;
  const el = node as Element;
  if (el.tagName !== "BUTTON") return false;
  const rowKey = el.getAttribute?.("data-row-key");
  return typeof rowKey === "string" && rowKey.startsWith("overflow:");
}

function isOwnWorkspaceRail(node: Node | null): boolean {
  if (!node || node.nodeType !== 1) return false;
  const el = node as Element;
  return el.getAttribute?.(WS_RAIL_ATTR) === "true" || el.getAttribute?.(WS_THUMB_ATTR) === "true";
}

function isWorkspaceOrSessionRow(node: Node | null): boolean {
  if (!node || node.nodeType !== 1) return false;
  const el = node as Element;
  const rowKey = el.getAttribute?.("data-row-key");
  if (typeof rowKey !== "string") return false;
  return rowKey.startsWith("workspace:") || rowKey.startsWith("session:") || rowKey.startsWith("overflow:");
}

function nodeMatchesOrContainsWorkspaceTarget(node: Node): boolean {
  if (node.nodeType !== 1) return false;
  if (isOwnWorkspaceRail(node)) return false;
  if (isWorkspaceOrSessionRow(node)) return true;
  const el = node as Element;
  if (typeof el.querySelector === "function") {
    return (
      el.querySelector(OVERFLOW_ANY_SELECTOR) !== null ||
      el.querySelector(WORKSPACE_ROW_SELECTOR) !== null ||
      el.querySelector('[data-row-key^="session:"]') !== null
    );
  }
  if (typeof el.querySelectorAll === "function") {
    return (
      el.querySelectorAll(OVERFLOW_ANY_SELECTOR).length > 0 ||
      el.querySelectorAll(WORKSPACE_ROW_SELECTOR).length > 0 ||
      el.querySelectorAll('[data-row-key^="session:"]').length > 0
    );
  }
  return false;
}

function getParentElement(node: Element): HTMLElement | null {
  if (node.parentElement) return node.parentElement;
  const parent = node.parentNode;
  if (parent && parent.nodeType === 1) return parent as HTMLElement;
  return null;
}

function getElementChildren(el: Element): Element[] {
  if (el.children) return Array.from(el.children);
  return Array.from(el.childNodes ?? []).filter((node): node is Element => node.nodeType === 1);
}

function isDocumentBoundary(el: Element | null): boolean {
  if (!el) return true;
  if (typeof document !== "undefined" && (el === document.body || el === document.documentElement)) return true;
  return el.tagName === "BODY" || el.tagName === "HTML";
}

function isTreeOrGroupRole(el: Element | null): boolean {
  if (!el) return false;
  const role = el.getAttribute?.("role");
  return role === "tree" || role === "group";
}

function hasClassToken(el: Element, token: string): boolean {
  return typeof el.className === "string" && el.className.includes(token);
}

function getDirectSessionRows(groupEl: HTMLElement): DirectSessionRow[] {
  const rows: DirectSessionRow[] = [];
  for (const child of getElementChildren(groupEl)) {
    if (child.getAttribute?.("role") === "group") continue;
    if (child.getAttribute?.(WS_RAIL_ATTR) === "true") continue;
    const key = child.getAttribute?.("data-row-key");
    if (typeof key === "string" && key.startsWith("session:")) {
      rows.push({ childEl: child as HTMLElement, sessionEl: child as HTMLElement });
      continue;
    }
    if (typeof child.querySelector === "function") {
      const inner = child.querySelector(SESSION_ROW_SELECTOR);
      if (inner) {
        rows.push({ childEl: child as HTMLElement, sessionEl: inner as HTMLElement });
      }
    }
  }
  return rows;
}

function findWorkspaceGroup(workspaceRow: HTMLElement): WorkspaceGroupMatch | null {
  let headerChild: HTMLElement = workspaceRow;
  let candidate = getParentElement(workspaceRow);
  const directFallback: WorkspaceGroupMatch | null =
    candidate && !isDocumentBoundary(candidate) ? { groupEl: candidate, headerChild: workspaceRow } : null;
  let sessionFallback: WorkspaceGroupMatch | null = null;

  while (candidate && !isDocumentBoundary(candidate)) {
    if (isTreeOrGroupRole(candidate)) break;
    const parent = getParentElement(candidate);
    if (hasClassToken(candidate, "groupSection") || isTreeOrGroupRole(parent)) {
      return { groupEl: candidate, headerChild };
    }
    if (!sessionFallback && getDirectSessionRows(candidate).length > 0) {
      sessionFallback = { groupEl: candidate, headerChild };
    }
    headerChild = candidate;
    candidate = parent;
  }

  return sessionFallback ?? directFallback;
}

function hasMeasuredRect(el: Element): boolean {
  if (typeof el.getBoundingClientRect !== "function") return false;
  const rect = el.getBoundingClientRect();
  return Boolean(rect && typeof rect.top === "number" && typeof rect.height === "number" && rect.height > 0);
}

function getRowOffsetTop(row: DirectSessionRow): number {
  if (typeof row.childEl.offsetTop === "number" && row.childEl.offsetTop > 0) {
    return row.childEl.offsetTop;
  }
  if (typeof row.sessionEl.offsetTop === "number" && row.sessionEl.offsetTop > 0) {
    return row.sessionEl.offsetTop;
  }
  return 0;
}

function parseTransformTranslateY(transform: string | null | undefined): number {
  if (!transform || transform === "none") return 0;
  const match = /^(matrix|matrix3d)\(([^)]+)\)$/.exec(transform.trim());
  if (!match?.[1] || !match[2]) return 0;
  const parts = match[2].split(",").map((part) => Number(part.trim()));
  const is3d = match[1] === "matrix3d";
  if (parts.length !== (is3d ? 16 : 6)) return 0;
  const ty = parts[is3d ? 13 : 5];
  return typeof ty === "number" && Number.isFinite(ty) ? ty : 0;
}

function getElementTranslateY(el: Element): number {
  const getStyle =
    typeof getComputedStyle === "function"
      ? getComputedStyle
      : typeof window !== "undefined" && typeof window.getComputedStyle === "function"
        ? window.getComputedStyle
        : null;
  if (!getStyle) return 0;
  return parseTransformTranslateY(getStyle(el)?.transform);
}

function getRowTranslateY(row: DirectSessionRow, target: HTMLElement): number {
  let ty = getElementTranslateY(target);
  if (target === row.sessionEl && row.childEl !== row.sessionEl) {
    ty += getElementTranslateY(row.childEl);
  }
  return ty;
}

function measureSessionLayout(
  groupEl: HTMLElement,
  sessionRows: DirectSessionRow[],
): { sessionsTop: number; rowStep: number } {
  const first = sessionRows[0];
  const second = sessionRows[1];

  // Prefer layout-only offsetTop on the direct child: CSS transforms (such as
  // AnimatedRows FLIP translateY) do not affect offsetTop, and using childEl
  // avoids inner HoverCard position:relative resetting sessionEl.offsetTop to 0.
  const firstChildTop = first && typeof first.childEl.offsetTop === "number" ? first.childEl.offsetTop : 0;
  if (firstChildTop > 0) {
    const secondChildTop = second && typeof second.childEl.offsetTop === "number" ? second.childEl.offsetTop : 0;
    const measuredStep = secondChildTop > firstChildTop ? secondChildTop - firstChildTop : 0;
    return {
      sessionsTop: firstChildTop,
      rowStep: measuredStep > 0 ? measuredStep : WS_DEFAULT_ROW_STEP,
    };
  }

  // Fallback when childEl.offsetTop is 0 (e.g. display: contents or rect-only
  // fixtures): measure via getBoundingClientRect() and subtract any active
  // vertical transform translation so FLIP animations cannot skew sessionsTop.
  const scrollTop = typeof groupEl.scrollTop === "number" ? groupEl.scrollTop : 0;
  if (first && hasMeasuredRect(groupEl)) {
    const firstTarget = hasMeasuredRect(first.sessionEl)
      ? first.sessionEl
      : hasMeasuredRect(first.childEl)
        ? first.childEl
        : null;
    if (firstTarget) {
      const groupRect = groupEl.getBoundingClientRect();
      const firstRect = firstTarget.getBoundingClientRect();
      const firstTop = firstRect.top - getRowTranslateY(first, firstTarget);
      const measuredTop = Math.round(firstTop - groupRect.top + scrollTop);
      const sessionsTop = measuredTop > 0 ? measuredTop : WS_DEFAULT_ROW_STEP;

      let rowStep = WS_DEFAULT_ROW_STEP;
      if (second) {
        const secondTarget = hasMeasuredRect(second.sessionEl)
          ? second.sessionEl
          : hasMeasuredRect(second.childEl)
            ? second.childEl
            : null;
        if (secondTarget) {
          const secondRect = secondTarget.getBoundingClientRect();
          const secondTop = secondRect.top - getRowTranslateY(second, secondTarget);
          const measuredStep = Math.round(secondTop - firstTop);
          if (measuredStep > 0) rowStep = measuredStep;
        }
      }
      return { sessionsTop, rowStep };
    }
  }

  const firstOffset = first ? getRowOffsetTop(first) : 0;
  const sessionsTop = firstOffset > 0 ? firstOffset : WS_DEFAULT_ROW_STEP;
  const secondOffset = second ? getRowOffsetTop(second) : 0;
  const measuredStep = secondOffset > sessionsTop ? secondOffset - sessionsTop : 0;
  const rowStep = measuredStep > 0 ? measuredStep : WS_DEFAULT_ROW_STEP;
  return { sessionsTop, rowStep };
}

function getGlobalPointerTarget(): EventTarget | null {
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") return window;
  if (typeof document !== "undefined" && typeof document.addEventListener === "function") return document;
  return null;
}

function readWorkspaceIndent(groupEl: HTMLElement): number {
  const getStyle =
    typeof getComputedStyle === "function"
      ? getComputedStyle
      : typeof window !== "undefined" && typeof window.getComputedStyle === "function"
        ? window.getComputedStyle
        : null;
  if (!getStyle) return 0;
  const raw = getStyle(groupEl)?.getPropertyValue?.("--dsh-workspace-indent");
  const parsed = typeof raw === "string" ? Number.parseFloat(raw) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Observe `document.body`, auto-expand collapsed workspace overflow buttons
 * (`button[data-row-key^="overflow:"][aria-expanded="false"]`), and mount a
 * left-gutter scrollbar rail on workspace groups with more than 8 direct
 * sessions.
 *
 * The rail itself (`+4..+18px`) owns drag and wheel; the group additionally
 * owns a non-blocking `0..44px` left-gutter band (anchored at `groupLeft + indent`)
 * that wakes the rail (`pointermove`) and channels the wheel into the group.
 * Because `.rs-ws-rail` ends at `+18px` (1px before the `+19px` visible bubble),
 * `+18..+44px` stays completely non-blocking and clickable for shifted session
 * bubbles (`+19px`), leading `.slot` (`+23..+39px`), and status dots (`+31px`)
 * right up to the `+45px` session title, while wheel events over session
 * titles (`>44px`) continue to bubble to the outer sidebar.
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
  const managedGroups = new Map<HTMLElement, ManagedWorkspaceGroup>();
  let scheduled = false;
  let disposed = false;

  const createManagedGroup = (groupEl: HTMLElement, headerChild: HTMLElement): ManagedWorkspaceGroup => {
    const rail = document.createElement("div");
    rail.setAttribute(WS_RAIL_ATTR, "true");
    rail.className = "rs-ws-rail";
    rail.setAttribute("aria-hidden", "true");

    const thumb = document.createElement("div");
    thumb.setAttribute(WS_THUMB_ATTR, "true");
    thumb.className = "rs-ws-thumb";
    rail.appendChild(thumb);
    groupEl.appendChild(rail);

    let stopActiveDrag: (() => void) | null = null;
    let activeTimer: ReturnType<typeof setTimeout> | null = null;

    const clearActiveTimer = (): void => {
      if (activeTimer !== null) {
        clearTimeout(activeTimer);
        activeTimer = null;
      }
    };

    const markScrollActive = (): void => {
      clearActiveTimer();
      rail.setAttribute(WS_ACTIVE_ATTR, "true");
      activeTimer = setTimeout(() => {
        activeTimer = null;
        rail.removeAttribute(WS_ACTIVE_ATTR);
      }, WS_ACTIVE_TIMEOUT_MS);
    };

    const managed: ManagedWorkspaceGroup = {
      groupEl,
      headerChild,
      rail,
      thumb,
      sessionsTop: WS_DEFAULT_ROW_STEP,
      visibleSessionsHeight: WS_VISIBLE_SESSION_COUNT * WS_DEFAULT_ROW_STEP,
      rowStep: WS_DEFAULT_ROW_STEP,
      sessionCount: 0,
      updateRail: () => {},
      cleanup: () => {},
    };

    const getMaxScroll = (): number => {
      const scrollHeight = typeof groupEl.scrollHeight === "number" ? groupEl.scrollHeight : 0;
      const clientHeight = typeof groupEl.clientHeight === "number" ? groupEl.clientHeight : 0;
      if (scrollHeight > 0 && clientHeight > 0) {
        return Math.max(0, scrollHeight - clientHeight);
      }
      return Math.max(0, (managed.sessionCount - WS_VISIBLE_SESSION_COUNT) * managed.rowStep);
    };

    const getTrackHeight = (): number => Math.max(0, managed.visibleSessionsHeight - WS_RAIL_INSET * 2);

    const getThumbMetrics = (maxScroll: number): { thumbHeight: number; maxThumbTravel: number } => {
      const trackHeight = getTrackHeight();
      const visibleHeight = Math.max(1, managed.visibleSessionsHeight);
      const thumbHeight = Math.min(
        trackHeight,
        Math.max(
          WS_MIN_THUMB_HEIGHT,
          Math.round(trackHeight * (visibleHeight / Math.max(1, visibleHeight + maxScroll))),
        ),
      );
      const maxThumbTravel = Math.max(0, trackHeight - thumbHeight);
      return { thumbHeight, maxThumbTravel };
    };

    const updateRail = (): void => {
      const maxScroll = getMaxScroll();
      const currentScroll = typeof groupEl.scrollTop === "number" ? groupEl.scrollTop : 0;
      const clamped = clampScroll(currentScroll, 0, maxScroll);
      if (groupEl.scrollTop !== clamped) {
        groupEl.scrollTop = clamped;
      }

      const trackHeight = getTrackHeight();
      rail.style.top = `${managed.sessionsTop + clamped + WS_RAIL_INSET}px`;
      rail.style.height = `${trackHeight}px`;

      const { thumbHeight, maxThumbTravel } = getThumbMetrics(maxScroll);
      const thumbTop = maxScroll > 0 ? Math.round((clamped / maxScroll) * maxThumbTravel) : 0;
      thumb.style.height = `${thumbHeight}px`;
      thumb.style.transform = `translateY(${thumbTop}px)`;
    };

    const onWheel = (event: Event): void => {
      const wheelEvent = event as WheelEvent;
      if (typeof wheelEvent.preventDefault === "function") wheelEvent.preventDefault();
      if (typeof wheelEvent.stopPropagation === "function") wheelEvent.stopPropagation();
      const maxScroll = getMaxScroll();
      const currentScroll = typeof groupEl.scrollTop === "number" ? groupEl.scrollTop : 0;
      const deltaY = typeof wheelEvent.deltaY === "number" ? wheelEvent.deltaY : 0;
      groupEl.scrollTop = clampScroll(currentScroll + deltaY, 0, maxScroll);
      markScrollActive();
      updateRail();
    };

    const getLeftGutterBounds = (): { gutterLeft: number; top: number; bottom: number } | null => {
      const groupRect =
        typeof groupEl.getBoundingClientRect === "function" ? groupEl.getBoundingClientRect() : null;
      const railRect = typeof rail.getBoundingClientRect === "function" ? rail.getBoundingClientRect() : null;
      if (!groupRect) return null;

      const indent = readWorkspaceIndent(groupEl);
      const groupLeft = typeof groupRect.left === "number" ? groupRect.left : 0;
      const gutterLeft = groupLeft + indent;

      // Vertical bounds keep the sticky workspace header out of the wheel
      // channel: the rail only spans the session viewport.
      if (railRect && typeof railRect.height === "number" && railRect.height > 0) {
        const railTop = typeof railRect.top === "number" ? railRect.top : 0;
        const railBottom = typeof railRect.bottom === "number" ? railRect.bottom : railTop + railRect.height;
        return { gutterLeft, top: railTop - WS_RAIL_INSET, bottom: railBottom + WS_RAIL_INSET };
      }

      const groupHeight = typeof groupRect.height === "number" ? groupRect.height : 0;
      if (groupHeight > 0) {
        const sessionsTop = (typeof groupRect.top === "number" ? groupRect.top : 0) + managed.sessionsTop;
        return { gutterLeft, top: sessionsTop, bottom: sessionsTop + managed.visibleSessionsHeight };
      }
      return null;
    };

    const isInLeftGutterZone = (event: { clientX?: unknown; clientY?: unknown }): boolean => {
      const clientX = typeof event.clientX === "number" ? event.clientX : Number.NaN;
      const clientY = typeof event.clientY === "number" ? event.clientY : Number.NaN;
      if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return false;
      const bounds = getLeftGutterBounds();
      if (!bounds) return false;
      const dx = clientX - bounds.gutterLeft;
      if (!(dx >= 0 && dx <= WS_PROXIMITY_WIDTH)) return false;
      return clientY >= bounds.top && clientY <= bounds.bottom;
    };

    const clearProximity = (): void => {
      if (rail.getAttribute(WS_PROXIMITY_ATTR) !== null) rail.removeAttribute(WS_PROXIMITY_ATTR);
    };

    const onGroupPointerMove = (event: Event): void => {
      if (!isInLeftGutterZone(event as PointerEvent)) {
        clearProximity();
        return;
      }
      if (rail.getAttribute(WS_PROXIMITY_ATTR) !== "true") rail.setAttribute(WS_PROXIMITY_ATTR, "true");
    };

    const onGroupPointerLeave = (): void => {
      clearProximity();
    };

    // A wheel inside the left-gutter band scrolls the workspace exactly like
    // the rail, while the same wheel over a session title keeps bubbling out.
    const onGroupWheel = (event: Event): void => {
      const wheelEvent = event as WheelEvent;
      if (wheelEvent.defaultPrevented) return;
      if (!isInLeftGutterZone(wheelEvent)) return;
      onWheel(wheelEvent);
    };

    const onPointerDown = (event: Event): void => {
      const pointerEvent = event as PointerEvent;
      if (typeof pointerEvent.button === "number" && pointerEvent.button !== 0) return;
      if (typeof pointerEvent.preventDefault === "function") pointerEvent.preventDefault();
      if (typeof pointerEvent.stopPropagation === "function") pointerEvent.stopPropagation();

      if (stopActiveDrag) stopActiveDrag();

      const maxScroll = getMaxScroll();
      const { thumbHeight, maxThumbTravel } = getThumbMetrics(maxScroll);
      const clientY = typeof pointerEvent.clientY === "number" ? pointerEvent.clientY : 0;

      if (pointerEvent.target !== thumb && maxScroll > 0) {
        const rect =
          typeof rail.getBoundingClientRect === "function"
            ? rail.getBoundingClientRect()
            : { top: 0, height: getTrackHeight() };
        const clickOffset = clientY - rect.top - thumbHeight / 2;
        const ratio = maxThumbTravel > 0 ? clampScroll(clickOffset / maxThumbTravel, 0, 1) : 0;
        groupEl.scrollTop = Math.round(ratio * maxScroll);
        updateRail();
      }

      const startY = clientY;
      const startScrollTop = typeof groupEl.scrollTop === "number" ? groupEl.scrollTop : 0;
      rail.setAttribute(WS_DRAGGING_ATTR, "true");

      const globalTarget = getGlobalPointerTarget();
      const onPointerMove = (moveEvent: Event): void => {
        const move = moveEvent as PointerEvent;
        const moveY = typeof move.clientY === "number" ? move.clientY : startY;
        const currentMaxScroll = getMaxScroll();
        const { maxThumbTravel: currentMaxTravel } = getThumbMetrics(currentMaxScroll);
        const deltaY = moveY - startY;
        const scrollDelta = currentMaxTravel > 0 ? (deltaY / currentMaxTravel) * currentMaxScroll : 0;
        groupEl.scrollTop = clampScroll(startScrollTop + scrollDelta, 0, currentMaxScroll);
        updateRail();
      };

      const stopDrag = (): void => {
        rail.removeAttribute(WS_DRAGGING_ATTR);
        if (globalTarget) {
          globalTarget.removeEventListener("pointermove", onPointerMove);
          globalTarget.removeEventListener("pointerup", stopDrag);
          globalTarget.removeEventListener("pointercancel", stopDrag);
        }
        if (stopActiveDrag === stopDrag) stopActiveDrag = null;
      };

      stopActiveDrag = stopDrag;
      if (globalTarget) {
        globalTarget.addEventListener("pointermove", onPointerMove);
        globalTarget.addEventListener("pointerup", stopDrag);
        globalTarget.addEventListener("pointercancel", stopDrag);
      }
    };

    if (typeof rail.addEventListener === "function") {
      rail.addEventListener("wheel", onWheel, { passive: false });
      rail.addEventListener("pointerdown", onPointerDown);
    }
    if (typeof groupEl.addEventListener === "function") {
      groupEl.addEventListener("pointermove", onGroupPointerMove);
      groupEl.addEventListener("pointerleave", onGroupPointerLeave);
      groupEl.addEventListener("wheel", onGroupWheel, { passive: false });
    }

    managed.updateRail = updateRail;
    managed.cleanup = () => {
      clearActiveTimer();
      rail.removeAttribute(WS_ACTIVE_ATTR);
      clearProximity();
      if (stopActiveDrag) stopActiveDrag();
      if (typeof rail.removeEventListener === "function") {
        rail.removeEventListener("wheel", onWheel);
        rail.removeEventListener("pointerdown", onPointerDown);
      }
      if (typeof groupEl.removeEventListener === "function") {
        groupEl.removeEventListener("pointermove", onGroupPointerMove);
        groupEl.removeEventListener("pointerleave", onGroupPointerLeave);
        groupEl.removeEventListener("wheel", onGroupWheel);
      }
      if (typeof rail.remove === "function") rail.remove();
      else rail.parentNode?.removeChild(rail);
    };

    return managed;
  };

  const teardownGroup = (groupEl: HTMLElement): void => {
    const managed = managedGroups.get(groupEl);
    if (managed) {
      managed.headerChild.removeAttribute(WS_HEADER_ATTR);
      managed.cleanup();
      managedGroups.delete(groupEl);
    }
    for (const child of getElementChildren(groupEl)) {
      if (child.getAttribute?.(WS_HEADER_ATTR) === "true") {
        child.removeAttribute(WS_HEADER_ATTR);
      }
    }
    groupEl.removeAttribute(WS_GROUP_ATTR);
    if (groupEl.style) groupEl.style.maxHeight = "";
    if (typeof groupEl.scrollTop === "number") groupEl.scrollTop = 0;
  };

  const expandAll = (): void => {
    if (disposed || !document.body || typeof document.body.querySelectorAll !== "function") return;
    const buttons = Array.from(document.body.querySelectorAll<HTMLButtonElement>(OVERFLOW_ANY_SELECTOR));
    const activeKeys = new Set<string>();

    for (const button of buttons) {
      const key = button.getAttribute("data-row-key") ?? "";
      const collapsed = button.getAttribute("aria-expanded") === "false";
      if (!collapsed) {
        // The button already expanded: the escape hatch no longer applies.
        if (button.getAttribute(WS_OVERFLOW_VISIBLE_ATTR) !== null) {
          button.removeAttribute(WS_OVERFLOW_VISIBLE_ATTR);
        }
        continue;
      }
      activeKeys.add(key);
      const count = clickCounts.get(key) ?? 0;
      if (count >= MAX_CLICKS_PER_GROUP) {
        // Auto-expand is capped but the group is still collapsed: keep a manual
        // escape hatch visible instead of leaving an unreachable collapsed state.
        if (button.getAttribute(WS_OVERFLOW_VISIBLE_ATTR) !== "true") {
          button.setAttribute(WS_OVERFLOW_VISIBLE_ATTR, "true");
        }
        continue;
      }
      if (button.getAttribute(WS_OVERFLOW_VISIBLE_ATTR) !== null) {
        button.removeAttribute(WS_OVERFLOW_VISIBLE_ATTR);
      }
      clickCounts.set(key, count + 1);
      if (typeof button.click === "function") button.click();
    }

    for (const key of Array.from(clickCounts.keys())) {
      if (!activeKeys.has(key)) clickCounts.delete(key);
    }
  };

  const syncGroups = (): void => {
    if (disposed || !document.body || typeof document.body.querySelectorAll !== "function") return;
    const workspaceRows = Array.from(document.body.querySelectorAll<HTMLElement>(WORKSPACE_ROW_SELECTOR));
    const activeGroups = new Set<HTMLElement>();
    const seenGroups = new Set<HTMLElement>();

    for (const workspaceRow of workspaceRows) {
      const match = findWorkspaceGroup(workspaceRow);
      if (!match) continue;
      const { groupEl, headerChild } = match;
      if (seenGroups.has(groupEl)) continue;
      seenGroups.add(groupEl);

      const sessionRows = getDirectSessionRows(groupEl);
      if (sessionRows.length <= WS_VISIBLE_SESSION_COUNT) {
        if (managedGroups.has(groupEl) || groupEl.hasAttribute(WS_GROUP_ATTR)) {
          teardownGroup(groupEl);
        }
        continue;
      }

      activeGroups.add(groupEl);
      const { sessionsTop, rowStep } = measureSessionLayout(groupEl, sessionRows);
      const visibleSessionsHeight = WS_VISIBLE_SESSION_COUNT * rowStep;
      const containerMaxHeight = sessionsTop + visibleSessionsHeight;

      if (groupEl.getAttribute(WS_GROUP_ATTR) !== "scrollable") {
        groupEl.setAttribute(WS_GROUP_ATTR, "scrollable");
      }
      if (headerChild.getAttribute?.(WS_HEADER_ATTR) !== "true") {
        headerChild.setAttribute(WS_HEADER_ATTR, "true");
      }
      const maxHeightCss = `${containerMaxHeight}px`;
      if (groupEl.style && groupEl.style.maxHeight !== maxHeightCss) {
        groupEl.style.maxHeight = maxHeightCss;
      }

      let managed = managedGroups.get(groupEl);
      if (!managed) {
        managed = createManagedGroup(groupEl, headerChild);
        managedGroups.set(groupEl, managed);
      } else {
        if (managed.headerChild !== headerChild) {
          managed.headerChild.removeAttribute(WS_HEADER_ATTR);
          managed.headerChild = headerChild;
        }
        if (managed.rail.parentNode !== groupEl) {
          groupEl.appendChild(managed.rail);
        }
      }

      managed.sessionsTop = sessionsTop;
      managed.visibleSessionsHeight = visibleSessionsHeight;
      managed.rowStep = rowStep;
      managed.sessionCount = sessionRows.length;
      managed.updateRail();
    }

    for (const groupEl of Array.from(managedGroups.keys())) {
      if (!activeGroups.has(groupEl)) {
        teardownGroup(groupEl);
      }
    }
  };

  const syncAll = (): void => {
    expandAll();
    syncGroups();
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
        const added = Array.from(mutation.addedNodes ?? []);
        const removed = Array.from(mutation.removedNodes ?? []);
        const onlyOwnRail =
          (added.length > 0 || removed.length > 0) &&
          added.every((node) => isOwnWorkspaceRail(node)) &&
          removed.every((node) => isOwnWorkspaceRail(node));
        if (onlyOwnRail) continue;

        if (hasCollapsed()) return true;
        for (const node of added) {
          if (nodeMatchesOrContainsWorkspaceTarget(node)) return true;
        }
        for (const node of removed) {
          if (nodeMatchesOrContainsWorkspaceTarget(node)) return true;
        }
        if (managedGroups.size > 0 && added.length === 0 && removed.length === 0) {
          return true;
        }
        continue;
      }
      return true;
    }
    return false;
  };

  const scheduleSync = (): void => {
    if (disposed || scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      if (disposed) return;
      syncAll();
    });
  };

  syncAll();

  const observer = new MutationObserver((records) => {
    if (shouldSchedule(records)) scheduleSync();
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
      for (const groupEl of Array.from(managedGroups.keys())) {
        teardownGroup(groupEl);
      }
      const buttons = Array.from(document.querySelectorAll<HTMLElement>(OVERFLOW_ANY_SELECTOR));
      for (const button of buttons) {
        if (button.getAttribute?.(WS_OVERFLOW_VISIBLE_ATTR) !== null) {
          button.removeAttribute?.(WS_OVERFLOW_VISIBLE_ATTR);
        }
      }
    },
    { refresh: syncAll },
  );
  return dispose;
}
