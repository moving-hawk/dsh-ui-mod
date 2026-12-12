/**
 * Read-only model row for the official subagent activity hover card.
 *
 * The row is a plain component contributed through the session-keyed
 * `conversation.session.panel.activity.item.details` slot with key
 * `subagents`: DSH renders it inside the row's own
 * `[data-session-panel-details]` body, after the official title, state and
 * description lines. There is therefore no DOM observation, no second card and
 * no route bookkeeping — the projection of the hovered child Session is read
 * by id, and the row disappears by itself when that projection has no route.
 *
 * Scope: this module owns rendering and route resolution only. Registration,
 * the `subagentModel` switch and teardown belong to the Client entry.
 */
import type {
  ComponentFn,
  CreateElement,
  ModelRoute,
  ModelSelection,
  SessionsState,
  Translate,
  UseSessions,
} from "./types.ts";
import { CLASS } from "./styles.ts";

/** Owner share DSH hands to one `conversation.session.panel.activity.item.details` entry. */
export interface SubagentModelRowProps {
  /** Child Session id of the hovered activity item. */
  itemId?: string;
  /** Global selector hook over the Session list (see DSH `GlobalStandardProps`). */
  useSessions?: UseSessions;
  /** Locale seat; present because the registration declares a `locale` namespace. */
  t?: Translate;
}

/**
 * Resolve a `modelSelection` projection to the text the hover card shows.
 *
 * Returns `null` until both provider and model are recorded, so a half route
 * renders nothing instead of a stray separator or a bare provider name.
 */
export function resolveSubagentModelRoute(selection: ModelSelection | null | undefined): ModelRoute | null {
  const route = selection?.next ?? selection?.lastUsed;
  if (!route) return null;
  const provider = typeof route.provider === "string" ? route.provider.trim() : "";
  const model = typeof route.model === "string" ? route.model.trim() : "";
  if (provider === "" || model === "") return null;
  const effort = typeof route.reasoningEffort === "string" ? route.reasoningEffort.trim() : "";
  return {
    provider,
    model,
    effort,
    text: effort === "" ? `${provider}/${model}` : `${provider}/${model} · ${effort}`,
  };
}

/**
 * Select one child Session's `modelSelection` from the Session list.
 *
 * The live projection is authoritative; the summary's copy is the fallback for
 * Sessions whose projection is still loading. Both arrive untrusted, so the
 * selector returns the stored reference and the route is resolved after the
 * hook — a fresh object per `getSnapshot` would break the snapshot cache.
 */
export function selectSubagentModelSelection(
  state: SessionsState | null | undefined,
  itemId: string,
): ModelSelection | null | undefined {
  if (state === null || typeof state !== "object") return undefined;
  return (
    state.projectionsBySession?.[itemId]?.values?.modelSelection ??
    state.byId?.[itemId]?.projectionValues?.modelSelection
  );
}

/**
 * Build the details-slot component for the official element factory.
 *
 * The factory is injected rather than imported so the module stays a pure
 * component unit: it can be rendered by the offline harness without the
 * generated Client prelude.
 *
 * @param h - React `createElement` (or the harness element factory).
 * @returns the `conversation.session.panel.activity.item.details` component.
 */
export function createSubagentModelRow(h: CreateElement): ComponentFn {
  function SubagentModelRow({ itemId, useSessions, t }: SubagentModelRowProps) {
    // The hook sits at a fixed position: neither share is optional in DSH, so
    // the branch below is constant for the life of a mounted row.
    const selection =
      typeof useSessions === "function" && typeof itemId === "string" && itemId !== ""
        ? useSessions((state) => selectSubagentModelSelection(state, itemId))
        : undefined;
    const route = resolveSubagentModelRoute(selection);
    if (route === null) return null;
    const prefix = typeof t === "function" ? t("subagentModel.hoverLabel") : "";
    return h(
      "div",
      { className: CLASS.hoverModel, "data-ui-mod-hover-model": "" },
      h("span", { className: CLASS.hoverModelLabel }, prefix),
      h("span", { className: CLASS.hoverModelValue }, route.text),
    );
  }
  return SubagentModelRow as ComponentFn;
}
