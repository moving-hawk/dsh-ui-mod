/**
 * Read-only model rows inside the official subagent HoverCard.
 *
 * This is the only DOM enhancement left in the plugin: it does not restructure
 * the card, only appends one marked row. Bash tokenizing and terminal-session
 * rewriting were removed in 0.6.0 because the official renderer already owns
 * that markup and the maintenance cost outweighed the visual gain.
 */
import type { SubagentRoute } from "./types.ts";

type Disposer = () => void;

interface HoverModelOptions {
  getRoutes: () => SubagentRoute[];
  label: string | (() => string);
}

type HoverDisposer = Disposer & { refresh: () => void };

// ── Subagent model rows in the official HoverCard ───────────────────────────
/** The official panel-details card carries this stable semantic attribute. */
const HOVER_CARD_SELECTOR = "[data-session-panel-details]";
/** Our injected row; also the attribute the cleanup/dispose path removes. */
const HOVER_MODEL_SELECTOR = "[data-ui-mod-hover-model]";
/** Idempotence key recorded on the card, so our own mutation cannot loop. */
const HOVER_KEY_ATTRIBUTE = "data-ui-mod-hover-model-key";

const isOwnHoverNode = (node: Element): boolean =>
  Boolean(node.hasAttribute("data-ui-mod-hover-model") || node.classList.contains("ui-mod-hoverModel"));

function removeHoverNode(node: Node | null): void {
  if (!node) return;
  node.parentNode?.removeChild(node);
}

function isInsideHoverCard(node: Node | null): boolean {
  let cursor: Node | null = node;
  while (cursor) {
    if (cursor.nodeType === 1 && (cursor as Element).hasAttribute?.("data-session-panel-details")) {
      return true;
    }
    cursor = cursor.parentNode;
  }
  return false;
}

function nodeMatchesOrContainsHoverCard(node: Node): boolean {
  if (node.nodeType !== 1) return false;
  const el = node as Element;
  if (el.hasAttribute?.("data-session-panel-details")) return true;
  if (typeof el.querySelector === "function" && el.querySelector(HOVER_CARD_SELECTOR) !== null) return true;
  return false;
}

/**
 * Enrich the official subagent HoverCards with one read-only model row.
 *
 * The official card is `[data-session-panel-details]` with a title child, an
 * optional "负责人" line, then status/facts. We never replace or reorder those
 * nodes: the row is inserted after the title (or after the owner line) and is
 * marked `data-ui-mod-hover-model`, so it can be updated and removed without
 * touching official markup.
 *
 * If a future DSH release shows the model natively, the card's own text already
 * contains `provider/model`; this function then removes our row and skips,
 * which keeps us from duplicating the official UI after an upgrade.
 *
 * @param {object} options
 * @param {() => Array<object>} options.getRoutes - current subagent route snapshot.
 * @param {string | (() => string)} options.label - localized prefix or getter, e.g. "模型：" or "Model: ".
 * @returns {Function} disposer with a `.refresh()` method for route updates.
 */
