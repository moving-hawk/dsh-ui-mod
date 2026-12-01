/**
 * Progressive step accordion controller (`stepAutoAccordion`).
 *
 * Automatically expands the currently active non-body step (thinking or tool
 * call) one at a time, collapses prior steps as execution advances, and
 * collapses the outer `[data-step-process]` group when steps finish or when
 * assistant body text begins streaming. Respects all manual user clicks and
 * never reparents or mutates React-owned DOM structure.
 */

export type StepAccordionHandle = (() => void) & { refresh: () => void };

const GROUP_COLLAPSE_DELAY_MS = 150;
const STEP_SELECTOR =
  '[data-variant][data-state], [data-tool][data-state], [data-inspect-scope][data-state], [data-program-call][data-state]';
const GROUP_SELECTOR = "[data-step-process]";
const GROUP_BUTTON_SELECTOR = "button[aria-expanded][aria-controls]";
const TURN_PROCESS_SELECTOR = "button[data-turn-process]";
const ASSISTANT_STEP_SELECTOR = '[data-chat-flow-kind="assistant-step"]';
const SHIMMER_ACTIVE_SELECTOR = '[data-shimmer="true"]';
const STEP_TOGGLE_SELECTOR = "[data-disclosure-row][aria-expanded], [data-disclosure-header] button[aria-expanded]";

function getParentElement(node: Node | null): Element | null {
  let cursor = node ? node.parentNode : null;
  while (cursor) {
    if (cursor.nodeType === 1) return cursor as Element;
    cursor = cursor.parentNode;
  }
  return null;
}

function closestMatch(start: Element | null, predicate: (el: Element) => boolean): Element | null {
  let cursor: Element | null = start;
  while (cursor) {
    if (predicate(cursor)) return cursor;
    cursor = getParentElement(cursor);
  }
  return null;
}

function isStepCandidate(el: Element): boolean {
  if (!el.hasAttribute("data-state")) return false;
  return (
    el.hasAttribute("data-variant") ||
    el.hasAttribute("data-tool") ||
    el.hasAttribute("data-inspect-scope") ||
    el.hasAttribute("data-program-call")
  );
}

function isThinkStep(el: Element): boolean {
  return el.getAttribute("data-variant") === "think";
}

function isInertSubtree(el: Element): boolean {
  return closestMatch(el, (node) => node.hasAttribute("inert")) !== null;
}

function isStepActive(stepEl: Element): boolean {
  const state = stepEl.getAttribute("data-state");
  return state === "running" || state === "preparing";
}

function isCollapsibleGroup(groupEl: Element): boolean {
  return !groupEl.hasAttribute("data-group-expanded-mode");
}

function findGroupHeaderButton(groupEl: Element): Element | null {
  const buttons = Array.from(groupEl.querySelectorAll(GROUP_BUTTON_SELECTOR));
  for (const btn of buttons) {
    if (closestMatch(btn, (el) => el.hasAttribute("data-step-process")) === groupEl) {
      return btn;
    }
  }
  return null;
}

function findStepToggle(stepEl: Element): Element | null {
  if (stepEl.hasAttribute("aria-expanded")) {
    return isInertSubtree(stepEl) ? null : stepEl;
  }
  const candidates = Array.from(stepEl.querySelectorAll(STEP_TOGGLE_SELECTOR));
  for (const candidate of candidates) {
    if (isInertSubtree(candidate)) continue;
    const owner = closestMatch(candidate, isStepCandidate);
    if (owner === stepEl) return candidate;
  }
  return null;
}

function isGroupStreaming(headerBtn: Element): boolean {
  return headerBtn.querySelector(SHIMMER_ACTIVE_SELECTOR) !== null;
}

