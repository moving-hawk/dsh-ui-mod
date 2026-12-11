/**
 * Client entry: publish the token layer, keep the reasoning-scroll attribute in
 * sync, and register the Settings entries plus the two read-only session
 * contributions.
 *
 * The build script provides `React`, `storeModule`, `h` and `LOCALE` around this
 * file, and appends `return api;`.
 */
import { DEFAULTS, FIELD_OPTIONS, normalizeStringField, readSettings, isDefaultSettings, changedFields } from "./schema.ts";
import { buildTokenMap } from "./palettes.ts";
import { ATTR, buildSurfaceCss, buildUiCss } from "./styles.ts";
import { installSubagentHoverModels } from "./hover-models.ts";
import { installStepAutoAccordion } from "./step-accordion.ts";
import { aggregateWorkspaceStatuses, installWorkspaceGroups } from "./workspace-groups.ts";
import { createWorkspaceHider, workspaceKeyOf } from "./workspace-hide.ts";
import { discoverSidebarPanels, installSidebarPanelHider, resolveHiddenPanelSpecs } from "./sidebar-cleanup.ts";
import { createComponents } from "./ui.ts";
import { createSidebarPanels, registerSidebarPanels } from "./sidebar-panels.ts";
import { registerSystemPrompt } from "./system-prompt.ts";
import type {
  ClientContext,
  CollapsedStatus,
  ConfigForm,
  ConfigSnapshot,
  CreateElement,
  FieldValue,
  InjectHandle,
  LocaleDictionaries,
  ReactUseEffect,
  ReactUseState,
  Settings,
  SettingsField,
  SidebarPanelOption,
  StoreState,
  SubagentInjection,
  SubagentRoute,
  WorkspaceHideItem,
} from "./types.ts";
import type { WorkspaceHider } from "./workspace-hide.ts";

// Provided by the generated factory prelude; erased at build time.
declare const h: CreateElement;
declare const React: { createElement: CreateElement; useState?: ReactUseState; useEffect?: ReactUseEffect };
declare const storeModule: { defineStore(spec: unknown): unknown };
declare const LOCALE: LocaleDictionaries;

const NAMESPACE = "ui-mod";
const SOURCE = "dsh-ui-mod";
const LOCALE_NS = "settings.uiMod";
const ROW_ORDER = 10.8;
const SECTION_ORDER = 17;

const ui = createComponents(h, { useState: React.useState, useEffect: React.useEffect });
const sidebarPanels = createSidebarPanels(h, { useState: React.useState, useEffect: React.useEffect });

type Disposer = () => void;

/**
 * Normalize what `ctx.inject` hands back. Cordis returns a `Fiber` object whose
 * disposal is `fiber.dispose()`, not a callable disposer, so a `typeof` check
 * alone would silently drop it and leak the injected fiber until page teardown.
 */
function toDisposer(handle: InjectHandle): Disposer | null {
  if (typeof handle === "function") return handle;
  if (handle !== null && handle !== undefined && typeof handle.dispose === "function") {
    return () => {
      handle.dispose();
    };
  }
  return null;
}

interface FaceActions {
  sync(next: StoreState): void;
  pick(field: string, value: unknown): void;
}

function createStore(): unknown {
  return storeModule.defineStore({
    init: (): StoreState => ({
      ...DEFAULTS,
      status: "loading",
      writable: false,
      atDefaults: true,
      revision: -1,
      notice: null,
    }),
    actions: {
      sync(state: StoreState, next: StoreState): void {
        Object.assign(state, next);
      },
      pick(state: StoreState, field: string, value: unknown): void {
        if (Object.prototype.hasOwnProperty.call(FIELD_OPTIONS, field)) {
          (state as unknown as Record<string, unknown>)[field] = value;
          state.atDefaults = isDefaultSettings(state);
        }
      },
    },
  });
}

export const inject = ["slots", "locale", "theme", "configForms"];

