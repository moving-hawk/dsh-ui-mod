/**
 * Right-sidebar Settings and Plugins tabs for `dsh-ui-mod`.
 *
 * Both tabs register as `extension` tab types in `sidebarRightTabs` and mount
 * their bodies into `sidebar.right.pane.tab` (session scope) without touching
 * the root-scoped settings store handle.
 */
import { CLASS, SB_CLASS } from "./styles.ts";
import type { BundleInfoLike, BundleRowInfoLike, ChangeResultLike, ClientContext, ComponentHooks, CreateElement, LocalizedText, ManagementErrorLike, PluginInfoLike, PluginInventorySnapshotLike, PluginLocalizedMetaLike, PluginNavigationService, RemoteResultLike, RenderFactorySlot, SidebarPanels, SidebarRightTabActions, StoredSlotEntry, Translate, UseSidebarRightTabInfo } from "./types.ts";

export const SETTINGS_TAB_ID = "dsh-ui-mod:settings";
export const SETTINGS_TAB_KIND = "reading-surface-settings";
export const PLUGINS_TAB_ID = "dsh-ui-mod:plugins";
export const PLUGINS_TAB_KIND = "reading-surface-plugins";

interface SettingsSectionItem {
  readonly id: string;
  readonly order: number;
  readonly label: string;
  readonly module?: string;
}

interface CombinedPluginRow {
  readonly rowId: string;
  readonly moduleName: string;
  readonly entryId?: string;
  readonly displayName: string;
  readonly enabled: boolean;
  readonly fiberPhase: string | null;
  readonly diagnostic?: string;
  readonly readOnlyReason?: string;
}

interface CombinedBundleItem {
  readonly name: string;
  readonly displayName: string;
  readonly description: string;
  readonly version: string;
  readonly official: boolean;
  readonly installed: boolean;
  readonly enabled: boolean;
  readonly removable: boolean;
  readonly readOnlyReason?: string;
  readonly errorText?: string;
  readonly rows: readonly CombinedPluginRow[];
  readonly settingsSectionId: string | null;
}

interface BannerState {
  readonly kind: "info" | "error";
  readonly text: string;
}

interface InlineSectionState {
  readonly id: string;
  readonly title: string;
}

interface SidebarSettingsInjected {
  readonly getSections: () => readonly SettingsSectionItem[];
  readonly subscribeSections: (listener: () => void) => () => void;
  readonly subscribeLocale: (listener: () => void) => () => void;
}

interface SidebarPluginsInjected {
  readonly loadInventory: () => Promise<{ ok: true; value: PluginInventorySnapshotLike } | { ok: false; error: string }>;
  readonly loadBundles: () => Promise<{ ok: true; value: readonly BundleInfoLike[] } | { ok: false; error: string }>;
  readonly loadPlugins: () => Promise<{ ok: true; value: readonly PluginInfoLike[] } | { ok: false; error: string }>;
  readonly setBundleEnabled: (name: string, enabled: boolean) => Promise<{ ok: true; value: ChangeResultLike } | { ok: false; error: string }>;
  readonly setPluginEnabled: (entryId: string, enabled: boolean) => Promise<{ ok: true; value: ChangeResultLike } | { ok: false; error: string }>;
  readonly removeBundle: (name: string) => Promise<{ ok: true; value: ChangeResultLike } | { ok: false; error: string }>;
  readonly subscribeChanges: (listener: () => void) => () => void;
  readonly getSettingsSections: () => readonly SettingsSectionItem[];
  readonly resolveLocalized: (value: LocalizedText | undefined, fallback: string) => string;
  readonly openFullList?: () => void;
}

function sbFormatManagementError(err: ManagementErrorLike | string | undefined): string {
  if (typeof err === "string") return err;
  if (!err || typeof err !== "object") return "";
  if (typeof err.diagnostic === "string" && err.diagnostic.trim() !== "") {
    return `${err.code}: ${err.diagnostic.trim()}`;
  }
  return typeof err.code === "string" ? err.code : "";
}

