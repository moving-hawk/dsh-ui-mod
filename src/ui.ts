/**
 * Settings UI, written with `React.createElement` instead of JSX so the bundle
 * needs no compiler.
 *
 * `createComponents(h, hooks)` takes the host's `createElement`; the Client half
 * passes React's and `tools/build-preview.mjs` passes a tiny shim that renders
 * to HTML (no hooks), where session-scope components read the current flag once.
 * That keeps this file importable from Node without React installed.
 *
 * The rows copy DSH's own preference-row structure: title and description on
 * the left, one control on the right. State arrives through the slot's
 * `useStore` selector hook, so the quick row and the full page always agree.
 */
import {
  ACCENT_IDS,
  COMPOSER_HEIGHT_IDS,
  DARK_IDS,
  INK_IDS,
  LEADING_IDS,
  LIGHT_IDS,
  REASONING_SCROLL_IDS,
} from "./schema.ts";
import { CLASS } from "./styles.ts";
import { parseHiddenSidebarPanels, toggleHiddenSidebarPanel } from "./sidebar-cleanup.ts";
import type {
  ComponentHooks,
  CreateElement,
  ModelLabelOwnerProps,
  ModelRoute,
  ModelSelection,
  SessionProjection,
  SessionSummary,
  Settings,
  SidebarPanelOption,
  StoreState,
  SubagentCatalogEntry,
  SubagentRoute,
  Translate,
  UiComponents,
  UseProjection,
  UseSession,
  UseSessions,
  UseStore,
} from "./types.ts";

const asString = (value: unknown): string => (typeof value === "string" ? value : "");

/**
 * Build every component once, bound to one `createElement`.
 *
 * `hooks` is optional: the Client passes React's `useState`/`useEffect`, while
 * the static preview and the contract harness render once and read the current
 * value directly. Session-scope components need the hooks only to repaint when
 * the Host settings change.
 */