export function apply(ctx: ClientContext): void {
  ctx.effect(() => {
    const tag = document.createElement("style");
    tag.dataset.plugin = SOURCE;
    tag.dataset.pluginCss = `${SOURCE}/surface`;
    tag.textContent = `${buildSurfaceCss()}\n\n${buildUiCss()}`;
    document.head.appendChild(tag);
    return () => tag.remove();
  }, "dsh-ui-mod: stylesheet");

  ctx.effect(
    () => ctx.locale.register(LOCALE_NS, { zh: LOCALE.zh.settings, en: LOCALE.en.settings }),
    "dsh-ui-mod: dictionaries",
  );
  const t = ctx.locale.bind(LOCALE_NS);

  const form: ConfigForm = ctx.configForms.get(NAMESPACE);
  const store = createStore();

  let current: Settings = readSettings(form.getSnapshot().value);
  const subagentRoutesBySession = new Map<string, SubagentRoute[]>();
  const subagentListeners = new Set<() => void>();
  let lastSubagentEnabled = current.subagentModel === true;
  const showSystemPromptListeners = new Set<() => void>();
  let lastShowSystemPrompt = current.showSystemPrompt === true;
  let pendingWrites = 0;
  let layer: Disposer | null = null;
  let destroyed = false;
  let notice: string | null = null;
  let hoverDispose: ReturnType<typeof installSubagentHoverModels> | null = null;
  let stepAccordionDispose: ReturnType<typeof installStepAutoAccordion> | null = null;
  let workspaceGroupsDispose: ReturnType<typeof installWorkspaceGroups> | null = null;
  let workspaceStatuses: ReadonlyMap<string, CollapsedStatus> = new Map();
  let statusInjectDispose: Disposer | null = null;
  let directSettingsDispose: Disposer | null = null;
  let hideNewSessionDispose: Disposer | null = null;
  let modelProviderLabelDispose: Disposer | null = null;
  let panelHiderDispose: ReturnType<typeof installSidebarPanelHider> | null = null;
  let hiderHandle: WorkspaceHider | null = null;
  let hiderDispose: Disposer | null = null;
  let hiddenUnsub: Disposer | null = null;
  let workspacesInjectDispose: Disposer | null = null;
  let contextMenusInjectDispose: Disposer | null = null;
  let contextMenuDispose: Disposer | null = null;
  let registerHideMenu: (() => Disposer | null) | null = null;
  let workspaceList: readonly WorkspaceHideItem[] | null = null;
  let workspaceServiceAvailable = false;
  const hiddenListeners = new Set<() => void>();
  const faces = new Map<string, FaceActions>();

  const injectSlot = (owner: string, register: () => Disposer): Disposer => {
    let innerDispose: Disposer | null = null;
    const outerDispose = ctx.slots.inject(owner, () => {
      innerDispose = register();
      return () => {
        if (innerDispose !== null) {
          const fn = innerDispose;
          innerDispose = null;
          fn();
        }
      };
    });
    return () => {
      if (typeof outerDispose === "function") outerDispose();
      if (innerDispose !== null) {
        const fn = innerDispose;
        innerDispose = null;
        fn();
      }
    };
  };

  const notifySubagentModel = (): void => {
    const enabled = current.subagentModel === true;
    if (enabled === lastSubagentEnabled) return;
    lastSubagentEnabled = enabled;
    for (const listener of Array.from(subagentListeners)) {
      try {
        listener();
      } catch (error) {
        console.error("dsh-ui-mod: subagent-model listener failed", error);
      }
    }
  };

  const notifyShowSystemPrompt = (): void => {
    const enabled = current.showSystemPrompt === true;
    if (enabled === lastShowSystemPrompt) return;
    lastShowSystemPrompt = enabled;
    for (const listener of Array.from(showSystemPromptListeners)) {
      try {
        listener();
      } catch (error) {
        console.error("dsh-ui-mod: show-system-prompt listener failed", error);
      }
    }
  };

  const getSubagentRoutes = (): SubagentRoute[] => {
    const merged: SubagentRoute[] = [];
    for (const routes of subagentRoutesBySession.values()) merged.push(...routes);
    return merged;
  };

  const setSubagentRoutes = (sessionId: string, entries: SubagentRoute[]): void => {
    const key = typeof sessionId === "string" && sessionId.length > 0 ? sessionId : "__default__";
    const normalized = Array.isArray(entries)
      ? entries.filter((entry): entry is SubagentRoute => Boolean(entry) && typeof entry === "object")
      : [];
    if (normalized.length === 0) {
      subagentRoutesBySession.delete(key);
    } else {
      subagentRoutesBySession.set(key, normalized);
    }
    hoverDispose?.refresh();
  };

  /** Read-only injection for session-scope slots (never a store handle). */
  const injectSubagentModel = (): SubagentInjection => ({
    getEnabled: () => current.subagentModel === true,
    subscribeEnabled: (listener: () => void) => {
      subagentListeners.add(listener);
      return () => {
        subagentListeners.delete(listener);
      };
    },
    setSubagentRoutes,
  });

  const statusOf = (snapshot: ConfigSnapshot): string => snapshot.status ?? "ready";
  const writableOf = (snapshot: ConfigSnapshot): boolean =>
    snapshot.writable !== false && statusOf(snapshot) === "ready";

  const storeState = (snapshot: ConfigSnapshot): StoreState => ({
    ...current,
    status: statusOf(snapshot),
    writable: writableOf(snapshot),
    atDefaults: isDefaultSettings(current),
    revision: snapshot.revision ?? -1,
    notice,
  });

  const syncStore = (snapshot: ConfigSnapshot): void => {
    if (destroyed) return;
    notifySubagentModel();
    notifyShowSystemPrompt();
    const next = storeState(snapshot);
    for (const face of faces.values()) {
      try {
        face.sync(next);
      } catch (error) {
        console.error("dsh-ui-mod: store sync failed", error);
      }
    }
  };

  /** The only DOM feature left: read-only model rows in official HoverCards. */
  const syncHoverModels = (): void => {
    if (destroyed) return;
    if (current.subagentModel === true) {
      if (hoverDispose === null) {
        hoverDispose = installSubagentHoverModels({
          getRoutes: getSubagentRoutes,
          label: () => t("subagentModel.hoverLabel"),
        });
      }
    } else if (hoverDispose !== null) {
      hoverDispose();
      hoverDispose = null;
      subagentRoutesBySession.clear();
    }
  };

  const syncStepAutoAccordion = (): void => {
    if (destroyed) return;
    if (current.stepAutoAccordion === true) {
      if (stepAccordionDispose === null) {
        stepAccordionDispose = installStepAutoAccordion();
      }
    } else if (stepAccordionDispose !== null) {
      stepAccordionDispose();
      stepAccordionDispose = null;
    }
  };

  /** Relay keeps the grouping subscription valid across hider restarts. */
  const subscribeHidden = (listener: () => void): Disposer => {
    hiddenListeners.add(listener);
    return () => {
      hiddenListeners.delete(listener);
    };
  };

  const relayHidden = (): void => {
    for (const listener of Array.from(hiddenListeners)) {
      try {
        listener();
      } catch (error) {
        console.error("dsh-ui-mod: hidden-workspace subscriber failed", error);
      }
    }
  };

  const installHideMenu = (): void => {
    if (destroyed || contextMenuDispose !== null) return;
    if (current.hideWorkspaces !== true || typeof registerHideMenu !== "function") return;
    const dispose = registerHideMenu();
    if (typeof dispose === "function") contextMenuDispose = dispose;
  };

  const uninstallHideMenu = (): void => {
    if (contextMenuDispose === null) return;
    const dispose = contextMenuDispose;
    contextMenuDispose = null;
    dispose();
  };

  /** Create or destroy the visual hider; the setting is a true hot switch. */
  const syncWorkspaceHider = (): void => {
    if (destroyed) return;
    const enabled = current.hideWorkspaces === true;
    if (enabled === (hiderHandle !== null)) {
      hiderHandle?.refresh();
      return;
    }
    if (!enabled) {
      hiddenUnsub?.();
      hiddenUnsub = null;
      hiderDispose?.();
      hiderDispose = null;
      hiderHandle = null;
      uninstallHideMenu();
    } else {
      hiderHandle = createWorkspaceHider({
        t,
        getWorkspaces: () => (workspaceServiceAvailable ? workspaceList : null),
        onLayoutChange: () => workspaceGroupsDispose?.refresh(),
      });
      hiderDispose = hiderHandle.dispose;
      hiddenUnsub = hiderHandle.subscribe(relayHidden);
      installHideMenu();
    }
    // Group callbacks read the live handle, but a fresh pass clears stale
    // member marks immediately when the switch flips.
    workspaceGroupsDispose?.refresh();
  };

  const syncWorkspaceGroups = (): void => {
    if (destroyed) return;
    if (current.workspaceGroups === true) {
      document.documentElement.setAttribute(ATTR.workspaceGroups, "on");
      if (workspaceGroupsDispose === null) {
        workspaceGroupsDispose = installWorkspaceGroups({
          getData: () => current.workspaceGroupsData,
          setData: (next: string) => choose("workspaceGroupsData", next),
          t,
          getStatuses: () => workspaceStatuses,
          isWorkspaceHidden: (key) => hiderHandle?.isHidden(key) === true,
          subscribeHidden,
          unhideWorkspaces: (keys) => hiderHandle?.unhide(keys),
          hideWorkspaces: (keys) => hiderHandle?.hide(keys),
          canHideWorkspaces: () => current.hideWorkspaces === true,
        });
      } else {
        workspaceGroupsDispose.refresh();
      }
    } else {
      document.documentElement.removeAttribute(ATTR.workspaceGroups);
      if (workspaceGroupsDispose !== null) {
        workspaceGroupsDispose();
        workspaceGroupsDispose = null;
      }
    }
  };

  const syncDirectSettings = (): void => {
    if (destroyed) return;
    if (current.sidebarDirectSettings === true) {
      if (directSettingsDispose === null) {
        directSettingsDispose = injectSlot("settings.launcher", () =>
          ctx.slots.register(
            {
              name: "settings.launcher",
              priority: -10,
              locale: LOCALE_NS,
            },
            ui.DirectSettingsLauncher,
          ),
        );
      }
    } else if (directSettingsDispose !== null) {
      directSettingsDispose();
      directSettingsDispose = null;
    }
  };

  const syncHideNewSession = (): void => {
    if (destroyed) return;
    if (current.hideSidebarNewSession === true) {
      document.documentElement.setAttribute(ATTR.hideNewSession, "on");
      if (hideNewSessionDispose === null) {
        hideNewSessionDispose = injectSlot("sidebar.session.action", () =>
          ctx.slots.register(
            {
              name: "sidebar.session.action",
              id: SOURCE,
              priority: -10,
              locale: LOCALE_NS,
            },
            ui.HideNewSessionAction,
          ),
        );
      }
    } else {
      document.documentElement.removeAttribute(ATTR.hideNewSession);
      if (hideNewSessionDispose !== null) {
        hideNewSessionDispose();
        hideNewSessionDispose = null;
      }
    }
  };

  const syncModelProviderLabel = (): void => {
    if (destroyed) return;
    if (current.showModelProvider === true) {
      if (modelProviderLabelDispose === null) {
        modelProviderLabelDispose = injectSlot("conversation.input.model.label", () =>
          ctx.slots.register(
            { name: "conversation.input.model.label" },
            ui.MainModelProviderLabel,
          ),
        );
      }
    } else if (modelProviderLabelDispose !== null) {
      modelProviderLabelDispose();
      modelProviderLabelDispose = null;
    }
  };

  const syncHiddenSidebarPanels = (): void => {
    if (destroyed) return;
    if (current.hiddenSidebarPanels !== "") {
      if (panelHiderDispose === null) {
        panelHiderDispose = installSidebarPanelHider({
          getHiddenSpecs: () => resolveHiddenPanelSpecs(ctx, current.hiddenSidebarPanels),
        });
      } else {
        panelHiderDispose.refresh();
      }
    } else if (panelHiderDispose !== null) {
      panelHiderDispose();
      panelHiderDispose = null;
    }
  };

  const applySurface = (): void => {
    if (destroyed) return;
    layer = ctx.theme.overrideTokens(SOURCE, buildTokenMap(current));
    document.documentElement.setAttribute(ATTR.reasoningScroll, current.reasoningScroll);
    document.documentElement.setAttribute(ATTR.composerHeight, current.composerHeight);
    syncHoverModels();
    syncStepAutoAccordion();
    syncWorkspaceHider();
    syncWorkspaceGroups();
    syncDirectSettings();
    syncHideNewSession();
    syncModelProviderLabel();
    syncHiddenSidebarPanels();
  };

  const refresh = (force?: boolean): void => {
    if (destroyed) return;
    const snapshot = form.getSnapshot();
    if (force === true || pendingWrites === 0) current = readSettings(snapshot.value);
    notifySubagentModel();
    notifyShowSystemPrompt();
    syncStore(snapshot);
    if (force === true || pendingWrites === 0) applySurface();
  };

  const publish = (field: string, value: unknown): void => {
    for (const face of faces.values()) {
      try {
        face.pick(field, value);
      } catch (error) {
        console.error("dsh-ui-mod: store pick failed", error);
      }
    }
  };

  const commit = (field: SettingsField, value: FieldValue): Promise<unknown> => {
    pendingWrites += 1;
    return Promise.resolve()
      .then(() => {
        if (destroyed) return { skipped: true };
        if (!writableOf(form.getSnapshot())) return { skipped: true, reverted: true };
        return form.set(field, value);
      })
      .then(
        (accepted) => {
          if (!destroyed) pendingWrites -= 1;
          return accepted;
        },
        (error: unknown) => {
          if (!destroyed) pendingWrites -= 1;
          throw error;
        },
      );
  };

  const settle = (accepted: unknown): void => {
    if (destroyed) return;
    if (accepted !== null && typeof accepted === "object" && "skipped" in accepted) {
      if ((accepted as { reverted?: boolean }).reverted === true) refresh(true);
      return;
    }
    if (accepted === false) {
      notice = "error.write";
      refresh(true);
      return;
    }
    notice = null;
    refresh(false);
  };

  const fail = (error: unknown): void => {
    if (destroyed) return;
    notice = "error.write";
    console.error("dsh-ui-mod: settings write failed; keeping the last accepted value", error);
    refresh(true);
  };

  const choose = (field: string, value: unknown): void => {
    if (destroyed) return;
    if (!Object.prototype.hasOwnProperty.call(FIELD_OPTIONS, field)) return;
    const allowed = (FIELD_OPTIONS as Record<string, readonly unknown[] | null | "string">)[field];
    let nextValue: unknown = value;
    if (Array.isArray(allowed)) {
      if (!allowed.includes(value)) return;
    } else if (allowed === "string") {
      if (typeof value !== "string") return;
      nextValue = normalizeStringField(field as SettingsField, value);
    } else if (typeof value !== "boolean") {
      return;
    }

    const snapshot = form.getSnapshot();
    if (!writableOf(snapshot)) return;
    if ((current as unknown as Record<string, unknown>)[field] === nextValue) return;

    notice = null;
    current = { ...current, [field]: nextValue } as Settings;
    notifySubagentModel();
    notifyShowSystemPrompt();
    publish(field, nextValue);
    applySurface();
    commit(field as SettingsField, nextValue as FieldValue).then(settle, fail);
  };

  const resetAll = async (): Promise<void> => {
    if (destroyed) return;
    if (!writableOf(form.getSnapshot())) return;
    const fields = changedFields(current);
    if (fields.length === 0) return;

    notice = null;
    const next = { ...current } as unknown as Record<string, unknown>;
    for (const field of fields) {
      next[field] = DEFAULTS[field];
      publish(field, DEFAULTS[field]);
    }
    current = next as unknown as Settings;
    notifySubagentModel();
    notifyShowSystemPrompt();
    applySurface();

    for (const field of fields) {
      let accepted: unknown;
      try {
        accepted = await commit(field, DEFAULTS[field]);
      } catch (error) {
        fail(error);
        return;
      }
      if (destroyed) return;
      if (accepted !== null && typeof accepted === "object" && "skipped" in accepted) {
        if ((accepted as { reverted?: boolean }).reverted === true) refresh(true);
        return;
      }
      if (accepted === false) {
        notice = "error.write";
        refresh(true);
        return;
      }
    }
    if (!destroyed) {
      notice = null;
      refresh(false);
    }
  };

  ctx.effect(
    () => form.subscribe(() => refresh()),
    "dsh-ui-mod: settings subscription",
  );
  if (typeof ctx.slots.subscribe === "function") {
    ctx.effect(
      () => ctx.slots.subscribe?.("sidebar.panellist", () => panelHiderDispose?.refresh()) ?? (() => {}),
      "dsh-ui-mod: sidebar panel list subscription",
    );
  }
  if (typeof ctx.locale.subscribe === "function") {
    ctx.effect(
      () => ctx.locale.subscribe?.(() => panelHiderDispose?.refresh()) ?? (() => {}),
      "dsh-ui-mod: sidebar locale subscription",
    );
  }
  refresh(true);

  ctx.effect(
    () => () => {
      destroyed = true;
      if (layer !== null) {
        layer();
        layer = null;
      }
      if (hoverDispose !== null) {
        hoverDispose();
        hoverDispose = null;
      }
      if (stepAccordionDispose !== null) {
        stepAccordionDispose();
        stepAccordionDispose = null;
      }
      if (workspaceGroupsDispose !== null) {
        workspaceGroupsDispose();
        workspaceGroupsDispose = null;
      }
      hiddenUnsub?.();
      hiddenUnsub = null;
      hiderDispose?.();
      hiderDispose = null;
      hiderHandle = null;
      hiddenListeners.clear();
      uninstallHideMenu();
      contextMenusInjectDispose?.();
      contextMenusInjectDispose = null;
      workspacesInjectDispose?.();
      workspacesInjectDispose = null;
      workspaceList = [];
      workspaceServiceAvailable = false;
      if (statusInjectDispose !== null) {
        try {
          statusInjectDispose();
        } catch (error) {
          console.error("dsh-ui-mod: status inject dispose failed", error);
        }
        statusInjectDispose = null;
      }
      workspaceStatuses = new Map();
      if (directSettingsDispose !== null) {
        directSettingsDispose();
        directSettingsDispose = null;
      }
      if (hideNewSessionDispose !== null) {
        hideNewSessionDispose();
        hideNewSessionDispose = null;
      }
      if (modelProviderLabelDispose !== null) {
        modelProviderLabelDispose();
        modelProviderLabelDispose = null;
      }
      if (panelHiderDispose !== null) {
        panelHiderDispose();
        panelHiderDispose = null;
      }
      subagentRoutesBySession.clear();
      document.documentElement.removeAttribute(ATTR.reasoningScroll);
      document.documentElement.removeAttribute(ATTR.composerHeight);
      document.documentElement.removeAttribute(ATTR.workspaceGroups);
      document.documentElement.removeAttribute(ATTR.hideNewSession);
      faces.clear();
      subagentListeners.clear();
      showSystemPromptListeners.clear();
    },
    "dsh-ui-mod: surface teardown",
  );

  const subscribeSidebarPanels = (listener: () => void): Disposer => {
    const unsubSlots = ctx.slots.subscribe?.("sidebar.panellist", listener) ?? (() => {});
    const unsubLocale = ctx.locale.subscribe?.(listener) ?? (() => {});
    return () => {
      unsubSlots();
      unsubLocale();
    };
  };

  const injectFace =
    (entryKey: string) =>
    (actions: FaceActions) => {
      if (!destroyed) {
        faces.set(entryKey, actions);
        syncStore(form.getSnapshot());
      }
      if (entryKey === "settings.section") {
        return {
          choose,
          resetAll,
          getSidebarPanels: (): readonly SidebarPanelOption[] =>
            discoverSidebarPanels(ctx, t("sidebar.hidePanels.more")),
          subscribeSidebarPanels,
        };
      }
      return { choose, resetAll };
    };

  ctx.slots.inject("settings.general.item", () =>
    ctx.slots.register(
      {
        name: "settings.general.item",
        id: SOURCE,
        order: ROW_ORDER,
        locale: LOCALE_NS,
        store,
        inject: injectFace("settings.general.item"),
      },
      ui.QuickRow,
    ),
  );

  // Invisible bridge that publishes routes to the HoverCard observer.
  ctx.slots.inject("conversation.session.panel.section", () =>
    ctx.slots.register(
      {
        name: "conversation.session.panel.section",
        id: SOURCE,
        order: 205,
        label: () => t("subagentModel.panelTitle"),
        locale: LOCALE_NS,
        inject: injectSubagentModel,
      },
      ui.SubagentModelBridge,
    ),
  );

  ctx.slots.inject("settings.section", () =>
    ctx.slots.register(
      {
        name: "settings.section",
        id: SOURCE,
        order: SECTION_ORDER,
        label: () => t("title"),
        locale: LOCALE_NS,
        store,
        inject: injectFace("settings.section"),
      },
      ui.FineTuneSection,
    ),
  );

  registerSidebarPanels(ctx, LOCALE_NS, t, sidebarPanels);
  if (typeof ctx.inject === "function") {
    // `uiSession` must be declared alongside its `sessionStatus` sub-service:
    // Cordis admits a service property only for names in the fiber's inject
    // set, and declares no parent for a dotted name. Reading `subCtx.uiSession`
    // without it throws `cannot get property "uiSession" without inject`.
    const injectHandle: InjectHandle = ctx.inject(
      ["uiSession", "uiSession.sessionStatus", "sessions", "workspaces"],
      (subCtx) => {
        if (destroyed) return;
        const statusObs = subCtx.uiSession?.sessionStatus;
        const sessionsObs = subCtx.sessions?.list;
        const workspacesObs = subCtx.workspaces?.list;
        if (
          !statusObs ||
          typeof statusObs.getSnapshot !== "function" ||
          typeof statusObs.subscribe !== "function" ||
          !sessionsObs ||
          typeof sessionsObs.getSnapshot !== "function" ||
          typeof sessionsObs.subscribe !== "function" ||
          !workspacesObs ||
          typeof workspacesObs.getSnapshot !== "function" ||
          typeof workspacesObs.subscribe !== "function"
        ) {
          return;
        }
        const recomputeStatuses = (): void => {
          if (destroyed) return;
          workspaceStatuses = aggregateWorkspaceStatuses(
            statusObs.getSnapshot(),
            sessionsObs.getSnapshot(),
            workspacesObs.getSnapshot(),
          );
          workspaceGroupsDispose?.setStatuses(workspaceStatuses);
        };
        // The subscriptions belong to the injected context's effect scope: Cordis
        // disposes them before this callback runs again on a service reload, so a
        // re-entry cannot accumulate duplicate subscriptions.
        subCtx.effect(
          () => {
            recomputeStatuses();
            const unsubscribes = [
              statusObs.subscribe(recomputeStatuses),
              sessionsObs.subscribe(recomputeStatuses),
              workspacesObs.subscribe(recomputeStatuses),
            ];
            return () => {
              for (const unsubscribe of unsubscribes) {
                try {
                  unsubscribe();
                } catch (error) {
                  console.error("dsh-ui-mod: status unsubscribe failed", error);
                }
              }
            };
          },
        "dsh-ui-mod: collapsed workspace statuses",
      );
      },
    );
    statusInjectDispose = toDisposer(injectHandle);
  }

  if (typeof ctx.inject === "function") {
    // Optional workspace list: official titles win, the DOM row text is the
    // fallback both when titles are empty and when the service is unavailable.
    const handle: InjectHandle = ctx.inject(["workspaces"], (subCtx) => {
      if (destroyed) return;
      const observable = subCtx.workspaces?.list;
      if (!observable || typeof observable.getSnapshot !== "function" || typeof observable.subscribe !== "function") {
        return;
      }
      const recompute = (): void => {
        if (destroyed) return;
        const snapshot = observable.getSnapshot();
        // The initial snapshot is `items: []` with phase `pending`/`loading`.
        // Treating that empty list as an authoritative "no workspaces exist"
        // would prune every remembered hidden key on cold start.
        const ready =
          snapshot?.phase === "ready" &&
          (snapshot.error === null || snapshot.error === undefined);
        if (!ready) {
          workspaceServiceAvailable = false;
          workspaceList = null;
          hiderHandle?.refresh();
          return;
        }
        workspaceServiceAvailable = true;
        const items = Array.isArray(snapshot.items) ? snapshot.items : [];
        const next: WorkspaceHideItem[] = [];
        for (const item of items) {
          const key = workspaceKeyOf(typeof item?.workspaceId === "string" ? item.workspaceId : "");
          if (key === "") continue;
          next.push({ key, title: typeof item?.title === "string" ? item.title : "" });
        }
        workspaceList = next;
        hiderHandle?.refresh();
      };
      subCtx.effect(() => {
        recompute();
        return observable.subscribe(recompute);
      });
    });
    workspacesInjectDispose = toDisposer(handle);
  }

  if (typeof ctx.inject === "function") {
    // `contextMenus` is optional: a host without it still gets the toolbar
    // button and the plugin's own group-context menu.
    const handle: InjectHandle = ctx.inject(["contextMenus"], (subCtx) => {
      if (destroyed) return;
      const menus = subCtx.contextMenus;
      if (!menus || typeof menus.register !== "function") return;
      registerHideMenu = () =>
        menus.register({
          id: "dsh-ui-mod:workspace-hide",
          target: "workspace",
          order: 150,
          resolve: (target) => {
            const key = workspaceKeyOf(typeof target?.workspaceId === "string" ? target.workspaceId : "");
            if (key === "") return [];
            const isHidden = hiderHandle?.isHidden(key) === true;
            return [
              {
                id: "hide-workspace",
                label: t(isHidden ? "workspaceHide.show" : "workspaceHide.hide"),
                run: () => {
                  if (hiderHandle === null) return;
                  if (hiderHandle.isHidden(key)) hiderHandle.unhide([key]);
                  else hiderHandle.hide([key]);
                },
              },
            ];
          },
        });
      installHideMenu();
    });
    contextMenusInjectDispose = toDisposer(handle);
  }

  registerSystemPrompt({
    ctx,
    localeNs: LOCALE_NS,
    h,
    hooks: { useState: React.useState, useEffect: React.useEffect },
    getEnabled: () => current.showSystemPrompt === true,
    subscribeEnabled: (listener: () => void) => {
      showSystemPromptListeners.add(listener);
      return () => {
        showSystemPromptListeners.delete(listener);
      };
    },
  });
}

/** Contract surface consumed by the Host and the tests. */
const api = {
  inject,
  apply,
  dictionaries: LOCALE,
};

// The generated factory appends `return api;` after the concatenated modules.
void api;