function sbUnwrapRemote<T>(raw: RemoteResultLike<T>): { ok: true; value: T } | { ok: false; error: string } {
  if (raw !== null && typeof raw === "object" && "ok" in raw) {
    const tagged = raw as { ok: boolean; value?: T; error?: { message?: string; code?: string } | string };
    if (tagged.ok === true) return { ok: true, value: tagged.value as T };
    const err = tagged.error;
    if (typeof err === "string") return { ok: false, error: err };
    if (err && typeof err === "object") {
      return { ok: false, error: err.message ?? err.code ?? "remote error" };
    }
    return { ok: false, error: "remote error" };
  }
  return { ok: true, value: raw as T };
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
    items.push({ id, order, label, module: entry?.module, index });
  }
  items.sort((a, b) => (a.order !== b.order ? a.order - b.order : a.index - b.index));
  return items.map(({ id, order, label, module }) => ({ id, order, label, module }));
}

function sbResolveLocalized(ctx: ClientContext, value: LocalizedText | undefined, fallback: string): string {
  if (value === undefined || value === null) return fallback;
  if (typeof value === "string") return value.trim() !== "" ? value : fallback;
  if (typeof value !== "object") return fallback;
  if (typeof ctx.locale.resolveText === "function") {
    try {
      const resolved = ctx.locale.resolveText(value);
      if (typeof resolved === "string" && resolved.trim() !== "") return resolved;
    } catch {
      // Fall through to manual locale lookup.
    }
  }
  const active = (ctx.locale.getLocale?.()?.active ?? ctx.locale.getSnapshot?.()?.active ?? "").toLowerCase();
  const shortActive = active.includes("-") ? (active.split("-")[0] ?? "") : active;
  const candidates = [active, shortActive, "zh", "en"].filter((key) => key !== "");
  for (const key of candidates) {
    const match = value[key];
    if (typeof match === "string" && match.trim() !== "") return match;
  }
  for (const entry of Object.values(value)) {
    if (typeof entry === "string" && entry.trim() !== "") return entry;
  }
  return fallback;
}

function sbPickMetaName(
  meta: PluginLocalizedMetaLike | undefined,
  resolveLocalized: (value: LocalizedText | undefined, fallback: string) => string,
  fallback: string,
): string {
  const candidate = meta?.displayName ?? meta?.name ?? meta?.title;
  return resolveLocalized(candidate, fallback);
}

function sbFindSectionForBundle(
  bundle: BundleInfoLike,
  sections: readonly SettingsSectionItem[],
): string | null {
  for (const section of sections) {
    if (section.module === bundle.name || section.id === bundle.name) return section.id;
  }
  const rows = Array.isArray(bundle.rows) ? bundle.rows : [];
  for (const row of rows) {
    for (const section of sections) {
      if (section.module === row.moduleName || section.id === row.moduleName) return section.id;
    }
  }
  return null;
}

function sbCombineBundles(
  bundles: readonly BundleInfoLike[],
  plugins: readonly PluginInfoLike[],
  sections: readonly SettingsSectionItem[],
  resolveLocalized: (value: LocalizedText | undefined, fallback: string) => string,
): readonly CombinedBundleItem[] {
  const pluginByEntryId = new Map<string, PluginInfoLike>();
  for (const plugin of plugins) {
    if (typeof plugin.entryId === "string" && plugin.entryId !== "") {
      pluginByEntryId.set(plugin.entryId, plugin);
    }
  }

  const combined: CombinedBundleItem[] = bundles.map((bundle) => {
    const rawRows: readonly BundleRowInfoLike[] = Array.isArray(bundle.rows) ? bundle.rows : [];
    const rows: CombinedPluginRow[] = rawRows.map((row) => {
      const live = typeof row.entryId === "string" ? pluginByEntryId.get(row.entryId) : undefined;
      return {
        rowId: row.rowId,
        moduleName: row.moduleName,
        entryId: row.entryId,
        displayName: sbPickMetaName(live?.meta ?? row.meta, resolveLocalized, row.moduleName),
        enabled: live ? live.enabled === true : false,
        fiberPhase: live?.fiberPhase ?? null,
        diagnostic: live?.diagnostic,
        readOnlyReason: live?.readOnlyReason,
      };
    });

    const displayName = sbPickMetaName(bundle.meta, resolveLocalized, bundle.name);
    const description = resolveLocalized(bundle.meta?.description, bundle.description ?? "");
    const errorText = sbFormatManagementError(bundle.error) || bundle.meta?.error || undefined;
    const settingsSectionId = sbFindSectionForBundle(bundle, sections);

    return {
      name: bundle.name,
      displayName,
      description,
      version: typeof bundle.version === "string" ? bundle.version : "",
      official: bundle.official === true,
      installed: bundle.installed === true,
      enabled: bundle.enabled === true,
      removable: bundle.removable === true,
      readOnlyReason: bundle.readOnlyReason,
      errorText,
      rows,
      settingsSectionId,
    };
  });

  combined.sort((a, b) => {
    if (a.official !== b.official) return a.official ? 1 : -1;
    if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
    return a.displayName.localeCompare(b.displayName);
  });

  return combined;
}

