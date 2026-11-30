/**
 * Right-sidebar Settings tab for `dsh-ui-mod`.
 *
 * Registers as an `extension` tab type in `sidebarRightTabs` and mounts its
 * body into `sidebar.right.pane.tab` (session scope) without touching the
 * root-scoped settings store handle.
 */
import { SB_CLASS } from "./styles.ts";
import type { ClientContext, ComponentHooks, CreateElement, RenderFactorySlot, SidebarPanels, SidebarRightTabActions, StoredSlotEntry, Translate, UseSidebarRightTabInfo } from "./types.ts";

export const SETTINGS_TAB_ID = "dsh-ui-mod:settings";
export const SETTINGS_TAB_KIND = "reading-surface-settings";

interface SettingsSectionItem {
  readonly id: string;
  readonly order: number;
  readonly label: string;
}

interface SidebarSettingsInjected {
  readonly getSections: () => readonly SettingsSectionItem[];
  readonly subscribeSections: (listener: () => void) => () => void;
  readonly subscribeLocale: (listener: () => void) => () => void;
}

function sbReadSettingsSections(ctx: ClientContext): readonly SettingsSectionItem[] {
  const rawEntries: readonly StoredSlotEntry[] =
    ctx.slots.entries?.("settings.section") ?? ctx.slots.entriesOfSlot?.("settings.section") ?? [];
  const items: Array<SettingsSectionItem & { index: number }> = [];
  for (let index = 0; index < rawEntries.length; index += 1) {
    const entry = rawEntries[index];
    const id = entry?.options?.id;
    if (typeof id !== "string" || id === "") continue;
    const rawLabel = entry?.options?.label;
    let label = id;
    if (typeof rawLabel === "function") {
      try {
        const resolved = rawLabel();
        if (typeof resolved === "string" && resolved.trim() !== "") label = resolved;
      } catch {
        label = id;
      }
    } else if (typeof rawLabel === "string" && rawLabel.trim() !== "") {
      label = rawLabel;
    }
    const order = typeof entry?.options?.order === "number" ? entry.options.order : 0;
    items.push({ id, order, label, index });
  }
  items.sort((a, b) => (a.order !== b.order ? a.order - b.order : a.index - b.index));
  return items.map(({ id, order, label }) => ({ id, order, label }));
}