function isElementFollowing(anchor: Element, target: Element): boolean {
  if (typeof anchor.compareDocumentPosition === "function") {
    const pos = anchor.compareDocumentPosition(target);
    // 4 === DOCUMENT_POSITION_FOLLOWING, 16 === DOCUMENT_POSITION_CONTAINED_BY
    return (pos & 4) !== 0 && (pos & 16) === 0;
  }
  let seenAnchor = false;
  const visit = (node: Node): boolean => {
    if (node === anchor) {
      seenAnchor = true;
    } else if (node === target) {
      return seenAnchor;
    }
    for (const child of Array.from(node.childNodes ?? [])) {
      if (visit(child)) return true;
    }
    return false;
  };
  return document.body ? visit(document.body) : false;
}

function hasMarkdownClass(el: Element): boolean {
  const cls = typeof el.className === "string" ? el.className : (el.getAttribute("class") ?? "");
  if (cls === "") return false;
  if (cls.includes("markdown")) return true;
  return cls.split(/\s+/).includes("md-prose");
}

function hasMarkdownOrTextContent(root: Element): boolean {
  const visit = (node: Node): boolean => {
    if (node.nodeType === 3) {
      return (node.textContent ?? "").trim() !== "";
    }
    if (node.nodeType !== 1) return false;
    const el = node as Element;
    if (el !== root) {
      if (el.getAttribute("data-variant") === "think") return false;
      if (el.hasAttribute("hidden")) return false;
      if (hasMarkdownClass(el)) return true;
    }
    for (const child of Array.from(el.childNodes ?? [])) {
      if (visit(child)) return true;
    }
    return false;
  };
  return visit(root);
}

function isTurnSettled(turn: string | null): boolean {
  if (turn === null || turn === "") return false;
  for (const btn of Array.from(document.querySelectorAll(TURN_PROCESS_SELECTOR))) {
    if (btn.getAttribute("data-turn-process") === turn) return true;
  }
  return false;
}

function hasAnchorBodyOutput(turnAttr: string | null, anchor: Element): boolean {
  for (const node of Array.from(document.querySelectorAll(ASSISTANT_STEP_SELECTOR))) {
    const nodeTurn = node.getAttribute("data-chat-turn");
    if (turnAttr !== null && turnAttr !== "") {
      if (nodeTurn !== turnAttr) continue;
    } else if (nodeTurn !== null && nodeTurn !== "") {
      continue;
    }
    if (node.getAttribute("data-chat-group-part") === "reasoning") continue;
    if (closestMatch(node, (el) => el.hasAttribute("data-step-process")) !== null) continue;
    if (!isElementFollowing(anchor, node)) continue;
    if (hasMarkdownOrTextContent(node)) return true;
  }
  return false;
}

function hasBodyOutputStarted(groupEl: Element): boolean {
  const turn = groupEl.getAttribute("data-chat-turn");
  if (isTurnSettled(turn)) return true;
  return hasAnchorBodyOutput(turn, groupEl);
}

function getTurnKey(el: Element): string {
  const turnHost = closestMatch(el, (node) => node.hasAttribute("data-chat-turn"));
  const turn = turnHost?.getAttribute("data-chat-turn");
  return turn !== null && turn !== undefined && turn !== "" ? turn : "__root__";
}

function collectStepElements(root: Document | Element = document): Element[] {
  const raw = Array.from(root.querySelectorAll(STEP_SELECTOR));
  const seen = new Set<Element>();
  const result: Element[] = [];
  for (const el of raw) {
    if (seen.has(el)) continue;
    seen.add(el);
    if (isInertSubtree(el)) continue;
    result.push(el);
  }
  return result;
}

function groupHasActiveStep(groupEl: Element): boolean {
  for (const step of collectStepElements(groupEl)) {
    if (isStepActive(step)) return true;
  }
  return false;
}

function nodeMatchesRelevant(el: Element): boolean {
  if (
    el.hasAttribute("data-step-process") ||
    el.getAttribute("data-chat-flow-kind") === "assistant-step" ||
    el.hasAttribute("data-turn-process") ||
    el.hasAttribute("data-chat-turn") ||
    isStepCandidate(el)
  ) {
    return true;
  }
  if (typeof el.querySelector === "function") {
    return (
      el.querySelector(`${GROUP_SELECTOR}, ${STEP_SELECTOR}, ${ASSISTANT_STEP_SELECTOR}, ${TURN_PROCESS_SELECTOR}`) !==
      null
    );
  }
  return false;
}