export function createComponents(h: CreateElement, hooks: ComponentHooks = {}): UiComponents {
  const useState = hooks.useState;
  const useEffect = hooks.useEffect;

  /**
   * Subscribe to the read-only `subagentModel` flag. With React hooks the
   * component repaints on change; without them the single render reads the
   * current value, which is exactly what a static fixture needs.
   */
  function useSubagentModelEnabled(
    getEnabled: () => boolean,
    subscribeEnabled: (listener: () => void) => () => void,
  ): boolean {
    if (typeof useState === "function" && typeof useEffect === "function") {
      const [enabled, setEnabled] = useState(() => getEnabled());
      useEffect(() => subscribeEnabled(() => setEnabled(getEnabled())), [subscribeEnabled, getEnabled]);
      return enabled;
    }
    return getEnabled() === true;
  }

  /**
   * Resolve a `modelSelection` projection to the text both subagent views show.
   * Returns `null` until both provider and model are recorded, so callers can
   * render a placeholder or nothing at all instead of a half route.
   */
  function resolveModelRoute(selection: ModelSelection | null | undefined): ModelRoute | null {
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

  /** A titled settings group; the title is a heading for navigation, not decoration. */
  function Group({ t, titleKey, children }: { t: Translate; titleKey: string; children?: unknown }) {
    return h(
      "section",
      { className: CLASS.section },
      h("h4", { className: CLASS.sectionTitle }, t(titleKey)),
      children,
    );
  }

  /**
   * One labelled enum row: title + description left, segmented control right.
   * `dots` adds the 8px accent swatch before each option label; the check mark
   * and `aria-pressed` remain the non-colour selection cues.
   */
  function ControlRow({
    t,
    labelKey,
    options,
    current,
    onPick,
    disabled,
    dots,
  }: {
    t: Translate;
    labelKey: string;
    options: readonly string[];
    current: string;
    onPick: (value: string) => void;
    disabled?: boolean;
    dots?: boolean | "light" | "dark";
  }) {
    const descId = `rs-${labelKey}-desc`;
    const buttons = options.map((value: string) =>
      h(
        "button",
        {
          key: value,
          type: "button",
          className: current === value ? `${CLASS.segBtn} ${CLASS.segBtnOn}` : CLASS.segBtn,
          "aria-pressed": current === value,
          "aria-describedby": descId,
          "aria-disabled": disabled === true,
          disabled: disabled === true,
          onClick: () => onPick(value),
        },
        dots
          ? h("span", {
              className: `${CLASS.dot} ${
                dots === "light" ? `${CLASS.dot}-light-${value}` : dots === "dark" ? `${CLASS.dot}-dark-${value}` : `${CLASS.dot}-${value}`
              }`,
              "aria-hidden": "true",
            })
          : null,
        t(`${labelKey}.${value}`),
        current === value ? h("span", { className: CLASS.segMark, "aria-hidden": "true" }, "✓") : null,
      ),
    );
    return h(
      "div",
      { className: CLASS.group },
      h(
        "div",
        { className: CLASS.groupText },
        h("div", { className: CLASS.title }, t(labelKey)),
        h("div", { className: CLASS.desc, id: descId }, t(`${labelKey}.desc`)),
      ),
      h(
        "div",
        { className: CLASS.control },
        h(
          "div",
          { className: CLASS.seg, role: "group", "aria-label": t(labelKey), "aria-describedby": descId },
          buttons,
        ),
      ),
    );
  }

  /** Boolean row with a real switch role; the on/off word is the non-colour cue. */
  function SwitchRow({
    t,
    labelKey,
    checked,
    onChange,
    disabled,
  }: {
    t: Translate;
    labelKey: string;
    checked: boolean;
    onChange: (value: boolean) => void;
    disabled?: boolean;
  }) {
    const descId = `rs-${labelKey}-desc`;
    return h(
      "div",
      { className: CLASS.group },
      h(
        "div",
        { className: CLASS.groupText },
        h("div", { className: CLASS.title }, t(labelKey)),
        h("div", { className: CLASS.desc, id: descId }, t(`${labelKey}.desc`)),
      ),
      h(
        "div",
        { className: CLASS.control },
        h(
          "button",
          {
            type: "button",
            role: "switch",
            "aria-checked": checked === true,
            "aria-label": t(labelKey),
            "aria-describedby": descId,
            "aria-disabled": disabled === true,
            disabled: disabled === true,
            className: checked === true ? `${CLASS.switch} ${CLASS.switchOn}` : CLASS.switch,
            onClick: () => onChange(checked !== true),
          },
          h(
            "span",
            { className: CLASS.switchTrack, "aria-hidden": "true" },
            h("span", { className: CLASS.switchKnob }),
          ),
          h("span", { className: CLASS.switchText }, t(`${labelKey}.${checked === true ? "on" : "off"}`)),
        ),
      ),
    );
  }

  /** Multi-select chip row for toggling which top sidebar panels are hidden. */
  function PanelHideRow({
    t,
    labelKey,
    options,
    current,
    onToggle,
    disabled,
  }: {
    t: Translate;
    labelKey: string;
    options: readonly SidebarPanelOption[];
    current: string;
    onToggle: (panelId: string) => void;
    disabled?: boolean;
  }) {
    const descId = `rs-${labelKey}-desc`;
    const hiddenSet = new Set(parseHiddenSidebarPanels(current));
    const buttons = options.map((item) => {
      const isHidden = hiddenSet.has(item.id);
      return h(
        "button",
        {
          key: item.id,
          type: "button",
          className: isHidden ? `${CLASS.segBtn} ${CLASS.segBtnOn}` : CLASS.segBtn,
          "aria-pressed": isHidden,
          "aria-describedby": descId,
          "aria-disabled": disabled === true,
          "data-rs-panel-id": item.id,
          disabled: disabled === true,
          onClick: () => onToggle(item.id),
        },
        item.label,
        isHidden ? h("span", { className: CLASS.segMark }, `· ${t(`${labelKey}.hidden`)}`) : null,
      );
    });
    return h(
      "div",
      { className: CLASS.group },
      h(
        "div",
        { className: CLASS.groupText },
        h("div", { className: CLASS.title }, t(labelKey)),
        h("div", { className: CLASS.desc, id: descId }, t(`${labelKey}.desc`)),
      ),
      h(
        "div",
        { className: CLASS.control },
        h(
          "div",
          { className: CLASS.seg, role: "group", "aria-label": t(labelKey), "aria-describedby": descId },
          buttons,
        ),
      ),
    );
  }

  /** Direct Settings button replacing the bottom "... More" account launcher. */
  function DirectSettingsLauncher({
    t,
    wide,
    settingsOpen,
    openSettings,
    settingsShortcut,
  }: {
    t: Translate;
    wide?: boolean;
    settingsOpen?: boolean;
    openSettings?: (sectionId?: string) => void;
    settingsShortcut?: { readonly keys: readonly string[]; readonly aria?: string };
  }) {
    const collapsed = wide === false;
    const label = t("sidebar.directSettings.button");
    return h(
      "button",
      {
        type: "button",
        className: CLASS.directSettings,
        "data-collapsed": collapsed,
        "aria-label": label,
        "aria-expanded": settingsOpen,
        "aria-keyshortcuts": settingsShortcut?.aria,
        title: label,
        onClick: () => openSettings?.(),
      },
      h(
        "svg",
        {
          width: 16,
          height: 16,
          viewBox: "0 0 16 16",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.5,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          className: CLASS.directSettingsIcon,
          "aria-hidden": "true",
        },
        h("circle", { cx: 8, cy: 8, r: 2.25 }),
        h("path", {
          d: "M8 2.2v1.3M8 12.5v1.3M2.2 8h1.3M12.5 8h1.3M3.9 3.9l.9.9M11.2 11.2l.9.9M12.1 3.9l-.9.9M4.8 11.2l-.9.9",
        }),
      ),
      collapsed ? null : h("span", { className: CLASS.directSettingsLabel }, label),
    );
  }

  /** HOC wrapper for `sidebar.session.action` that suppresses the New Session button. */
  function HideNewSessionAction() {
    return null;
  }

  /** Visible, non-colour-only status for loading, read-only and failed writes. */
  function Notice({
    t,
    status,
    writable,
    notice,
  }: {
    t: Translate;
    status: string;
    writable: boolean;
    notice: string | null;
  }) {
    if (notice) return h("div", { className: CLASS.notice, role: "alert" }, `${t("error.write")} ${t("notice.retry")}`);
    if (status === "loading") return h("div", { className: CLASS.notice, role: "status" }, t("status.loading"));
    if (writable === false) return h("div", { className: CLASS.notice, role: "status" }, t("status.readOnly"));
    return null;
  }

  /**
   * Read-only `provider/model` badge for subagent sessions.
   *
   * DSH hides the model picker inside a subagent because the choice belongs to
   * the parent; without this badge the user cannot see which model the child is
   * actually running. The badge is a plain non-interactive `<span>`: it reads
   * the projection, renders nothing when the route is unknown, and never sends
   * an RPC or offers a click target.
   */
  function SubagentModelBadge({
    t,
    getEnabled,
    subscribeEnabled,
    useSession,
    useProjection,
  }: {
    t: Translate;
    getEnabled: () => boolean;
    subscribeEnabled: (listener: () => void) => () => void;
    useSession: UseSession;
    useProjection: UseProjection;
  }) {
    // Hooks must run unconditionally; the early returns happen after them.
    const enabled = useSubagentModelEnabled(getEnabled, subscribeEnabled);
    const subagent = useSession((state) => state.subagent);
    const selection = useProjection("modelSelection") as ModelSelection | undefined;

    if (!enabled || subagent === null || subagent === undefined) return null;

    const route = resolveModelRoute(selection);
    if (route === null) return null;
    const fullText = route.text;

    // Sits in the official model selector's place and inherits its typography:
    // provider/model in secondary ink, optional effort in caption ink, no
    // border, no chevron, no click target.
    return h(
      "span",
      {
        className: CLASS.subagentBadge,
        "data-rs-subagent-model": "",
        title: fullText,
        "aria-label": t("subagentModel.aria").replace("{model}", fullText),
      },
      h("span", { className: CLASS.subagentText }, `${route.provider}/${route.model}`),
      route.effort === "" ? null : h("span", { className: CLASS.subagentEffort }, route.effort),
    );
  }

  /**
   * Collect the model route of every subagent below one session.
   *
   * Labels mirror the official catalog row: `primaryLabel` is the row title,
   * `secondaryLabel` is the name shown as "负责人" when the title is a
   * description (or the id when the entry has no description). The collector
   * walks nested catalogs so a deeper child can still enrich its hover card.
   */
  function collectSubagentRoutes({
    projectionsBySession,
    summaries,
    sessionId,
  }: {
    projectionsBySession?: Record<string, SessionProjection | undefined>;
    summaries?: Record<string, SessionSummary | undefined>;
    sessionId: string;
  }): SubagentRoute[] {
    const routes: SubagentRoute[] = [];
    const visited = new Set<string>();
    const visit = (currentId: string): void => {
      if (!currentId || visited.has(currentId)) return;
      visited.add(currentId);
      const catalog = projectionsBySession?.[currentId]?.values?.subagentCatalog;
      if (!Array.isArray(catalog)) return;
      for (const rawEntry of catalog) {
        if (!rawEntry || typeof rawEntry !== "object") continue;
        const entry = rawEntry as SubagentCatalogEntry;
        const id = asString(entry.id);
        if (id === "") continue;
        const summary = summaries?.[id] ?? {};
        const description = asString(entry.label) || asString(summary.title);
        const mode = asString(entry.mode);
        const name = mode === "continuable" || mode === "external" ? asString(entry.name) || id : id;
        const primaryLabel = description || name;
        const secondaryLabel = description ? name : undefined;
        // Live projections are keyed by the child session id; summaries carry a
        // second copy. Prefer the live one, fall back to the summary.
        const modelSelection =
          projectionsBySession?.[id]?.values?.modelSelection ?? summary.projectionValues?.modelSelection;
        const route = resolveModelRoute(modelSelection);
        if (route !== null) {
          routes.push({
            id,
            primaryLabel,
            secondaryLabel,
            provider: route.provider,
            model: route.model,
            text: route.text,
          });
        }
        visit(id);
      }
    };
    visit(sessionId);
    return routes;
  }

  /**
   * Invisible bridge in the right-hand panel.
   *
   * It renders `null` (so DSH hides the section), then publishes the model
   * routes to the Client, which paints them into the official subagent
   * HoverCards. The panel therefore keeps the official list and gains one
   * read-only model row instead of a second, duplicate section.
   */
  function SubagentModelBridge({
    getEnabled,
    subscribeEnabled,
    setSubagentRoutes,
    useSessions,
    sessionId,
  }: {
    getEnabled: () => boolean;
    subscribeEnabled: (listener: () => void) => () => void;
    setSubagentRoutes: (sessionId: string, entries: SubagentRoute[]) => void;
    useSessions: UseSessions;
    sessionId: string;
  }) {
    const enabled = useSubagentModelEnabled(getEnabled, subscribeEnabled);
    const projectionsBySession = useSessions((state) => state.projectionsBySession);
    const summaries = useSessions((state) => state.byId) ?? {};
    const routeKey = typeof sessionId === "string" && sessionId.length > 0 ? sessionId : "__default__";
    const syncRoutes = (): void => {
      setSubagentRoutes(
        routeKey,
        enabled ? collectSubagentRoutes({ projectionsBySession, summaries, sessionId }) : [],
      );
    };
    if (typeof useEffect === "function") {
      useEffect(() => {
        syncRoutes();
        // Leaving the session must not leave its routes in the observer.
        return () => {
          setSubagentRoutes(routeKey, []);
        };
      }, [setSubagentRoutes, enabled, projectionsBySession, summaries, sessionId, routeKey]);
    } else {
      // Static fixture / preview: no hooks, so publish once during the render.
      syncRoutes();
    }
    return null;
  }

  function resolveModelBadgeText(raw: string | Readonly<Record<string, string>> | undefined): string {
    if (typeof raw === "string") return raw.trim();
    if (raw !== null && typeof raw === "object") {
      for (const key of ["zh", "en"]) {
        const value = raw[key];
        if (typeof value === "string" && value.trim() !== "") return value.trim();
      }
      for (const value of Object.values(raw)) {
        if (typeof value === "string" && value.trim() !== "") return value.trim();
      }
    }
    return "";
  }

  /**
   * Inline model label for `conversation.input.model.label`.
   *
   * Shows `provider / model` in the composer trigger and root menu current
   * value so identical open-weight model names across providers stay
   * distinguishable at a glance, while leaving per-provider option rows concise.
   */
  function MainModelProviderLabel({ provider, model, placement }: ModelLabelOwnerProps) {
    const providerId = typeof provider?.id === "string" ? provider.id.trim() : "";
    const providerName = (typeof provider?.name === "string" ? provider.name.trim() : "") || providerId;
    const modelName =
      (typeof model?.name === "string" ? model.name.trim() : "") ||
      (typeof model?.id === "string" ? model.id.trim() : "");
    const badgeText = resolveModelBadgeText(model?.badge?.text);
    const badgeTone = typeof model?.badge?.tone === "string" ? model.badge.tone.trim() : "";
    const badgeEl =
      badgeText !== ""
        ? h(
            "span",
            {
              className: CLASS.modelBadge,
              ...(badgeTone !== "" ? { "data-tone": badgeTone } : {}),
            },
            badgeText,
          )
        : null;

    if (placement === "trigger" && providerName !== "") {
      return h(
        "span",
        {
          className: CLASS.modelLabel,
          "data-rs-model-placement": "trigger",
          "data-rs-model-provider": providerId || providerName,
          title: `${providerName} / ${modelName}`,
        },
        badgeEl,
        h("span", { className: CLASS.modelProvider }, providerName),
        h("span", { className: CLASS.modelSep, "aria-hidden": "true" }, "/"),
        h("span", { className: CLASS.modelName }, modelName),
      );
    }

    if (placement === "menu" && providerName !== "") {
      return h(
        "span",
        {
          className: CLASS.modelMenu,
          "data-rs-model-placement": "menu",
          "data-rs-model-provider": providerId || providerName,
          title: `${providerName} / ${modelName}`,
        },
        h(
          "span",
          { className: CLASS.modelMenuName },
          h("span", { className: CLASS.modelName }, modelName),
          badgeEl,
        ),
        h("span", { className: CLASS.modelMenuProvider }, providerName),
      );
    }

    return h(
      "span",
      { className: CLASS.modelLabel },
      h("span", { className: CLASS.modelName }, modelName),
      badgeEl,
    );
  }

  /**
   * The live preview card. It reads no local state beyond the labels in its
   * table: the tokens are already global, so every rule that repaints the
   * transcript repaints this card too. It is `aria-hidden` because it
   * duplicates content with no interactive element.
   */
  function LivePreview({
    t,
    settings,
  }: {
    t: Translate;
    settings: Pick<Settings, "light" | "dark" | "accent">;
  }) {
    return h(
      "div",
      { className: CLASS.preview, "aria-hidden": "true" },
      h("div", { className: CLASS.previewLabel }, t("preview.label")),
      h(
        "div",
        { className: CLASS.previewBody },
        h("h3", null, t("preview.heading")),
        h("p", null, t("preview.before"), h("strong", null, t("preview.strong")), t("preview.after")),
        h(
          "p",
          null,
          h("span", { className: CLASS.previewLink }, t("preview.link")),
          " ",
          h("code", null, t("preview.code")),
        ),
        h("blockquote", null, t("preview.quote")),
        h(
          "div",
          { className: "md-code-block" },
          h("div", { className: "md-code-block-banner", "data-code-block-banner": "" }, h("span", null, "ts")),
          h(
            "pre",
            null,
            h(
              "code",
              null,
              h(
                "span",
                { className: "line" },
                h("span", { className: "rs-tok-comment" }, "// colours come from the token layer"),
              ),
              h(
                "span",
                { className: "line" },
                h("span", { className: "rs-tok-keyword" }, "const"),
                " surface = ",
                h("span", { className: "rs-tok-string" }, '"mist"'),
                h("span", { className: "rs-tok-punc" }, ";"),
              ),
              h(
                "span",
                { className: "line" },
                h("span", { className: "rs-tok-fn" }, "render"),
                h("span", { className: "rs-tok-punc" }, "(surface, { accent: "),
                h("span", { className: "rs-tok-num" }, "4"),
                h("span", { className: "rs-tok-punc" }, " });"),
              ),
            ),
          ),
        ),
        h(
          "table",
          null,
          h(
            "thead",
            null,
            h("tr", null, h("th", null, t("preview.table.head")), h("th", null, t("preview.table.value"))),
          ),
          h(
            "tbody",
            null,
            h(
              "tr",
              null,
              h("td", null, t("preview.table.surface")),
              h("td", null, `${t(`light.${settings.light}`)} / ${t(`dark.${settings.dark}`)}`),
            ),
            h("tr", null, h("td", null, t("preview.table.accent")), h("td", null, t(`accent.${settings.accent}`))),
          ),
        ),
      ),
    );
  }

  /** The quick row in General: the three choices worth one click. */
  function QuickRow({
    t,
    useStore,
    choose,
  }: {
    t: Translate;
    useStore: UseStore;
    choose: (field: string, value: unknown) => void;
  }) {
    const light = useStore((state: StoreState) => state.light);
    const dark = useStore((state: StoreState) => state.dark);
    const accent = useStore((state: StoreState) => state.accent);
    const status = useStore((state: StoreState) => state.status);
    const writable = useStore((state: StoreState) => state.writable);
    const notice = useStore((state: StoreState) => state.notice);
    const disabled = status !== "ready" || writable === false;
    return h(
      "div",
      { className: CLASS.page, role: "group", "aria-label": t("title") },
      h(Notice, { t, status, writable, notice }),
      h(ControlRow, {
        t,
        labelKey: "light",
        options: LIGHT_IDS,
        current: light,
        onPick: (v: string) => choose("light", v),
        disabled,
        dots: "light",
      }),
      h(ControlRow, {
        t,
        labelKey: "dark",
        options: DARK_IDS,
        current: dark,
        onPick: (v: string) => choose("dark", v),
        disabled,
        dots: "dark",
      }),
      h(ControlRow, {
        t,
        labelKey: "accent",
        options: ACCENT_IDS,
        current: accent,
        onPick: (v: string) => choose("accent", v),
        disabled,
        dots: true,
      }),
    );
  }

  /**
   * The fine-tune page (`settings.section`).
   *
   * Owner props carry `close`; this page never leaves Settings, so it does not
   * use it — the shell still owns dismissal.
   */
  function FineTuneSection({
    t,
    useStore,
    choose,
    resetAll,
    getSidebarPanels,
    subscribeSidebarPanels,
  }: {
    t: Translate;
    useStore: UseStore;
    choose: (field: string, value: unknown) => void;
    resetAll: () => void;
    getSidebarPanels?: () => readonly SidebarPanelOption[];
    subscribeSidebarPanels?: (listener: () => void) => () => void;
  }) {
    // Select primitives rather than the whole state object: the store snapshot
    // identity changes on every write, so `(state) => state` would re-render on
    // unrelated fields and the default `Object.is` comparison would never help.
    const light = useStore((state: StoreState) => state.light);
    const dark = useStore((state: StoreState) => state.dark);
    const accent = useStore((state: StoreState) => state.accent);
    const ink = useStore((state: StoreState) => state.ink);
    const leading = useStore((state: StoreState) => state.leading);
    const reasoningScroll = useStore((state: StoreState) => state.reasoningScroll);
    const composerHeight = useStore((state: StoreState) => state.composerHeight);
    const subagentModel = useStore((state: StoreState) => state.subagentModel);
    const showModelProvider = useStore((state: StoreState) => state.showModelProvider);
    const stepAutoAccordion = useStore((state: StoreState) => state.stepAutoAccordion);
    const showSystemPrompt = useStore((state: StoreState) => state.showSystemPrompt);
    const workspaceSessionScroll = useStore((state: StoreState) => state.workspaceSessionScroll);
    const workspaceGroups = useStore((state: StoreState) => state.workspaceGroups);
    const sidebarDirectSettings = useStore((state: StoreState) => state.sidebarDirectSettings);
    const hideSidebarNewSession = useStore((state: StoreState) => state.hideSidebarNewSession);
    const hiddenSidebarPanels = useStore((state: StoreState) => state.hiddenSidebarPanels);
    const status = useStore((state: StoreState) => state.status);
    const writable = useStore((state: StoreState) => state.writable);
    const atDefaults = useStore((state: StoreState) => state.atDefaults);
    const notice = useStore((state: StoreState) => state.notice);
    const disabled = status !== "ready" || writable === false;
    const settings = { light, dark, accent };

    if (typeof useState === "function" && typeof useEffect === "function") {
      const [, setPanelRevision] = useState(0);
      useEffect(() => {
        if (typeof subscribeSidebarPanels !== "function") return undefined;
        return subscribeSidebarPanels(() => setPanelRevision((prev) => prev + 1));
      }, [subscribeSidebarPanels]);
    }
    const panelOptions: readonly SidebarPanelOption[] =
      typeof getSidebarPanels === "function"
        ? getSidebarPanels()
        : [{ id: "more", label: t("sidebar.hidePanels.more"), order: Number.POSITIVE_INFINITY }];

    return h(
      "div",
      { className: CLASS.page },
      h(
        "div",
        { className: CLASS.head },
        h("p", { className: CLASS.lead }, t("page.lead")),
        h(
          "button",
          {
            type: "button",
            className: CLASS.reset,
            disabled: disabled || atDefaults === true,
            onClick: () => resetAll(),
          },
          t("reset"),
        ),
      ),
      h(Notice, { t, status, writable, notice }),
      h(LivePreview, { t, settings }),
      h(
        Group,
        { t, titleKey: "group.appearance" },
        h(ControlRow, {
          t,
          labelKey: "light",
          options: LIGHT_IDS,
          current: light,
          onPick: (v: string) => choose("light", v),
          disabled,
          dots: "light",
        }),
        h(ControlRow, {
          t,
          labelKey: "dark",
          options: DARK_IDS,
          current: dark,
          onPick: (v: string) => choose("dark", v),
          disabled,
          dots: "dark",
        }),
        h(ControlRow, {
          t,
          labelKey: "accent",
          options: ACCENT_IDS,
          current: accent,
          onPick: (v: string) => choose("accent", v),
          disabled,
          dots: true,
        }),
      ),
      h(
        Group,
        { t, titleKey: "group.reading" },
        h(ControlRow, {
          t,
          labelKey: "ink",
          options: INK_IDS,
          current: ink,
          onPick: (v: string) => choose("ink", v),
          disabled,
        }),
        h(ControlRow, {
          t,
          labelKey: "leading",
          options: LEADING_IDS,
          current: leading,
          onPick: (v: string) => choose("leading", v),
          disabled,
        }),
      ),
      h(
        Group,
        { t, titleKey: "group.enhancement" },
        h(ControlRow, {
          t,
          labelKey: "reasoningScroll",
          options: REASONING_SCROLL_IDS,
          current: reasoningScroll,
          onPick: (v: string) => choose("reasoningScroll", v),
          disabled,
        }),
        h(ControlRow, {
          t,
          labelKey: "composerHeight",
          options: COMPOSER_HEIGHT_IDS,
          current: composerHeight,
          onPick: (v: string) => choose("composerHeight", v),
          disabled,
        }),
        h(SwitchRow, {
          t,
          labelKey: "subagentModel",
          checked: subagentModel,
          onChange: (v: boolean) => choose("subagentModel", v),
          disabled,
        }),
        h(SwitchRow, {
          t,
          labelKey: "showModelProvider",
          checked: showModelProvider,
          onChange: (v: boolean) => choose("showModelProvider", v),
          disabled,
        }),
        h(SwitchRow, {
          t,
          labelKey: "stepAutoAccordion",
          checked: stepAutoAccordion,
          onChange: (v: boolean) => choose("stepAutoAccordion", v),
          disabled,
        }),
        h(SwitchRow, {
          t,
          labelKey: "showSystemPrompt",
          checked: showSystemPrompt,
          onChange: (v: boolean) => choose("showSystemPrompt", v),
          disabled,
        }),
      ),
      h(
        Group,
        { t, titleKey: "group.sidebar" },
        h(SwitchRow, {
          t,
          labelKey: "sidebarDirectSettings",
          checked: sidebarDirectSettings,
          onChange: (v: boolean) => choose("sidebarDirectSettings", v),
          disabled,
        }),
        h(SwitchRow, {
          t,
          labelKey: "hideSidebarNewSession",
          checked: hideSidebarNewSession,
          onChange: (v: boolean) => choose("hideSidebarNewSession", v),
          disabled,
        }),
        h(PanelHideRow, {
          t,
          labelKey: "hiddenSidebarPanels",
          options: panelOptions,
          current: hiddenSidebarPanels,
          onToggle: (panelId: string) =>
            choose("hiddenSidebarPanels", toggleHiddenSidebarPanel(hiddenSidebarPanels, panelId)),
          disabled,
        }),
        h(SwitchRow, {
          t,
          labelKey: "workspaceSessionScroll",
          checked: workspaceSessionScroll,
          onChange: (v: boolean) => choose("workspaceSessionScroll", v),
          disabled,
        }),
        h(SwitchRow, {
          t,
          labelKey: "workspaceGroups",
          checked: workspaceGroups,
          onChange: (v: boolean) => choose("workspaceGroups", v),
          disabled,
        }),
      ),
    );
  }

  return {
    Group,
    ControlRow,
    SwitchRow,
    PanelHideRow,
    Notice,
    LivePreview,
    SubagentModelBadge,
    SubagentModelBridge,
    MainModelProviderLabel,
    DirectSettingsLauncher,
    HideNewSessionAction,
    QuickRow,
    FineTuneSection,
  };
}