/** Build the right-sidebar Settings icon and tab body component bound to one `createElement`. */
export function createSidebarPanels(h: CreateElement, hooks: ComponentHooks = {}): SidebarPanels {
  const useState = hooks.useState;
  const useEffect = hooks.useEffect;

  function useStateSafe<T>(initial: T | (() => T)): [T, (next: T | ((prev: T) => T)) => void] {
    if (typeof useState === "function") {
      return useState<T>(initial);
    }
    const value = typeof initial === "function" ? (initial as () => T)() : initial;
    return [value, () => {}];
  }

  function useEffectSafe(effect: () => unknown, deps?: readonly unknown[]): void {
    if (typeof useEffect === "function") {
      useEffect(effect, deps);
    }
  }

  function SettingsTabIcon(props?: { size?: number; className?: string }) {
    const size = typeof props?.size === "number" ? props.size : 16;
    return h(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 16 16",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.5,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: props?.className,
        "aria-hidden": "true",
      },
      h("circle", { cx: 8, cy: 8, r: 2.25 }),
      h("path", {
        d: "M8 2.2v1.3M8 12.5v1.3M2.2 8h1.3M12.5 8h1.3M3.9 3.9l.9.9M11.2 11.2l.9.9M12.1 3.9l-.9.9M4.8 11.2l-.9.9",
      }),
    );
  }

  function SidebarSettingsTab({
    t,
    renderFactorySlot,
    useTabInfo,
    tabActions,
    getSections,
    subscribeSections,
    subscribeLocale,
  }: {
    t: Translate;
    renderFactorySlot?: RenderFactorySlot;
    useTabInfo?: UseSidebarRightTabInfo;
    tabActions?: SidebarRightTabActions;
  } & SidebarSettingsInjected) {
    const [, setRevision] = useStateSafe<number>(0);
    const [selectedId, setSelectedId] = useStateSafe<string | null>(() => getSections()[0]?.id ?? null);

    useEffectSafe(() => {
      const bump = (): void => setRevision((prev) => prev + 1);
      const unsubSections = subscribeSections(bump);
      const unsubLocale = subscribeLocale(bump);
      return () => {
        unsubSections();
        unsubLocale();
      };
    }, [subscribeSections, subscribeLocale]);

    const tabInfo = typeof useTabInfo === "function" ? useTabInfo() : undefined;
    const sections = getSections();
    const activeId =
      selectedId !== null && sections.some((item) => item.id === selectedId)
        ? selectedId
        : (sections[0]?.id ?? null);

    const closeTab = (): void => {
      if (typeof tabActions?.close === "function") tabActions.close();
      else tabInfo?.tab?.actions?.close?.();
    };

    const nav =
      sections.length > 0
        ? h(
            "nav",
            { className: SB_CLASS.nav, "aria-label": t("sidebar.settings.navLabel") },
            sections.map((section) => {
              const isActive = section.id === activeId;
              return h(
                "button",
                {
                  key: section.id,
                  type: "button",
                  className: isActive ? `${SB_CLASS.navBtn} ${SB_CLASS.navBtnOn}` : SB_CLASS.navBtn,
                  "aria-pressed": isActive,
                  "aria-current": isActive ? "page" : undefined,
                  "data-rs-section-id": section.id,
                  onClick: () => setSelectedId(section.id),
                },
                section.label,
              );
            }),
          )
        : null;

    let bodyContent: unknown;
    if (activeId === null) {
      bodyContent = h("div", { className: SB_CLASS.empty }, t("sidebar.settings.empty"));
    } else if (typeof renderFactorySlot !== "function") {
      bodyContent = h("div", { className: SB_CLASS.empty }, t("sidebar.settings.unavailable"));
    } else {
      bodyContent = renderFactorySlot("settings.section.view", {
        id: activeId,
        close: closeTab,
      });
    }

    return h(
      "div",
      { className: SB_CLASS.root, "data-rs-sidebar-tab": "settings" },
      nav,
      h("div", { className: SB_CLASS.body }, bodyContent),
    );
  }

  return {
    SettingsTabIcon: SettingsTabIcon as SidebarPanels["SettingsTabIcon"],
    SidebarSettingsTab: SidebarSettingsTab as SidebarPanels["SidebarSettingsTab"],
  };
}

/**
 * Optionally register the Settings right-sidebar tab when the host provides
 * `ctx.inject` and `sidebarRightTabs`. Silently no-ops otherwise.
 */
export function registerSidebarPanels(
  ctx: ClientContext,
  localeNs: string,
  t: Translate,
  panels: SidebarPanels,
): void {
  if (typeof ctx.inject !== "function") return;

  ctx.inject(["sidebarRightTabs"], (subCtx: ClientContext) => {
    const tabs = subCtx.sidebarRightTabs;
    if (!tabs || typeof tabs.register !== "function") return;

    subCtx.effect(
      () =>
        tabs.register({
          id: SETTINGS_TAB_ID,
          kind: SETTINGS_TAB_KIND,
          priority: "extension",
          title: () => t("sidebar.settings.title"),
          guide: [
            {
              id: "settings",
              order: 80,
              title: () => t("sidebar.settings.title"),
              description: () => t("sidebar.settings.desc"),
              icon: panels.SettingsTabIcon,
            },
          ],
        }),
      "dsh-ui-mod: sidebar-right settings tab",
    );

    const injected: SidebarSettingsInjected = {
      getSections: () => sbReadSettingsSections(subCtx),
      subscribeSections: (listener: () => void) => subCtx.slots.subscribe?.("settings.section", listener) ?? (() => {}),
      subscribeLocale: (listener: () => void) => subCtx.locale.subscribe?.(listener) ?? (() => {}),
    };

    subCtx.slots.inject("sidebar.right.pane.tab", () =>
      subCtx.slots.register(
        {
          name: "sidebar.right.pane.tab",
          key: SETTINGS_TAB_ID,
          locale: localeNs,
          inject: () => injected,
        },
        panels.SidebarSettingsTab,
      ),
    );
  });
}