export function installSubagentHoverModels({ getRoutes, label }: HoverModelOptions): HoverDisposer {
  if (
    typeof document === "undefined" ||
    typeof MutationObserver === "undefined" ||
    !document.body ||
    typeof document.querySelectorAll !== "function"
  ) {
    const noop: HoverDisposer = Object.assign(() => {}, { refresh: () => {} });
    return noop;
  }

  const cardChildren = (card: HTMLElement): HTMLElement[] =>
    Array.from(card.children).filter((node): node is HTMLElement => !isOwnHoverNode(node));
  const ownNodes = (card: HTMLElement): HTMLElement[] =>
    Array.from(card.querySelectorAll<HTMLElement>(HOVER_MODEL_SELECTOR));

  const stripCard = (card: HTMLElement): void => {
    for (const node of ownNodes(card)) removeHoverNode(node);
    card.removeAttribute?.(HOVER_KEY_ATTRIBUTE);
  };

  const processCard = (card: HTMLElement): void => {
    const children = cardChildren(card);
    const titleEl = children[0] ?? (card.firstElementChild as HTMLElement | null);
    if (!titleEl) {
      stripCard(card);
      return;
    }
    const titleText = (titleEl.textContent ?? "").trim();
    if (titleText === "") {
      stripCard(card);
      return;
    }
    const secondaryEl = children[1] ?? null;
    const secondaryText = (secondaryEl?.textContent ?? "").trim();

    const routes = getRoutes();
    const primaryMatches = (Array.isArray(routes) ? routes : []).filter(
      (candidate) => candidate && candidate.primaryLabel === titleText,
    );
    let route: SubagentRoute | null = null;
    if (primaryMatches.length === 1) {
      route = primaryMatches[0] ?? null;
    } else if (primaryMatches.length > 1) {
      // Siblings can share a display name; the owner line tells them apart.
      const secondaryMatches = primaryMatches.filter(
        (candidate) => candidate.secondaryLabel && secondaryText.includes(candidate.secondaryLabel),
      );
      if (secondaryMatches.length === 1) route = secondaryMatches[0] ?? null;
    }

    if (!route) {
      stripCard(card);
      return;
    }

    // Official upgrade guard: never duplicate a model the card already shows.
    const nativeText = children.map((node) => node.textContent ?? "").join("\n");
    if (nativeText.includes(`${route.provider}/${route.model}`)) {
      stripCard(card);
      return;
    }

    const resolvedLabel = typeof label === "function" ? label() : label;
    const prefix = typeof resolvedLabel === "string" ? resolvedLabel : "";

    const key = [titleText, secondaryText, route.provider, route.model, route.text, prefix].join("\u0000");
    const existing = ownNodes(card)[0] ?? null;
    if (existing && card.getAttribute?.(HOVER_KEY_ATTRIBUTE) === key) return;

    stripCard(card);

    const row = document.createElement("div");
    row.className = "ui-mod-hoverModel";
    row.setAttribute("data-ui-mod-hover-model", "");
    const labelNode = document.createElement("span");
    labelNode.className = "ui-mod-hoverModelLabel";
    labelNode.textContent = prefix;
    const valueNode = document.createElement("span");
    valueNode.className = "ui-mod-hoverModelValue";
    valueNode.textContent = route.text;
    row.appendChild(labelNode);
    row.appendChild(valueNode);

    const ownerMatched = Boolean(route.secondaryLabel && secondaryText.includes(route.secondaryLabel));
    const anchor = ownerMatched && secondaryEl ? secondaryEl : titleEl;
    card.insertBefore(row, anchor.nextSibling ?? null);
    card.setAttribute?.(HOVER_KEY_ATTRIBUTE, key);
  };

  const processAll = (): void => {
    if (!document.body || typeof document.querySelectorAll !== "function") return;
    for (const card of Array.from(document.querySelectorAll(HOVER_CARD_SELECTOR))) processCard(card as HTMLElement);
  };

  let scheduled = false;
  let disposed = false;

  const shouldSchedule = (records: MutationRecord[]): boolean => {
    if (!Array.isArray(records) || records.length === 0) return true;
    let docHasCard: boolean | null = null;
    const hasCard = (): boolean => {
      if (docHasCard === null) {
        docHasCard =
          typeof document.querySelector === "function"
            ? document.querySelector(HOVER_CARD_SELECTOR) !== null
            : document.querySelectorAll(HOVER_CARD_SELECTOR).length > 0;
      }
      return docHasCard;
    };
    for (const mutation of records) {
      if (mutation.type === "characterData") {
        if (isInsideHoverCard(mutation.target)) return true;
        continue;
      }
      if (mutation.type === "childList") {
        if (hasCard()) return true;
        for (const added of Array.from(mutation.addedNodes ?? [])) {
          if (nodeMatchesOrContainsHoverCard(added)) return true;
        }
        continue;
      }
      return true;
    }
    return false;
  };

  const scheduleProcess = (): void => {
    if (disposed || scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      if (disposed) return;
      processAll();
    });
  };

  processAll();

  const observer = new MutationObserver((records) => {
    if (shouldSchedule(records)) scheduleProcess();
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });

  const dispose: HoverDisposer = Object.assign(
    () => {
      disposed = true;
      scheduled = false;
      observer.disconnect();
      if (typeof document.querySelectorAll !== "function") return;
      for (const node of Array.from(document.querySelectorAll(HOVER_MODEL_SELECTOR))) removeHoverNode(node);
      for (const card of Array.from(document.querySelectorAll(HOVER_CARD_SELECTOR))) {
        card.removeAttribute(HOVER_KEY_ATTRIBUTE);
      }
    },
    { refresh: processAll },
  );
  return dispose;
}