/**
 * Install the progressive step accordion observer on `document.body`.
 *
 * Returns a disposer with `.refresh()` so settings changes and tests can
 * re-run reconciliation or detach cleanly.
 */
export function installStepAutoAccordion(): StepAccordionHandle {
  if (
    typeof document === "undefined" ||
    typeof MutationObserver === "undefined" ||
    !document.body ||
    typeof document.querySelectorAll !== "function" ||
    typeof document.addEventListener !== "function" ||
    typeof document.removeEventListener !== "function"
  ) {
    return Object.assign(() => {}, { refresh: () => {} });
  }

  const autoExpandedSteps = new Set<Element>();
  const autoExpandedGroups = new Set<Element>();
  const liveTurns = new Set<string>();
  const manualOverride = new WeakMap<Element, "open" | "close">();
  const pendingGroupCollapseTimers = new Map<Element, ReturnType<typeof setTimeout>>();

  let programmaticDepth = 0;
  let disposed = false;
  let scheduled = false;

  const programmaticClick = (el: Element): void => {
    const clickable = el as HTMLElement;
    if (typeof clickable.click !== "function") return;
    programmaticDepth += 1;
    try {
      clickable.click();
    } finally {
      programmaticDepth -= 1;
    }
  };

  const collapseStep = (step: Element): void => {
    const toggle = findStepToggle(step);
    if (
      toggle !== null &&
      toggle.getAttribute("aria-expanded") === "true" &&
      manualOverride.get(step) !== "open"
    ) {
      programmaticClick(toggle);
    }
    autoExpandedSteps.delete(step);
  };

  const cancelGroupCollapseTimer = (group: Element): void => {
    const timer = pendingGroupCollapseTimers.get(group);
    if (timer !== undefined) {
      clearTimeout(timer);
      pendingGroupCollapseTimers.delete(group);
    }
  };

  const scheduleGroupCollapse = (group: Element): void => {
    if (disposed || pendingGroupCollapseTimers.has(group)) return;
    const timer = setTimeout(() => {
      pendingGroupCollapseTimers.delete(group);
      if (disposed || group.isConnected === false) return;
      if (!autoExpandedGroups.has(group) || !isCollapsibleGroup(group)) {
        autoExpandedGroups.delete(group);
        return;
      }
      const headerBtn = findGroupHeaderButton(group);
      if (!headerBtn) {
        autoExpandedGroups.delete(group);
        return;
      }
      if (groupHasActiveStep(group)) return;
      if (!hasBodyOutputStarted(group) && isGroupStreaming(headerBtn)) return;
      liveTurns.delete(getTurnKey(group));
      for (const step of collectStepElements(group)) {
        if (autoExpandedSteps.has(step)) collapseStep(step);
      }
      if (manualOverride.get(group) === "open") {
        autoExpandedGroups.delete(group);
        return;
      }
      if (headerBtn.getAttribute("aria-expanded") === "true") {
        programmaticClick(headerBtn);
      }
      autoExpandedGroups.delete(group);
    }, GROUP_COLLAPSE_DELAY_MS);
    pendingGroupCollapseTimers.set(group, timer);
  };

  const cleanupDisconnected = (): void => {
    for (const step of Array.from(autoExpandedSteps)) {
      if (step.isConnected === false) autoExpandedSteps.delete(step);
    }
    for (const group of Array.from(autoExpandedGroups)) {
      if (group.isConnected === false) {
        cancelGroupCollapseTimer(group);
        autoExpandedGroups.delete(group);
      }
    }
    for (const [group, timer] of Array.from(pendingGroupCollapseTimers.entries())) {
      if (group.isConnected === false) {
        clearTimeout(timer);
        pendingGroupCollapseTimers.delete(group);
      }
    }
  };

  const onDocumentClick = (event: Event): void => {
    if (disposed || programmaticDepth > 0) return;
    const rawTarget = event.target as Node | null;
    if (!rawTarget) return;
    const targetEl = rawTarget.nodeType === 1 ? (rawTarget as Element) : getParentElement(rawTarget);
    if (!targetEl || isInertSubtree(targetEl)) return;

    const groupBtn = closestMatch(
      targetEl,
      (el) => el.tagName === "BUTTON" && el.hasAttribute("aria-expanded") && el.hasAttribute("aria-controls"),
    );
    if (groupBtn !== null) {
      const group = closestMatch(groupBtn, (el) => el.hasAttribute("data-step-process"));
      if (group !== null && findGroupHeaderButton(group) === groupBtn) {
        const expanded = groupBtn.getAttribute("aria-expanded");
        if (expanded === "true") {
          manualOverride.set(group, "close");
          autoExpandedGroups.delete(group);
          cancelGroupCollapseTimer(group);
        } else if (expanded === "false") {
          manualOverride.set(group, "open");
          autoExpandedGroups.delete(group);
          cancelGroupCollapseTimer(group);
        }
        return;
      }
    }

    const stepToggle = closestMatch(targetEl, (el) => {
      if (isStepCandidate(el) && el.hasAttribute("aria-expanded")) return true;
      if (el.hasAttribute("data-disclosure-row") && el.hasAttribute("aria-expanded")) return true;
      return (
        el.tagName === "BUTTON" &&
        el.hasAttribute("aria-expanded") &&
        closestMatch(el, (anc) => anc.hasAttribute("data-disclosure-header")) !== null
      );
    });
    if (stepToggle !== null && !isInertSubtree(stepToggle)) {
      const ownerStep = closestMatch(stepToggle, isStepCandidate);
      if (ownerStep !== null && findStepToggle(ownerStep) === stepToggle) {
        const expanded = stepToggle.getAttribute("aria-expanded");
        if (expanded === "true") {
          manualOverride.set(ownerStep, "close");
          autoExpandedSteps.delete(ownerStep);
        } else if (expanded === "false") {
          manualOverride.set(ownerStep, "open");
          autoExpandedSteps.delete(ownerStep);
        }
      }
    }
  };

  const reconcile = (): void => {
    if (disposed || !document.body) return;
    cleanupDisconnected();

    // 1. Index steps and process groups by Turn, and update `liveTurns`.
    const steps = collectStepElements();
    const visitedSteps = new Set<Element>(steps);
    const stepsByTurn = new Map<string, Element[]>();
    for (const step of steps) {
      const key = getTurnKey(step);
      let list = stepsByTurn.get(key);
      if (!list) {
        list = [];
        stepsByTurn.set(key, list);
      }
      list.push(step);
    }

    const groups = Array.from(document.querySelectorAll(GROUP_SELECTOR));
    const groupsByTurn = new Map<string, Element[]>();
    for (const group of groups) {
      const key = getTurnKey(group);
      let list = groupsByTurn.get(key);
      if (!list) {
        list = [];
        groupsByTurn.set(key, list);
      }
      list.push(group);
    }

    const allTurnKeys = new Set<string>([...stepsByTurn.keys(), ...groupsByTurn.keys(), ...liveTurns]);
    for (const turnKey of allTurnKeys) {
      const turnSteps = stepsByTurn.get(turnKey) ?? [];
      const turnGroups = groupsByTurn.get(turnKey) ?? [];
      if (turnSteps.length === 0 && turnGroups.length === 0) {
        liveTurns.delete(turnKey);
        continue;
      }

      const hasActiveStep = turnSteps.some(isStepActive);
      const hasStreamingGroup = turnGroups.some((group) => {
        const headerBtn = findGroupHeaderButton(group);
        return headerBtn !== null && isGroupStreaming(headerBtn);
      });
      const turnAttr = turnKey === "__root__" ? null : turnKey;
      const settled = isTurnSettled(turnAttr);
      let bodyStarted = settled;
      if (!bodyStarted) {
        if (turnGroups.length > 0) {
          const lastGroup = turnGroups[turnGroups.length - 1];
          if (lastGroup !== undefined) bodyStarted = hasAnchorBodyOutput(turnAttr, lastGroup);
        } else if (turnSteps.length > 0) {
          const lastStep = turnSteps[turnSteps.length - 1];
          if (lastStep !== undefined) bodyStarted = hasAnchorBodyOutput(turnAttr, lastStep);
        }
      }

      if (settled || bodyStarted) {
        liveTurns.delete(turnKey);
      } else if (hasActiveStep || hasStreamingGroup) {
        liveTurns.add(turnKey);
      } else {
        liveTurns.delete(turnKey);
      }
    }

    // 2. Reconcile inner steps grouped by Turn.
    for (const [turnKey, turnSteps] of stepsByTurn.entries()) {
      if (!liveTurns.has(turnKey)) {
        for (const step of turnSteps) {
          if (autoExpandedSteps.has(step)) collapseStep(step);
        }
        continue;
      }

      let latestActive: Element | null = null;
      let lastExpandableActive: Element | null = null;
      let lastExpandableActiveToggle: Element | null = null;
      for (const step of turnSteps) {
        if (!isStepActive(step)) continue;
        latestActive = step;
        const toggle = findStepToggle(step);
        if (toggle !== null) {
          lastExpandableActive = step;
          lastExpandableActiveToggle = toggle;
        }
      }

      let targetStep: Element | null = null;
      let targetToggle: Element | null = null;
      if (latestActive !== null) {
        const latestToggle = findStepToggle(latestActive);
        if (latestToggle !== null) {
          targetStep = latestActive;
          targetToggle = latestToggle;
        } else if (lastExpandableActive !== null && lastExpandableActiveToggle !== null) {
          targetStep = lastExpandableActive;
          targetToggle = lastExpandableActiveToggle;
        }
      } else {
        const lastStep = turnSteps[turnSteps.length - 1];
        if (lastStep !== undefined && !isThinkStep(lastStep)) {
          const toggle = findStepToggle(lastStep);
          if (toggle !== null) {
            targetStep = lastStep;
            targetToggle = toggle;
          }
        }
      }

      if (targetStep !== null && targetToggle !== null) {
        const group = closestMatch(
          targetStep,
          (el) => el.hasAttribute("data-step-process") && isCollapsibleGroup(el),
        );
        if (group !== null) {
          cancelGroupCollapseTimer(group);
          const groupBtn = findGroupHeaderButton(group);
          if (
            groupBtn !== null &&
            !autoExpandedGroups.has(group) &&
            groupBtn.getAttribute("aria-expanded") === "false" &&
            manualOverride.get(group) !== "close"
          ) {
            programmaticClick(groupBtn);
            autoExpandedGroups.add(group);
          }
        }

        for (const step of turnSteps) {
          if (step === targetStep || !autoExpandedSteps.has(step)) continue;
          collapseStep(step);
        }

        if (
          !autoExpandedSteps.has(targetStep) &&
          targetToggle.getAttribute("aria-expanded") === "false" &&
          manualOverride.get(targetStep) !== "close"
        ) {
          programmaticClick(targetToggle);
          autoExpandedSteps.add(targetStep);
        }
      } else {
        for (const step of turnSteps) {
          if (autoExpandedSteps.has(step)) collapseStep(step);
        }
      }
    }

    // Any tracked step that lost its candidate attribute while connected.
    for (const step of Array.from(autoExpandedSteps)) {
      if (!visitedSteps.has(step)) collapseStep(step);
    }

    // 3. Reconcile outer [data-step-process] groups.
    for (const group of Array.from(autoExpandedGroups)) {
      if (!isCollapsibleGroup(group)) {
        cancelGroupCollapseTimer(group);
        autoExpandedGroups.delete(group);
      }
    }

    for (const group of groups) {
      if (!isCollapsibleGroup(group)) continue;
      const headerBtn = findGroupHeaderButton(group);
      if (!headerBtn) continue;

      const hasActive = groupHasActiveStep(group);
      const streaming = isGroupStreaming(headerBtn);

      if (manualOverride.get(group) === "open") {
        cancelGroupCollapseTimer(group);
        autoExpandedGroups.delete(group);
        continue;
      }

      if (hasBodyOutputStarted(group)) {
        if (autoExpandedGroups.has(group)) {
          cancelGroupCollapseTimer(group);
          if (headerBtn.getAttribute("aria-expanded") === "true") {
            programmaticClick(headerBtn);
          }
          autoExpandedGroups.delete(group);
        }
        continue;
      }

      if (hasActive) {
        cancelGroupCollapseTimer(group);
        if (
          !autoExpandedGroups.has(group) &&
          headerBtn.getAttribute("aria-expanded") === "false" &&
          manualOverride.get(group) !== "close"
        ) {
          programmaticClick(headerBtn);
          autoExpandedGroups.add(group);
        }
        continue;
      }

      if (!autoExpandedGroups.has(group)) {
        if (streaming) cancelGroupCollapseTimer(group);
        continue;
      }

      if (streaming) {
        cancelGroupCollapseTimer(group);
      } else {
        scheduleGroupCollapse(group);
      }
    }
  };

  const shouldSchedule = (records: MutationRecord[]): boolean => {
    if (!Array.isArray(records) || records.length === 0) return true;
    for (const record of records) {
      if (record.type === "attributes") {
        const target = record.target as Element | null;
        if (!target || target.nodeType !== 1) continue;
        if (record.attributeName === "data-state" && isStepCandidate(target)) return true;
        if (
          record.attributeName === "data-shimmer" &&
          closestMatch(target, (el) => el.hasAttribute("data-step-process")) !== null
        ) {
          return true;
        }
        if (
          record.attributeName === "aria-expanded" &&
          (isStepCandidate(target) ||
            target.hasAttribute("data-disclosure-row") ||
            closestMatch(target, (el) => el.hasAttribute("data-disclosure-header") || el.hasAttribute("data-step-process")) !==
              null)
        ) {
          return true;
        }
        continue;
      }
      if (record.type === "childList") {
        const target = record.target as Element | null;
        if (
          target &&
          target.nodeType === 1 &&
          closestMatch(
            target,
            (el) =>
              el.hasAttribute("data-step-process") ||
              el.getAttribute("data-chat-flow-kind") === "assistant-step" ||
              el.hasAttribute("data-chat-turn"),
          ) !== null
        ) {
          return true;
        }
        for (const added of Array.from(record.addedNodes ?? [])) {
          if (added.nodeType === 1 && nodeMatchesRelevant(added as Element)) return true;
        }
        if (autoExpandedSteps.size > 0 || autoExpandedGroups.size > 0 || liveTurns.size > 0) {
          for (const removed of Array.from(record.removedNodes ?? [])) {
            if (removed.nodeType === 1 && nodeMatchesRelevant(removed as Element)) return true;
          }
        }
      }
    }
    return false;
  };

  const scheduleReconcile = (): void => {
    if (disposed || scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      if (!disposed) reconcile();
    });
  };

  document.addEventListener("click", onDocumentClick, true);
  const observer = new MutationObserver((records) => {
    if (disposed) return;
    if (shouldSchedule(records)) scheduleReconcile();
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-state", "aria-expanded", "data-shimmer"],
  });

  reconcile();

  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    scheduled = false;
    observer.disconnect();
    document.removeEventListener("click", onDocumentClick, true);
    for (const timer of pendingGroupCollapseTimers.values()) {
      clearTimeout(timer);
    }
    pendingGroupCollapseTimers.clear();
    autoExpandedSteps.clear();
    autoExpandedGroups.clear();
    liveTurns.clear();
  };

  return Object.assign(dispose, { refresh: reconcile });
}