/** Build the right-sidebar icons and tab body components bound to one `createElement`. */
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

  function PluginsTabIcon(props?: { size?: number; className?: string }) {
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
      h("rect", { x: 2.25, y: 2.25, width: 4.75, height: 4.75, rx: 1 }),
      h("rect", { x: 9, y: 2.25, width: 4.75, height: 4.75, rx: 1 }),
      h("rect", { x: 2.25, y: 9, width: 4.75, height: 4.75, rx: 1 }),
      h("rect", { x: 9, y: 9, width: 4.75, height: 4.75, rx: 1 }),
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

  function SidebarPluginsTab({
    t,
    renderFactorySlot,
    loadInventory,
    loadBundles,
    loadPlugins,
    setBundleEnabled,
    setPluginEnabled,
    removeBundle,
    subscribeChanges,
    getSettingsSections,
    resolveLocalized,
    openFullList,
  }: {
    t: Translate;
    renderFactorySlot?: RenderFactorySlot;
  } & SidebarPluginsInjected) {
    const [loading, setLoading] = useStateSafe<boolean>(true);
    const [available, setAvailable] = useStateSafe<boolean>(true);
    const [bundles, setBundles] = useStateSafe<readonly CombinedBundleItem[]>([]);
    const [search, setSearch] = useStateSafe<string>("");
    const [filterMode, setFilterMode] = useStateSafe<"installed" | "all">("installed");
    const [expandedName, setExpandedName] = useStateSafe<string | null>(null);
    const [confirmRemoveName, setConfirmRemoveName] = useStateSafe<string | null>(null);
    const [busyKeys, setBusyKeys] = useStateSafe<Readonly<Record<string, boolean>>>({});
    const [banner, setBanner] = useStateSafe<BannerState | null>(null);
    const [inlineSection, setInlineSection] = useStateSafe<InlineSectionState | null>(null);
    const [refreshTick, setRefreshTick] = useStateSafe<number>(0);

    const triggerRefresh = (): void => {
      setRefreshTick((prev) => prev + 1);
    };

    useEffectSafe(() => {
      let cancelled = false;
      const run = async (): Promise<void> => {
        try {
          const inv = await loadInventory();
          if (cancelled) return;
          if (!inv.ok) {
            setAvailable(true);
            setBanner({ kind: "error", text: `${t("sidebar.plugins.loadFailed")}: ${inv.error}` });
            setLoading(false);
            return;
          }
          if (inv.value.managementAvailable !== true) {
            setAvailable(false);
            setBundles([]);
            setLoading(false);
            return;
          }
          setAvailable(true);
          const [bundleRes, pluginRes] = await Promise.all([loadBundles(), loadPlugins()]);
          if (cancelled) return;
          if (!bundleRes.ok) {
            setBanner({ kind: "error", text: `${t("sidebar.plugins.loadFailed")}: ${bundleRes.error}` });
            setLoading(false);
            return;
          }
          const pluginList = pluginRes.ok ? pluginRes.value : [];
          const sections = getSettingsSections();
          setBundles(sbCombineBundles(bundleRes.value, pluginList, sections, resolveLocalized));
          setLoading(false);
        } catch (error) {
          if (cancelled) return;
          const message = error instanceof Error ? error.message : String(error);
          setBanner({ kind: "error", text: `${t("sidebar.plugins.loadFailed")}: ${message}` });
          setLoading(false);
        }
      };
      void run();
      return () => {
        cancelled = true;
      };
    }, [refreshTick, loadInventory, loadBundles, loadPlugins, getSettingsSections, resolveLocalized]);

    useEffectSafe(() => subscribeChanges(triggerRefresh), [subscribeChanges]);

    const withBusy = async (key: string, action: () => Promise<{ ok: true; value: ChangeResultLike } | { ok: false; error: string }>): Promise<void> => {
      if (busyKeys[key]) return;
      setBusyKeys((prev) => ({ ...prev, [key]: true }));
      try {
        const res = await action();
        if (!res.ok) {
          setBanner({ kind: "error", text: `${t("sidebar.plugins.opFailed")}: ${res.error}` });
        } else {
          const val = res.value;
          const errMsg = sbFormatManagementError(val?.error);
          if (errMsg !== "") {
            setBanner({ kind: "error", text: `${t("sidebar.plugins.opFailed")}: ${errMsg}` });
          } else if (val?.application === "restart-required" || val?.restartRequired === true) {
            setBanner({ kind: "info", text: t("sidebar.plugins.restartRequired") });
          }
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setBanner({ kind: "error", text: `${t("sidebar.plugins.opFailed")}: ${message}` });
      } finally {
        setBusyKeys((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        triggerRefresh();
      }
    };

    if (inlineSection !== null) {
      return h(
        "div",
        { className: SB_CLASS.root, "data-rs-sidebar-tab": "plugins-settings" },
        h(
          "div",
          { className: SB_CLASS.inlineHead },
          h(
            "button",
            {
              type: "button",
              className: SB_CLASS.btn,
              "data-rs-action": "back-to-plugins",
              onClick: () => setInlineSection(null),
            },
            t("sidebar.plugins.backToList"),
          ),
          h("div", { className: SB_CLASS.inlineTitle }, inlineSection.title),
        ),
        h(
          "div",
          { className: SB_CLASS.body },
          typeof renderFactorySlot === "function"
            ? renderFactorySlot("settings.section.view", {
                id: inlineSection.id,
                close: () => setInlineSection(null),
              })
            : h("div", { className: SB_CLASS.empty }, t("sidebar.settings.unavailable")),
        ),
      );
    }

    const query = search.trim().toLowerCase();
    const visibleBundles = bundles.filter((bundle) => {
      if (filterMode === "installed" && !bundle.installed && !bundle.enabled && bundle.official) {
        return false;
      }
      if (query === "") return true;
      return (
        bundle.displayName.toLowerCase().includes(query) ||
        bundle.name.toLowerCase().includes(query) ||
        bundle.description.toLowerCase().includes(query)
      );
    });

    const toolbar = h(
      "div",
      { className: SB_CLASS.toolbar },
      h(
        "div",
        { className: SB_CLASS.toolbarRow },
        h("input", {
          type: "search",
          className: SB_CLASS.search,
          value: search,
          placeholder: t("sidebar.plugins.searchPlaceholder"),
          "aria-label": t("sidebar.plugins.searchPlaceholder"),
          onChange: (event: { target?: { value?: string } }) => setSearch(event?.target?.value ?? ""),
        }),
        h(
          "button",
          {
            type: "button",
            className: SB_CLASS.btn,
            "data-rs-action": "refresh",
            onClick: () => triggerRefresh(),
          },
          t("sidebar.plugins.refresh"),
        ),
      ),
      h(
        "div",
        { className: SB_CLASS.toolbarRow },
        h(
          "div",
          { className: SB_CLASS.filterGroup, role: "group" },
          h(
            "button",
            {
              type: "button",
              className: filterMode === "installed" ? `${SB_CLASS.btn} ${SB_CLASS.btnOn}` : SB_CLASS.btn,
              "aria-pressed": filterMode === "installed",
              "data-rs-filter": "installed",
              onClick: () => setFilterMode("installed"),
            },
            t("sidebar.plugins.filterInstalled"),
          ),
          h(
            "button",
            {
              type: "button",
              className: filterMode === "all" ? `${SB_CLASS.btn} ${SB_CLASS.btnOn}` : SB_CLASS.btn,
              "aria-pressed": filterMode === "all",
              "data-rs-filter": "all",
              onClick: () => setFilterMode("all"),
            },
            t("sidebar.plugins.filterAll"),
          ),
        ),
        typeof openFullList === "function"
          ? h(
              "button",
              {
                type: "button",
                className: SB_CLASS.btn,
                "data-rs-action": "open-full",
                onClick: () => openFullList(),
              },
              t("sidebar.plugins.openFull"),
            )
          : null,
      ),
    );

    const bannerNode =
      banner !== null
        ? h(
            "div",
            {
              className: banner.kind === "error" ? `${SB_CLASS.banner} ${SB_CLASS.bannerError}` : SB_CLASS.banner,
              role: banner.kind === "error" ? "alert" : "status",
            },
            h("span", { className: SB_CLASS.bannerText }, banner.text),
            h(
              "button",
              {
                type: "button",
                className: SB_CLASS.bannerClose,
                "aria-label": t("sidebar.plugins.dismiss"),
                onClick: () => setBanner(null),
              },
              "×",
            ),
          )
        : null;

    let contentNode: unknown;
    if (loading) {
      contentNode = h("div", { className: SB_CLASS.empty, role: "status" }, t("sidebar.plugins.loading"));
    } else if (!available) {
      contentNode = h("div", { className: SB_CLASS.empty, role: "status" }, t("sidebar.plugins.unavailable"));
    } else if (visibleBundles.length === 0) {
      contentNode = h("div", { className: SB_CLASS.empty }, t("sidebar.plugins.empty"));
    } else {
      contentNode = h(
        "div",
        { className: SB_CLASS.list },
        visibleBundles.map((bundle) => {
          const isExpanded = expandedName === bundle.name;
          const isBusy = busyKeys[bundle.name] === true;
          const isConfirming = confirmRemoveName === bundle.name;
          const bundleReadOnly = typeof bundle.readOnlyReason === "string" && bundle.readOnlyReason !== "";

          return h(
            "article",
            { key: bundle.name, className: SB_CLASS.card, "data-rs-bundle": bundle.name },
            h(
              "div",
              { className: SB_CLASS.cardHead },
              h(
                "div",
                { className: SB_CLASS.cardInfo },
                h(
                  "div",
                  { className: SB_CLASS.cardTitleRow },
                  h("span", { className: SB_CLASS.cardTitle }, bundle.displayName),
                  h(
                    "span",
                    {
                      className: bundle.official ? `${SB_CLASS.badge} ${SB_CLASS.badgeOfficial}` : SB_CLASS.badge,
                    },
                    bundle.official ? t("sidebar.plugins.official") : t("sidebar.plugins.thirdParty"),
                  ),
                  bundle.errorText
                    ? h("span", { className: `${SB_CLASS.badge} ${SB_CLASS.badgeError}` }, "!")
                    : null,
                ),
                h(
                  "div",
                  { className: SB_CLASS.cardMeta },
                  bundle.version !== "" ? `${bundle.name} · v${bundle.version}` : bundle.name,
                ),
                bundle.description !== ""
                  ? h("div", { className: SB_CLASS.cardDesc }, bundle.description)
                  : null,
              ),
              h(
                "div",
                { className: SB_CLASS.cardActions },
                h(
                  "button",
                  {
                    type: "button",
                    role: "switch",
                    "aria-checked": bundle.enabled,
                    "aria-label": bundle.displayName,
                    disabled: isBusy || bundleReadOnly,
                    className: bundle.enabled ? `${CLASS.switch} ${CLASS.switchOn}` : CLASS.switch,
                    "data-rs-toggle-bundle": bundle.name,
                    onClick: () => {
                      void withBusy(bundle.name, () => setBundleEnabled(bundle.name, !bundle.enabled));
                    },
                  },
                  h(
                    "span",
                    { className: CLASS.switchTrack, "aria-hidden": "true" },
                    h("span", { className: CLASS.switchKnob }),
                  ),
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: SB_CLASS.btn,
                    "aria-expanded": isExpanded,
                    "data-rs-expand-bundle": bundle.name,
                    onClick: () => {
                      setConfirmRemoveName(null);
                      setExpandedName(isExpanded ? null : bundle.name);
                    },
                  },
                  isExpanded ? t("sidebar.plugins.collapse") : t("sidebar.plugins.details"),
                ),
              ),
            ),
            bundle.errorText ? h("div", { className: SB_CLASS.diag, role: "alert" }, bundle.errorText) : null,
            isExpanded
              ? h(
                  "div",
                  { className: SB_CLASS.details },
                  h(
                    "div",
                    { className: SB_CLASS.detailsActions },
                    bundle.settingsSectionId !== null
                      ? h(
                          "button",
                          {
                            type: "button",
                            className: SB_CLASS.btn,
                            "data-rs-open-settings": bundle.settingsSectionId,
                            onClick: () => {
                              if (bundle.settingsSectionId !== null) {
                                setInlineSection({ id: bundle.settingsSectionId, title: bundle.displayName });
                              }
                            },
                          },
                          t("sidebar.plugins.settings"),
                        )
                      : null,
                    bundle.removable && !bundleReadOnly
                      ? isConfirming
                        ? [
                            h(
                              "button",
                              {
                                key: "confirm",
                                type: "button",
                                className: `${SB_CLASS.btn} ${SB_CLASS.btnDanger}`,
                                disabled: isBusy,
                                "data-rs-confirm-remove": bundle.name,
                                onClick: () => {
                                  setConfirmRemoveName(null);
                                  void withBusy(bundle.name, () => removeBundle(bundle.name));
                                },
                              },
                              t("sidebar.plugins.confirmRemove"),
                            ),
                            h(
                              "button",
                              {
                                key: "cancel",
                                type: "button",
                                className: SB_CLASS.btn,
                                "data-rs-cancel-remove": bundle.name,
                                onClick: () => setConfirmRemoveName(null),
                              },
                              t("sidebar.plugins.cancel"),
                            ),
                          ]
                        : h(
                            "button",
                            {
                              type: "button",
                              className: `${SB_CLASS.btn} ${SB_CLASS.btnDanger}`,
                              disabled: isBusy,
                              "data-rs-remove-bundle": bundle.name,
                              onClick: () => setConfirmRemoveName(bundle.name),
                            },
                            t("sidebar.plugins.remove"),
                          )
                      : null,
                  ),
                  h("div", { className: SB_CLASS.detailsTitle }, t("sidebar.plugins.rowsTitle")),
                  bundle.rows.length === 0
                    ? h("div", { className: SB_CLASS.cardMeta }, t("sidebar.plugins.noRows"))
                    : h(
                        "div",
                        { className: SB_CLASS.rowList },
                        bundle.rows.map((row) => {
                          const rowKey = row.entryId ?? row.rowId;
                          const rowBusy = row.entryId ? busyKeys[row.entryId] === true : false;
                          const rowDisabled =
                            !row.entryId ||
                            (typeof row.readOnlyReason === "string" && row.readOnlyReason !== "") ||
                            rowBusy;
                          return h(
                            "div",
                            { key: rowKey, className: SB_CLASS.row, "data-rs-row": rowKey },
                            h(
                              "div",
                              { className: SB_CLASS.rowInfo },
                              h("span", { className: SB_CLASS.rowName }, row.displayName),
                              h(
                                "span",
                                { className: SB_CLASS.rowPhase },
                                [
                                  row.moduleName,
                                  row.fiberPhase ? row.fiberPhase : null,
                                  row.readOnlyReason ? t("sidebar.plugins.readOnly") : null,
                                ]
                                  .filter((part): part is string => Boolean(part))
                                  .join(" · "),
                              ),
                              row.diagnostic ? h("div", { className: SB_CLASS.diag }, row.diagnostic) : null,
                            ),
                            h(
                              "button",
                              {
                                type: "button",
                                role: "switch",
                                "aria-checked": row.enabled,
                                "aria-label": row.displayName,
                                disabled: rowDisabled,
                                className: row.enabled ? `${CLASS.switch} ${CLASS.switchOn}` : CLASS.switch,
                                "data-rs-toggle-row": row.entryId ?? "",
                                onClick: () => {
                                  if (!row.entryId || rowDisabled) return;
                                  const targetId = row.entryId;
                                  void withBusy(targetId, () => setPluginEnabled(targetId, !row.enabled));
                                },
                              },
                              h(
                                "span",
                                { className: CLASS.switchTrack, "aria-hidden": "true" },
                                h("span", { className: CLASS.switchKnob }),
                              ),
                            ),
                          );
                        }),
                      ),
                )
              : null,
          );
        }),
      );
    }

    return h(
      "div",
      { className: SB_CLASS.root, "data-rs-sidebar-tab": "plugins" },
      toolbar,
      h("div", { className: SB_CLASS.body }, bannerNode, contentNode),
    );
  }

  return {
    SettingsTabIcon: SettingsTabIcon as SidebarPanels["SettingsTabIcon"],
    PluginsTabIcon: PluginsTabIcon as SidebarPanels["PluginsTabIcon"],
    SidebarSettingsTab: SidebarSettingsTab as SidebarPanels["SidebarSettingsTab"],
    SidebarPluginsTab: SidebarPluginsTab as SidebarPanels["SidebarPluginsTab"],
  };
}

/**
 * Optionally register the Settings and Plugins right-sidebar tabs when the host
 * provides `ctx.inject` and the required services. Silently no-ops otherwise.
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

  ctx.inject(["sidebarRightTabs", "remote", "remote.pluginManager", "remote.pluginInventory"], (subCtx: ClientContext) => {
    const tabs = subCtx.sidebarRightTabs;
    const remote = subCtx.remote;
    const pluginManager = remote?.pluginManager;
    const pluginInventory = remote?.pluginInventory;
    if (!tabs || typeof tabs.register !== "function" || !pluginManager || !pluginInventory) return;

    subCtx.effect(
      () =>
        tabs.register({
          id: PLUGINS_TAB_ID,
          kind: PLUGINS_TAB_KIND,
          priority: "extension",
          title: () => t("sidebar.plugins.title"),
          guide: [
            {
              id: "plugins",
              order: 81,
              title: () => t("sidebar.plugins.title"),
              description: () => t("sidebar.plugins.desc"),
              icon: panels.PluginsTabIcon,
            },
          ],
        }),
      "dsh-ui-mod: sidebar-right plugins tab",
    );

    const nav = subCtx.get?.<PluginNavigationService>("pluginNavigation") ?? subCtx.pluginNavigation;
    const openFullList = typeof nav?.openList === "function" ? () => nav.openList?.() : undefined;

    const injected: SidebarPluginsInjected = {
      loadInventory: async () => sbUnwrapRemote(await pluginInventory.list()),
      loadBundles: async () => sbUnwrapRemote(await pluginManager.listBundles()),
      loadPlugins: async () => sbUnwrapRemote(await pluginManager.listPlugins()),
      setBundleEnabled: async (name: string, enabled: boolean) =>
        sbUnwrapRemote(await pluginManager.setBundleEnabled(name, enabled)),
      setPluginEnabled: async (entryId: string, enabled: boolean) =>
        sbUnwrapRemote(await pluginManager.setPluginEnabled(entryId, enabled)),
      removeBundle: async (name: string) => sbUnwrapRemote(await pluginManager.removeBundle(name)),
      subscribeChanges: (listener: () => void) => {
        const unsubRemote = remote?.$on?.("plugin-manager/changed", listener);
        const unsubReset = subCtx.on?.("connection/reset", listener);
        return () => {
          if (typeof unsubRemote === "function") unsubRemote();
          if (typeof unsubReset === "function") unsubReset();
        };
      },
      getSettingsSections: () => sbReadSettingsSections(subCtx),
      resolveLocalized: (value: LocalizedText | undefined, fallback: string) =>
        sbResolveLocalized(subCtx, value, fallback),
      openFullList,
    };

    subCtx.slots.inject("sidebar.right.pane.tab", () =>
      subCtx.slots.register(
        {
          name: "sidebar.right.pane.tab",
          key: PLUGINS_TAB_ID,
          locale: localeNs,
          inject: () => injected,
        },
        panels.SidebarPluginsTab,
      ),
    );
  });
}
