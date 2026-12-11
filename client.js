/**
 * Client half of `dsh-ui-mod` — GENERATED FILE, do not edit.
 *
 * Source: src/{schema,palettes,styles,workspace-hide,hover-models,step-accordion,workspace-groups,sidebar-cleanup,ui,sidebar-panels,system-prompt,client-main}.ts
 *         locale/{zh,en}.json
 * Build:  npm run build      Check: node tools/build.mjs --check
 *
 * Version: 0.6.0
 *
 * Two mechanisms, each used for what it is good at:
 *
 * 1. Palette → `ctx.theme.overrideTokens()`. Colours are theme tokens, so they
 *    compose with every other layer and unloading the plugin removes them.
 * 2. Markdown emphasis, heading ink, structural colour and the optional
 *    decorations → one plugin-owned stylesheet keyed by <html data-ui-mod-*>.
 *
 * The factory returns an explicit API (`inject`, `apply`, `dictionaries`)
 * consumed by the Host and the contract tests.
 */
window.__ModuleLoader__.load({
  id: "dsh-ui-mod",
  factory(require) {
    const React = require("react");
    const storeModule = require("@deepseek-ai/dsh-client-store");
    if (!storeModule || typeof storeModule.defineStore !== "function") {
      throw new Error("dsh-ui-mod: @deepseek-ai/dsh-client-store did not export defineStore(); this build targets DSH 0.2.x");
    }
    const h = React.createElement;

    // Optional native renderer. The shipped StateDot is the only way to spin
    // exactly like a session row, but neither module is guaranteed: a profile
    // may omit the primitives row and the tests inject fakes. When either
    // require throws, the helper stays null and the CSS ring keeps working.
    const mountNativeOngoingLoader = (() => {
      let createRoot = null;
      let StateDot = null;
      try {
        const domClient = require("react-dom/client");
        if (domClient && typeof domClient.createRoot === "function") createRoot = domClient.createRoot;
      } catch {
        createRoot = null;
      }
      try {
        const primitives = require("@deepseek-ai/dsh-client-ui-primitives/client");
        if (primitives && typeof primitives.StateDot === "function") StateDot = primitives.StateDot;
      } catch {
        StateDot = null;
      }
      if (createRoot === null || StateDot === null) return null;
      return (container) => {
        const root = createRoot(container);
        root.render(h(StateDot, { state: "ongoing", size: 14 }));
        let live = true;
        return () => {
          if (!live) return;
          live = false;
          try {
            root.unmount();
          } catch {
            // The host already detached the container.
          }
        };
      };
    })();

    // Locale dictionaries, generated verbatim from locale/*.json.
    const LOCALE = {
      "zh": {
        "meta": {
          "title": "UI 修改",
          "description": "为 DSH 网页界面提供克制顺势的 UI 增强修改：八种表面底色、六种点缀色（含素雅无色）、四层景深、思考链/输入框/工作目录会话滚轴、右侧栏设置页与子代理模型只读显示，全部组合通过 WCAG 对比度校验。"
        },
        "settings": {
          "accent": "点缀色系",
          "accent.amber": "暖琥珀",
          "accent.blue": "原生蓝",
          "accent.desc": "一套用于引用线、列表符号、表头分割线与行内代码的克制强调色；选择「素雅无色」时全部回退中性灰。",
          "accent.emerald": "松石绿",
          "accent.neutral": "素雅无色",
          "accent.plum": "雾黛紫",
          "accent.teal": "静谧青",
          "composerHeight": "输入框滚轴高度",
          "composerHeight.compact": "紧凑",
          "composerHeight.default": "标准",
          "composerHeight.desc": "输入框文本区超过此高度后出现滚轴（紧凑 144px / 适中 240px / 标准 336px 官方默认 / 宽松 480px）。",
          "composerHeight.medium": "适中",
          "composerHeight.tall": "宽松",
          "dark": "深色底色",
          "dark.desc": "夜间阅读用的底色；正文墨色由「正文墨色」单独控制。",
          "dark.dusk": "暖炭灰",
          "dark.midnight": "深蓝夜",
          "dark.soft": "柔石墨",
          "dark.stock": "原版近黑",
          "error.write": "保存失败，已退回上次生效的设置。",
          "group.appearance": "外观",
          "group.enhancement": "增强",
          "group.reading": "阅读",
          "group.sidebar": "侧边栏",
          "hiddenSidebarPanels": "隐藏顶部功能项",
          "hiddenSidebarPanels.desc": "选择要在左侧栏顶部功能列表中隐藏的条目（实时生效）。",
          "hiddenSidebarPanels.hidden": "已隐藏",
          "hideSidebarNewSession": "隐藏新会话按钮",
          "hideSidebarNewSession.desc": "隐藏左侧栏顶部的「新会话」大按钮区域，不留空白间距。",
          "hideSidebarNewSession.off": "关",
          "hideSidebarNewSession.on": "开",
          "hideWorkspaces": "隐藏工作区",
          "hideWorkspaces.desc": "允许把单个工作区连同其会话从左侧栏视觉隐藏；官方数据、当前会话与搜索结果不受影响，隐藏状态只存浏览器本地。",
          "hideWorkspaces.off": "关",
          "hideWorkspaces.on": "开",
          "ink": "正文墨色",
          "ink.deep": "浓黑",
          "ink.desc": "只改正文与次要文字的深浅，标题不受影响。",
          "ink.medium": "标准",
          "ink.soft": "柔和",
          "leading": "行高",
          "leading.compact": "紧凑",
          "leading.desc": "Markdown 正文的行距，随字号设置等比缩放。",
          "leading.loose": "宽松",
          "leading.normal": "标准",
          "light": "浅色底色",
          "light.desc": "长文阅读用的页面底色；雾灰与原版蓝灰最协调。",
          "light.mist": "原生雾灰",
          "light.paper": "纸感暖白",
          "light.sage": "淡烟青",
          "light.stock": "原版纯白",
          "notice.retry": "请检查连接后重试。",
          "page.lead": "改动立即生效，无需重启。底色同时作用于页面、侧边栏与菜单；其余选项只影响 Markdown 正文、代码块与非正文结构元素。",
          "preview.after": "应当一眼可见。",
          "preview.before": "正文使用当前墨色，",
          "preview.code": "dsh --profile web",
          "preview.heading": "标题保持最深一级",
          "preview.label": "实时预览",
          "preview.link": "文档链接",
          "preview.quote": "引用段落保持安静，用一条强调线标记边界。",
          "preview.strong": "加粗的短语",
          "preview.table.accent": "点缀",
          "preview.table.head": "选项",
          "preview.table.surface": "底色",
          "preview.table.value": "当前",
          "reasoningScroll": "思考链滚动",
          "reasoningScroll.compact": "紧凑",
          "reasoningScroll.desc": "展开的思考链超过设定高度时出现独立滚轴；「不限高」恢复官方不限高行为。",
          "reasoningScroll.medium": "适中",
          "reasoningScroll.off": "不限高",
          "reasoningScroll.tall": "宽松",
          "reset": "恢复默认",
          "showModelProvider": "模型显示 Provider",
          "showModelProvider.desc": "在主会话输入框右下角模型名称前显示对应的 Provider，便于区分不同来源的同名模型",
          "showModelProvider.off": "关",
          "showModelProvider.on": "开",
          "showSystemPrompt": "显示系统提示词",
          "showSystemPrompt.desc": "在会话开头以默认折叠行展示初始完整系统提示词，支持点击展开查看与复制。",
          "showSystemPrompt.off": "关",
          "showSystemPrompt.on": "开",
          "sidebar.directSettings.button": "设置",
          "sidebar.hidePanels.more": "更多",
          "sidebar.settings.desc": "在右侧栏调整 DSH 全部设置，对照当前对话即时生效",
          "sidebar.settings.empty": "暂无可用的设置分组",
          "sidebar.settings.navLabel": "设置分组",
          "sidebar.settings.title": "设置",
          "sidebar.settings.unavailable": "当前宿主暂不支持内嵌渲染设置视图",
          "sidebarDirectSettings": "底部仅显示设置",
          "sidebarDirectSettings.desc": "将左侧栏底部「更多」菜单替换为直接打开设置的按钮，点击即弹出设置弹窗。",
          "sidebarDirectSettings.off": "关",
          "sidebarDirectSettings.on": "开",
          "status.loading": "正在读取已保存的设置…",
          "status.readOnly": "当前为只读状态，修改不会写入。",
          "stepAutoAccordion": "步骤逐个展开",
          "stepAutoAccordion.desc": "自动展开正在进行的思考或工具调用细节，完成后或进入下一步骤与输出正文时自动折叠（不干扰手动点击）",
          "stepAutoAccordion.off": "关",
          "stepAutoAccordion.on": "开",
          "subagentModel": "子代理模型显示",
          "subagentModel.desc": "在子智能体悬浮详情卡中只读显示当前使用的 provider/model（不可修改）。",
          "subagentModel.hoverLabel": "模型：",
          "subagentModel.off": "关",
          "subagentModel.on": "开",
          "subagentModel.panelTitle": "子代理模型",
          "systemPrompt.chars": "{count} 字符",
          "systemPrompt.copied": "已复制",
          "systemPrompt.copy": "复制",
          "systemPrompt.title": "系统提示词",
          "title": "UI 修改",
          "workspaceGroups": "工作区分组",
          "workspaceGroups.desc": "按分组把左侧栏工作目录折叠收纳，标题行可一键折叠整组；Shift/⌘ 单击工作区行多选后右键即可归组，拖拽可调整归属与组内顺序。",
          "workspaceGroups.off": "关",
          "workspaceGroups.on": "开",
          "workspaceGroups.edit": "编辑分组",
          "workspaceGroups.addMembers": "添加工作区到此分组",
          "workspaceGroups.new": "新建分组…",
          "workspaceGroups.into": "加入分组",
          "workspaceGroups.remove": "移出分组",
          "workspaceGroups.cardNew": "新建分组",
          "workspaceGroups.cardEdit": "分组设置",
          "workspaceGroups.name": "分组名称",
          "workspaceGroups.namePlaceholder": "分组名称",
          "workspaceGroups.cancel": "取消",
          "workspaceGroups.done": "完成",
          "workspaceGroups.dissolve": "解散分组",
          "workspaceGroups.untitled": "未命名分组",
          "workspaceGroups.color.blue": "蓝色",
          "workspaceGroups.color.teal": "青色",
          "workspaceGroups.color.emerald": "翠绿",
          "workspaceGroups.color.amber": "琥珀",
          "workspaceGroups.color.plum": "梅紫",
          "workspaceGroups.color.neutral": "灰度",
          "workspaceGroupsData": "工作区分组数据",
          "workspaceGroupsData.desc": "分组的持久化结构（JSON），由左侧栏的分组操作自动维护，无需手动编辑。",
          "workspaceHide.menuLabel": "工作区可见性",
          "workspaceHide.hide": "隐藏工作区",
          "workspaceHide.hideMany": "隐藏 {count} 个工作区",
          "workspaceHide.show": "取消隐藏工作区",
          "workspaceHide.unhideAll": "全部显示",
          "workspaceHide.manageHidden": "管理已隐藏",
          "workspaceHide.manageHiddenEmpty": "本组没有已隐藏的工作区",
          "workspaceHide.empty": "暂无工作区",
          "workspaceHide.sectionLabel": "工作区可见性"
        }
      },
      "en": {
        "meta": {
          "title": "UI Mod",
          "description": "A DSH web UI enhancement suite built on official tokens: eight surfaces, six accents including plain neutral, layered depth, reasoning/composer/workspace session scrollbars, right-sidebar settings tab, and read-only subagent model display."
        },
        "settings": {
          "accent": "Accent colour",
          "accent.amber": "Warm amber",
          "accent.blue": "Native blue",
          "accent.desc": "Restrained accent for quote rules, list markers, table headers and inline code. Plain neutral turns every structural colour grey.",
          "accent.emerald": "Pine emerald",
          "accent.neutral": "Plain neutral",
          "accent.plum": "Misty plum",
          "accent.teal": "Quiet teal",
          "composerHeight": "Composer scroll height",
          "composerHeight.compact": "Compact",
          "composerHeight.default": "Standard",
          "composerHeight.desc": "Height at which the input box starts scrolling (Compact 144px / Medium 240px / Standard 336px stock / Tall 480px).",
          "composerHeight.medium": "Medium",
          "composerHeight.tall": "Tall",
          "dark": "Dark surface",
          "dark.desc": "Night-reading base tone; body ink is controlled separately below.",
          "dark.dusk": "Warm dusk",
          "dark.midnight": "Midnight",
          "dark.soft": "Soft graphite",
          "dark.stock": "Stock black",
          "error.write": "Save failed. Reverted to the last accepted settings.",
          "group.appearance": "Appearance",
          "group.enhancement": "Enhancements",
          "group.reading": "Reading",
          "group.sidebar": "Sidebar",
          "hiddenSidebarPanels": "Hide top sidebar items",
          "hiddenSidebarPanels.desc": "Choose items to hide from the top navigation list in the left sidebar (applies immediately).",
          "hiddenSidebarPanels.hidden": "Hidden",
          "hideSidebarNewSession": "Hide New Session button",
          "hideSidebarNewSession.desc": "Hide the New Session button area at the top of the left sidebar without leaving blank space.",
          "hideSidebarNewSession.off": "Off",
          "hideSidebarNewSession.on": "On",
          "hideWorkspaces": "Hide workspaces",
          "hideWorkspaces.desc": "Allow individual workspaces and their sessions to be visually hidden from the left sidebar; official data, open sessions and search results are untouched, and hidden keys live only in browser-local storage.",
          "hideWorkspaces.off": "Off",
          "hideWorkspaces.on": "On",
          "ink": "Body ink",
          "ink.deep": "Deep",
          "ink.desc": "Changes body and secondary text only; headings are unaffected.",
          "ink.medium": "Standard",
          "ink.soft": "Soft",
          "leading": "Line height",
          "leading.compact": "Compact",
          "leading.desc": "Markdown body leading; scales with the font-size setting.",
          "leading.loose": "Loose",
          "leading.normal": "Normal",
          "light": "Light surface",
          "light.desc": "Page tone for long reading; mist sits closest to the native blue-gray.",
          "light.mist": "Native mist",
          "light.paper": "Paper",
          "light.sage": "Smoke sage",
          "light.stock": "Stock white",
          "notice.retry": "Check the connection and try again.",
          "page.lead": "Changes apply immediately, no restart. The surface repaints the page, sidebar and menus; the other options affect Markdown body text, code blocks and non-body structure only.",
          "preview.after": " should stand out at a glance.",
          "preview.before": "Body text uses the current ink; ",
          "preview.code": "dsh --profile web",
          "preview.heading": "Headings keep the deepest ink",
          "preview.label": "Live preview",
          "preview.link": "a document link",
          "preview.quote": "A quotation stays quiet, marked by one accent rule.",
          "preview.strong": "a bold phrase",
          "preview.table.accent": "Accent",
          "preview.table.head": "Option",
          "preview.table.surface": "Surface",
          "preview.table.value": "Current",
          "reasoningScroll": "Reasoning scroll",
          "reasoningScroll.compact": "Compact",
          "reasoningScroll.desc": "Adds an independent scrollbar when an expanded reasoning chain exceeds the chosen height; Off restores the official unlimited height.",
          "reasoningScroll.medium": "Medium",
          "reasoningScroll.off": "Off",
          "reasoningScroll.tall": "Tall",
          "reset": "Reset to defaults",
          "showModelProvider": "Show model provider",
          "showModelProvider.desc": "Prefix the model name in the main composer with its provider to distinguish open-weight models across providers",
          "showModelProvider.off": "Off",
          "showModelProvider.on": "On",
          "showSystemPrompt": "Show system prompt",
          "showSystemPrompt.desc": "Show the initial full system prompt at the start of the conversation as a collapsed row with expand and copy.",
          "showSystemPrompt.off": "Off",
          "showSystemPrompt.on": "On",
          "sidebar.directSettings.button": "Settings",
          "sidebar.hidePanels.more": "More",
          "sidebar.settings.desc": "Adjust all DSH settings in the right sidebar alongside the current conversation",
          "sidebar.settings.empty": "No settings sections available",
          "sidebar.settings.navLabel": "Settings sections",
          "sidebar.settings.title": "Settings",
          "sidebar.settings.unavailable": "Embedded settings rendering is unavailable in this host",
          "sidebarDirectSettings": "Direct Settings button",
          "sidebarDirectSettings.desc": "Replace the bottom More menu in the left sidebar with a direct button that opens Settings.",
          "sidebarDirectSettings.off": "Off",
          "sidebarDirectSettings.on": "On",
          "status.loading": "Loading your saved settings…",
          "status.readOnly": "This namespace is read-only; changes will not be written.",
          "stepAutoAccordion": "Progressive step accordion",
          "stepAutoAccordion.desc": "Auto-expand the active thinking or tool step and collapse prior steps as work progresses or when body text starts (respects manual clicks)",
          "stepAutoAccordion.off": "Off",
          "stepAutoAccordion.on": "On",
          "subagentModel": "Subagent model",
          "subagentModel.desc": "Shows the subagent's current provider/model read-only in its hover card (not editable).",
          "subagentModel.hoverLabel": "Model: ",
          "subagentModel.off": "Off",
          "subagentModel.on": "On",
          "subagentModel.panelTitle": "Subagent models",
          "systemPrompt.chars": "{count} chars",
          "systemPrompt.copied": "Copied",
          "systemPrompt.copy": "Copy",
          "systemPrompt.title": "System prompt",
          "title": "UI Mod",
          "workspaceGroups": "Workspace groups",
          "workspaceGroups.desc": "Collapse left-sidebar workspaces into named groups with a one-click group toggle; Shift/Cmd-click rows to select a set, then right-click to group them, or drag to move workspaces between groups.",
          "workspaceGroups.off": "Off",
          "workspaceGroups.on": "On",
          "workspaceGroups.edit": "Edit group",
          "workspaceGroups.addMembers": "Add workspace to group",
          "workspaceGroups.new": "New group…",
          "workspaceGroups.into": "Add to group",
          "workspaceGroups.remove": "Remove from group",
          "workspaceGroups.cardNew": "New group",
          "workspaceGroups.cardEdit": "Group settings",
          "workspaceGroups.name": "Group name",
          "workspaceGroups.namePlaceholder": "Group name",
          "workspaceGroups.cancel": "Cancel",
          "workspaceGroups.done": "Done",
          "workspaceGroups.dissolve": "Dissolve group",
          "workspaceGroups.untitled": "Untitled group",
          "workspaceGroups.color.blue": "Blue",
          "workspaceGroups.color.teal": "Teal",
          "workspaceGroups.color.emerald": "Emerald",
          "workspaceGroups.color.amber": "Amber",
          "workspaceGroups.color.plum": "Plum",
          "workspaceGroups.color.neutral": "Neutral",
          "workspaceGroupsData": "Workspace group data",
          "workspaceGroupsData.desc": "Persisted group structure (JSON), maintained automatically by the sidebar group actions; no manual editing needed.",
          "workspaceHide.menuLabel": "Workspace visibility",
          "workspaceHide.hide": "Hide workspace",
          "workspaceHide.hideMany": "Hide {count} workspaces",
          "workspaceHide.show": "Unhide workspace",
          "workspaceHide.unhideAll": "Show all",
          "workspaceHide.manageHidden": "Manage hidden",
          "workspaceHide.manageHiddenEmpty": "No hidden workspaces in this group",
          "workspaceHide.empty": "No workspaces",
          "workspaceHide.sectionLabel": "Workspace visibility"
        }
      }
    };

    // ── src/schema.ts ─────────────────────────────────────────────────────

    const LIGHT_IDS = ["mist", "paper", "sage", "stock"];
    const DARK_IDS = ["soft", "midnight", "dusk", "stock"];
    /** `neutral` is the colourless option: it replaces the old chrome/tint switches. */
    const ACCENT_IDS = ["blue", "teal", "emerald", "amber", "plum", "neutral"];
    const INK_IDS = ["soft", "medium", "deep"];
    const LEADING_IDS = ["compact", "normal", "loose"];
    const REASONING_SCROLL_IDS = ["off", "compact", "medium", "tall"];
    const COMPOSER_HEIGHT_IDS = ["compact", "medium", "default", "tall"];
    /** The single source of truth for the plugin's seventeen settings. */
    const FIELD_OPTIONS = Object.freeze({
        light: LIGHT_IDS,
        dark: DARK_IDS,
        accent: ACCENT_IDS,
        ink: INK_IDS,
        leading: LEADING_IDS,
        reasoningScroll: REASONING_SCROLL_IDS,
        composerHeight: COMPOSER_HEIGHT_IDS,
        subagentModel: null,
        showModelProvider: null,
        stepAutoAccordion: null,
        showSystemPrompt: null,
        workspaceGroups: null,
        workspaceGroupsData: "string",
        sidebarDirectSettings: null,
        hideSidebarNewSession: null,
        hiddenSidebarPanels: "string",
        hideWorkspaces: null,
    });
    const DEFAULTS = Object.freeze({
        light: "mist",
        dark: "soft",
        accent: "blue",
        ink: "soft",
        leading: "normal",
        reasoningScroll: "medium",
        composerHeight: "default",
        subagentModel: true,
        showModelProvider: true,
        stepAutoAccordion: true,
        showSystemPrompt: true,
        workspaceGroups: true,
        workspaceGroupsData: "",
        sidebarDirectSettings: true,
        hideSidebarNewSession: true,
        hiddenSidebarPanels: "",
        hideWorkspaces: true,
    });
    /** Field names in schema order; reset and tests walk this list. */
    const FIELD_NAMES = Object.freeze(Object.keys(DEFAULTS));
    /** Unwrap a Schemastery `.volatile()` value; plain config values pass through. */
    function unwrap(value) {
        if (value !== null && typeof value === "object" && "get" in value) {
            const getter = value.get;
            if (typeof getter === "function")
                return getter();
        }
        return value;
    }
    /**
     * Map the pre-0.6 colour switches onto `accent: "neutral"`.
     *
     * `chrome: false` and `tint: "off"` both meant "no colour in the structure".
     * The mapping only applies when `accent` is absent, so an explicit choice is
     * never overridden. All other removed fields are ignored silently by
     * `readSettings` because they are no longer read.
     */
    function readLegacyAccent(raw) {
        if (raw === null || typeof raw !== "object")
            return null;
        const record = raw;
        if (unwrap(record.accent) !== undefined)
            return null;
        return unwrap(record.chrome) === false || unwrap(record.tint) === "off" ? "neutral" : null;
    }
    /** Normalize a comma-separated panel id list: trim, drop invalid/empty tokens, and deduplicate. */
    function normalizeHiddenSidebarPanels(raw) {
        if (typeof raw !== "string")
            return "";
        const seen = new Set();
        const result = [];
        for (const part of raw.split(",")) {
            const token = part.trim();
            if (token === "" || /\s/.test(token) || seen.has(token))
                continue;
            seen.add(token);
            result.push(token);
        }
        return result.join(",");
    }
    /**
     * Normalize the JSON blob that stores left-sidebar workspace groups.
     *
     * Accepts only `Array<{ id: string; name: string; color?: AccentId; workspaces: string[] }>`:
     * unknown shapes, empty input and malformed JSON all collapse to `""` (the
     * documented default). Group ids are unique, a workspace key may belong to at
     * most one group, an unknown `color` falls back to `blue`, and a group that
     * ends up empty is dropped. The serialized form is stable (fixed key order,
     * `color` always written) so repeated normalization is idempotent.
     */
    function normalizeWorkspaceGroupsData(raw) {
        if (typeof raw !== "string")
            return "";
        const text = raw.trim();
        if (text === "")
            return "";
        let parsed;
        try {
            parsed = JSON.parse(text);
        }
        catch {
            return "";
        }
        if (!Array.isArray(parsed))
            return "";
        const seenIds = new Set();
        const seenWorkspaces = new Set();
        const groups = [];
        for (const item of parsed) {
            if (item === null || typeof item !== "object" || Array.isArray(item))
                continue;
            const record = item;
            const id = typeof record.id === "string" ? record.id.trim() : "";
            if (id === "" || /\s/.test(id) || seenIds.has(id))
                continue;
            const name = typeof record.name === "string" ? record.name.trim() : "";
            const color = typeof record.color === "string" && ACCENT_IDS.includes(record.color)
                ? record.color
                : "blue";
            const workspaces = [];
            if (Array.isArray(record.workspaces)) {
                for (const entry of record.workspaces) {
                    const key = typeof entry === "string" ? entry.trim() : "";
                    if (key === "" || /\s/.test(key) || seenWorkspaces.has(key))
                        continue;
                    seenWorkspaces.add(key);
                    workspaces.push(key);
                }
            }
            if (workspaces.length === 0)
                continue;
            seenIds.add(id);
            const rawSlot = record.slot;
            const slot = typeof rawSlot === "number" && Number.isInteger(rawSlot) && rawSlot >= 0 ? rawSlot : undefined;
            const group = { id, name: name === "" ? id : name, color, workspaces };
            if (slot !== undefined)
                group.slot = slot;
            groups.push(group);
        }
        return groups.length === 0 ? "" : JSON.stringify(groups);
    }
    /**
     * Normalize any free-form settings field owned by the Client.
     *
     * The schema only says "string"; each field still has its own canonical shape,
     * so `readField` and the Client's write path share this single dispatch instead
     * of applying the comma-list normalization to the JSON-backed field.
     */
    function normalizeStringField(field, raw) {
        return field === "workspaceGroupsData" ? normalizeWorkspaceGroupsData(raw) : normalizeHiddenSidebarPanels(raw);
    }
    /** Read one field from a config snapshot, falling back to its default. */
    function readField(raw, field) {
        const source = raw !== null && typeof raw === "object" ? raw[field] : undefined;
        const value = unwrap(source);
        const allowed = FIELD_OPTIONS[field];
        if (allowed === null) {
            return (typeof value === "boolean" ? value : DEFAULTS[field]);
        }
        if (allowed === "string") {
            return (typeof value === "string" ? normalizeStringField(field, value) : DEFAULTS[field]);
        }
        return (allowed.includes(value) ? value : DEFAULTS[field]);
    }
    /** Resolve a complete, validated settings object from a config snapshot. */
    function readSettings(raw) {
        return {
            light: readField(raw, "light"),
            dark: readField(raw, "dark"),
            accent: readLegacyAccent(raw) ?? readField(raw, "accent"),
            ink: readField(raw, "ink"),
            leading: readField(raw, "leading"),
            reasoningScroll: readField(raw, "reasoningScroll"),
            composerHeight: readField(raw, "composerHeight"),
            subagentModel: readField(raw, "subagentModel"),
            showModelProvider: readField(raw, "showModelProvider"),
            stepAutoAccordion: readField(raw, "stepAutoAccordion"),
            showSystemPrompt: readField(raw, "showSystemPrompt"),
            workspaceGroups: readField(raw, "workspaceGroups"),
            workspaceGroupsData: readField(raw, "workspaceGroupsData"),
            sidebarDirectSettings: readField(raw, "sidebarDirectSettings"),
            hideSidebarNewSession: readField(raw, "hideSidebarNewSession"),
            hiddenSidebarPanels: readField(raw, "hiddenSidebarPanels"),
            hideWorkspaces: readField(raw, "hideWorkspaces"),
        };
    }
    /** True when every field still equals its default. */
    function isDefaultSettings(settings) {
        return FIELD_NAMES.every((field) => settings[field] === DEFAULTS[field]);
    }
    /** The fields whose current value differs from the default, in schema order. */
    function changedFields(settings) {
        return FIELD_NAMES.filter((field) => settings[field] !== DEFAULTS[field]);
    }
    /** Build the Host-side Schemastery schema; every field is `.volatile()`. */
    function createConfig(z) {
        const oneOf = (values) => z.union(values.map((value) => z.const(value)));
        const shape = {};
        for (const field of FIELD_NAMES) {
            const allowed = FIELD_OPTIONS[field];
            const base = allowed === null ? z.boolean() : allowed === "string" ? z.string() : oneOf(allowed);
            shape[field] = base.default(DEFAULTS[field]).volatile();
        }
        return z.object(shape);
    }

    // ── src/palettes.ts ───────────────────────────────────────────────────

    // ── Syntax highlighting ──────────────────────────────────────────────────────
    /**
     * `--shiki-*` variables for fenced code blocks.
     *
     * Shiki runs with the `css-variables` theme and emits spans such as
     * `style="color:var(--shiki-token-keyword)"`, so overriding these variables
     * repaints a block without re-highlighting it. The shipped palette was designed
     * for a white page; this one keeps the semantic hues but pulls saturation down
     * toward the native blue-gray family. Every colour clears 4.5:1 on every code
     * block surface used below.
     *
     * `--shiki-background` is a `var()` reference on purpose: the block's real
     * background is `--dsw-alias-markdown-code-block`, which differs per preset.
     * Pinning a literal paints a visible seam on every surface except the one the
     * literal was copied from.
     */
    const SYNTAX = {
        light: {
            "--shiki-foreground": "#23272C",
            "--shiki-background": "var(--dsw-alias-markdown-code-block)",
            "--shiki-token-constant": "#0F6674",
            "--shiki-token-string": "#2F6B3F",
            "--shiki-token-string-expression": "#2A6B57",
            "--shiki-token-comment": "#5D6570",
            "--shiki-token-keyword": "#2456C4",
            "--shiki-token-parameter": "#8A5A16",
            "--shiki-token-function": "#6D4AA5",
            "--shiki-token-punctuation": "#5B6067",
            "--shiki-token-link": "var(--dsw-alias-link)",
        },
        dark: {
            "--shiki-foreground": "#DDE1E7",
            "--shiki-background": "var(--dsw-alias-markdown-code-block)",
            "--shiki-token-constant": "#66C2CE",
            "--shiki-token-string": "#86CC8A",
            "--shiki-token-string-expression": "#7FD0AD",
            "--shiki-token-comment": "#8B939E",
            "--shiki-token-keyword": "#8FB3FF",
            "--shiki-token-parameter": "#DCAE72",
            "--shiki-token-function": "#C0A6EE",
            "--shiki-token-punctuation": "#A7ADB6",
            "--shiki-token-link": "var(--dsw-alias-link)",
        },
    };
    // ── Surfaces ────────────────────────────────────────────────────────────────
    /**
     * Light surfaces.
     *
     * `mist` (default) is the native blue-gray paper: a white-raised layer ladder
     * over a slightly cool base. `paper` is the warm alternative; its raised and
     * recessed surfaces are re-derived rather than only the base, because the
     * shipped code block is brighter than paper and code would otherwise appear to
     * float. The shipped link (`#4176E6`) and inline-code plate are both defects on
     * white (4.23:1 and 1.01:1), so every preset carries corrected values.
     */
    const LIGHT_PRESETS = {
        mist: {
            "--dsw-alias-bg-base": "#F4F6FA",
            "--dsw-specific-input-major": "#FFFFFF",
            "--dsw-alias-bg-layer-1": "#FFFFFF",
            "--dsw-alias-bg-layer-2": "#FFFFFF",
            "--dsw-alias-bg-layer-3": "#FFFFFF",
            "--dsw-alias-bg-overlay": "#ECF0F5",
            "--dsw-alias-bg-module-platform": "#EEF2F7",
            "--dsw-alias-bg-document-preview": "#ECF0F5",
            "--dsw-specific-sidebar-fill": "#F0F3F8",
            "--dsw-alias-link": "#2563EB",
            "--dsw-alias-markdown-code-block": "#EEF2F7",
            "--dsw-alias-markdown-code-segment-selected": "#FFFFFF",
            "--dsw-alias-markdown-code-segment-unselected": "#ECF0F5",
            "--dsw-alias-interactive-bg-hover-solid": "#ECF0F5",
            "--dsw-menu-surface-fill": "#f4f6fa94",
            "--dsw-alias-menu-group-header-fill": "#f4f6faf0",
        },
        paper: {
            "--dsw-alias-bg-base": "#F9F7F2",
            "--dsw-specific-input-major": "#FFFDF9",
            "--dsw-alias-bg-layer-1": "#FFFDF9",
            "--dsw-alias-bg-layer-2": "#FFFFFF",
            "--dsw-alias-bg-layer-3": "#FFFFFF",
            "--dsw-alias-bg-overlay": "#EFEBE2",
            "--dsw-alias-bg-module-platform": "#F1EDE4",
            "--dsw-alias-bg-document-preview": "#EAE5DA",
            "--dsw-specific-sidebar-fill": "#F2EEE5",
            "--dsw-alias-link": "#2F63CF",
            "--dsw-alias-markdown-code-block": "#F1EDE4",
            "--dsw-alias-markdown-code-segment-selected": "#FFFDF9",
            "--dsw-alias-markdown-code-segment-unselected": "#EFEBE2",
            "--dsw-alias-interactive-bg-hover-solid": "#EFEBE2",
            "--dsw-menu-surface-fill": "#f9f7f294",
            "--dsw-alias-menu-group-header-fill": "#f9f7f2f0",
        },
        sage: {
            "--dsw-alias-bg-base": "#F3F6F4",
            "--dsw-specific-input-major": "#FFFFFF",
            "--dsw-alias-bg-layer-1": "#FFFFFF",
            "--dsw-alias-bg-layer-2": "#FFFFFF",
            "--dsw-alias-bg-layer-3": "#FFFFFF",
            "--dsw-alias-bg-overlay": "#E9F0EB",
            "--dsw-alias-bg-module-platform": "#EBF0ED",
            "--dsw-alias-bg-document-preview": "#E7EEE9",
            "--dsw-specific-sidebar-fill": "#EFF4F0",
            "--dsw-alias-link": "#1F6B5A",
            "--dsw-alias-markdown-code-block": "#EBF0ED",
            "--dsw-alias-markdown-code-segment-selected": "#FFFFFF",
            "--dsw-alias-markdown-code-segment-unselected": "#E9F0EB",
            "--dsw-alias-interactive-bg-hover-solid": "#E9F0EB",
            "--dsw-menu-surface-fill": "#f3f6f494",
            "--dsw-alias-menu-group-header-fill": "#f3f6f4f0",
        },
    };
    /**
     * Dark surfaces.
     *
     * `soft` lifts the shipped base (`#151517`, L* 6.8) to `#1A1C21` and steps up
     * roughly L* 3 per layer. `midnight` is a deliberately blue night surface —
     * same luminance ladder, hue pushed toward the accent family — for readers who
     * want colour in dark mode without turning the page into a theme.
     */
    const DARK_PRESETS = {
        soft: {
            "--dsw-alias-bg-base": "#1A1D23",
            "--dsw-specific-input-major": "#23262D",
            "--dsw-alias-bg-layer-1": "#23262D",
            "--dsw-alias-bg-layer-2": "#282B33",
            "--dsw-alias-bg-layer-3": "#2E313A",
            "--dsw-alias-bg-module-platform": "#23262D",
            "--dsw-alias-bg-document-preview": "#1A1D23",
            "--dsw-specific-sidebar-fill": "#171A1F",
            "--dsw-alias-link": "#7AA6FF",
            "--dsw-alias-markdown-code-block": "#1F2228",
            "--dsw-alias-markdown-code-segment-selected": "#2A2D35",
            "--dsw-alias-markdown-code-segment-unselected": "#1F2228",
            "--dsw-alias-interactive-bg-hover-solid": "#262A31",
            "--dsw-menu-surface-fill": "#3c404773",
            "--dsw-alias-menu-group-header-fill": "#2c2f36f0",
        },
        midnight: {
            "--dsw-alias-bg-base": "#141923",
            "--dsw-specific-input-major": "#1B2130",
            "--dsw-alias-bg-layer-1": "#1B2130",
            "--dsw-alias-bg-layer-2": "#212839",
            "--dsw-alias-bg-layer-3": "#293044",
            "--dsw-alias-bg-module-platform": "#1B2130",
            "--dsw-alias-bg-document-preview": "#141923",
            "--dsw-specific-sidebar-fill": "#11151E",
            "--dsw-alias-link": "#8AB4FF",
            "--dsw-alias-markdown-code-block": "#181D29",
            "--dsw-alias-markdown-code-segment-selected": "#272E40",
            "--dsw-alias-markdown-code-segment-unselected": "#181D29",
            "--dsw-alias-interactive-bg-hover-solid": "#252C3D",
            "--dsw-menu-surface-fill": "#2b314090",
            "--dsw-alias-menu-group-header-fill": "#232936f0",
        },
        dusk: {
            "--dsw-alias-bg-base": "#1C1A19",
            "--dsw-specific-input-major": "#252220",
            "--dsw-alias-bg-layer-1": "#252220",
            "--dsw-alias-bg-layer-2": "#2E2A27",
            "--dsw-alias-bg-layer-3": "#36312D",
            "--dsw-alias-bg-module-platform": "#252220",
            "--dsw-alias-bg-document-preview": "#1C1A19",
            "--dsw-specific-sidebar-fill": "#191716",
            "--dsw-alias-link": "#9FB9E8",
            "--dsw-alias-markdown-code-block": "#211E1C",
            "--dsw-alias-markdown-code-segment-selected": "#2E2A27",
            "--dsw-alias-markdown-code-segment-unselected": "#211E1C",
            "--dsw-alias-interactive-bg-hover-solid": "#2B2825",
            "--dsw-menu-surface-fill": "#3c383473",
            "--dsw-alias-menu-group-header-fill": "#2c2926f0",
        },
    };
    /**
     * Shipped expressions for the tokens a preset repaints.
     *
     * `overrideTokens` needs a `{ light, dark }` pair per token, so a token that
     * only one side redefines needs the other side's shipped value to fill the
     * pair. Keeping the expressions (rather than resolved hex) means a future sheet
     * that re-points a static still flows into the untouched side. `stock` emits no
     * surface preset of its own, so both selectors emit nothing and the base theme
     * stays free to change — except for the link, which is corrected below.
     */
    const STOCK_LIGHT = {
        "--dsw-alias-bg-base": "var(--dsw-static-neutral-bluish-00)",
        "--dsw-specific-input-major": "var(--dsw-static-neutral-bluish-00)",
        "--dsw-alias-bg-layer-1": "var(--dsw-static-neutral-bluish-00)",
        "--dsw-alias-bg-layer-2": "var(--dsw-static-neutral-bluish-00)",
        "--dsw-alias-bg-layer-3": "var(--dsw-static-neutral-bluish-00)",
        "--dsw-alias-bg-overlay": "var(--dsw-static-neutral-bluish-150)",
        "--dsw-alias-bg-module-platform": "var(--dsw-static-neutral-bluish-60)",
        "--dsw-alias-bg-document-preview": "var(--dsw-static-neutral-bluish-100)",
        "--dsw-specific-sidebar-fill": "var(--dsw-static-neutral-bluish-50)",
        "--dsw-alias-link": "var(--dsw-static-deepseek-500)",
        "--dsw-alias-markdown-code-block": "var(--dsw-static-neutral-bluish-50)",
        "--dsw-alias-markdown-code-segment-selected": "var(--dsw-static-neutral-bluish-00)",
        "--dsw-alias-markdown-code-segment-unselected": "var(--dsw-static-neutral-bluish-75)",
        "--dsw-alias-interactive-bg-hover-solid": "var(--dsw-static-neutral-bluish-75)",
        "--dsw-menu-surface-fill": "#f8f9fa94",
        "--dsw-alias-menu-group-header-fill": "#f8f9faf0",
    };
    const STOCK_DARK = {
        "--dsw-alias-bg-base": "var(--dsw-static-neutral-bluish-950)",
        "--dsw-specific-input-major": "var(--dsw-static-neutral-bluish-875)",
        "--dsw-alias-bg-layer-1": "var(--dsw-static-neutral-bluish-875)",
        "--dsw-alias-bg-layer-2": "var(--dsw-static-neutral-bluish-850)",
        "--dsw-alias-bg-layer-3": "var(--dsw-static-neutral-bluish-800)",
        "--dsw-alias-bg-overlay": "var(--dsw-static-neutral-bluish-700)",
        "--dsw-alias-bg-module-platform": "var(--dsw-static-neutral-bluish-800)",
        "--dsw-alias-bg-document-preview": "var(--dsw-static-neutral-bluish-950)",
        "--dsw-specific-sidebar-fill": "var(--dsw-static-neutral-bluish-900)",
        "--dsw-alias-link": "var(--dsw-static-deepseek-400)",
        "--dsw-alias-markdown-code-block": "var(--dsw-static-neutral-bluish-900)",
        "--dsw-alias-markdown-code-segment-selected": "var(--dsw-static-neutral-bluish-800)",
        "--dsw-alias-markdown-code-segment-unselected": "var(--dsw-static-neutral-bluish-900)",
        "--dsw-alias-interactive-bg-hover-solid": "var(--dsw-static-neutral-bluish-800)",
        "--dsw-menu-surface-fill": "#43454a73",
        "--dsw-alias-menu-group-header-fill": "#303136f0",
    };
    /**
     * The shipped link is 4.23:1 on white, below the 4.5:1 body-text minimum, so
     * even the `stock` surface gets a corrected pair rather than inheriting it.
     */
    const STOCK_LINK_LIGHT = "#2F5FD0";
    const STOCK_LINK_DARK = "#8AB4FF";
    /** Resolved values of the shipped statics `stock` refers to (used by the tests). */
    const SHIPPED = Object.freeze({
        light: { page: "#FFFFFF", codeBlock: "#F9FAFB" },
        dark: { page: "#151517", codeBlock: "#1B1B1C" },
    });
    // ── Ink ─────────────────────────────────────────────────────────────────────
    /**
     * Body ink levels, independent of the surface. Five label tokens move together
     * so the hierarchy survives a level change: primary, primary-dimmed, secondary,
     * tertiary and caption. Even the softest caption clears 4.5:1 on every surface.
     */
    const INK_PRESETS = {
        soft: {
            light: ["#23272C", "#1B1F24", "#5B6067", "#626A75", "#6A717C"],
            dark: ["#DDE1E7", "#E9ECF1", "#A7ADB6", "#9AA1AC", "#8A929D"],
        },
        medium: {
            light: ["#1B1F24", "#151A1F", "#525A66", "#5A626E", "#646C78"],
            dark: ["#E9ECF1", "#F2F4F8", "#B6BCC4", "#A9B0BA", "#9CA4AF"],
        },
        deep: {
            light: ["#0F1115", "#0B0E12", "#4A5057", "#535B66", "#5D6672"],
            dark: ["#F9FAFB", "#FFFFFF", "#CFD3D6", "#C2C7CC", "#B6BCC3"],
        },
    };
    /** Token order the ink triples fill: primary, dimmed, secondary, tertiary, caption. */
    const INK_TOKENS = [
        "--dsw-alias-label-primary",
        "--dsw-alias-label-primary-dimmed",
        "--dsw-alias-label-secondary",
        "--dsw-alias-label-tertiary",
        "--dsw-alias-label-caption",
    ];
    /** Heading ink, always the full-strength end of the scale regardless of body ink. */
    const HEADING_INK_LIGHT = "#0F1115";
    const HEADING_INK_DARK = "#F9FAFB";
    /** Emphasised run ink; one step past the deepest body level. */
    const STRONG_INK_LIGHT = "#0B0E12";
    const STRONG_INK_DARK = "#FFFFFF";
    /**
     * Markdown leading, expressed the way the shipped sheet expresses it: a `font`
     * shorthand whose size tracks the user's content font size and whose
     * line-height adds the same delta, so the ratio survives a font-size change.
     */
    const LEADING = {
        compact: "calc(21px + var(--dsh-content-font-delta))",
        normal: "calc(24px + var(--dsh-content-font-delta))",
        loose: "calc(28px + var(--dsh-content-font-delta))",
    };
    const ACCENTS = {
        blue: {
            light: {
                accent: "#4176E6",
                inlineInk: "#2F4A63",
                inlineBorder: "#D3DAE2",
                wash: "#F0F4FD",
                bubble: "#F0F4FD",
                bubbleHighlight: "#E5EDFB",
            },
            dark: {
                accent: "#7AA6FF",
                inlineInk: "#A9C7FF",
                inlineBorder: "#3A404C",
                wash: "#1E2635",
                bubble: "#1E2635",
                bubbleHighlight: "#232D40",
            },
        },
        teal: {
            light: {
                accent: "#146F76",
                inlineInk: "#1D5B60",
                inlineBorder: "#C6DDDF",
                wash: "#EDF5F4",
                bubble: "#EDF5F4",
                bubbleHighlight: "#E1EFED",
            },
            dark: {
                accent: "#5FC7C0",
                inlineInk: "#9BE0DB",
                inlineBorder: "#2F4446",
                wash: "#1B2A2C",
                bubble: "#1B2A2C",
                bubbleHighlight: "#203336",
            },
        },
        emerald: {
            light: {
                accent: "#2F6F4E",
                inlineInk: "#24583E",
                inlineBorder: "#CBE0D3",
                wash: "#EDF5F0",
                bubble: "#EDF5F0",
                bubbleHighlight: "#E1EFE7",
            },
            dark: {
                accent: "#72C290",
                inlineInk: "#A7E3BB",
                inlineBorder: "#2E4537",
                wash: "#1C2B22",
                bubble: "#1C2B22",
                bubbleHighlight: "#213328",
            },
        },
        amber: {
            light: {
                accent: "#9A5B0A",
                inlineInk: "#6E4512",
                inlineBorder: "#E2D2B9",
                wash: "#FAF4EA",
                bubble: "#FAF4EA",
                bubbleHighlight: "#F5EBD9",
            },
            dark: {
                accent: "#D9A45F",
                inlineInk: "#EFC98F",
                inlineBorder: "#4A3A28",
                wash: "#2B2319",
                bubble: "#2B2319",
                bubbleHighlight: "#33291D",
            },
        },
        plum: {
            light: {
                accent: "#6E4FA8",
                inlineInk: "#4E3A7A",
                inlineBorder: "#D8CCE8",
                wash: "#F4F0FA",
                bubble: "#F4F0FA",
                bubbleHighlight: "#EAE2F5",
            },
            dark: {
                accent: "#B9A0E8",
                inlineInk: "#D5C2F5",
                inlineBorder: "#403652",
                wash: "#251F31",
                bubble: "#251F31",
                bubbleHighlight: "#2C253A",
            },
        },
        neutral: {
            light: {
                accent: "#6B7280",
                inlineInk: "#3F444B",
                inlineBorder: "#D5D8DD",
                wash: "#F3F4F6",
                bubble: "#F2F3F5",
                bubbleHighlight: "#E8EAED",
            },
            dark: {
                accent: "#9AA1AC",
                inlineInk: "#C4CBD5",
                inlineBorder: "#3F444C",
                wash: "#22252A",
                bubble: "#23262B",
                bubbleHighlight: "#2A2E34",
            },
        },
    };
    /** The 8px dot colours for the accent options (mid-luminance, both themes). */
    const ACCENT_SWATCHES = Object.freeze({
        blue: "#4F7FE0",
        teal: "#2A8F92",
        emerald: "#3E8B64",
        amber: "#B06B1E",
        plum: "#7E5BAE",
        neutral: "#7C828C",
    });
    /** Base tones for the light-surface swatch dots. */
    const LIGHT_SWATCHES = Object.freeze({
        mist: "#F4F6FA",
        paper: "#F9F7F2",
        sage: "#F3F6F4",
        stock: "#FFFFFF",
    });
    /** Base tones for the dark-surface swatch dots. */
    const DARK_SWATCHES = Object.freeze({
        soft: "#1A1D23",
        midnight: "#141923",
        dusk: "#1C1A19",
        stock: "#151517",
    });
    // ── Chrome ──────────────────────────────────────────────────────────────────
    /**
     * Everything that is neither body text nor a heading, per surface.
     *
     * A divider is punctuation between blocks (around 1.5–2:1); the accent is the
     * page's scaffolding and must stay on WCAG 1.4.11's 3:1 floor, because it marks
     * the only non-text structure the sheet still draws.
     *
     * Inline-code plates and code-block banners track the surface's temperature:
     * a warm sand plate on the cool mist page reads as a stain. The two dark
     * surfaces get their own plates for the same reason.
     */
    const CHROME = {
        light: {
            mist: {
                "--dsw-alias-markdown-inline-code": "#EDF1F6",
                "--dsw-alias-markdown-code-block-banner": "#E9EEF4",
                "--dsw-alias-markdown-citation": "#EDF1F6",
                "--dsw-alias-markdown-tag": "#E7EDF4",
                "--dsw-alias-markdown-placeholder": "#E9EEF4",
                "--dsh-ui-mod-divider": "#C1C7D0",
                "--dsh-ui-mod-quote-ink": "#4A525D",
                "--dsh-ui-mod-banner-ink": "#46525E",
                "--dsh-ui-mod-stripe": "#ECF0F5",
            },
            paper: {
                "--dsw-alias-markdown-inline-code": "#F1EDE4",
                "--dsw-alias-markdown-code-block-banner": "#EAE5DA",
                "--dsw-alias-markdown-citation": "#F1EDE4",
                "--dsw-alias-markdown-tag": "#ECE6DA",
                "--dsw-alias-markdown-placeholder": "#EDE8DD",
                "--dsh-ui-mod-divider": "#C6C1B6",
                "--dsh-ui-mod-quote-ink": "#4C4A44",
                "--dsh-ui-mod-banner-ink": "#554C40",
                "--dsh-ui-mod-stripe": "#F2EEE5",
            },
            sage: {
                "--dsw-alias-markdown-inline-code": "#EBF0ED",
                "--dsw-alias-markdown-code-block-banner": "#E5EDE7",
                "--dsw-alias-markdown-citation": "#EBF0ED",
                "--dsw-alias-markdown-tag": "#E6EEE9",
                "--dsw-alias-markdown-placeholder": "#E7EFEA",
                "--dsh-ui-mod-divider": "#C0CCC4",
                "--dsh-ui-mod-quote-ink": "#46514A",
                "--dsh-ui-mod-banner-ink": "#45574C",
                "--dsh-ui-mod-stripe": "#EAF0EC",
            },
            stock: {
                "--dsw-alias-markdown-inline-code": "#F2F0EB",
                "--dsw-alias-markdown-code-block-banner": "#F4F2ED",
                "--dsw-alias-markdown-citation": "#F4F2ED",
                "--dsw-alias-markdown-tag": "#F3F1EC",
                "--dsw-alias-markdown-placeholder": "#F4F2ED",
                "--dsh-ui-mod-divider": "#C3C9D2",
                "--dsh-ui-mod-quote-ink": "#4A525D",
                "--dsh-ui-mod-banner-ink": "#46525E",
                "--dsh-ui-mod-stripe": "#F7F7F5",
            },
        },
        dark: {
            soft: {
                "--dsw-alias-markdown-inline-code": "#272A32",
                "--dsw-alias-markdown-code-block-banner": "#262A31",
                "--dsw-alias-markdown-citation": "#262A32",
                "--dsw-alias-markdown-tag": "#2A2E36",
                "--dsw-alias-markdown-placeholder": "#242830",
                "--dsh-ui-mod-divider": "#4A505A",
                "--dsh-ui-mod-quote-ink": "#B0B8C2",
                "--dsh-ui-mod-banner-ink": "#C4CBD5",
                "--dsh-ui-mod-stripe": "#202329",
            },
            midnight: {
                "--dsw-alias-markdown-inline-code": "#202634",
                "--dsw-alias-markdown-code-block-banner": "#232A38",
                "--dsw-alias-markdown-citation": "#232A38",
                "--dsw-alias-markdown-tag": "#272E3E",
                "--dsw-alias-markdown-placeholder": "#1E2431",
                "--dsh-ui-mod-divider": "#454F60",
                "--dsh-ui-mod-quote-ink": "#B4BDCA",
                "--dsh-ui-mod-banner-ink": "#C8D0DB",
                "--dsh-ui-mod-stripe": "#1A1F2A",
            },
            dusk: {
                "--dsw-alias-markdown-inline-code": "#282422",
                "--dsw-alias-markdown-code-block-banner": "#2B2724",
                "--dsw-alias-markdown-citation": "#2B2724",
                "--dsw-alias-markdown-tag": "#302B27",
                "--dsw-alias-markdown-placeholder": "#242120",
                "--dsh-ui-mod-divider": "#4F4842",
                "--dsh-ui-mod-quote-ink": "#C2BAB2",
                "--dsh-ui-mod-banner-ink": "#D2C9C0",
                "--dsh-ui-mod-stripe": "#221F1D",
            },
            stock: {
                "--dsw-alias-markdown-inline-code": "#262626",
                "--dsw-alias-markdown-code-block-banner": "#242424",
                "--dsw-alias-markdown-citation": "#242424",
                "--dsw-alias-markdown-tag": "#292929",
                "--dsw-alias-markdown-placeholder": "#222222",
                "--dsh-ui-mod-divider": "#4A505A",
                "--dsh-ui-mod-quote-ink": "#B0B8C2",
                "--dsh-ui-mod-banner-ink": "#C4CBD5",
                "--dsh-ui-mod-stripe": "#1C1C1E",
            },
        },
    };
    // ── Token map ───────────────────────────────────────────────────────────────
    /**
     * Fold every selection into the `{ light, dark }` pair map
     * `theme.overrideTokens()` requires.
     *
     * Order matters for readability and for intent: surface first, then the ink
     * triple, then accent, syntax and finally chrome. A later write
     * wins, so ink always overrides a surface preset that happens to mention a label
     * token (none do today), and chrome plates always win over the surface's
     * markdown plate because chrome is the owner of that token.
     */
    function buildTokenMap(settings) {
        const tokens = {};
        const put = (name, light, dark) => {
            const lightValue = light ?? STOCK_LIGHT[name] ?? STOCK_DARK[name];
            const darkValue = dark ?? STOCK_DARK[name] ?? STOCK_LIGHT[name];
            if (lightValue === undefined || darkValue === undefined)
                return;
            tokens[name] = { light: lightValue, dark: darkValue };
        };
        const lightPreset = LIGHT_PRESETS[settings.light] ?? {};
        const darkPreset = DARK_PRESETS[settings.dark] ?? {};
        for (const name of new Set([...Object.keys(lightPreset), ...Object.keys(darkPreset)])) {
            put(name, lightPreset[name], darkPreset[name]);
        }
        // The input card must float even for `stock`: publish it explicitly so the
        // token exists when neither preset emits surface keys.
        put("--dsw-specific-input-major", lightPreset["--dsw-specific-input-major"], darkPreset["--dsw-specific-input-major"]);
        // The link is always published: `stock` must not fall back to the shipped
        // link, which measures 4.23:1 on white.
        put("--dsw-alias-link", settings.light === "stock" ? STOCK_LINK_LIGHT : lightPreset["--dsw-alias-link"], settings.dark === "stock" ? STOCK_LINK_DARK : darkPreset["--dsw-alias-link"]);
        const ink = INK_PRESETS[settings.ink] ?? INK_PRESETS.soft;
        INK_TOKENS.forEach((name, index) => {
            const lightValue = ink.light[index];
            const darkValue = ink.dark[index];
            if (lightValue !== undefined && darkValue !== undefined)
                put(name, lightValue, darkValue);
        });
        const accent = ACCENTS[settings.accent] ?? ACCENTS.blue;
        put("--dsh-ui-mod-accent", accent.light.accent, accent.dark.accent);
        put("--dsh-ui-mod-inline-ink", accent.light.inlineInk, accent.dark.inlineInk);
        put("--dsh-ui-mod-inline-border", accent.light.inlineBorder, accent.dark.inlineBorder);
        put("--dsh-ui-mod-accent-wash", accent.light.wash, accent.dark.wash);
        put("--dsw-specific-bubble", accent.light.bubble, accent.dark.bubble);
        put("--dsw-specific-bubble-highlight", accent.light.bubbleHighlight, accent.dark.bubbleHighlight);
        // Every accent is published for the left-sidebar group rail, independent of
        // the selected accent: a group keeps its own colour while the page accent
        // changes. `-wash` is the low-alpha plate the card and hover states use.
        for (const id of ACCENT_IDS) {
            const table = ACCENTS[id];
            put(`--dsh-ui-mod-workspace-group-${id}`, table.light.accent, table.dark.accent);
            put(`--dsh-ui-mod-workspace-group-${id}-wash`, table.light.wash, table.dark.wash);
        }
        // `--shiki-*` variables are not DSH tokens, but they travel through the same
        // layer: the presenter writes them onto <body>, where shiki's inline lookups
        // resolve, and unloading the plugin removes them with everything else.
        for (const [name, light] of Object.entries(SYNTAX.light))
            put(name, light, SYNTAX.dark[name]);
        // Chrome plates follow the surface; the accent-derived values are already in.
        const chrome = CHROME.light[settings.light] ?? CHROME.light.mist;
        const darkChrome = CHROME.dark[settings.dark] ?? CHROME.dark.soft;
        for (const [name, light] of Object.entries(chrome))
            put(name, light, darkChrome[name]);
        const leading = LEADING[settings.leading] ?? LEADING.normal;
        const shorthand = (size) => `${size} / ${leading} var(--dsw-font-family)`;
        put("--dsw-font-markdown-base", shorthand("var(--dsh-content-font-size,14px)"), shorthand("var(--dsh-content-font-size,14px)"));
        put("--dsw-font-markdown-base-strong", `600 ${shorthand("var(--dsh-content-font-size,14px)")}`, `600 ${shorthand("var(--dsh-content-font-size,14px)")}`);
        return tokens;
    }

    // ── src/styles.ts ─────────────────────────────────────────────────────

    /**
     * The two stylesheets this plugin owns.
     *
     * `buildSurfaceCss()` is the half that cannot be expressed as tokens: the
     * shipped Markdown sheet hardcodes `strong { font-weight: 600 }`, headings
     * inherit the body ink token, and stripes/borders/`::marker` have no token at
     * all. Those rules are scoped to the Markdown container and switched by
     * `<html data-ui-mod-*>` attributes, so disabling the plugin simply removes them
     * and the shipped look returns.
     *
     * `buildUiCss()` styles only the Settings entries. It uses the host's
     * `--dsw-alias-*`, `--dsw-radius-*` and `--dsw-font-family` design tokens, so
     * the rows match DSH's own preference rows in both themes.
     */
    /** `<html>` attributes that switch the rule-driven layers on. */
    const ATTR = Object.freeze({
        reasoningScroll: "data-ui-mod-reasoning-scroll",
        composerHeight: "data-ui-mod-composer-height",
        workspaceGroups: "data-ui-mod-workspace-groups",
        hideNewSession: "data-ui-mod-hide-new-session",
        hiddenPanel: "data-ui-mod-hidden-panel",
        hiddenWorkspace: "data-ui-mod-hidden-workspace",
        hiddenWorkspaceCluster: "data-ui-mod-workspace-hide-cluster",
    });
    /** Markdown containers this plugin may style: the real transcript and the preview. */
    const SCOPE = ':is([class*="_markdown_"], [data-markdown-variant], .ui-mod-previewBody)';
    /** The expanded reasoning body the official UI renders. */
    const REASONING_BODY = '[data-variant="think"][data-expanded] [data-slot="conversation.chat.reasoning.body"]';
    /** The official container for the whole tool-call step group. */
    const PROCESS_GROUP_BODY = "[data-step-process-body]";
    /** The official composer seat, where `--dsh-composer-text-max-height` lives. */
    const COMPOSER_SEAT = "[data-composer-seat]";
    /** The class names the Settings components render. */
    const CLASS = Object.freeze({
        page: "ui-mod-page",
        head: "ui-mod-head",
        lead: "ui-mod-lead",
        reset: "ui-mod-reset",
        section: "ui-mod-section",
        sectionTitle: "ui-mod-sectionTitle",
        group: "ui-mod-group",
        groupText: "ui-mod-groupText",
        title: "ui-mod-title",
        desc: "ui-mod-desc",
        control: "ui-mod-control",
        seg: "ui-mod-seg",
        segBtn: "ui-mod-segBtn",
        segBtnOn: "ui-mod-segBtnOn",
        segMark: "ui-mod-segMark",
        dot: "ui-mod-dot",
        switch: "ui-mod-switch",
        switchOn: "ui-mod-switchOn",
        switchTrack: "ui-mod-switchTrack",
        switchKnob: "ui-mod-switchKnob",
        switchText: "ui-mod-switchText",
        notice: "ui-mod-notice",
        hoverModel: "ui-mod-hoverModel",
        hoverModelLabel: "ui-mod-hoverModelLabel",
        hoverModelValue: "ui-mod-hoverModelValue",
        modelLabel: "ui-mod-model-label",
        modelProvider: "ui-mod-model-provider",
        modelSep: "ui-mod-model-sep",
        modelName: "ui-mod-model-name",
        modelBadge: "ui-mod-model-badge",
        modelMenu: "ui-mod-model-menu",
        modelMenuName: "ui-mod-model-menu-name",
        modelMenuProvider: "ui-mod-model-menu-provider",
        preview: "ui-mod-preview",
        previewLabel: "ui-mod-previewLabel",
        previewBody: "ui-mod-previewBody",
        previewLink: "ui-mod-previewLink",
        directSettings: "ui-mod-direct-settings",
        directSettingsIcon: "ui-mod-direct-settings-icon",
        directSettingsLabel: "ui-mod-direct-settings-label",
    });
    /** Class names for the right-sidebar Settings panel. */
    const SB_CLASS = Object.freeze({
        root: "ui-mod-sidebar-root",
        nav: "ui-mod-sidebar-nav",
        navBtn: "ui-mod-sidebar-navBtn",
        navBtnOn: "ui-mod-sidebar-navBtnOn",
        body: "ui-mod-sidebar-body",
        empty: "ui-mod-sidebar-empty",
    });
    /** Class names for the left-sidebar workspace group controller. */
    const WG_CLASS = Object.freeze({
        header: "ui-mod-workspace-group-header",
        arrow: "ui-mod-workspace-group-arrow",
        loader: "ui-mod-workspace-group-loader",
        name: "ui-mod-workspace-group-name",
        count: "ui-mod-workspace-group-count",
        actions: "ui-mod-workspace-group-actions",
        iconBtn: "ui-mod-workspace-group-iconBtn",
        panel: "ui-mod-workspace-group-panel",
        menu: "ui-mod-workspace-group-menu",
        card: "ui-mod-workspace-group-card",
        cardHeader: "ui-mod-workspace-group-cardHeader",
        cardTitle: "ui-mod-workspace-group-cardTitle",
        cardDeleteBtn: "ui-mod-workspace-group-cardDeleteBtn",
        dots: "ui-mod-workspace-group-dots",
        dotBtn: "ui-mod-workspace-group-dotBtn",
        dot: "ui-mod-workspace-group-dot",
        label: "ui-mod-workspace-group-label",
        item: "ui-mod-workspace-group-item",
        itemIcon: "ui-mod-workspace-group-itemIcon",
        itemDot: "ui-mod-workspace-group-itemDot",
        itemName: "ui-mod-workspace-group-itemName",
        separator: "ui-mod-workspace-group-separator",
        primary: "ui-mod-workspace-group-primary",
        actionsRow: "ui-mod-workspace-group-panelActions",
        input: "ui-mod-workspace-group-input",
        cancelBtn: "ui-mod-workspace-group-cancelBtn",
        doneBtn: "ui-mod-workspace-group-doneBtn",
    });
    /** Class names for the workspace visibility manager's toolbar button and menu. */
    const WH_CLASS = Object.freeze({
        button: "ui-mod-workspace-hide-button",
        rowButton: "ui-mod-workspace-hide-rowButton",
        list: "ui-mod-workspace-hide-list",
        check: "ui-mod-workspace-hide-check",
    });
    /** Class names for the initial System prompt disclosure row. */
    const SP_CLASS = Object.freeze({
        root: "ui-mod-system-prompt",
        toggle: "ui-mod-system-prompt-toggle",
        leading: "ui-mod-system-prompt-leading",
        iconIdle: "ui-mod-system-prompt-iconIdle",
        chevronHover: "ui-mod-system-prompt-chevronHover",
        title: "ui-mod-system-prompt-title",
        sep: "ui-mod-system-prompt-sep",
        chars: "ui-mod-system-prompt-chars",
        collapse: "ui-mod-system-prompt-collapse",
        collapseInner: "ui-mod-system-prompt-collapseInner",
        body: "ui-mod-system-prompt-body",
        bar: "ui-mod-system-prompt-bar",
        copy: "ui-mod-system-prompt-copy",
        pre: "ui-mod-system-prompt-pre",
    });
    /** One CSS rule block, indented for a readable generated stylesheet. */
    const rule = (selector, body) => `${selector} {\n${body}\n}`;
    /**
     * The rule-driven half of the plugin: Markdown hierarchy, emphasis, heading
     * ink, structural colour, zebra stripes, borderless code cards, reasoning-chain
     * scroll and composer height.
     */
    function buildSurfaceCss() {
        const blocks = [];
        // Ink and fold-motion variables, keyed off the colour scheme on <body>.
        blocks.push(rule(":root", [
            `  --dsh-ui-mod-heading-ink: ${HEADING_INK_LIGHT};`,
            `  --dsh-ui-mod-strong-ink: ${STRONG_INK_LIGHT};`,
            "  --dsh-ui-mod-fold-duration: 180ms;",
            "  --dsh-ui-mod-fold-ease: cubic-bezier(0.2, 0, 0, 1);",
        ].join("\n")), rule("body[data-ds-dark-theme]", `  --dsh-ui-mod-heading-ink: ${HEADING_INK_DARK};\n  --dsh-ui-mod-strong-ink: ${STRONG_INK_DARK};`));
        // ── Typography and emphasis (always on) ─────────────────────────────────
        blocks.push(rule(`${SCOPE} :is(h1,h2,h3,h4,h5,h6)`, "  color: var(--dsh-ui-mod-heading-ink);"), 
        // CJK Regular→Bold is roughly one device pixel at 14px; the darker ink is
        // the second channel that keeps emphasis visible when the face lacks 700.
        rule(`${SCOPE} strong,\n${SCOPE} b`, "  font-weight: 700;\n  color: var(--dsh-ui-mod-strong-ink);"), rule(`${SCOPE} :is(h1,h2,h3,h4,h5,h6) :is(strong,b)`, "  font-weight: inherit;\n  color: inherit;"), rule(`${SCOPE} :is(h1,h2,h3)`, "  margin: 28px 0 12px;\n  line-height: 1.3;\n  scroll-margin-top: 20px;"), rule(`${SCOPE} :is(h4,h5,h6)`, "  margin: 18px 0 8px;\n  line-height: 1.35;\n  scroll-margin-top: 20px;"), rule(`${SCOPE} blockquote`, [
            "  margin: 12px 0 0;",
            "  padding: 8px 12px;",
            "  border-left-color: var(--dsh-ui-mod-accent);",
            "  border-radius: var(--dsw-radius-xs);",
            "  color: var(--dsh-ui-mod-quote-ink);",
            "  background: var(--dsh-ui-mod-accent-wash);",
        ].join("\n")), rule(`${SCOPE} table th`, "  background: var(--dsw-alias-bg-module-platform);\n  border-bottom-color: var(--dsh-ui-mod-accent);"), rule(`${SCOPE} [data-code-block-banner]`, "  background: var(--dsw-alias-markdown-code-block-banner);\n  border-bottom: .5px solid var(--dsh-ui-mod-divider);"));
        // ── Structural colour (always on; neutral accent turns it grey) ─────────
        blocks.push(rule(`${SCOPE} :not(pre) > code`, "  color: var(--dsh-ui-mod-inline-ink);\n  border: 1px solid var(--dsh-ui-mod-inline-border);"), rule(`${SCOPE} li::marker`, "  color: var(--dsh-ui-mod-accent);"), rule(`${SCOPE} hr`, "  background: var(--dsh-ui-mod-divider);"), rule(`${SCOPE} table td`, "  border-bottom-color: var(--dsh-ui-mod-divider);"), rule(`${SCOPE} [data-code-block-banner],\n${SCOPE} [data-code-block-banner] :is(span,div)`, "  color: var(--dsh-ui-mod-banner-ink);"));
        // ── Built-in reading defaults (no scattered switches) ──────────────────
        // The code card is deliberately absent here: the shipped stylesheet already
        // owns its plate, radius and (absent) outline, so the plugin adds nothing.
        blocks.push(rule(`${SCOPE} table tbody tr:nth-child(even)`, "  background: var(--dsh-ui-mod-stripe);"));
        // ── Reasoning chain scroll ─────────────────────────────────────────────
        // The official scrollbar.css owns the `::-webkit-scrollbar*` skin and keys
        // it off custom properties. Never declare `scrollbar-width`/`scrollbar-color`
        // here: Chromium drops the whole WebKit skin on that element. The inner
        // reasoning body gets a lighter 4px bar; the outer step group a steadier 6px
        // one, so the two remain visually distinct.
        const REASONING_LEVELS = ["compact", "medium", "tall"];
        const REASONING_HEIGHT = { compact: 240, medium: 360, tall: 520 };
        blocks.push(rule(`html:is(${REASONING_LEVELS.map((level) => `[${ATTR.reasoningScroll}="${level}"]`).join(", ")}) ${REASONING_BODY}`, [
            "  overflow-y: auto;",
            "  overscroll-behavior-y: auto;",
            "  padding-right: 8px;",
            "  --dsh-scrollbar-width: 4px;",
            "  --dsh-scrollbar-thumb-border: 0px;",
            "  --dsh-scrollbar-track-margin: 4px;",
            "  --dsh-scrollbar-thumb: color-mix(in srgb, var(--dsh-ui-mod-accent) 28%, var(--dsw-alias-scrollbar-bg-l2));",
            "  --dsh-scrollbar-thumb-hover: color-mix(in srgb, var(--dsh-ui-mod-accent) 55%, var(--dsw-alias-scrollbar-hover-l2));",
        ].join("\n")));
        for (const level of REASONING_LEVELS) {
            blocks.push(rule(`html[${ATTR.reasoningScroll}="${level}"] ${REASONING_BODY}`, `  max-height: ${REASONING_HEIGHT[level]}px;`));
        }
        // The outer step group scrolls on its own; keep its bar clear of the inner
        // one with a small padding gap.
        blocks.push(rule(PROCESS_GROUP_BODY, [
            "  --dsh-scrollbar-width: 6px;",
            "  --dsh-scrollbar-thumb-border: 1px;",
            "  --dsh-scrollbar-track-margin: 6px;",
            "  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);",
            "  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);",
            "  padding-right: 4px;",
        ].join("\n")));
        // ── Composer height ────────────────────────────────────────────────────
        // The official maximum is declared on the composer seat itself, not on
        // <body>, so it must be overridden at higher specificity. `default` emits
        // nothing and keeps the official 336px (14 lines × 24px).
        const COMPOSER_HEIGHT = { compact: 144, medium: 240, tall: 480 };
        for (const [level, height] of Object.entries(COMPOSER_HEIGHT)) {
            blocks.push(rule(`html[${ATTR.composerHeight}="${level}"] ${COMPOSER_SEAT}`, `  --dsh-composer-text-max-height: ${height}px;`));
        }
        // ── Left-sidebar cleanup ──────────────────────────────────────────────────
        blocks.push(rule(`html[${ATTR.hideNewSession}="on"] [data-slot="sidebar"] div:has(> [data-slot="sidebar.session.action"])`, "  display: none !important;"), rule(`[${ATTR.hiddenPanel}="true"]`, "  display: none !important;"));
        // ── Hidden workspaces (left sidebar) ───────────────────────────────────────
        // Pure visual removal: the official row, its sessions and every observable
        // remain in the React tree. Only the top-level segment is collapsed.
        blocks.push(rule(`[${ATTR.hiddenWorkspace}="true"]`, "  display: none !important;"), 
        // The official `.headerActions` cluster is capped at 60px: two 28px
        // buttons plus their 4px gap already fill it, so a third button would have
        // zero visible width. Widen our marked cluster only while the official
        // `headerActionsHidden` state is absent; its collapse to 0 must still win.
        rule(`[${ATTR.hiddenWorkspaceCluster}]:not([class*="headerActionsHidden"])`, "  max-width: 96px;"), 
        // The official toolbar button uses a hashed class; this is the fallback
        // with the same 28px geometry and token-driven hover/focus affordance.
        rule(`.${WH_CLASS.button}`, [
            "  appearance: none;",
            "  flex: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  width: 28px;",
            "  height: 28px;",
            "  padding: 0;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-sm);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-secondary);",
            "  cursor: pointer;",
        ].join("\n")), rule(`.${WH_CLASS.button} > svg`, "  display: block;\n  width: 16px;\n  height: 16px;"), 
        // Inline row action, geometrically identical to the official 24px row
        // icon button (negative margin keeps the 16px layout footprint).
        rule(`.${WH_CLASS.rowButton}`, [
            "  appearance: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  width: 24px;",
            "  height: 24px;",
            "  margin: -4px;",
            "  padding: 0;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-xs);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  cursor: pointer;",
        ].join("\n")), rule(`.${WH_CLASS.rowButton} > svg`, "  display: block;"), rule(`.${WH_CLASS.rowButton}:hover`, "  color: var(--dsw-alias-label-primary);"), rule(`.${WH_CLASS.rowButton}:focus-visible`, "  outline: 1.5px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -1px;"), rule(`.${WH_CLASS.button}:hover`, "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);"), rule(`.${WH_CLASS.button}:focus-visible`, "  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));\n  outline-offset: -2px;"), rule(`.${WH_CLASS.list}`, [
            "  max-height: 260px;",
            "  overflow-y: auto;",
            "  --dsh-scrollbar-width: 6px;",
            "  --dsh-scrollbar-thumb-border: 1px;",
            "  --dsh-scrollbar-track-margin: 4px;",
            "  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);",
            "  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);",
        ].join("\n")), rule(`.${WH_CLASS.check}`, [
            "  flex: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  width: 14px;",
            "  height: 14px;",
            "  margin-inline-start: auto;",
            "  color: var(--dsw-alias-label-primary);",
            "  font-size: 14px;",
            "  line-height: 20px;",
            "  text-align: center;",
        ].join("\n")));
        // ── Workspace groups (left sidebar) ───────────────────────────────────────
        // Grouping is purely visual: the controller only sets `data-ui-mod-workspace-group-*`
        // markers and inline `order`, so this stylesheet owns the whole look. The
        // tree becomes a flex column so `order` can reorder the official group
        // sections without wrapping or reparenting a single React node.
        //
        // Hierarchy is carried by a 2.5px colour rail on the leading edge plus
        // vertical rhythm — never by an indent, so a narrow sidebar keeps its width.
        const wsgScope = `html[${ATTR.workspaceGroups}="on"]`;
        const wsgTree = `${wsgScope} [role="tree"][data-ui-mod-workspace-group-tree="true"]`;
        const wsgHeader = `${wsgTree} > [data-ui-mod-workspace-group-header]`;
        /** The hand-drawn ring only draws while the native loader is unavailable. */
        const wsgCssRing = `${wsgTree}:not([data-ui-mod-workspace-group-native-loader="true"])`;
        const wsgRail = `${wsgTree} > [data-ui-mod-workspace-group-rail]`;
        /** Any workspace row inside the tree, relative to the selected section. */
        const wsgRowDesc = `[data-row-key^="workspace:"]`;
        // The ongoing loader mirrors the official `StateDot` (`OngoingLoader`): one
        // faint full ring as the track, plus a single bright arc turning once per
        // 1.5s. Both layers are pseudo-elements on the slot the official row already
        // owns, so a collapsed group header and a collapsed workdir row spin exactly
        // like a running session row instead of inventing a second look.
        const SPIN_EDGE = "14px";
        // The official border is `edge / 12` (1.1667px), but a masked gradient ring
        // rasterises heavier than a border at the same nominal width; 1.05px measures
        // the same effective stroke as the official arc at 2x.
        const SPIN_STROKE = "1.05px";
        // The official loader insets its ring by `edge / 16` inside the 14px seat,
        // so the painted circle is 12.25px wide, not 14px.
        const SPIN_RING = `calc(${SPIN_EDGE} - 2 * calc(${SPIN_EDGE} / 16))`;
        const loaderRules = (target) => [
            rule(`${target}::before`, [
                "  content: \"\";",
                "  position: absolute;",
                "  inset: 0;",
                "  margin: auto;",
                "  box-sizing: border-box;",
                `  width: ${SPIN_RING};`,
                `  height: ${SPIN_RING};`,
                "  border-radius: 999px;",
                "  color: var(--dsw-alias-label-tertiary);",
                `  border: ${SPIN_STROKE} solid currentColor;`,
                "  opacity: 0.25;",
                "  pointer-events: none;",
            ].join("\n")),
            rule(`${target}::after`, [
                "  content: \"\";",
                "  position: absolute;",
                "  inset: 0;",
                "  margin: auto;",
                "  box-sizing: border-box;",
                `  width: ${SPIN_RING};`,
                `  height: ${SPIN_RING};`,
                "  border-radius: 999px;",
                "  color: var(--dsw-alias-label-tertiary);",
                "  background: conic-gradient(transparent 0deg 236deg, currentColor 236deg 360deg);",
                // Longhands only: the `mask` shorthand is not parsed by every Chromium
                // the app runs on, and a rejected shorthand would drop the arc mask
                // silently. An opaque stop keeps the ring, the transparent inner stop
                // punches the hole out.
                `  -webkit-mask-image: radial-gradient(farthest-side, transparent calc(100% - ${SPIN_STROKE}), #000 calc(100% - ${SPIN_STROKE}));`,
                `  mask-image: radial-gradient(farthest-side, transparent calc(100% - ${SPIN_STROKE}), #000 calc(100% - ${SPIN_STROKE}));`,
                "  animation: dsh-ui-mod-workspace-group-spin 1.5s linear infinite;",
                "  pointer-events: none;",
            ].join("\n")),
        ];
        // Each accent reused verbatim from `palettes.ts`: the rail takes the accent
        // itself, the tint the low-alpha wash of the same accent.
        for (const id of ACCENT_IDS) {
            blocks.push(rule(`${wsgScope} [data-ui-mod-workspace-group-color="${id}"],\n${wsgScope} [data-ui-mod-workspace-group-dot="${id}"]`, `  --dsh-ui-mod-workspace-group-bar: var(--dsh-ui-mod-workspace-group-${id});\n  --dsh-ui-mod-workspace-group-tint: var(--dsh-ui-mod-workspace-group-${id}-wash);`));
        }
        blocks.push(rule(wsgTree, [
            "  display: flex;",
            "  flex-direction: column;",
            "  min-width: 0;",
            // The rail elements are absolutely positioned children of the tree, so
            // the tree is their offsetParent.
            "  position: relative;",
            "  overflow-anchor: none;",
        ].join("\n")), 
        // One continuous rail per group: the controller owns a single absolutely
        // positioned pill per visible group and animates `top`/`height`, so the
        // colour never stretches out of step with the official row animations.
        rule(wsgRail, [
            "  position: absolute;",
            "  left: 2px;",
            "  width: 2.5px;",
            "  border-radius: 999px;",
            "  background: var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-state-business-primary));",
            "  pointer-events: none;",
            "  z-index: 1;",
            "  transition: top var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), height var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
        ].join("\n")), 
        // During a fold/expand the controller re-measures every rail each frame.
        // The transition would restart on every write and leave the pill trailing
        // the member max-height animation, so drop it for the animating tree.
        rule(`${wsgTree}[data-ui-mod-workspace-group-animating="true"] > [data-ui-mod-workspace-group-rail]`, "  transition: none;"), rule(wsgHeader, [
            "  position: relative;",
            "  display: flex;",
            "  align-items: center;",
            "  gap: 4px;",
            "  box-sizing: border-box;",
            "  min-height: 28px;",
            "  margin: 6px 0 0;",
            "  padding: 0 6px 0 8px;",
            "  border-radius: 6px;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  font-weight: 600;",
            "  cursor: pointer;",
            "  user-select: none;",
            "  background: transparent;",
            "  transition: color .15s, background-color .15s;",
        ].join("\n")), rule(`${wsgHeader}:hover`, [
            "  color: var(--dsw-alias-label-secondary);",
            "  background: var(--dsh-ui-mod-workspace-group-tint, var(--dsw-alias-interactive-bg-hover));",
        ].join("\n")), rule(`${wsgHeader}:hover > .${WG_CLASS.actions},\n${wsgHeader}:focus-within > .${WG_CLASS.actions}`, "  display: inline-flex;"), rule(`${wsgHeader}:focus-visible`, [
            "  outline: 2px solid var(--dsw-alias-state-business-primary);",
            "  outline-offset: -2px;",
        ].join("\n")), 
        // The chevron is a plugin-owned SVG that rotates between the two states.
        rule(`${wsgHeader} > .${WG_CLASS.arrow}`, [
            "  position: relative;",
            "  flex: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  width: 14px;",
            "  height: 14px;",
            "  color: inherit;",
            "  transform: rotate(90deg);",
            "  transition: transform var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
        ].join("\n")), rule(`${wsgHeader}[aria-expanded="false"] > .${WG_CLASS.arrow}`, "  transform: rotate(0deg);"), 
        // Collapsed group status indicator inside the chevron slot (hidden on hover/focus-visible).
        `@keyframes dsh-ui-mod-workspace-group-spin {\n  from {\n    transform: rotate(0deg);\n  }\n  to {\n    transform: rotate(360deg);\n  }\n}`, rule(`${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow} > svg`, "  opacity: 0;"), ...loaderRules(`${wsgCssRing} > [data-ui-mod-workspace-group-header][aria-expanded="false"][data-ui-mod-workspace-group-status="ongoing"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}`), rule(`${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="error"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after,\n${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="warning"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after,\n${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="done"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after`, [
            "  content: \"\";",
            "  position: absolute;",
            "  inset: 0;",
            "  margin: auto;",
            "  width: 6px;",
            "  height: 6px;",
            "  border-radius: 999px;",
            "  pointer-events: none;",
        ].join("\n")), rule(`${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="error"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after`, "  background: var(--dsw-alias-state-error-primary);"), rule(`${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="warning"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after`, "  background: var(--dsw-alias-state-warn-primary);"), rule(`${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="done"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after`, "  background: var(--dsw-alias-state-success-primary);"), 
        // Collapsed workdir status indicator on the official row's first icon slot
        // (no DOM injection). The solid dot parks in the folder glyph's empty
        // top-right notch; its top edge sits level with the glyph's highest pixel
        // (the icon is 16px centred in a 20px slot, so that edge is 2px down), so
        // the badge never pokes above the icon.
        rule(`${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status] > span:first-child`, "  position: relative;"), rule(`${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="ongoing"]:not(:hover) > span:first-child > svg`, "  opacity: 0;"), ...loaderRules(`${wsgCssRing} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="ongoing"]:not(:hover) > span:first-child`), rule(`${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="error"]:not(:hover) > span:first-child::after,\n${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="warning"]:not(:hover) > span:first-child::after,\n${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="done"]:not(:hover) > span:first-child::after`, [
            "  content: \"\";",
            "  position: absolute;",
            "  right: -1px;",
            "  top: 2px;",
            "  box-sizing: border-box;",
            "  width: 7px;",
            "  height: 7px;",
            "  border-radius: 999px;",
            "  border: 1.5px solid var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-layer-1));",
            "  pointer-events: none;",
        ].join("\n")), rule(`${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="error"]:not(:hover) > span:first-child::after`, "  background: var(--dsw-alias-state-error-primary);"), rule(`${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="warning"]:not(:hover) > span:first-child::after`, "  background: var(--dsw-alias-state-warn-primary);"), rule(`${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="done"]:not(:hover) > span:first-child::after`, "  background: var(--dsw-alias-state-success-primary);"), 
        // Native ongoing loader containers. One lives inside the chevron slot of a
        // collapsed header, one is absolutely positioned over a collapsed workdir
        // row's icon slot (the official row is never touched). Both hold a real
        // official `StateDot`, so their ring is the shipped component's own.
        // Only the header loader is centred by CSS inside the chevron slot. The
        // workdir overlay is sized and placed by the controller; giving it
        // `inset`/`margin: auto` here would centre it in the whole tree.
        rule(`.${WG_CLASS.arrow} > .${WG_CLASS.loader}`, [
            "  position: absolute;",
            "  inset: 0;",
            "  margin: auto;",
            "  width: 14px;",
            "  height: 14px;",
            "  display: flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  pointer-events: none;",
        ].join("\n")), rule(`${wsgHeader}:hover > .${WG_CLASS.arrow} > .${WG_CLASS.loader},\n${wsgHeader}:focus-visible > .${WG_CLASS.arrow} > .${WG_CLASS.loader}`, "  opacity: 0;"), rule(`[data-ui-mod-workspace-group-loader]`, [
            "  position: absolute;",
            // No inset, no auto margins and no transition: the controller owns
            // left/top and re-measures every frame, so any CSS nudge would lag.
            "  margin: 0;",
            "  display: flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  pointer-events: none;",
            "  z-index: 1;",
        ].join("\n")), rule(`[data-ui-mod-workspace-group-loader][data-ui-mod-workspace-group-hidden="true"]`, "  opacity: 0;"), rule(`${wsgHeader} > .${WG_CLASS.name}`, [
            "  flex: 0 1 auto;",
            "  min-width: 0;",
            "  overflow: hidden;",
            "  text-overflow: ellipsis;",
            "  white-space: nowrap;",
        ].join("\n")), rule(`${wsgHeader} > .${WG_CLASS.count}`, [
            "  flex: none;",
            "  min-width: 14px;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  font-size: 11px;",
            "  line-height: 16px;",
            "  font-weight: 500;",
            "  font-variant-numeric: tabular-nums;",
            "  text-align: center;",
        ].join("\n")), rule(`${wsgHeader} > .${WG_CLASS.actions}`, [
            "  display: none;",
            "  flex: none;",
            "  align-items: center;",
            "  gap: 12px;",
            "  margin-inline-start: auto;",
        ].join("\n")), rule(`${wsgHeader} .${WG_CLASS.iconBtn}`, [
            "  appearance: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  width: 24px;",
            "  height: 24px;",
            "  margin: -4px;",
            "  padding: 0;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-xs);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  font: inherit;",
            "  cursor: pointer;",
        ].join("\n")), rule(`${wsgHeader} .${WG_CLASS.iconBtn}:hover`, "  color: var(--dsw-alias-label-primary);"), rule(`${wsgHeader} .${WG_CLASS.iconBtn}:focus-visible`, "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -2px;"), rule(`${wsgTree} > [data-ui-mod-workspace-group-member]`, [
            "  transition: max-height var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
        ].join("\n")), rule(`${wsgTree} > [data-ui-mod-workspace-group-member][data-ui-mod-workspace-group-animating="true"]`, "  overflow: hidden;"), rule(`${wsgTree} > [data-ui-mod-workspace-group-member][data-ui-mod-workspace-group-collapsed="true"]`, [
            "  max-height: 0;",
            "  opacity: 0;",
            "  overflow: hidden;",
            "  pointer-events: none;",
            "  margin-top: 0;",
            "  margin-bottom: 0;",
            "  padding-top: 0;",
            "  padding-bottom: 0;",
        ].join("\n")), rule(`${wsgTree} > [data-ui-mod-workspace-group-member][data-ui-mod-workspace-group-collapsed="true"]:not([data-ui-mod-workspace-group-animating="true"])`, "  visibility: hidden;"), 
        // Selected workspaces: the official soft fill plus a hairline edge, no badge.
        rule(`${wsgTree} > [data-ui-mod-workspace-group-selected="true"] ${wsgRowDesc}`, [
            "  background: var(--dsw-alias-interactive-bg-hover);",
            "  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2);",
            "  border-radius: var(--dsw-radius-sm);",
        ].join("\n")), 
        // Group end: breathing room only. A hairline here would fight the rounded
        // rail and the header's rounded corners.
        rule(`${wsgTree} > [data-ui-mod-workspace-group-end="true"]`, "  margin-bottom: 6px;"), 
        // Drop markers follow the official `workspaceDropBefore/After` line style.
        // Markers are painted on the header (before a group) or on a member row
        // (after a group), so the marker element must be a containing block.
        rule(`${wsgTree} > [data-ui-mod-workspace-group-drop]`, "  position: relative;"), rule(`${wsgTree} > [data-ui-mod-workspace-group-drop="before"]::after,\n${wsgTree} > [data-ui-mod-workspace-group-drop="after"]::after`, [
            "  content: \"\";",
            "  position: absolute;",
            "  z-index: 2;",
            "  inset-inline: 0;",
            "  height: 2px;",
            "  border-radius: 1px;",
            "  background: var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-state-business-primary));",
            "  pointer-events: none;",
        ].join("\n")), rule(`${wsgTree} > [data-ui-mod-workspace-group-drop="before"]::after`, "  top: -3px;"), rule(`${wsgTree} > [data-ui-mod-workspace-group-drop="after"]::after`, "  bottom: -3px;"), 
        // A top-level insertion is not membership: use the default accent instead
        // of the target group's rail colour. Group-internal before/after keeps it.
        rule(`${wsgTree} > [data-ui-mod-workspace-group-drop][data-ui-mod-workspace-group-drop-top="true"]::after`, "  background: var(--dsw-alias-state-business-primary);"), rule(`${wsgHeader}[data-ui-mod-workspace-group-drop="into"]`, [
            "  color: var(--dsw-alias-label-primary);",
            "  background: var(--dsh-ui-mod-workspace-group-tint, var(--dsw-alias-interactive-bg-hover));",
            "  box-shadow: inset 0 0 0 1px var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-state-business-primary));",
        ].join("\n")), 
        // ── Floating panel: aligned with the official ViewOptionsMenu ─────────
        // Plastered across the visibility manager, group context menu and group
        // card so all three read as one DSH surface; the card keeps its own width
        // and 8px padding override below.
        rule(`.${WG_CLASS.panel}`, [
            "  position: fixed;",
            "  z-index: 2147483000;",
            "  box-sizing: border-box;",
            "  display: flex;",
            "  flex-direction: column;",
            "  gap: 0;",
            "  padding: 4px;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-lg);",
            "  background: var(--dsw-menu-surface-fill, var(--dsw-alias-bg-layer-1));",
            "  backdrop-filter: var(--dsw-menu-backdrop-filter);",
            "  box-shadow: var(--dsw-elevation-prominent);",
            "  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);",
            "  font-family: var(--dsw-font-family);",
            "  font-size: 13px;",
            "  line-height: 20px;",
            "  color: var(--dsw-alias-label-primary);",
            "  user-select: none;",
        ].join("\n")), rule(`.${WG_CLASS.menu}`, "  min-width: 200px;\n  max-width: 260px;"), 
        // Compact dialog variant of the menu surface: same elevation/tokens, but
        // its own padding and row rhythm so the header and footer are self-contained.
        rule(`.${WG_CLASS.card}`, "  width: 248px;\n  gap: 10px;\n  padding: 12px;"), rule(`.${WG_CLASS.cardHeader}`, "  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;"), rule(`.${WG_CLASS.cardTitle}`, [
            "  padding: 0;",
            "  color: var(--dsw-alias-label-primary);",
            "  font-size: 13px;",
            "  line-height: 20px;",
            "  font-weight: 500;",
        ].join("\n")), rule(`.${WG_CLASS.cardDeleteBtn}`, [
            "  appearance: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  width: 24px;",
            "  height: 24px;",
            "  margin: -4px;",
            "  padding: 0;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-sm);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  cursor: pointer;",
        ].join("\n")), rule(`.${WG_CLASS.cardDeleteBtn}:hover`, "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-state-error-primary);"), rule(`.${WG_CLASS.cardDeleteBtn}:focus-visible`, "  outline: 1.5px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -1px;"), rule(`.${WG_CLASS.label}`, [
            "  padding: 3px 8px;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  font-size: 11px;",
            "  line-height: 15px;",
        ].join("\n")), rule(`.${WG_CLASS.item}`, [
            "  appearance: none;",
            "  display: flex;",
            "  align-items: center;",
            "  gap: 6px;",
            "  width: 100%;",
            "  min-height: 30px;",
            "  box-sizing: border-box;",
            "  padding: 4px 8px;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-md);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-primary);",
            "  font: inherit;",
            "  font-size: 13px;",
            "  line-height: 20px;",
            "  text-align: start;",
            "  white-space: nowrap;",
            "  overflow: hidden;",
            "  cursor: pointer;",
        ].join("\n")), rule(`.${WG_CLASS.item}:hover,\n.${WG_CLASS.item}:focus-visible`, "  background: var(--dsw-alias-interactive-bg-hover);\n  outline: none;"), rule(`.${WG_CLASS.item}:disabled,\n.${WG_CLASS.item}[aria-disabled="true"]`, "  opacity: .4;\n  cursor: not-allowed;"), rule(`.${WG_CLASS.itemIcon}`, [
            "  flex: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  width: 14px;",
            "  height: 14px;",
            "  color: var(--dsw-alias-menu-icon);",
        ].join("\n")), rule(`.${WG_CLASS.separator}`, [
            "  height: .5px;",
            "  margin: 3px 8px;",
            "  background: var(--dsw-alias-border-l2);",
        ].join("\n")), rule(`.${WG_CLASS.primary}`, "  font-weight: 500;"), rule(`.${WG_CLASS.itemDot}`, [
            "  flex: none;",
            "  width: 8px;",
            "  height: 8px;",
            "  border-radius: 999px;",
            "  background: var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-label-tertiary));",
        ].join("\n")), rule(`.${WG_CLASS.itemName}`, "  flex: 1 1 auto;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;"), 
        // Six 14px dots; the selected one carries a compact double ring.
        rule(`.${WG_CLASS.dots}`, "  display: flex;\n  align-items: center;\n  gap: 8px;"), rule(`.${WG_CLASS.dotBtn}`, [
            "  appearance: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  width: 22px;",
            "  height: 22px;",
            "  padding: 0;",
            "  border: 0;",
            "  border-radius: 999px;",
            "  background: transparent;",
            "  cursor: pointer;",
        ].join("\n")), rule(`.${WG_CLASS.dot}`, [
            "  width: 14px;",
            "  height: 14px;",
            "  border-radius: 999px;",
            "  background: var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-label-tertiary));",
            "  transition: transform .12s ease;",
        ].join("\n")), rule(`.${WG_CLASS.dotBtn}:hover .${WG_CLASS.dot}`, "  transform: scale(1.12);"), rule(`.${WG_CLASS.dotBtn}[aria-pressed="true"] .${WG_CLASS.dot}`, [
            "  box-shadow: 0 0 0 2px var(--dsw-alias-bg-layer-2),",
            "    0 0 0 3.5px var(--dsh-ui-mod-workspace-group-bar, var(--dsw-alias-label-tertiary));",
        ].join("\n")), rule(`.${WG_CLASS.dotBtn}:focus-visible`, "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 1px;"), rule(`.${WG_CLASS.actionsRow}`, [
            "  display: flex;",
            "  align-items: center;",
            "  justify-content: flex-end;",
            "  gap: 8px;",
        ].join("\n")), rule(`.${WG_CLASS.cancelBtn}`, [
            "  appearance: none;",
            "  height: 28px;",
            "  padding: 0 12px;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-sm);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-secondary);",
            "  font: inherit;",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsw-alias-border-l3);",
            "  cursor: pointer;",
        ].join("\n")), rule(`.${WG_CLASS.cancelBtn}:hover`, "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);"), rule(`.${WG_CLASS.doneBtn}`, [
            "  appearance: none;",
            "  height: 28px;",
            "  padding: 0 12px;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-sm);",
            "  background: var(--dsw-alias-button-primary-fill);",
            "  color: var(--dsw-alias-label-primary-foreground);",
            "  font: inherit;",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  font-weight: 500;",
            "  cursor: pointer;",
        ].join("\n")), rule(`.${WG_CLASS.doneBtn}:hover`, "  background: var(--dsw-alias-button-primary-hover);"), rule(`.${WG_CLASS.input}`, [
            "  box-sizing: border-box;",
            "  width: 100%;",
            "  height: 32px;",
            "  padding: 0 10px;",
            "  border: 0.5px solid var(--dsw-alias-border-l4);",
            "  border-radius: var(--dsw-radius-md);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-primary);",
            "  font: inherit;",
            "  font-size: 13px;",
            "  line-height: 20px;",
            "  outline: none;",
        ].join("\n")), rule(`.${WG_CLASS.input}:focus`, "  border-color: var(--dsw-alias-state-business-primary);"), rule(`.${WG_CLASS.input}::placeholder`, "  color: var(--dsw-alias-label-tertiary);"));
        blocks.push([
            "@media (prefers-reduced-motion: reduce) {",
            `  ${rule(":root", "    --dsh-ui-mod-fold-duration: 0ms;")}`,
            `  ${rule(`${wsgHeader}[aria-expanded="false"][data-ui-mod-workspace-group-status="ongoing"]:not(:hover):not(:focus-visible) > .${WG_CLASS.arrow}::after,\n  ${wsgTree} ${wsgRowDesc}[aria-expanded="false"][data-ui-mod-workspace-group-status="ongoing"]:not(:hover) > span:first-child::after`, "    animation: none;")}`,
            "}",
        ].join("\n"));
        return blocks.join("\n\n");
    }
    function buildUiCss() {
        const blocks = [];
        blocks.push(rule(`.${CLASS.page}`, [
            "  display: flex;",
            "  flex-direction: column;",
            "  width: 100%;",
            "  min-width: 0;",
            "  font-family: var(--dsw-font-family);",
            "  color: var(--dsw-alias-label-primary);",
        ].join("\n")), rule(`.${CLASS.head}`, "  display: flex;\n  align-items: flex-start;\n  gap: 12px;\n  margin: 0 0 4px;"), rule(`.${CLASS.lead}`, "  flex: 1;\n  margin: 0;\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-tertiary);"), 
        // A quiet ghost button: it is a recovery action, not the page's purpose.
        rule(`.${CLASS.reset}`, [
            "  appearance: none;",
            "  flex: none;",
            "  margin: 0;",
            "  padding: 4px 10px;",
            "  border: .5px solid var(--dsw-alias-border-l2);",
            "  border-radius: var(--dsw-radius-sm);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-secondary);",
            "  font: inherit;",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  white-space: nowrap;",
            "  cursor: pointer;",
            "  transition: background .15s, color .15s, border-color .15s;",
        ].join("\n")), rule(`.${CLASS.reset}:hover:not(:disabled)`, [
            "  background: var(--dsw-alias-interactive-bg-hover);",
            "  border-color: var(--dsw-alias-border-l3);",
            "  color: var(--dsw-alias-label-primary);",
        ].join("\n")), rule(`.${CLASS.reset}:disabled`, "  opacity: .5;\n  cursor: default;"), rule(`.${CLASS.section}`, "  display: flex;\n  flex-direction: column;\n  min-width: 0;"), rule(`.${CLASS.sectionTitle}`, [
            "  margin: 10px 0 0;",
            "  padding: 0 0 2px;",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  font-weight: 600;",
            "  letter-spacing: .01em;",
            "  color: var(--dsw-alias-label-secondary);",
        ].join("\n")), rule(`.${CLASS.group}`, [
            "  display: flex;",
            "  align-items: center;",
            "  flex-wrap: wrap;",
            "  gap: 8px;",
            "  padding: 14px 0;",
            "  border-bottom: .5px solid var(--dsw-alias-border-l2);",
            "  min-width: 0;",
        ].join("\n")), rule(`.${CLASS.group}:last-child`, "  border-bottom: 0;"), rule(`.${CLASS.groupText}`, "  display: flex;\n  flex-direction: column;\n  flex: 1 1 200px;\n  gap: 4px;\n  min-width: 0;\n  padding-right: 16px;"), rule(`.${CLASS.title}`, "  font-size: 14px;\n  line-height: 22px;\n  font-weight: 400;"), rule(`.${CLASS.desc}`, "  font-size: 12px;\n  line-height: 18px;\n  font-weight: 400;\n  color: var(--dsw-alias-label-tertiary);"), rule(`.${CLASS.control}`, "  display: inline-flex;\n  flex: none;\n  max-width: 100%;"), rule(`.${CLASS.seg}`, [
            "  display: flex;",
            "  flex-wrap: wrap;",
            "  justify-content: flex-end;",
            "  gap: 4px;",
            "  padding: 2px;",
            "  border-radius: var(--dsw-radius-md);",
            "  background: var(--dsw-alias-bg-module-platform);",
        ].join("\n")), rule(`.${CLASS.segBtn}`, [
            "  display: inline-flex;",
            "  align-items: center;",
            "  gap: 5px;",
            "  appearance: none;",
            "  box-sizing: border-box;",
            "  padding: 4px 10px;",
            "  border-radius: var(--dsw-radius-xs);",
            "  border: 0;",
            "  background: transparent;",
            "  cursor: pointer;",
            "  font: inherit;",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  color: var(--dsw-alias-label-secondary);",
            "  white-space: nowrap;",
            "  transition: background .15s, color .15s;",
        ].join("\n")), rule(`.${CLASS.segBtn}:hover:not(:disabled)`, "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);"), rule(`.${CLASS.segBtn}:disabled`, "  opacity: .55;\n  cursor: not-allowed;"), rule(`.${CLASS.segBtnOn}`, [
            "  background: var(--dsw-alias-bg-layer-2);",
            "  color: var(--dsw-alias-label-primary);",
            "  box-shadow: inset 0 0 0 1px var(--dsw-alias-label-tertiary);",
            "  font-weight: 600;",
        ].join("\n")), rule(`.${CLASS.segMark}`, "  font-size: 11px;\n  line-height: 1;"), 
        // 8px colour dot: a hint for the accent row, never the only cue.
        rule(`.${CLASS.dot}`, [
            "  flex: none;",
            "  width: 8px;",
            "  height: 8px;",
            "  box-sizing: border-box;",
            "  box-shadow: 0 0 0 1px var(--dsw-alias-border-l4);",
            "  border-radius: 50%;",
        ].join("\n")), 
        // Focus ring on every interactive control, including the ghost button.
        rule(`.${CLASS.segBtn}:focus-visible,\n.${CLASS.switch}:focus-visible,\n.${CLASS.reset}:focus-visible`, "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 2px;"), 
        // Boolean control: track + knob is the affordance; the on/off word beside
        // it is the non-colour cue, and role="switch" carries the state for AT.
        rule(`.${CLASS.switch}`, [
            "  appearance: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  gap: 8px;",
            "  padding: 2px;",
            "  border: 0;",
            "  background: transparent;",
            "  cursor: pointer;",
            "  font: inherit;",
            "  color: var(--dsw-alias-label-secondary);",
        ].join("\n")), rule(`.${CLASS.switch}:disabled`, "  opacity: .55;\n  cursor: not-allowed;"), rule(`.${CLASS.switchTrack}`, [
            "  position: relative;",
            "  width: 34px;",
            "  height: 20px;",
            "  border-radius: 999px;",
            "  border: 1px solid var(--dsw-alias-border-l3);",
            "  background: var(--dsw-alias-bg-module-platform);",
            "  transition: background .15s, border-color .15s;",
        ].join("\n")), rule(`.${CLASS.switchKnob}`, [
            "  position: absolute;",
            "  top: 2px;",
            "  left: 2px;",
            "  width: 14px;",
            "  height: 14px;",
            "  border-radius: 50%;",
            "  background: var(--dsw-alias-label-secondary);",
            "  transition: left .15s, background .15s;",
        ].join("\n")), rule(`.${CLASS.switchOn} .${CLASS.switchTrack}`, "  background: var(--dsw-alias-state-business-tertiary);\n  border-color: var(--dsw-alias-state-business-primary);"), rule(`.${CLASS.switchOn} .${CLASS.switchKnob}`, "  left: 16px;\n  background: var(--dsw-alias-state-business-primary);"), rule(`.${CLASS.switchText}`, "  font-size: 12px;\n  line-height: 18px;\n  min-width: 2em;\n  text-align: left;"), 
        // Loading / read-only / failure notice. An icon plus words, never colour alone.
        rule(`.${CLASS.notice}`, [
            "  display: flex;",
            "  gap: 6px;",
            "  align-items: baseline;",
            "  margin: 6px 0 10px;",
            "  padding: 8px 10px;",
            "  border-left: 2px solid var(--dsw-alias-label-tertiary);",
            "  background: var(--dsw-alias-bg-module-platform);",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  color: var(--dsw-alias-label-secondary);",
        ].join("\n")), rule(`.${CLASS.notice}::before`, [
            "  content: 'i';",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  flex: none;",
            "  width: 14px;",
            "  height: 14px;",
            "  border-radius: 50%;",
            "  border: 1px solid currentColor;",
            "  font-size: 10px;",
            "  font-weight: 600;",
        ].join("\n")), 
        // Model row inside the official subagent HoverCard. Sizes and the token
        // follow PanelDetails.module.css, so the row reads as one of the card's own
        // lines rather than as a widget.
        rule(`.${CLASS.hoverModel}`, [
            "  display: flex;",
            "  gap: 4px;",
            "  min-width: 0;",
            "  color: var(--dsw-alias-hovercard-label-secondary);",
            "  font-size: 12px;",
            "  line-height: 16px;",
            "  overflow-wrap: anywhere;",
        ].join("\n")), rule(`.${CLASS.hoverModelLabel}`, "  flex: none;"), rule(`.${CLASS.hoverModelValue}`, [
            "  min-width: 0;",
            "  font-family: var(--ds-font-family-code);",
            "  font-size: 11px;",
            "  overflow-wrap: anywhere;",
        ].join("\n")), 
        // Inline provider / model label contributed to `conversation.input.model.label`.
        rule(`.${CLASS.modelLabel}`, [
            "  display: inline-flex;",
            "  align-items: baseline;",
            "  min-width: 0;",
            "  max-width: 100%;",
            "  vertical-align: baseline;",
        ].join("\n")), rule(`.${CLASS.modelProvider}`, [
            "  color: var(--dsw-alias-label-tertiary);",
            "  font-weight: 400;",
            "  flex-shrink: 1;",
            "  min-width: 0;",
            "  overflow: hidden;",
            "  text-overflow: ellipsis;",
            "  white-space: nowrap;",
        ].join("\n")), rule(`.${CLASS.modelSep}`, [
            "  margin: 0 3px;",
            "  opacity: 0.55;",
            "  flex-shrink: 0;",
        ].join("\n")), rule(`.${CLASS.modelName}`, [
            "  min-width: 0;",
            "  flex-shrink: 1;",
            "  overflow: hidden;",
            "  text-overflow: ellipsis;",
            "  white-space: nowrap;",
        ].join("\n")), rule(`.${CLASS.modelBadge}`, [
            "  flex: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  padding: 0 5px;",
            "  border-radius: 999px;",
            "  border: 0.5px solid var(--dsw-alias-border-l2);",
            "  background: var(--dsw-alias-bg-module-platform);",
            "  color: var(--dsw-alias-label-secondary);",
            "  font-size: 11px;",
            "  line-height: 16px;",
            "  font-weight: 500;",
            "  white-space: nowrap;",
        ].join("\n")), rule(`.${CLASS.modelBadge}:first-child`, "  margin-right: 4px;"), rule(`.${CLASS.modelBadge}:last-child`, "  margin-left: 4px;"), rule(`.${CLASS.modelMenu}`, [
            "  display: inline-flex;",
            "  flex-direction: column;",
            "  align-items: flex-end;",
            "  justify-content: center;",
            "  gap: 2px;",
            "  max-width: 100%;",
            "  min-width: 0;",
            "  vertical-align: middle;",
            "  text-align: right;",
        ].join("\n")), rule(`.${CLASS.modelMenuName}`, [
            "  display: inline-flex;",
            "  align-items: baseline;",
            "  max-width: 100%;",
            "  min-width: 0;",
            "  font-size: 12.5px;",
            "  line-height: 16px;",
            "  color: var(--dsw-alias-label-secondary);",
        ].join("\n")), rule(`.${CLASS.modelMenuProvider}`, [
            "  max-width: 100%;",
            "  min-width: 0;",
            "  overflow: hidden;",
            "  text-overflow: ellipsis;",
            "  white-space: nowrap;",
            "  font-size: 11px;",
            "  line-height: 14px;",
            "  color: var(--dsw-alias-label-caption, var(--dsw-alias-label-tertiary));",
        ].join("\n")), rule('button:has([data-ui-mod-model-placement="menu"])', [
            "  height: auto !important;",
            "  min-height: 44px;",
            "  padding-top: 6px !important;",
            "  padding-bottom: 6px !important;",
        ].join("\n")), 
        // Live preview card. It renders with the real tokens, so it needs no state
        // of its own; the Markdown rules inside it come from buildSurfaceCss().
        rule(`.${CLASS.preview}`, [
            "  margin: 6px 0 14px;",
            "  padding: 14px 16px;",
            "  border: .5px solid var(--dsw-alias-border-l2);",
            "  border-radius: var(--dsw-radius-md);",
            "  background: var(--dsw-alias-bg-base);",
        ].join("\n")), rule(`.${CLASS.previewLabel}`, [
            "  font-size: 11px;",
            "  line-height: 16px;",
            "  letter-spacing: .02em;",
            "  text-transform: uppercase;",
            "  color: var(--dsw-alias-label-caption);",
            "  margin-bottom: 6px;",
        ].join("\n")), rule(`.${CLASS.previewBody}`, "  font: var(--dsw-font-markdown-base);\n  color: var(--dsw-alias-label-primary);"), rule(`.${CLASS.previewBody} h3`, "  font-size: 1.15em;\n  line-height: 1.35;\n  margin: 0 0 8px;"), rule(`.${CLASS.previewBody} p`, "  margin: 8px 0 0;"), rule(`.${CLASS.previewLink}`, "  color: var(--dsw-alias-link);\n  text-decoration: underline;\n  text-underline-offset: 2px;"), rule(`.${CLASS.previewBody} blockquote`, [
            "  margin: 10px 0 0;",
            "  padding: 6px 10px 6px 12px;",
            "  border-left: 2px solid var(--dsh-ui-mod-divider);",
            "  border-radius: var(--dsw-radius-xs);",
            "  background: var(--dsw-alias-bg-module-platform);",
        ].join("\n")), rule(`.${CLASS.previewBody} :not(pre) > code`, [
            "  font-family: var(--ds-font-family-code);",
            "  font-size: .875em;",
            "  background: var(--dsw-alias-markdown-inline-code);",
            "  border-radius: var(--dsw-radius-xs);",
            "  padding: 0 5px;",
        ].join("\n")), rule(`.${CLASS.previewBody} pre`, [
            "  margin: 10px 0 0;",
            "  padding: 10px 12px;",
            "  overflow: auto;",
            "  background: var(--dsw-alias-markdown-code-block);",
            "  border-radius: var(--dsw-radius-sm);",
        ].join("\n")), rule(`.${CLASS.previewBody} pre code`, "  font-family: var(--ds-font-family-code);\n  font-size: .875em;\n  background: transparent;\n  border: 0;\n  padding: 0;"), rule(`.${CLASS.previewBody} pre code .line`, "  display: block;"), rule(`.${CLASS.previewBody} .md-code-block-banner`, "  padding: 0 10px;\n  min-height: 22px;\n  font-size: 11px;\n  line-height: 22px;"), rule(`.${CLASS.previewBody} table`, "  width: 100%;\n  border-collapse: collapse;\n  margin: 10px 0 0;\n  font-size: .95em;"), rule(`.${CLASS.previewBody} :is(th,td)`, "  text-align: left;\n  padding: 5px 8px;\n  border-bottom: 1px solid var(--dsh-ui-mod-divider);"), rule(`.${CLASS.previewBody} th`, "  background: var(--dsw-alias-bg-module-platform);\n  border-bottom-color: var(--dsh-ui-mod-divider);\n  font-weight: 600;"));
        // Syntax-preview spans. Class-based rather than inline styles so the preview
        // markup stays declarative and the palette is defined in one place.
        const PREVIEW_TOKENS = {
            "ui-mod-tok-keyword": "--shiki-token-keyword",
            "ui-mod-tok-string": "--shiki-token-string",
            "ui-mod-tok-fn": "--shiki-token-function",
            "ui-mod-tok-comment": "--shiki-token-comment",
            "ui-mod-tok-num": "--shiki-token-constant",
            "ui-mod-tok-punc": "--shiki-token-punctuation",
            "ui-mod-tok-param": "--shiki-token-parameter",
        };
        for (const [className, variable] of Object.entries(PREVIEW_TOKENS)) {
            blocks.push(rule(`.${className}`, `  color: var(${variable});`));
        }
        // Accent swatches. Colours come from ACCENT_SWATCHES, so adding a family is
        // one entry in palettes.js, not a second place to forget.
        for (const [name, hex] of Object.entries(ACCENT_SWATCHES)) {
            blocks.push(rule(`.${CLASS.dot}-${name}`, `  background: ${hex};`));
        }
        // Surface swatches are namespaced: `stock` means white in light and near-black
        // in dark, so the two families cannot share a class name.
        for (const [name, hex] of Object.entries(LIGHT_SWATCHES)) {
            blocks.push(rule(`.${CLASS.dot}-light-${name}`, `  background: ${hex};`));
        }
        for (const [name, hex] of Object.entries(DARK_SWATCHES)) {
            blocks.push(rule(`.${CLASS.dot}-dark-${name}`, `  background: ${hex};`));
        }
        // ── Right-sidebar Settings panel ────────────────────────────────────────
        blocks.push(rule(`.${SB_CLASS.root}`, [
            "  display: flex;",
            "  flex-direction: column;",
            "  width: 100%;",
            "  height: 100%;",
            "  min-width: 0;",
            "  min-height: 0;",
            "  overflow: hidden;",
            "  font-family: var(--dsw-font-family);",
            "  color: var(--dsw-alias-label-primary);",
            "  background: var(--dsw-alias-bg-base);",
        ].join("\n")), rule(`.${SB_CLASS.nav}`, [
            "  display: flex;",
            "  flex-wrap: wrap;",
            "  align-items: center;",
            "  gap: 4px;",
            "  flex: none;",
            "  padding: 8px 12px;",
            "  border-bottom: .5px solid var(--dsw-alias-border-l2);",
            "  background: var(--dsw-alias-bg-layer-1);",
        ].join("\n")), rule(`.${SB_CLASS.navBtn}`, [
            "  appearance: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  box-sizing: border-box;",
            "  padding: 4px 10px;",
            "  border: .5px solid transparent;",
            "  border-radius: var(--dsw-radius-sm);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-secondary);",
            "  font: inherit;",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  white-space: nowrap;",
            "  cursor: pointer;",
            "  transition: background .15s, color .15s, border-color .15s;",
        ].join("\n")), rule(`.${SB_CLASS.navBtn}:hover:not(:disabled)`, "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);"), rule(`.${SB_CLASS.navBtnOn}`, [
            "  background: var(--dsw-alias-bg-module-platform);",
            "  border-color: var(--dsw-alias-border-l3);",
            "  color: var(--dsw-alias-label-primary);",
            "  font-weight: 600;",
        ].join("\n")), rule(`.${SB_CLASS.navBtn}:focus-visible`, "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 2px;"), rule(`.${SB_CLASS.body}`, [
            "  flex: 1;",
            "  min-width: 0;",
            "  min-height: 0;",
            "  overflow-y: auto;",
            "  padding: 12px 14px;",
            "  box-sizing: border-box;",
        ].join("\n")), rule(`.${SB_CLASS.empty}`, "  padding: 24px 12px;\n  text-align: center;\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-tertiary);"));
        // Direct settings launcher in the sidebar footer.
        blocks.push(rule(`.${CLASS.directSettings}`, [
            "  appearance: none;",
            "  display: flex;",
            "  align-items: center;",
            "  justify-content: flex-start;",
            "  gap: var(--dsh-sidebar-label-gap, 6px);",
            "  flex: 1;",
            "  width: 100%;",
            "  min-width: 0;",
            "  height: 36px;",
            "  margin: 0;",
            "  padding: 0 calc(var(--dsh-sidebar-row-padding, 12px) - var(--dsh-sidebar-paint-inset, 3px));",
            "  box-sizing: border-box;",
            "  border: none;",
            "  border-inline: var(--dsh-sidebar-paint-inset, 3px) solid transparent;",
            "  border-radius: var(--dsw-radius-md);",
            "  background: padding-box padding-box;",
            "  color: var(--dsw-alias-label-primary);",
            "  font: inherit;",
            "  font-size: 14px;",
            "  line-height: 22px;",
            "  text-align: left;",
            "  cursor: pointer;",
        ].join("\n")), rule(`.${CLASS.directSettings}[data-collapsed="true"]`, [
            "  flex: none;",
            "  justify-content: center;",
            "  gap: 0;",
            "  width: 36px;",
            "  height: 36px;",
            "  padding: 0;",
            "  border-inline: 0;",
            "  background-clip: border-box;",
        ].join("\n")), rule(`.${CLASS.directSettings}:hover`, "  background-color: var(--dsw-alias-interactive-bg-hover);"), rule(`.${CLASS.directSettings}:focus-visible`, "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: -2px;"), rule(`.${CLASS.directSettingsIcon}`, "  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;"), rule(`.${CLASS.directSettingsLabel}`, "  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;"));
        // ── Initial System prompt disclosure row ──────────────────────────────────
        blocks.push(rule(`.${SP_CLASS.root}`, [
            "  display: flex;",
            "  flex-direction: column;",
            "  width: 100%;",
            "  min-width: 0;",
            "  font-family: var(--dsw-font-family);",
        ].join("\n")), rule(`.${SP_CLASS.root}[data-open="true"]`, "  padding-bottom: 4px;"), rule(`.${SP_CLASS.toggle}`, [
            "  appearance: none;",
            "  display: flex;",
            "  align-items: center;",
            "  width: 100%;",
            "  min-width: 0;",
            "  height: calc(24px + var(--dsh-content-font-delta, 0px));",
            "  padding: 0;",
            "  border: none;",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  font: inherit;",
            "  font-size: var(--dsh-content-font-size-secondary, 13px);",
            "  line-height: calc(24px + var(--dsh-content-font-delta, 0px));",
            "  text-align: left;",
            "  cursor: pointer;",
            "  transition: color var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
        ].join("\n")), rule(`.${SP_CLASS.toggle}:hover`, "  color: var(--dsw-alias-label-secondary);"), rule(`.${SP_CLASS.toggle}:focus-visible`, [
            "  outline: 2px solid var(--dsw-alias-state-business-primary);",
            "  outline-offset: 2px;",
            "  border-radius: var(--dsw-radius-xs);",
        ].join("\n")), rule(`.${SP_CLASS.leading}`, [
            "  position: relative;",
            "  flex: none;",
            "  width: calc(16px + var(--dsh-content-font-delta, 0px));",
            "  height: calc(16px + var(--dsh-content-font-delta, 0px));",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  margin-right: 6px;",
            "  color: inherit;",
        ].join("\n")), rule(`.${SP_CLASS.leading} svg`, [
            "  width: calc(14px + var(--dsh-content-font-delta, 0px));",
            "  height: calc(14px + var(--dsh-content-font-delta, 0px));",
        ].join("\n")), rule(`.${SP_CLASS.iconIdle}`, "  display: inline-flex;\n  opacity: 1;\n  transition: opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));"), rule(`.${SP_CLASS.chevronHover}`, [
            "  position: absolute;",
            "  inset: 0;",
            "  margin: auto;",
            "  opacity: 0;",
            "  transform: rotate(0deg);",
            "  transition: opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), transform var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1));",
        ].join("\n")), rule(`.${SP_CLASS.toggle}:hover .${SP_CLASS.iconIdle},\n.${SP_CLASS.root}[data-open="true"] .${SP_CLASS.iconIdle}`, "  opacity: 0;"), rule(`.${SP_CLASS.toggle}:hover .${SP_CLASS.chevronHover},\n.${SP_CLASS.root}[data-open="true"] .${SP_CLASS.chevronHover}`, "  opacity: 1;"), rule(`.${SP_CLASS.root}[data-open="true"] .${SP_CLASS.chevronHover}`, "  transform: rotate(180deg);"), rule(`.${SP_CLASS.title}`, [
            "  flex: none;",
            "  font-size: var(--dsh-content-font-size-secondary, 13px);",
            "  line-height: calc(24px + var(--dsh-content-font-delta, 0px));",
            "  color: inherit;",
        ].join("\n")), rule(`.${SP_CLASS.sep}`, [
            "  flex: none;",
            "  width: 2px;",
            "  height: 2px;",
            "  margin: 0 8px;",
            "  border-radius: 1px;",
            "  background: var(--dsw-alias-label-caption);",
        ].join("\n")), rule(`.${SP_CLASS.chars}`, [
            "  flex: 1 1 auto;",
            "  min-width: 0;",
            "  overflow: hidden;",
            "  text-overflow: ellipsis;",
            "  white-space: nowrap;",
            "  font-size: var(--dsh-content-font-size-secondary, 13px);",
            "  line-height: calc(24px + var(--dsh-content-font-delta, 0px));",
            "  color: var(--dsw-alias-label-caption);",
        ].join("\n")), rule(`.${SP_CLASS.collapse}`, [
            "  display: grid;",
            "  grid-template-rows: 0fr;",
            "  opacity: 0;",
            "  visibility: hidden;",
            "  transition: grid-template-rows var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), visibility 0ms linear var(--dsh-ui-mod-fold-duration, 180ms);",
        ].join("\n")), rule(`.${SP_CLASS.root}[data-open="true"] > .${SP_CLASS.collapse}`, [
            "  grid-template-rows: 1fr;",
            "  opacity: 1;",
            "  visibility: visible;",
            "  transition: grid-template-rows var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), opacity var(--dsh-ui-mod-fold-duration, 180ms) var(--dsh-ui-mod-fold-ease, cubic-bezier(0.2, 0, 0, 1)), visibility 0ms linear 0ms;",
        ].join("\n")), rule(`.${SP_CLASS.collapseInner}`, "  min-height: 0;\n  overflow: hidden;"), rule(`.${SP_CLASS.body}`, [
            "  box-sizing: border-box;",
            "  width: calc(100% - 22px - var(--dsh-content-font-delta, 0px));",
            "  margin: 4px 0 0 calc(22px + var(--dsh-content-font-delta, 0px));",
            "  padding: 8px 10px 10px 12px;",
            "  border: 0.5px solid var(--dsw-alias-border-l2);",
            "  border-radius: var(--dsw-radius-md);",
            "  background: var(--dsw-alias-markdown-code-block);",
            "  color: var(--dsw-alias-label-secondary);",
        ].join("\n")), rule(`.${SP_CLASS.bar}`, [
            "  display: flex;",
            "  align-items: center;",
            "  justify-content: flex-end;",
            "  margin-bottom: 4px;",
        ].join("\n")), rule(`.${SP_CLASS.copy}`, [
            "  appearance: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  padding: 2px 8px;",
            "  border: 0.5px solid var(--dsw-alias-border-l3);",
            "  border-radius: var(--dsw-radius-xs);",
            "  background: var(--dsw-alias-bg-module-platform);",
            "  color: var(--dsw-alias-label-secondary);",
            "  font-family: var(--dsw-font-family);",
            "  font-size: 11px;",
            "  line-height: 16px;",
            "  cursor: pointer;",
            "  transition: background 120ms ease, color 120ms ease, border-color 120ms ease;",
        ].join("\n")), rule(`.${SP_CLASS.copy}:hover`, "  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);"), rule(`.${SP_CLASS.copy}:focus-visible`, "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 2px;"), rule(`.${SP_CLASS.pre}`, [
            "  margin: 0;",
            "  padding: 0 6px 0 0;",
            "  max-height: 280px;",
            "  overflow-y: auto;",
            "  overscroll-behavior-y: auto;",
            "  white-space: pre-wrap;",
            "  word-break: break-word;",
            "  font: 400 11.5px/17px var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace);",
            "  color: var(--dsw-alias-label-secondary);",
            "  --dsh-scrollbar-width: 4px;",
            "  --dsh-scrollbar-thumb-border: 0px;",
            "  --dsh-scrollbar-track-margin: 4px;",
            "  --dsh-scrollbar-thumb: color-mix(in srgb, var(--dsh-ui-mod-accent) 28%, var(--dsw-alias-scrollbar-bg-l2));",
            "  --dsh-scrollbar-thumb-hover: color-mix(in srgb, var(--dsh-ui-mod-accent) 55%, var(--dsw-alias-scrollbar-hover-l2));",
        ].join("\n")));
        // Narrow settings pages: the row becomes a stack, controls go full width.
        blocks.push(`@media (max-width: 560px) {\n${[
            rule(`.${CLASS.group}`, "    flex-direction: column;\n    align-items: stretch;\n    gap: 8px;"),
            rule(`.${CLASS.groupText}`, "    padding-right: 0;"),
            rule(`.${CLASS.control},\n  .${CLASS.seg}`, "    width: 100%;"),
            rule(`.${CLASS.seg}`, "    justify-content: flex-start;"),
            rule(`.${CLASS.switch}`, "    align-self: flex-start;"),
            rule(`.${CLASS.preview}`, "    padding: 12px;"),
        ]
            .map((block) => block.replace(/^/gm, "  "))
            .join("\n")}\n}`);
        // Single delegated tooltip bubble. Mirrors the official Tooltip.module.css
        // (including the 500ms hover delay handled in `installOfficialTooltip`) with
        // no border, shadow or arrow; position/left/top are set inline per trigger.
        blocks.push(rule("[data-ui-mod-tooltip-popup]", [
            "  position: fixed;",
            "  z-index: 1100;",
            "  pointer-events: none;",
            "  background: var(--dsw-alias-tooltip-bg);",
            "  color: var(--dsw-alias-tooltip-label);",
            "  font-size: 13px;",
            "  line-height: 20px;",
            "  padding: 3px 7px;",
            "  border-radius: var(--dsw-radius-sm);",
            "  white-space: pre-line;",
            "  max-width: min(50vw, calc(100vw - 24px));",
            "  overflow-wrap: break-word;",
        ].join("\n")));
        return blocks.join("\n\n");
    }

    // ── src/workspace-hide.ts ─────────────────────────────────────────────

    /**
     * Visual workspace hiding (left sidebar).
     *
     * A hidden workspace is never removed from the official data: this module only
     * marks its top-level tree segment with `data-ui-mod-hidden-workspace="true"`
     * and lets the stylesheet collapse it. Sessions, search results, status
     * aggregation and the currently open conversation are left completely alone.
     *
     * The persisted keys live in `localStorage` under
     * `dsh-ui-mod:workspace-hidden:v1`; both reads and writes are guarded so a
     * browser with storage disabled simply loses the memory of the choice.
     *
     * The controller also owns the toolbar button in the official
     * `[data-sidebar-workspace-header]` action cluster. React may rebuild that
     * header at any time, so every sync pass re-attaches the button; `dispose()`
     * reverses every DOM change this module made.
     */
    const HIDDEN_STORAGE_KEY = "dsh-ui-mod:workspace-hidden:v1";
    /** Group-controller attributes the segment discovery must skip. */
    const GROUP_HEADER_ATTR = "data-ui-mod-workspace-group-header";
    const GROUP_RAIL_ATTR = "data-ui-mod-workspace-group-rail";
    /** Short aliases used by the grouping controller's existing attribute names. */
    const HEADER_ATTR = GROUP_HEADER_ATTR;
    const RAIL_ATTR = GROUP_RAIL_ATTR;
    const ROW_KEY_ATTR = "data-row-key";
    const WORKSPACE_ROW_PREFIX = "workspace:";
    const HIDE_TREE_SELECTOR = '[role="tree"]';
    const HEADER_SELECTOR = "[data-sidebar-workspace-header]";
    const HIDE_ACTION_ATTR = "data-ui-mod-workspace-hide-action";
    const KEY_ATTR = "data-ui-mod-workspace-hide-key";
    const BUTTON_ATTR = "data-ui-mod-workspace-hide-button";
    /** Inline hide button mounted in the official `ProjectRow` action cluster. */
    const ROW_BUTTON_ATTR = "data-ui-mod-workspace-hide-row-button";
    const ROW_KEY_DATA_ATTR = "data-ui-mod-workspace-key";
    const PANEL_ATTR = "data-ui-mod-workspace-hide-menu";
    /** Stable element id used by `aria-controls` while the manager is open. */
    const PANEL_ID = "dsh-ui-mod-workspace-hide-menu";
    /** Shared, official-aligned popover geometry (12px viewport guard, 4px gap). */
    const POPOVER_EDGE_MARGIN = 12;
    const POPOVER_GAP = 4;
    /** The single tooltip bubble uses the official sidebar's 500ms hover delay. */
    const TOOLTIP_DELAY_MS = 500;
    const TOOLTIP_ATTR = "data-ui-mod-tooltip";
    const TOOLTIP_POPUP_ATTR = "data-ui-mod-tooltip-popup";
    const HIDE_MENU_WIDTH = 228;
    const HIDE_MENU_HEIGHT = 268;
    /**
     * Place an already-mounted, already-filled popover against an anchor rect.
     * Real measurements win; the fallbacks only cover empty/zero boxes (e.g. a
     * freshly created element or a headless DOM without layout). Alignment is
     * `end` (right edges) or `start` (left edges); both are clamped inside the
     * official 12px viewport safe area, and a panel that cannot fit below an
     * anchor flips above it when that side has room.
     * The stacking order comes from the `.ui-mod-workspace-group-panel` stylesheet
     * (or the tooltip's own rule); this helper only owns geometry.
     */
    function positionPopover(panel, anchorRect, align, fallbackWidth = 0, fallbackHeight = 0) {
        const measured = typeof panel.getBoundingClientRect === "function" ? panel.getBoundingClientRect() : null;
        const width = measured && typeof measured.width === "number" && measured.width > 0 ? measured.width : fallbackWidth;
        const height = measured && typeof measured.height === "number" && measured.height > 0 ? measured.height : fallbackHeight;
        const viewportWidth = typeof window !== "undefined" && typeof window.innerWidth === "number" ? window.innerWidth : 0;
        const viewportHeight = typeof window !== "undefined" && typeof window.innerHeight === "number" ? window.innerHeight : 0;
        // A DOMRect always carries right/bottom; a minimal headless DOM may expose
        // only left/top + width/height, so derive the missing edges.
        const left = typeof anchorRect.left === "number" ? anchorRect.left : 0;
        const right = typeof anchorRect.right === "number" ? anchorRect.right : left + (anchorRect.width ?? 0);
        const top = typeof anchorRect.top === "number" ? anchorRect.top : 0;
        const bottom = typeof anchorRect.bottom === "number" ? anchorRect.bottom : top + (anchorRect.height ?? 0);
        const rawX = align === "end" ? right - width : left;
        const rawY = bottom + POPOVER_GAP;
        const above = top - POPOVER_GAP - height;
        const overflowsBelow = viewportHeight > 0 && rawY + height > viewportHeight - POPOVER_EDGE_MARGIN;
        const y = overflowsBelow && above >= POPOVER_EDGE_MARGIN
            ? above
            : viewportHeight > 0
                ? Math.max(POPOVER_EDGE_MARGIN, Math.min(rawY, Math.max(POPOVER_EDGE_MARGIN, viewportHeight - height - POPOVER_EDGE_MARGIN)))
                : rawY;
        const x = viewportWidth > 0
            ? Math.max(POPOVER_EDGE_MARGIN, Math.min(rawX, Math.max(POPOVER_EDGE_MARGIN, viewportWidth - width - POPOVER_EDGE_MARGIN)))
            : rawX;
        panel.style.position = "fixed";
        panel.style.left = `${x}px`;
        panel.style.top = `${y}px`;
    }
    /**
     * One delegated, single-instance tooltip bubble matching the official
     * `Tooltip.module.css`: no border, no shadow, no arrow. Hover/focus targets are
     * found through `data-ui-mod-tooltip` so React may rebuild the trigger at any
     * time; pointer, click, Escape and scroll dismiss it immediately.
     */
    function installOfficialTooltip(doc) {
        if (!doc ||
            !doc.body ||
            typeof doc.body.addEventListener !== "function" ||
            typeof doc.createElement !== "function") {
            return () => { };
        }
        const body = doc.body;
        let node = null;
        let anchor = null;
        let timer = null;
        let disposed = false;
        const clearTimer = () => {
            if (timer !== null) {
                clearTimeout(timer);
                timer = null;
            }
        };
        const hide = () => {
            clearTimer();
            if (node)
                hideRemoveNode(node);
            node = null;
            anchor = null;
        };
        const place = (trigger) => {
            if (!node || disposed)
                return;
            const rect = typeof trigger.getBoundingClientRect === "function"
                ? trigger.getBoundingClientRect()
                : { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };
            const rectBottom = typeof rect.bottom === "number"
                ? rect.bottom
                : (typeof rect.top === "number" ? rect.top : 0) + (typeof rect.height === "number" ? rect.height : 0);
            const measured = typeof node.getBoundingClientRect === "function" ? node.getBoundingClientRect() : null;
            const width = measured && typeof measured.width === "number" && measured.width > 0 ? measured.width : 0;
            const height = measured && typeof measured.height === "number" && measured.height > 0 ? measured.height : 0;
            const end = trigger.getAttribute("data-ui-mod-tooltip-align") === "end";
            const rawX = end
                ? (rect.right ?? 0) - width
                : (rect.left ?? 0) + (rect.width ?? 0) / 2 - width / 2;
            const rawY = rectBottom + 8;
            const viewportWidth = typeof window !== "undefined" && typeof window.innerWidth === "number" ? window.innerWidth : 0;
            const viewportHeight = typeof window !== "undefined" && typeof window.innerHeight === "number" ? window.innerHeight : 0;
            const x = viewportWidth > 0
                ? Math.max(POPOVER_EDGE_MARGIN, Math.min(rawX, Math.max(POPOVER_EDGE_MARGIN, viewportWidth - width - POPOVER_EDGE_MARGIN)))
                : rawX;
            const y = viewportHeight > 0
                ? Math.max(POPOVER_EDGE_MARGIN, Math.min(rawY, Math.max(POPOVER_EDGE_MARGIN, viewportHeight - height - POPOVER_EDGE_MARGIN)))
                : rawY;
            node.style.position = "fixed";
            node.style.left = `${x}px`;
            node.style.top = `${y}px`;
        };
        const show = (trigger) => {
            if (disposed)
                return;
            node = doc.createElement("div");
            node.setAttribute("role", "tooltip");
            node.setAttribute(TOOLTIP_POPUP_ATTR, "true");
            node.textContent = trigger.getAttribute(TOOLTIP_ATTR) ?? "";
            body.appendChild(node);
            place(trigger);
        };
        const schedule = (trigger) => {
            if (disposed || (anchor === trigger && node !== null))
                return;
            hide();
            anchor = trigger;
            timer = setTimeout(() => {
                timer = null;
                if (!disposed && anchor === trigger) {
                    // A React rebuild may have dropped the trigger during the delay; a
                    // detached node would otherwise render a stray bubble at (12, 12).
                    if (trigger.isConnected === false) {
                        hide();
                        return;
                    }
                    show(trigger);
                }
            }, TOOLTIP_DELAY_MS);
        };
        const targetOf = (event, related) => hideClosestAttr(related
            ? (event.relatedTarget ?? null)
            : event.target, TOOLTIP_ATTR);
        const handlers = [
            ["mouseover", (event) => {
                    const target = targetOf(event, false);
                    if (target)
                        schedule(target);
                }],
            ["mouseout", (event) => {
                    const left = targetOf(event, false);
                    if (left && left !== targetOf(event, true))
                        hide();
                }],
            ["focusin", (event) => {
                    const target = targetOf(event, false);
                    if (target)
                        schedule(target);
                }],
            ["focusout", (event) => {
                    const left = targetOf(event, false);
                    if (left && left !== targetOf(event, true))
                        hide();
                }],
            ["pointerdown", () => hide()],
            ["click", () => hide()],
            ["keydown", (event) => {
                    if (event.key === "Escape")
                        hide();
                }],
        ];
        for (const [name, handler] of handlers)
            body.addEventListener(name, handler, true);
        const onScroll = () => hide();
        if (typeof doc.addEventListener === "function")
            doc.addEventListener("scroll", onScroll, true);
        if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
            window.addEventListener("scroll", onScroll, true);
        }
        return () => {
            if (disposed)
                return;
            disposed = true;
            hide();
            for (const [name, handler] of handlers)
                body.removeEventListener?.(name, handler, true);
            if (typeof doc.removeEventListener === "function")
                doc.removeEventListener("scroll", onScroll, true);
            if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
                window.removeEventListener("scroll", onScroll, true);
            }
        };
    }
    /** Strip the official row prefix so storage keys equal `workspaceId`. */
    function workspaceKeyOf(value) {
        return value.startsWith(WORKSPACE_ROW_PREFIX) ? value.slice(WORKSPACE_ROW_PREFIX.length) : value;
    }
    function hideChildElements(el) {
        if (el.children)
            return Array.from(el.children);
        return Array.from(el.childNodes ?? []).filter((node) => node.nodeType === 1);
    }
    function hideReadRowKey(el) {
        const value = el.getAttribute?.(ROW_KEY_ATTR);
        return typeof value === "string" ? value : null;
    }
    function hideCreateElement(tag) {
        return document.createElement(tag);
    }
    function hideCreateSvgElement(tag) {
        if (typeof document.createElementNS === "function") {
            return document.createElementNS("http://www.w3.org/2000/svg", tag);
        }
        return document.createElement(tag);
    }
    /**
     * Reference an official icon from the sprite ui-theme prepends to `body`.
     * No hand-drawn paths and no fill override here: the symbol carries its own
     * `currentColor` geometry.
     */
    function createSpriteIcon(glyph, size) {
        const svg = hideCreateSvgElement("svg");
        svg.setAttribute("width", String(size));
        svg.setAttribute("height", String(size));
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        const use = hideCreateSvgElement("use");
        use.setAttribute("href", `#dsw-icon-${glyph}-regular`);
        svg.appendChild(use);
        return svg;
    }
    function hideClearChildren(el) {
        for (const child of Array.from(el.childNodes ?? []))
            el.removeChild(child);
    }
    function hideRemoveNode(node) {
        if (!node)
            return;
        if (typeof node.remove === "function")
            node.remove();
        else
            node.parentNode?.removeChild(node);
    }
    function hideSetAttr(el, name, value) {
        if (el.getAttribute?.(name) === value)
            return false;
        el.setAttribute?.(name, value);
        return true;
    }
    function hideRemoveAttr(el, name) {
        if (!el.hasAttribute?.(name))
            return false;
        el.removeAttribute?.(name);
        return true;
    }
    function hideClosestAttr(node, attr) {
        let cursor = node;
        while (cursor) {
            if (cursor.nodeType === 1) {
                const el = cursor;
                if (el.hasAttribute?.(attr))
                    return el;
            }
            cursor = cursor.parentNode;
        }
        return null;
    }
    function hideIsInside(node, ancestor) {
        let cursor = node;
        while (cursor) {
            if (cursor === ancestor)
                return true;
            cursor = cursor.parentNode;
        }
        return false;
    }
    /** Find the top-level workspace row of a tree segment, skipping nested groups. */
    function findWorkspaceRow(segment) {
        const own = hideReadRowKey(segment);
        if (own !== null && own.startsWith(WORKSPACE_ROW_PREFIX))
            return segment;
        const queue = [segment];
        while (queue.length > 0) {
            const current = queue.shift();
            if (!current)
                break;
            for (const child of hideChildElements(current)) {
                if (child.getAttribute?.("role") === "group")
                    continue;
                if (child.hasAttribute?.(GROUP_HEADER_ATTR))
                    continue;
                if (child.hasAttribute?.(GROUP_RAIL_ATTR))
                    continue;
                const key = hideReadRowKey(child);
                if (key === null) {
                    queue.push(child);
                    continue;
                }
                if (key.startsWith(WORKSPACE_ROW_PREFIX))
                    return child;
            }
        }
        return null;
    }
    /** The single source of truth for top-level workspace segment discovery. */
    function collectWorkspaceSegments(tree) {
        const segments = [];
        for (const child of hideChildElements(tree)) {
            if (child.hasAttribute?.(GROUP_HEADER_ATTR))
                continue;
            if (child.hasAttribute?.(GROUP_RAIL_ATTR))
                continue;
            const el = child;
            const row = findWorkspaceRow(el);
            if (!row)
                continue;
            const key = workspaceKeyOf(hideReadRowKey(row) ?? "");
            if (key === "")
                continue;
            segments.push({ el, key, row, index: segments.length });
        }
        return segments;
    }
    function readHiddenWorkspaces() {
        try {
            if (typeof localStorage === "undefined")
                return new Set();
            const raw = localStorage.getItem(HIDDEN_STORAGE_KEY);
            if (typeof raw !== "string" || raw === "")
                return new Set();
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed))
                return new Set();
            const keys = new Set();
            for (const entry of parsed) {
                if (typeof entry !== "string")
                    continue;
                const key = workspaceKeyOf(entry.trim());
                if (key !== "")
                    keys.add(key);
            }
            return keys;
        }
        catch {
            // Storage may be unavailable (private mode, quota): hiding still works.
            return new Set();
        }
    }
    function writeHiddenWorkspaces(keys) {
        try {
            if (typeof localStorage === "undefined")
                return;
            const unique = new Set();
            for (const entry of keys) {
                if (typeof entry !== "string")
                    continue;
                const key = workspaceKeyOf(entry.trim());
                if (key !== "")
                    unique.add(key);
            }
            localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify([...unique]));
        }
        catch {
            // A failed write must never stop the visual state from applying.
        }
    }
    function clearInlineStyle(el) {
        if (!el.style)
            return;
        for (const name of ["position", "left", "top", "zIndex", "z-index", "width", "maxHeight", "max-height"]) {
            if (typeof el.style.removeProperty === "function")
                el.style.removeProperty(name);
            else
                delete el.style[name];
        }
    }
    function noopHider() {
        const hidden = new Set();
        return {
            hidden,
            isHidden: () => false,
            hide: () => { },
            unhide: () => { },
            unhideAll: () => { },
            subscribe: () => () => { },
            refresh: () => { },
            dispose: () => { },
        };
    }
    /**
     * Install the visibility controller. The returned handle is always usable,
     * even when the host has no DOM or `MutationObserver`.
     */
    function createWorkspaceHider(options) {
        if (typeof document === "undefined" ||
            typeof MutationObserver === "undefined" ||
            !document.body ||
            typeof document.body.querySelectorAll !== "function" ||
            typeof document.body.addEventListener !== "function") {
            return noopHider();
        }
        const body = document.body;
        const hidden = readHiddenWorkspaces();
        const listeners = new Set();
        const marked = new Set();
        /** Official action clusters widened by our stylesheet; cleaned up on dispose. */
        const markedClusters = new Set();
        /** Plugin button keyed by the official header it was injected into. */
        const buttons = new Map();
        const buttonSlashed = new WeakMap();
        let disposed = false;
        let scheduled = false;
        let panel = null;
        let panelAnchor = null;
        let panelItems = [];
        let segments = [];
        const label = (key) => {
            const text = options.t(key);
            return typeof text === "string" && text !== "" ? text : key;
        };
        const notify = () => {
            for (const listener of Array.from(listeners)) {
                try {
                    listener();
                }
                catch (error) {
                    console.error("dsh-ui-mod: workspace-hide listener failed", error);
                }
            }
        };
        function unmarkCluster(el) {
            if (!el || !markedClusters.has(el))
                return;
            hideRemoveAttr(el, ATTR.hiddenWorkspaceCluster);
            markedClusters.delete(el);
        }
        /**
         * Mount one inline hide button per top-level workspace row, immediately
         * after the official `···` trigger and before the new-session button. The
         * official `span.rowActions` is never re-owned: we only insert our own node
         * and remove it again when the row disappears or stops being top-level.
         */
        const syncRowButtons = (topLevel) => {
            const live = new Set();
            for (const segment of topLevel) {
                const trigger = segment.row.querySelector?.("button[data-context-menu-trigger]");
                if (!trigger)
                    continue;
                // Real DOM wraps the trigger in a `display:contents` factory span; the
                // fake DOM has no wrapper. Anchor on the wrapper when present, but our
                // button always goes into the outer `span.rowActions` next to it.
                const anchor = trigger.parentElement?.hasAttribute?.("data-slot-factory")
                    ? trigger.parentElement
                    : trigger;
                const cluster = anchor.parentElement;
                if (!cluster)
                    continue;
                let button = cluster.querySelector?.(`[${ROW_BUTTON_ATTR}]`);
                if (!button) {
                    button = hideCreateElement("button");
                    button.setAttribute("type", "button");
                    button.setAttribute(ROW_BUTTON_ATTR, "true");
                    button.className = WH_CLASS.rowButton;
                    button.appendChild(createSpriteIcon("eye-off-outline", 14));
                }
                // Re-anchor on every sync: a React rebuild can move the factory wrapper
                // behind our button even when the button itself was not replaced.
                if (button.parentElement !== cluster || button.previousSibling !== anchor) {
                    if (typeof cluster.insertBefore === "function")
                        cluster.insertBefore(button, anchor.nextSibling ?? null);
                    else
                        cluster.appendChild(button);
                }
                hideSetAttr(button, ROW_KEY_DATA_ATTR, segment.key);
                hideSetAttr(button, "aria-label", label("workspaceHide.hide"));
                hideSetAttr(button, TOOLTIP_ATTR, label("workspaceHide.hide"));
                live.add(button);
            }
            if (typeof document.querySelectorAll === "function") {
                for (const node of Array.from(document.querySelectorAll(`[${ROW_BUTTON_ATTR}]`))) {
                    if (!live.has(node))
                        hideRemoveNode(node);
                }
            }
        };
        const applyAttributes = () => {
            const trees = typeof document.querySelectorAll === "function"
                ? Array.from(document.querySelectorAll(HIDE_TREE_SELECTOR))
                : [];
            const found = [];
            for (const tree of trees) {
                if (!tree || tree.nodeType !== 1)
                    continue;
                found.push(...collectWorkspaceSegments(tree));
            }
            segments = found;
            syncRowButtons(found);
            // Prune against the official workspace list, never against the currently
            // rendered tree: an "only archived" or flat view legitimately omits some
            // workspaces while they still exist. Without the service, keep stale keys
            // rather than risking a false deletion.
            const service = options.getWorkspaces?.() ?? null;
            if (Array.isArray(service)) {
                const authoritative = new Set();
                for (const item of service) {
                    const key = workspaceKeyOf(item.key);
                    if (key !== "")
                        authoritative.add(key);
                }
                let pruned = false;
                for (const key of Array.from(hidden)) {
                    if (authoritative.has(key))
                        continue;
                    hidden.delete(key);
                    pruned = true;
                }
                if (pruned) {
                    writeHiddenWorkspaces(hidden);
                    notify();
                }
            }
            const liveEls = new Set();
            let changed = false;
            for (const segment of found) {
                liveEls.add(segment.el);
                const next = hidden.has(segment.key) ? "true" : null;
                if (next === "true")
                    changed = hideSetAttr(segment.el, ATTR.hiddenWorkspace, "true") || changed;
                else
                    changed = hideRemoveAttr(segment.el, ATTR.hiddenWorkspace) || changed;
                if (next === "true")
                    marked.add(segment.el);
            }
            for (const el of Array.from(marked)) {
                if (liveEls.has(el))
                    continue;
                changed = hideRemoveAttr(el, ATTR.hiddenWorkspace) || changed;
                marked.delete(el);
            }
            // A flat/session-only tree has no hideable segments, but a previously
            // hidden workspace can still be restored from an official title, so the
            // button follows the menu-item count rather than the segment count.
            const items = menuItems();
            const headers = items.length > 0 && typeof document.querySelectorAll === "function"
                ? Array.from(document.querySelectorAll(HEADER_SELECTOR))
                : [];
            const liveHeaders = new Set(headers);
            for (const [header, button] of Array.from(buttons.entries())) {
                if (liveHeaders.has(header) && button.parentNode !== null && hideIsInside(button, header))
                    continue;
                // A React rebuild may have dropped the anchored button; a menu left open
                // would otherwise float next to a node nobody can see any more.
                if (panelAnchor === button)
                    closePanel();
                unmarkCluster(button.parentElement);
                hideRemoveNode(button);
                buttons.delete(header);
            }
            for (const header of headers) {
                let button = buttons.get(header);
                if (button && button.parentNode !== null && hideIsInside(button, header)) {
                    updateButton(button);
                    continue;
                }
                button = hideCreateElement("button");
                button.setAttribute("type", "button");
                button.setAttribute(BUTTON_ATTR, "true");
                button.className = WH_CLASS.button;
                button.setAttribute("aria-label", label("workspaceHide.menuLabel"));
                button.setAttribute(TOOLTIP_ATTR, label("workspaceHide.menuLabel"));
                button.setAttribute("aria-haspopup", "menu");
                if (panel !== null)
                    button.setAttribute("aria-controls", PANEL_ID);
                button.setAttribute("aria-expanded", panel !== null && panelAnchor === button ? "true" : "false");
                button.appendChild(createSpriteIcon(hidden.size > 0 ? "eye-off-outline" : "eye-outline", 16));
                buttonSlashed.set(button, hidden.size > 0);
                const cluster = findActionCluster(header);
                // Official order: search → view options → visibility → add workspace.
                // A bare header with fewer than two actions has no "add" button to
                // precede, so it keeps the simple append fallback.
                const last = cluster.children[cluster.children.length - 1] ?? null;
                if (cluster.children.length >= 2)
                    cluster.insertBefore(button, last);
                else
                    cluster.appendChild(button);
                buttons.set(header, button);
            }
            if (items.length === 0 && panel !== null)
                closePanel();
            if (changed)
                options.onLayoutChange?.();
        };
        /**
         * Inject only into the official trailing action cluster; the workspace rows
         * stay untouched. The real header is `span.sectionLabel → div.searchSlot
         * (button + input) → div.headerActions`, so walking forward would drop the
         * button into the search pill. Scan direct children from the back for the
         * last node with a button and no input, then fall back to the last buttoned
         * div, then to the header itself.
         */
        const containsTag = (root, tag) => {
            const queue = [root];
            while (queue.length > 0) {
                const current = queue.shift();
                if (!current)
                    break;
                for (const child of hideChildElements(current)) {
                    if (child.tagName === tag)
                        return true;
                    queue.push(child);
                }
            }
            return false;
        };
        const findActionCluster = (header) => {
            const children = hideChildElements(header).filter((child) => child.tagName !== "BUTTON").reverse();
            const wanted = children.find((child) => containsTag(child, "BUTTON") && !containsTag(child, "INPUT"));
            const cluster = (wanted ??
                children.find((child) => child.tagName === "DIV" && containsTag(child, "BUTTON")));
            if (!cluster)
                return header;
            // Only a real action cluster gets the widening marker; a bare header
            // fallback must not inherit the extra max-width.
            if (hideSetAttr(cluster, ATTR.hiddenWorkspaceCluster, "true")) {
                markedClusters.add(cluster);
            }
            return cluster;
        };
        const updateButton = (button) => {
            const slashed = hidden.size > 0;
            if (buttonSlashed.get(button) !== slashed) {
                hideClearChildren(button);
                button.appendChild(createSpriteIcon(slashed ? "eye-off-outline" : "eye-outline", 16));
                buttonSlashed.set(button, slashed);
            }
            hideSetAttr(button, "aria-expanded", panel !== null && panelAnchor === button ? "true" : "false");
            hideSetAttr(button, "aria-label", label("workspaceHide.menuLabel"));
            hideSetAttr(button, TOOLTIP_ATTR, label("workspaceHide.menuLabel"));
            if (panel !== null)
                hideSetAttr(button, "aria-controls", PANEL_ID);
            else
                hideRemoveAttr(button, "aria-controls");
        };
        const menuItems = () => {
            const service = options.getWorkspaces?.() ?? null;
            const list = Array.isArray(service) ? service : [];
            const titles = new Map();
            for (const item of list) {
                const key = workspaceKeyOf(item.key);
                const title = typeof item.title === "string" ? item.title.trim() : "";
                if (key !== "" && title !== "" && !titles.has(key))
                    titles.set(key, title);
            }
            const result = [];
            const seen = new Set();
            // Top-level segments are the hideable set; their row text is the fallback
            // when the official view has no title yet.
            for (const segment of segments) {
                if (seen.has(segment.key))
                    continue;
                seen.add(segment.key);
                result.push({
                    key: segment.key,
                    title: titles.get(segment.key) ?? segment.row.textContent?.trim() ?? segment.key,
                });
            }
            // Keys hidden elsewhere (flat view, only-archived filter) remain restorable
            // from the official title. Unhidden non-segment workspaces are omitted:
            // they cannot be hidden from here, so listing them would be a dead action.
            for (const item of list) {
                const key = workspaceKeyOf(item.key);
                if (key === "" || seen.has(key) || !hidden.has(key))
                    continue;
                seen.add(key);
                result.push({ key, title: titles.get(key) ?? key });
            }
            return result;
        };
        const renderPanel = () => {
            if (!panel)
                return;
            hideClearChildren(panel);
            panelItems = menuItems();
            const caption = hideCreateElement("div");
            caption.className = WG_CLASS.label;
            caption.textContent = label("workspaceHide.sectionLabel");
            panel.appendChild(caption);
            const list = hideCreateElement("div");
            list.className = WH_CLASS.list;
            list.setAttribute("role", "group");
            if (panelItems.length === 0) {
                const empty = hideCreateElement("div");
                empty.className = WG_CLASS.label;
                empty.textContent = label("workspaceHide.empty");
                list.appendChild(empty);
            }
            for (const item of panelItems) {
                const visible = !hidden.has(item.key);
                const button = hideCreateElement("button");
                button.setAttribute("type", "button");
                button.setAttribute(HIDE_ACTION_ATTR, "toggle");
                button.setAttribute(KEY_ATTR, item.key);
                button.setAttribute("role", "menuitemcheckbox");
                button.setAttribute("aria-checked", visible ? "true" : "false");
                button.className = WG_CLASS.item;
                const icon = hideCreateElement("span");
                icon.className = WG_CLASS.itemIcon;
                icon.setAttribute("aria-hidden", "true");
                icon.appendChild(createSpriteIcon("folder-close", 14));
                button.appendChild(icon);
                const name = hideCreateElement("span");
                name.className = WG_CLASS.itemName;
                name.textContent = item.title || item.key;
                button.appendChild(name);
                const check = hideCreateElement("span");
                check.className = WH_CLASS.check;
                check.setAttribute("aria-hidden", "true");
                if (visible)
                    check.appendChild(createSpriteIcon("check-outline", 14));
                button.appendChild(check);
                list.appendChild(button);
            }
            panel.appendChild(list);
            const separator = hideCreateElement("div");
            separator.className = WG_CLASS.separator;
            separator.setAttribute("aria-hidden", "true");
            panel.appendChild(separator);
            const unhideAll = hideCreateElement("button");
            unhideAll.setAttribute("type", "button");
            unhideAll.setAttribute(HIDE_ACTION_ATTR, "unhide-all");
            unhideAll.className = `${WG_CLASS.item} ${WG_CLASS.primary}`;
            const icon = hideCreateElement("span");
            icon.className = WG_CLASS.itemIcon;
            icon.setAttribute("aria-hidden", "true");
            icon.appendChild(createSpriteIcon("eye-outline", 14));
            unhideAll.appendChild(icon);
            const name = hideCreateElement("span");
            name.className = WG_CLASS.itemName;
            name.textContent = label("workspaceHide.unhideAll");
            unhideAll.appendChild(name);
            // `disabled` is a boolean attribute: disabled="false" still disables it.
            if (hidden.size === 0)
                unhideAll.setAttribute("disabled", "true");
            else
                unhideAll.removeAttribute("disabled");
            unhideAll.setAttribute("aria-disabled", hidden.size === 0 ? "true" : "false");
            panel.appendChild(unhideAll);
        };
        const closePanel = () => {
            if (panel !== null) {
                clearInlineStyle(panel);
                hideRemoveNode(panel);
                panel = null;
            }
            panelAnchor = null;
            panelItems = [];
            for (const button of buttons.values()) {
                hideSetAttr(button, "aria-expanded", "false");
                hideRemoveAttr(button, "aria-controls");
            }
        };
        const positionPanel = (anchor) => {
            if (!panel)
                return;
            const rect = anchor.getBoundingClientRect?.() ?? { top: 0, left: 0, right: 0, bottom: 0 };
            positionPopover(panel, rect, "end", HIDE_MENU_WIDTH, HIDE_MENU_HEIGHT);
        };
        const openPanel = (anchor) => {
            closePanel();
            panel = hideCreateElement("div");
            panel.setAttribute(PANEL_ATTR, "true");
            panel.setAttribute("id", PANEL_ID);
            panel.setAttribute("role", "menu");
            panel.className = `${WG_CLASS.panel} ${WG_CLASS.menu}`;
            panelAnchor = anchor;
            renderPanel();
            body.appendChild(panel);
            positionPanel(anchor);
            for (const button of buttons.values()) {
                hideSetAttr(button, "aria-expanded", button === anchor ? "true" : "false");
                if (button === anchor)
                    hideSetAttr(button, "aria-controls", PANEL_ID);
                else
                    hideRemoveAttr(button, "aria-controls");
            }
        };
        const handlePanelAction = (holder) => {
            const action = holder.getAttribute(HIDE_ACTION_ATTR);
            if (action === "toggle") {
                const key = workspaceKeyOf((holder.getAttribute(KEY_ATTR) ?? "").trim());
                if (key === "")
                    return;
                if (hidden.has(key))
                    unhide([key]);
                else
                    hide([key]);
                renderPanel();
                for (const button of buttons.values())
                    updateButton(button);
                return;
            }
            if (action === "unhide-all") {
                unhideAll();
                renderPanel();
                for (const button of buttons.values())
                    updateButton(button);
            }
        };
        const onBodyClick = (event) => {
            if (disposed)
                return;
            const target = event.target;
            if (!target || target.nodeType !== 1) {
                closePanel();
                return;
            }
            const rowButton = hideClosestAttr(target, ROW_BUTTON_ATTR);
            if (rowButton) {
                event.preventDefault?.();
                event.stopPropagation?.();
                closePanel();
                const key = workspaceKeyOf((rowButton.getAttribute(ROW_KEY_DATA_ATTR) ?? "").trim());
                if (key !== "")
                    hide([key]);
                return;
            }
            if (panel && hideIsInside(target, panel)) {
                event.preventDefault?.();
                event.stopPropagation?.();
                const holder = hideClosestAttr(target, HIDE_ACTION_ATTR);
                if (holder)
                    handlePanelAction(holder);
                return;
            }
            const button = hideClosestAttr(target, BUTTON_ATTR);
            if (button && [...buttons.values()].includes(button)) {
                event.preventDefault?.();
                event.stopPropagation?.();
                if (panel && panelAnchor === button)
                    closePanel();
                else
                    openPanel(button);
                return;
            }
            closePanel();
        };
        const onKeyDown = (event) => {
            if (disposed || event.key !== "Escape" || panel === null)
                return;
            event.preventDefault?.();
            event.stopPropagation?.();
            closePanel();
        };
        const scheduleSync = () => {
            if (disposed || scheduled)
                return;
            scheduled = true;
            const run = () => {
                scheduled = false;
                if (!disposed)
                    applyAttributes();
            };
            if (typeof queueMicrotask === "function")
                queueMicrotask(run);
            else
                void Promise.resolve().then(run);
        };
        const onMutations = (records) => {
            if (disposed)
                return;
            if (Array.isArray(records) && records.length > 0) {
                for (const record of records) {
                    if (record.type !== "childList")
                        continue;
                    const changed = [...Array.from(record.addedNodes ?? []), ...Array.from(record.removedNodes ?? [])];
                    if (changed.some((node) => node.nodeType === 1 && node !== panel)) {
                        scheduleSync();
                        return;
                    }
                }
                return;
            }
            scheduleSync();
        };
        function hide(keys) {
            if (disposed)
                return;
            let changed = false;
            for (const entry of keys) {
                const key = workspaceKeyOf(entry.trim());
                // Only a top-level workspace segment can be hidden. Nested subworkspaces
                // in workspace-tree and absent workspaces are silently ignored.
                if (key === "" || hidden.has(key) || !segments.some((segment) => segment.key === key))
                    continue;
                hidden.add(key);
                changed = true;
            }
            if (!changed)
                return;
            writeHiddenWorkspaces(hidden);
            applyAttributes();
            notify();
        }
        function unhide(keys) {
            if (disposed)
                return;
            let changed = false;
            for (const entry of keys) {
                const key = workspaceKeyOf(entry.trim());
                if (!hidden.delete(key))
                    continue;
                changed = true;
            }
            if (!changed)
                return;
            writeHiddenWorkspaces(hidden);
            applyAttributes();
            notify();
        }
        function unhideAll() {
            if (disposed || hidden.size === 0)
                return;
            unhide([...hidden]);
        }
        const observer = new MutationObserver(onMutations);
        observer.observe(body, { childList: true, subtree: true });
        body.addEventListener("click", onBodyClick, true);
        body.addEventListener("keydown", onKeyDown, true);
        applyAttributes();
        const handle = {
            hidden,
            isHidden: (key) => hidden.has(workspaceKeyOf(key)),
            hide,
            unhide,
            unhideAll,
            subscribe: (fn) => {
                if (disposed)
                    return () => { };
                listeners.add(fn);
                return () => {
                    listeners.delete(fn);
                };
            },
            refresh: () => {
                if (!disposed)
                    applyAttributes();
            },
            dispose: () => {
                if (disposed)
                    return;
                disposed = true;
                scheduled = false;
                observer.disconnect();
                body.removeEventListener?.("click", onBodyClick, true);
                body.removeEventListener?.("keydown", onKeyDown, true);
                closePanel();
                for (const button of buttons.values()) {
                    clearInlineStyle(button);
                    hideRemoveNode(button);
                }
                buttons.clear();
                if (typeof document.querySelectorAll === "function") {
                    for (const node of Array.from(document.querySelectorAll(`[${ROW_BUTTON_ATTR}]`))) {
                        hideRemoveNode(node);
                    }
                }
                for (const cluster of markedClusters)
                    hideRemoveAttr(cluster, ATTR.hiddenWorkspaceCluster);
                markedClusters.clear();
                for (const el of marked)
                    hideRemoveAttr(el, ATTR.hiddenWorkspace);
                marked.clear();
                segments = [];
                listeners.clear();
            },
        };
        return handle;
    }

    // ── src/hover-models.ts ───────────────────────────────────────────────

    // ── Subagent model rows in the official HoverCard ───────────────────────────
    /** The official panel-details card carries this stable semantic attribute. */
    const HOVER_CARD_SELECTOR = "[data-session-panel-details]";
    /** Our injected row; also the attribute the cleanup/dispose path removes. */
    const HOVER_MODEL_SELECTOR = "[data-ui-mod-hover-model]";
    /** Idempotence key recorded on the card, so our own mutation cannot loop. */
    const HOVER_KEY_ATTRIBUTE = "data-ui-mod-hover-model-key";
    const isOwnHoverNode = (node) => Boolean(node.hasAttribute("data-ui-mod-hover-model") || node.classList.contains("ui-mod-hoverModel"));
    function removeHoverNode(node) {
        if (!node)
            return;
        node.parentNode?.removeChild(node);
    }
    function isInsideHoverCard(node) {
        let cursor = node;
        while (cursor) {
            if (cursor.nodeType === 1 && cursor.hasAttribute?.("data-session-panel-details")) {
                return true;
            }
            cursor = cursor.parentNode;
        }
        return false;
    }
    function nodeMatchesOrContainsHoverCard(node) {
        if (node.nodeType !== 1)
            return false;
        const el = node;
        if (el.hasAttribute?.("data-session-panel-details"))
            return true;
        if (typeof el.querySelector === "function" && el.querySelector(HOVER_CARD_SELECTOR) !== null)
            return true;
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
    function installSubagentHoverModels({ getRoutes, label }) {
        if (typeof document === "undefined" ||
            typeof MutationObserver === "undefined" ||
            !document.body ||
            typeof document.querySelectorAll !== "function") {
            const noop = Object.assign(() => { }, { refresh: () => { } });
            return noop;
        }
        const cardChildren = (card) => Array.from(card.children).filter((node) => !isOwnHoverNode(node));
        const ownNodes = (card) => Array.from(card.querySelectorAll(HOVER_MODEL_SELECTOR));
        const stripCard = (card) => {
            for (const node of ownNodes(card))
                removeHoverNode(node);
            card.removeAttribute?.(HOVER_KEY_ATTRIBUTE);
        };
        const processCard = (card) => {
            const children = cardChildren(card);
            const titleEl = children[0] ?? card.firstElementChild;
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
            const primaryMatches = (Array.isArray(routes) ? routes : []).filter((candidate) => candidate && candidate.primaryLabel === titleText);
            let route = null;
            if (primaryMatches.length === 1) {
                route = primaryMatches[0] ?? null;
            }
            else if (primaryMatches.length > 1) {
                // Siblings can share a display name; the owner line tells them apart.
                const secondaryMatches = primaryMatches.filter((candidate) => candidate.secondaryLabel && secondaryText.includes(candidate.secondaryLabel));
                if (secondaryMatches.length === 1)
                    route = secondaryMatches[0] ?? null;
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
            if (existing && card.getAttribute?.(HOVER_KEY_ATTRIBUTE) === key)
                return;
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
        const processAll = () => {
            if (!document.body || typeof document.querySelectorAll !== "function")
                return;
            for (const card of Array.from(document.querySelectorAll(HOVER_CARD_SELECTOR)))
                processCard(card);
        };
        let scheduled = false;
        let disposed = false;
        const shouldSchedule = (records) => {
            if (!Array.isArray(records) || records.length === 0)
                return true;
            let docHasCard = null;
            const hasCard = () => {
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
                    if (isInsideHoverCard(mutation.target))
                        return true;
                    continue;
                }
                if (mutation.type === "childList") {
                    if (hasCard())
                        return true;
                    for (const added of Array.from(mutation.addedNodes ?? [])) {
                        if (nodeMatchesOrContainsHoverCard(added))
                            return true;
                    }
                    continue;
                }
                return true;
            }
            return false;
        };
        const scheduleProcess = () => {
            if (disposed || scheduled)
                return;
            scheduled = true;
            queueMicrotask(() => {
                scheduled = false;
                if (disposed)
                    return;
                processAll();
            });
        };
        processAll();
        const observer = new MutationObserver((records) => {
            if (shouldSchedule(records))
                scheduleProcess();
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
        const dispose = Object.assign(() => {
            disposed = true;
            scheduled = false;
            observer.disconnect();
            if (typeof document.querySelectorAll !== "function")
                return;
            for (const node of Array.from(document.querySelectorAll(HOVER_MODEL_SELECTOR)))
                removeHoverNode(node);
            for (const card of Array.from(document.querySelectorAll(HOVER_CARD_SELECTOR))) {
                card.removeAttribute(HOVER_KEY_ATTRIBUTE);
            }
        }, { refresh: processAll });
        return dispose;
    }

    // ── src/step-accordion.ts ─────────────────────────────────────────────

    /**
     * Progressive step accordion controller (`stepAutoAccordion`).
     *
     * Automatically expands the currently active non-body step (thinking or tool
     * call) one at a time using DSH's unified flow-container invariants
     * (`[data-chat-flow-kind="tool-call"]` and `[data-variant="think"]`, with a
     * lightweight attribute fallback for standalone fixtures), collapses prior steps
     * as execution advances, and collapses the outer `[data-step-process]` group
     * when steps finish or when assistant body text begins streaming. Respects all
     * manual user clicks, never steals focus/caret from active inputs, and never
     * reparents or mutates React-owned DOM structure.
     */
    const GROUP_COLLAPSE_DELAY_MS = 150;
    const PRIMARY_STEP_SELECTOR = '[data-chat-flow-kind="tool-call"], [data-variant="think"]';
    const FALLBACK_STEP_SELECTOR = '[data-variant][data-state], [data-tool][data-state], [data-inspect-scope][data-state], [data-program-call][data-state]';
    const ALL_STEP_SELECTOR = `${PRIMARY_STEP_SELECTOR}, ${FALLBACK_STEP_SELECTOR}`;
    const GROUP_SELECTOR = "[data-step-process]";
    const GROUP_BUTTON_SELECTOR = "button[aria-expanded][aria-controls]";
    const TURN_PROCESS_SELECTOR = "button[data-turn-process]";
    const ASSISTANT_STEP_SELECTOR = '[data-chat-flow-kind="assistant-step"]';
    const SHIMMER_ACTIVE_SELECTOR = '[data-shimmer="true"]';
    const STEP_TOGGLE_SELECTOR = "[data-disclosure-row][aria-expanded], [data-disclosure-header] button[aria-expanded]";
    const GENERIC_STEP_TOGGLE_SELECTOR = '[role="button"][aria-expanded], button[aria-expanded], [data-expandable][aria-expanded], [data-sample][aria-expanded]';
    const NON_STEP_FLOW_KINDS = new Set([
        "ui-mod-system-prompt",
        "system-prompt",
        "turn-process",
        "turn-tail",
        "user",
    ]);
    function getParentElement(node) {
        let cursor = node ? node.parentNode : null;
        while (cursor) {
            if (cursor.nodeType === 1)
                return cursor;
            cursor = cursor.parentNode;
        }
        return null;
    }
    function closestMatch(start, predicate) {
        let cursor = start;
        while (cursor) {
            if (predicate(cursor))
                return cursor;
            cursor = getParentElement(cursor);
        }
        return null;
    }
    function isNonStepFlowKind(el) {
        const kind = el.getAttribute("data-chat-flow-kind");
        return kind !== null && NON_STEP_FLOW_KINDS.has(kind);
    }
    function isInsideNonStepFlowKind(el) {
        return closestMatch(el, isNonStepFlowKind) !== null;
    }
    function isInertSubtree(el) {
        return closestMatch(el, (node) => node.hasAttribute("inert")) !== null;
    }
    function isToolCallContainer(el) {
        return el.getAttribute("data-chat-flow-kind") === "tool-call";
    }
    function isThinkStep(el) {
        return el.getAttribute("data-variant") === "think";
    }
    function isPrimaryStep(el) {
        return isToolCallContainer(el) || isThinkStep(el);
    }
    function isFallbackStep(el) {
        if (!el.hasAttribute("data-state"))
            return false;
        return (el.hasAttribute("data-variant") ||
            el.hasAttribute("data-tool") ||
            el.hasAttribute("data-inspect-scope") ||
            el.hasAttribute("data-program-call"));
    }
    function isStepCandidate(el) {
        return (isPrimaryStep(el) || isFallbackStep(el)) && !isInsideNonStepFlowKind(el);
    }
    function isPopupTrigger(el) {
        const popup = el.getAttribute("aria-haspopup");
        return popup === "menu" || popup === "listbox" || popup === "dialog";
    }
    function belongsToStep(el, stepEl) {
        if (isInertSubtree(stepEl) || isInsideNonStepFlowKind(stepEl))
            return false;
        if (el === stepEl)
            return true;
        const stepIsToolCall = isToolCallContainer(stepEl);
        let cursor = el;
        while (cursor && cursor !== stepEl) {
            if (cursor.hasAttribute("inert"))
                return false;
            if (cursor.hasAttribute("data-subcalls"))
                return false;
            if (isNonStepFlowKind(cursor))
                return false;
            if (cursor !== el) {
                if (stepIsToolCall) {
                    if (isPrimaryStep(cursor))
                        return false;
                }
                else if (isStepCandidate(cursor)) {
                    return false;
                }
            }
            cursor = getParentElement(cursor);
        }
        return cursor === stepEl;
    }
    function isValidDisclosureToggle(el, stepEl) {
        if (!el.hasAttribute("aria-expanded"))
            return false;
        if (isPopupTrigger(el))
            return false;
        return belongsToStep(el, stepEl);
    }
    function resolveOwnerStep(toggleEl) {
        let cursor = toggleEl;
        let outerStep = null;
        while (cursor) {
            if (cursor.hasAttribute("inert"))
                return null;
            if (cursor.hasAttribute("data-step-process"))
                break;
            if (cursor !== toggleEl && cursor.hasAttribute("data-subcalls"))
                return null;
            if (isNonStepFlowKind(cursor))
                return null;
            if (isStepCandidate(cursor)) {
                outerStep = cursor;
            }
            cursor = getParentElement(cursor);
        }
        return outerStep;
    }
    function isStepActive(stepEl) {
        if (isInertSubtree(stepEl) || isInsideNonStepFlowKind(stepEl))
            return false;
        const visit = (node) => {
            if (node !== stepEl && (node.hasAttribute("inert") || node.hasAttribute("data-subcalls"))) {
                return false;
            }
            const state = node.getAttribute("data-state");
            if (state === "running" || state === "preparing")
                return true;
            if (node.getAttribute("data-shimmer") === "true")
                return true;
            for (const child of Array.from(node.childNodes ?? [])) {
                if (child.nodeType === 1 && visit(child))
                    return true;
            }
            return false;
        };
        return visit(stepEl);
    }
    function isCollapsibleGroup(groupEl) {
        return !groupEl.hasAttribute("data-group-expanded-mode");
    }
    function findGroupHeaderButton(groupEl) {
        const buttons = Array.from(groupEl.querySelectorAll(GROUP_BUTTON_SELECTOR));
        for (const btn of buttons) {
            if (closestMatch(btn, (el) => el.hasAttribute("data-step-process")) === groupEl) {
                return btn;
            }
        }
        return null;
    }
    function findStepToggle(stepEl) {
        if (isValidDisclosureToggle(stepEl, stepEl)) {
            return stepEl;
        }
        for (const candidate of Array.from(stepEl.querySelectorAll(STEP_TOGGLE_SELECTOR))) {
            if (isValidDisclosureToggle(candidate, stepEl))
                return candidate;
        }
        for (const candidate of Array.from(stepEl.querySelectorAll(GENERIC_STEP_TOGGLE_SELECTOR))) {
            if (isValidDisclosureToggle(candidate, stepEl))
                return candidate;
        }
        return null;
    }
    function isGroupStreaming(headerBtn) {
        return headerBtn.querySelector(SHIMMER_ACTIVE_SELECTOR) !== null;
    }
    function isElementFollowing(anchor, target) {
        if (typeof anchor.compareDocumentPosition === "function") {
            const pos = anchor.compareDocumentPosition(target);
            // 4 === DOCUMENT_POSITION_FOLLOWING, 16 === DOCUMENT_POSITION_CONTAINED_BY
            return (pos & 4) !== 0 && (pos & 16) === 0;
        }
        let seenAnchor = false;
        const visit = (node) => {
            if (node === anchor) {
                seenAnchor = true;
            }
            else if (node === target) {
                return seenAnchor;
            }
            for (const child of Array.from(node.childNodes ?? [])) {
                if (visit(child))
                    return true;
            }
            return false;
        };
        return document.body ? visit(document.body) : false;
    }
    function hasMarkdownClass(el) {
        const cls = typeof el.className === "string" ? el.className : (el.getAttribute("class") ?? "");
        if (cls === "")
            return false;
        if (cls.includes("markdown"))
            return true;
        return cls.split(/\s+/).includes("md-prose");
    }
    function hasMarkdownOrTextContent(root) {
        const visit = (node) => {
            if (node.nodeType === 3) {
                return (node.textContent ?? "").trim() !== "";
            }
            if (node.nodeType !== 1)
                return false;
            const el = node;
            if (el !== root) {
                if (el.getAttribute("data-variant") === "think")
                    return false;
                if (el.hasAttribute("hidden"))
                    return false;
                if (hasMarkdownClass(el))
                    return true;
            }
            for (const child of Array.from(el.childNodes ?? [])) {
                if (visit(child))
                    return true;
            }
            return false;
        };
        return visit(root);
    }
    function isTurnSettled(turn) {
        if (turn === null || turn === "")
            return false;
        for (const btn of Array.from(document.querySelectorAll(TURN_PROCESS_SELECTOR))) {
            if (btn.getAttribute("data-turn-process") === turn)
                return true;
        }
        return false;
    }
    function hasAnchorBodyOutput(turnAttr, anchor) {
        for (const node of Array.from(document.querySelectorAll(ASSISTANT_STEP_SELECTOR))) {
            const nodeTurn = node.getAttribute("data-chat-turn");
            if (turnAttr !== null && turnAttr !== "") {
                if (nodeTurn !== turnAttr)
                    continue;
            }
            else if (nodeTurn !== null && nodeTurn !== "") {
                continue;
            }
            if (node.getAttribute("data-chat-group-part") === "reasoning")
                continue;
            if (closestMatch(node, (el) => el.hasAttribute("data-step-process")) !== null)
                continue;
            if (!isElementFollowing(anchor, node))
                continue;
            if (hasMarkdownOrTextContent(node))
                return true;
        }
        return false;
    }
    function hasBodyOutputStarted(groupEl) {
        const turn = groupEl.getAttribute("data-chat-turn");
        if (isTurnSettled(turn))
            return true;
        return hasAnchorBodyOutput(turn, groupEl);
    }
    function getTurnKey(el) {
        const turnHost = closestMatch(el, (node) => node.hasAttribute("data-chat-turn"));
        const turn = turnHost?.getAttribute("data-chat-turn");
        return turn !== null && turn !== undefined && turn !== "" ? turn : "__root__";
    }
    function collectStepElements(root = document) {
        const raw = Array.from(root.querySelectorAll(ALL_STEP_SELECTOR));
        const accepted = new Set();
        const result = [];
        for (const el of raw) {
            if (accepted.has(el))
                continue;
            if (isInertSubtree(el) || isInsideNonStepFlowKind(el))
                continue;
            if (closestMatch(el, (node) => node.hasAttribute("data-subcalls")) !== null)
                continue;
            if (closestMatch(getParentElement(el), (anc) => accepted.has(anc)) !== null)
                continue;
            accepted.add(el);
            result.push(el);
        }
        return result;
    }
    function groupHasActiveStep(groupEl) {
        for (const step of collectStepElements(groupEl)) {
            if (isStepActive(step))
                return true;
        }
        return false;
    }
    function nodeMatchesRelevant(el) {
        if (el.hasAttribute("data-step-process") ||
            el.getAttribute("data-chat-flow-kind") === "assistant-step" ||
            el.hasAttribute("data-turn-process") ||
            el.hasAttribute("data-chat-turn") ||
            isStepCandidate(el)) {
            return true;
        }
        if (typeof el.querySelector === "function") {
            return (el.querySelector(`${GROUP_SELECTOR}, ${ALL_STEP_SELECTOR}, ${ASSISTANT_STEP_SELECTOR}, ${TURN_PROCESS_SELECTOR}`) !== null);
        }
        return false;
    }
    function isElementInContainer(container, node) {
        if (!node)
            return false;
        if (typeof container.contains === "function") {
            return container.contains(node);
        }
        let cursor = node;
        while (cursor) {
            if (cursor === container)
                return true;
            cursor = cursor.parentNode;
        }
        return false;
    }
    function saveActiveFocusAndSelection() {
        const rawActive = document.activeElement;
        if (!rawActive || rawActive.nodeType !== 1)
            return null;
        if (rawActive === document.body || rawActive === document.documentElement)
            return null;
        const prevActive = rawActive;
        const tag = prevActive.tagName;
        let selStart = null;
        let selEnd = null;
        let selDir;
        if (tag === "INPUT" || tag === "TEXTAREA") {
            const inputEl = prevActive;
            selStart = typeof inputEl.selectionStart === "number" ? inputEl.selectionStart : null;
            selEnd = typeof inputEl.selectionEnd === "number" ? inputEl.selectionEnd : null;
            if (inputEl.selectionDirection === "forward" ||
                inputEl.selectionDirection === "backward" ||
                inputEl.selectionDirection === "none") {
                selDir = inputEl.selectionDirection;
            }
        }
        let savedRanges = null;
        if (tag !== "INPUT" &&
            tag !== "TEXTAREA" &&
            typeof window !== "undefined" &&
            typeof window.getSelection === "function") {
            try {
                const selection = window.getSelection();
                if (selection && selection.rangeCount > 0) {
                    const ranges = [];
                    for (let i = 0; i < selection.rangeCount; i += 1) {
                        const range = selection.getRangeAt(i);
                        if (range && isElementInContainer(prevActive, range.commonAncestorContainer)) {
                            ranges.push(typeof range.cloneRange === "function" ? range.cloneRange() : range);
                        }
                    }
                    if (ranges.length > 0)
                        savedRanges = ranges;
                }
            }
            catch {
                // Ignore selection read errors on detached/mock ranges.
            }
        }
        return () => {
            if (prevActive.isConnected === false)
                return;
            const focusMoved = document.activeElement !== prevActive;
            if (focusMoved && typeof prevActive.focus === "function") {
                try {
                    prevActive.focus({ preventScroll: true });
                }
                catch {
                    try {
                        prevActive.focus();
                    }
                    catch {
                        // Ignore focus restoration errors.
                    }
                }
            }
            if (tag === "INPUT" || tag === "TEXTAREA") {
                const inputEl = prevActive;
                if (selStart !== null &&
                    selEnd !== null &&
                    typeof inputEl.setSelectionRange === "function" &&
                    (focusMoved || inputEl.selectionStart !== selStart || inputEl.selectionEnd !== selEnd)) {
                    try {
                        inputEl.setSelectionRange(selStart, selEnd, selDir);
                    }
                    catch {
                        // Ignore selection errors on non-text input types.
                    }
                }
            }
            else if (savedRanges !== null &&
                focusMoved &&
                typeof window !== "undefined" &&
                typeof window.getSelection === "function") {
                try {
                    const selection = window.getSelection();
                    if (selection) {
                        selection.removeAllRanges();
                        for (const range of savedRanges) {
                            selection.addRange(range);
                        }
                    }
                }
                catch {
                    // Ignore selection restoration errors.
                }
            }
        };
    }
    /**
     * Install the progressive step accordion observer on `document.body`.
     *
     * Returns a disposer with `.refresh()` so settings changes and tests can
     * re-run reconciliation or detach cleanly.
     */
    function installStepAutoAccordion() {
        if (typeof document === "undefined" ||
            typeof MutationObserver === "undefined" ||
            !document.body ||
            typeof document.querySelectorAll !== "function" ||
            typeof document.addEventListener !== "function" ||
            typeof document.removeEventListener !== "function") {
            return Object.assign(() => { }, { refresh: () => { } });
        }
        const autoExpandedSteps = new Set();
        const autoExpandedGroups = new Set();
        const liveTurns = new Set();
        const manualOverride = new WeakMap();
        const pendingGroupCollapseTimers = new Map();
        let programmaticDepth = 0;
        let disposed = false;
        let scheduled = false;
        const programmaticClick = (el) => {
            const clickable = el;
            if (typeof clickable.click !== "function")
                return;
            const restoreFocus = saveActiveFocusAndSelection();
            const prevFocusDesc = Object.getOwnPropertyDescriptor(clickable, "focus");
            let focusMasked = false;
            try {
                Object.defineProperty(clickable, "focus", {
                    configurable: true,
                    writable: true,
                    value: () => { },
                });
                focusMasked = true;
            }
            catch {
                // Safe fallback if `focus` is non-configurable.
            }
            programmaticDepth += 1;
            try {
                clickable.click();
            }
            finally {
                programmaticDepth -= 1;
                if (focusMasked) {
                    try {
                        if (prevFocusDesc !== undefined) {
                            Object.defineProperty(clickable, "focus", prevFocusDesc);
                        }
                        else {
                            delete clickable.focus;
                        }
                    }
                    catch {
                        // Ignore property restoration errors.
                    }
                }
                if (restoreFocus !== null) {
                    restoreFocus();
                }
            }
        };
        const collapseStep = (step) => {
            const toggle = findStepToggle(step);
            if (toggle !== null &&
                toggle.getAttribute("aria-expanded") === "true" &&
                manualOverride.get(step) !== "open") {
                programmaticClick(toggle);
            }
            autoExpandedSteps.delete(step);
        };
        const cancelGroupCollapseTimer = (group) => {
            const timer = pendingGroupCollapseTimers.get(group);
            if (timer !== undefined) {
                clearTimeout(timer);
                pendingGroupCollapseTimers.delete(group);
            }
        };
        const scheduleGroupCollapse = (group) => {
            if (disposed || pendingGroupCollapseTimers.has(group))
                return;
            const timer = setTimeout(() => {
                pendingGroupCollapseTimers.delete(group);
                if (disposed || group.isConnected === false)
                    return;
                if (!autoExpandedGroups.has(group) || !isCollapsibleGroup(group)) {
                    autoExpandedGroups.delete(group);
                    return;
                }
                const headerBtn = findGroupHeaderButton(group);
                if (!headerBtn) {
                    autoExpandedGroups.delete(group);
                    return;
                }
                if (groupHasActiveStep(group))
                    return;
                if (!hasBodyOutputStarted(group) && isGroupStreaming(headerBtn))
                    return;
                liveTurns.delete(getTurnKey(group));
                for (const step of collectStepElements(group)) {
                    if (autoExpandedSteps.has(step))
                        collapseStep(step);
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
        const cleanupDisconnected = () => {
            for (const step of Array.from(autoExpandedSteps)) {
                if (step.isConnected === false)
                    autoExpandedSteps.delete(step);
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
        const onDocumentClick = (event) => {
            if (disposed || programmaticDepth > 0)
                return;
            const rawTarget = event.target;
            if (!rawTarget)
                return;
            const targetEl = rawTarget.nodeType === 1 ? rawTarget : getParentElement(rawTarget);
            if (!targetEl || isInertSubtree(targetEl) || isInsideNonStepFlowKind(targetEl))
                return;
            const groupBtn = closestMatch(targetEl, (el) => el.tagName === "BUTTON" && el.hasAttribute("aria-expanded") && el.hasAttribute("aria-controls"));
            if (groupBtn !== null) {
                const group = closestMatch(groupBtn, (el) => el.hasAttribute("data-step-process"));
                if (group !== null && findGroupHeaderButton(group) === groupBtn) {
                    const expanded = groupBtn.getAttribute("aria-expanded");
                    if (expanded === "true") {
                        manualOverride.set(group, "close");
                        autoExpandedGroups.delete(group);
                        cancelGroupCollapseTimer(group);
                    }
                    else if (expanded === "false") {
                        manualOverride.set(group, "open");
                        autoExpandedGroups.delete(group);
                        cancelGroupCollapseTimer(group);
                    }
                    return;
                }
            }
            const stepToggle = closestMatch(targetEl, (el) => el.hasAttribute("aria-expanded"));
            if (stepToggle !== null && !isPopupTrigger(stepToggle)) {
                const ownerStep = resolveOwnerStep(stepToggle);
                if (ownerStep !== null && findStepToggle(ownerStep) === stepToggle) {
                    const expanded = stepToggle.getAttribute("aria-expanded");
                    if (expanded === "true") {
                        manualOverride.set(ownerStep, "close");
                        autoExpandedSteps.delete(ownerStep);
                    }
                    else if (expanded === "false") {
                        manualOverride.set(ownerStep, "open");
                        autoExpandedSteps.delete(ownerStep);
                    }
                }
            }
        };
        const reconcile = () => {
            if (disposed || !document.body)
                return;
            cleanupDisconnected();
            // 1. Index steps and process groups by Turn, and update `liveTurns`.
            const steps = collectStepElements();
            const visitedSteps = new Set(steps);
            const stepsByTurn = new Map();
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
            const groupsByTurn = new Map();
            for (const group of groups) {
                const key = getTurnKey(group);
                let list = groupsByTurn.get(key);
                if (!list) {
                    list = [];
                    groupsByTurn.set(key, list);
                }
                list.push(group);
            }
            const allTurnKeys = new Set([...stepsByTurn.keys(), ...groupsByTurn.keys(), ...liveTurns]);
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
                        if (lastGroup !== undefined)
                            bodyStarted = hasAnchorBodyOutput(turnAttr, lastGroup);
                    }
                    else if (turnSteps.length > 0) {
                        const lastStep = turnSteps[turnSteps.length - 1];
                        if (lastStep !== undefined)
                            bodyStarted = hasAnchorBodyOutput(turnAttr, lastStep);
                    }
                }
                if (settled || bodyStarted) {
                    liveTurns.delete(turnKey);
                }
                else if (hasActiveStep || hasStreamingGroup) {
                    liveTurns.add(turnKey);
                }
                else {
                    liveTurns.delete(turnKey);
                }
            }
            // 2. Reconcile inner steps grouped by Turn.
            for (const [turnKey, turnSteps] of stepsByTurn.entries()) {
                if (!liveTurns.has(turnKey)) {
                    for (const step of turnSteps) {
                        if (autoExpandedSteps.has(step))
                            collapseStep(step);
                    }
                    continue;
                }
                let latestActive = null;
                let lastExpandableActive = null;
                let lastExpandableActiveToggle = null;
                for (const step of turnSteps) {
                    if (!isStepActive(step))
                        continue;
                    latestActive = step;
                    const toggle = findStepToggle(step);
                    if (toggle !== null) {
                        lastExpandableActive = step;
                        lastExpandableActiveToggle = toggle;
                    }
                }
                let targetStep = null;
                let targetToggle = null;
                if (latestActive !== null) {
                    const latestToggle = findStepToggle(latestActive);
                    if (latestToggle !== null) {
                        targetStep = latestActive;
                        targetToggle = latestToggle;
                    }
                    else if (lastExpandableActive !== null && lastExpandableActiveToggle !== null) {
                        targetStep = lastExpandableActive;
                        targetToggle = lastExpandableActiveToggle;
                    }
                }
                else {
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
                    const group = closestMatch(targetStep, (el) => el.hasAttribute("data-step-process") && isCollapsibleGroup(el));
                    if (group !== null) {
                        cancelGroupCollapseTimer(group);
                        const groupBtn = findGroupHeaderButton(group);
                        if (groupBtn !== null &&
                            !autoExpandedGroups.has(group) &&
                            groupBtn.getAttribute("aria-expanded") === "false" &&
                            manualOverride.get(group) !== "close") {
                            programmaticClick(groupBtn);
                            autoExpandedGroups.add(group);
                        }
                    }
                    for (const step of turnSteps) {
                        if (step === targetStep || !autoExpandedSteps.has(step))
                            continue;
                        collapseStep(step);
                    }
                    if (!autoExpandedSteps.has(targetStep) &&
                        targetToggle.getAttribute("aria-expanded") === "false" &&
                        manualOverride.get(targetStep) !== "close") {
                        programmaticClick(targetToggle);
                        autoExpandedSteps.add(targetStep);
                    }
                }
                else {
                    for (const step of turnSteps) {
                        if (autoExpandedSteps.has(step))
                            collapseStep(step);
                    }
                }
            }
            // Any tracked step that lost its candidate attribute while connected.
            for (const step of Array.from(autoExpandedSteps)) {
                if (!visitedSteps.has(step))
                    collapseStep(step);
            }
            // 3. Reconcile outer [data-step-process] groups.
            for (const group of Array.from(autoExpandedGroups)) {
                if (!isCollapsibleGroup(group)) {
                    cancelGroupCollapseTimer(group);
                    autoExpandedGroups.delete(group);
                }
            }
            for (const group of groups) {
                if (!isCollapsibleGroup(group))
                    continue;
                const headerBtn = findGroupHeaderButton(group);
                if (!headerBtn)
                    continue;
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
                    if (!autoExpandedGroups.has(group) &&
                        headerBtn.getAttribute("aria-expanded") === "false" &&
                        manualOverride.get(group) !== "close") {
                        programmaticClick(headerBtn);
                        autoExpandedGroups.add(group);
                    }
                    continue;
                }
                if (!autoExpandedGroups.has(group)) {
                    if (streaming)
                        cancelGroupCollapseTimer(group);
                    continue;
                }
                if (streaming) {
                    cancelGroupCollapseTimer(group);
                }
                else {
                    scheduleGroupCollapse(group);
                }
            }
        };
        const shouldSchedule = (records) => {
            if (!Array.isArray(records) || records.length === 0)
                return true;
            for (const record of records) {
                if (record.type === "attributes") {
                    const target = record.target;
                    if (!target || target.nodeType !== 1)
                        continue;
                    if (isInertSubtree(target) || isInsideNonStepFlowKind(target))
                        continue;
                    if (record.attributeName === "data-state") {
                        if (closestMatch(target, isStepCandidate) !== null)
                            return true;
                        continue;
                    }
                    if (record.attributeName === "data-shimmer") {
                        if (closestMatch(target, (el) => el.hasAttribute("data-step-process") || isStepCandidate(el)) !== null) {
                            return true;
                        }
                        continue;
                    }
                    if (record.attributeName === "aria-expanded") {
                        if (target.hasAttribute("data-disclosure-row") ||
                            closestMatch(target, (el) => el.hasAttribute("data-disclosure-header") ||
                                el.hasAttribute("data-step-process") ||
                                isStepCandidate(el)) !== null) {
                            return true;
                        }
                    }
                    continue;
                }
                if (record.type === "childList") {
                    const target = record.target;
                    if (target &&
                        target.nodeType === 1 &&
                        !isInsideNonStepFlowKind(target) &&
                        closestMatch(target, (el) => el.hasAttribute("data-step-process") ||
                            el.getAttribute("data-chat-flow-kind") === "assistant-step" ||
                            el.hasAttribute("data-chat-turn") ||
                            isStepCandidate(el)) !== null) {
                        return true;
                    }
                    for (const added of Array.from(record.addedNodes ?? [])) {
                        if (added.nodeType === 1 && nodeMatchesRelevant(added))
                            return true;
                    }
                    if (autoExpandedSteps.size > 0 || autoExpandedGroups.size > 0 || liveTurns.size > 0) {
                        for (const removed of Array.from(record.removedNodes ?? [])) {
                            if (removed.nodeType === 1 && nodeMatchesRelevant(removed))
                                return true;
                        }
                    }
                }
            }
            return false;
        };
        const scheduleReconcile = () => {
            if (disposed || scheduled)
                return;
            scheduled = true;
            queueMicrotask(() => {
                scheduled = false;
                if (!disposed)
                    reconcile();
            });
        };
        document.addEventListener("click", onDocumentClick, true);
        const observer = new MutationObserver((records) => {
            if (disposed)
                return;
            if (shouldSchedule(records))
                scheduleReconcile();
        });
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["data-state", "aria-expanded", "data-shimmer"],
        });
        reconcile();
        const dispose = () => {
            if (disposed)
                return;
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

    // ── src/workspace-groups.ts ───────────────────────────────────────────

    /**
     * Left-sidebar workspace groups.
     *
     * The official sidebar renders every top-level workspace as a `.groupSection`
     * div that is a direct child of one `[role="tree"]` element (flat lists and the
     * search tree have different shapes and are therefore left alone). This
     * controller groups those sections **visually** with CSS Flex `order`:
     *
     *   - the tree gets `data-ui-mod-workspace-group-tree="true"` (and `display: flex` in the
     *     stylesheet); every non-empty group gets a plugin-owned header row
     *     `[data-ui-mod-workspace-group-header="<groupId>"]` at `order = i * 1000`, and its
     *     workspace sections get `data-ui-mod-workspace-group-member="<groupId>"` at
     *     `order = i * 1000 + memberIndex + 1`;
     *   - ungrouped workspaces keep their original relative order at
     *     `order = 100000 + i`, without a header.
     *
     * Nothing is wrapped or reparented: the only inserted nodes are the controller's
     * own header rows and at most one floating panel (a context menu or the group
     * card) appended to `document.body`. The workspace row itself is untouched, so
     * the official `···` menu and the “new session” button stay exactly as shipped.
     *
     * Interaction surface:
     *   - click a header: collapse/expand the whole group (persisted in
     *     `localStorage`); `···` on hover or a right click opens the group card;
     *   - `Shift`/`Ctrl`/`Meta` click a workspace row: toggle its selection;
     *     right click then assigns the selection to a group;
     *   - drag a workspace onto a header (into the group) or onto another workspace
     *     (before/after it), following the official `workspaceGroupHalf` rule;
     *   - drag a group header onto another group's upper/lower half to move the
     *     whole group before/after it.
     *
     * The colour rail is one absolutely positioned pill per visible group
     * (`[data-ui-mod-workspace-group-rail="<groupId>"]`) measured from the header and the last
     * visible member and animated through CSS transitions, so it grows and shrinks
     * with the official row animation instead of being spliced out of per-section
     * pseudo elements.
     *
     * `dispose()` (or switching the feature off) removes every node, every
     * `data-ui-mod-workspace-group-*` attribute and every inline `style.order`, so the official
     * markup is byte-identical again.
     */
    const STATUS_PRIORITY = {
        done: 1,
        error: 2,
        ongoing: 3,
        warning: 4,
    };
    function pickHigherStatus(a, b) {
        if (a === null)
            return b;
        if (b === null)
            return a;
        return STATUS_PRIORITY[a] >= STATUS_PRIORITY[b] ? a : b;
    }
    /** Structural comparison so an identical recomputed map never triggers a resync. */
    function sameStatuses(left, right) {
        if (left === right)
            return true;
        if (left.size !== right.size)
            return false;
        for (const [key, status] of left) {
            if (right.get(key) !== status)
                return false;
        }
        return true;
    }
    /** Pending interaction kinds surfaced as warning dots by DSH's `tree.ts`. */
    function isVisiblePendingKind(kind) {
        return kind === "approval" || kind === "plan-review" || kind === "question";
    }
    function toArchivedSet(archived) {
        if (!Array.isArray(archived) || archived.length === 0)
            return new Set();
        return new Set(archived.filter((id) => typeof id === "string"));
    }
    /**
     * Determine the collapsed status of a single session, skipping archived/blank
     * sessions and bubbling up any running child subagent as `"ongoing"` via
     * `sessions.list.byId` `parentId` scanning (rather than `projectionsBySession`).
     *
     * A blocking interaction outranks live activity, mirroring the official row's
     * primary status (`Rows.tsx` `sessionStatuses()` returns the pending dot before
     * the running dot). An approval request or question keeps the Agent in its
     * `running` phase while the tool awaits the answer, so checking `running` first
     * would mask the only signal that needs the user to act.
     */
    function aggregateSessionStatus(sessionId, statusMap, sessionsSnapshot, archivedSet, childrenByParent) {
        if (!sessionId || archivedSet?.has(sessionId))
            return null;
        const summary = sessionsSnapshot?.byId?.[sessionId];
        if (summary?.blank === true)
            return null;
        const status = statusMap?.get(sessionId);
        if (isVisiblePendingKind(status?.pendingInteraction?.kind))
            return "warning";
        if ((status?.running ?? summary?.running) === true)
            return "ongoing";
        const children = childrenByParent?.get(sessionId);
        if (children) {
            for (const child of children) {
                if (archivedSet?.has(child.id) || child.summary.blank === true)
                    continue;
                const childStatus = statusMap?.get(child.id);
                if ((childStatus?.running ?? child.summary.running) === true)
                    return "ongoing";
            }
        }
        else if (sessionsSnapshot?.byId) {
            for (const [subId, sub] of Object.entries(sessionsSnapshot.byId)) {
                if (!sub || sub.parentId !== sessionId)
                    continue;
                if (archivedSet?.has(subId) || sub.blank === true)
                    continue;
                const subStatus = statusMap?.get(subId);
                if ((subStatus?.running ?? sub.running) === true)
                    return "ongoing";
            }
        }
        if (status?.completionUnread === true && status.completionFailed === true)
            return "error";
        if (status?.completionUnread === true && !status.completionFailed)
            return "done";
        return null;
    }
    /**
     * Aggregate per-workspace collapsed status from the three optional Host
     * observables (`uiSession.sessionStatus`, `sessions.list`, `workspaces.list`).
     * Keys in the returned map are `workspaceId` values without the `workspace:`
     * prefix.
     */
    function aggregateWorkspaceStatuses(statusMap, sessionsSnapshot, workspacesSnapshot) {
        const result = new Map();
        const items = workspacesSnapshot?.items;
        if (!Array.isArray(items) || items.length === 0)
            return result;
        const archivedSet = toArchivedSet(workspacesSnapshot?.archivedSessionIds);
        const byId = sessionsSnapshot?.byId;
        const childrenByParent = new Map();
        const sessionsByCwd = new Map();
        const accounted = new Set();
        for (const item of items) {
            if (!item || !Array.isArray(item.sessionIds))
                continue;
            for (const id of item.sessionIds) {
                if (typeof id === "string" && id !== "")
                    accounted.add(id);
            }
        }
        if (byId) {
            for (const [id, summary] of Object.entries(byId)) {
                if (!summary)
                    continue;
                if (typeof summary.parentId === "string" && summary.parentId !== "") {
                    let list = childrenByParent.get(summary.parentId);
                    if (!list) {
                        list = [];
                        childrenByParent.set(summary.parentId, list);
                    }
                    list.push({ id, summary });
                }
                if (summary.origin !== "subagent" &&
                    summary.origin !== "side" &&
                    typeof summary.cwd === "string" &&
                    summary.cwd !== "") {
                    let list = sessionsByCwd.get(summary.cwd);
                    if (!list) {
                        list = [];
                        sessionsByCwd.set(summary.cwd, list);
                    }
                    list.push(id);
                }
            }
        }
        for (const item of items) {
            if (!item)
                continue;
            const rawKey = typeof item.workspaceId === "string" ? item.workspaceId : "";
            if (rawKey === "")
                continue;
            const wsKey = rawKey.startsWith(WORKSPACE_ROW_PREFIX) ? rawKey.slice(WORKSPACE_ROW_PREFIX.length) : rawKey;
            if (wsKey === "")
                continue;
            const sessionIds = new Set();
            if (Array.isArray(item.sessionIds)) {
                for (const id of item.sessionIds) {
                    if (typeof id === "string" && id !== "")
                        sessionIds.add(id);
                }
            }
            if (typeof item.path === "string" && item.path !== "") {
                const matched = sessionsByCwd.get(item.path);
                if (matched) {
                    for (const id of matched) {
                        if (!accounted.has(id))
                            sessionIds.add(id);
                    }
                }
            }
            let best = null;
            for (const sessionId of sessionIds) {
                best = pickHigherStatus(best, aggregateSessionStatus(sessionId, statusMap, sessionsSnapshot, archivedSet, childrenByParent));
                if (best === "warning")
                    break;
            }
            if (best !== null)
                result.set(wsKey, best);
        }
        return result;
    }
    /** Aggregate the highest-priority collapsed status across a group's member workspaces. */
    function aggregateGroupStatus(workspaceKeys, workspaceStatuses) {
        let best = null;
        for (const key of workspaceKeys) {
            const status = workspaceStatuses.get(key) ?? null;
            best = pickHigherStatus(best, status);
            if (best === "warning")
                break;
        }
        return best;
    }
    const TREE_SELECTOR = '[role="tree"]';
    const TREE_ATTR = "data-ui-mod-workspace-group-tree";
    const MEMBER_ATTR = "data-ui-mod-workspace-group-member";
    const COLLAPSED_ATTR = "data-ui-mod-workspace-group-collapsed";
    const ANIMATING_ATTR = "data-ui-mod-workspace-group-animating";
    const SELECTED_ATTR = "data-ui-mod-workspace-group-selected";
    const COLOR_ATTR = "data-ui-mod-workspace-group-color";
    const END_ATTR = "data-ui-mod-workspace-group-end";
    const STATUS_ATTR = "data-ui-mod-workspace-group-status";
    const DROP_ATTR = "data-ui-mod-workspace-group-drop";
    /** Marks a before/after line as a top-level insertion (default colour, no group tint). */
    const DROP_TOP_ATTR = "data-ui-mod-workspace-group-drop-top";
    const MENU_ATTR = "data-ui-mod-workspace-group-menu";
    const CARD_ATTR = "data-ui-mod-workspace-group-card";
    const GROUP_PANEL_ATTR = "data-ui-mod-workspace-group-panel";
    const ACTION_ATTR = "data-ui-mod-workspace-group-action";
    const PICK_ATTR = "data-ui-mod-workspace-group-pick";
    const DOT_ATTR = "data-ui-mod-workspace-group-dot";
    const NAME_INPUT_ATTR = "data-ui-mod-workspace-group-name-input";
    const LOADER_ATTR = "data-ui-mod-workspace-group-loader";
    const NATIVE_ATTR = "data-ui-mod-workspace-group-native-loader";
    const HIDDEN_ATTR = "data-ui-mod-workspace-group-hidden";
    const LOADER_CLASS = "ui-mod-workspace-group-loader";
    const STORAGE_KEY = "dsh-ui-mod:workspace-groups-collapsed:v1";
    const TOP_ORDER_STORAGE_KEY = "dsh-ui-mod:workspace-groups-top-order:v1";
    /** One flex-order step per rendered block; members sit inside one block. */
    const GROUP_ORDER_STRIDE = 1000;
    const DEFAULT_COLOR = "blue";
    const MENU_WIDTH = 216;
    const MENU_HEIGHT = 232;
    const CARD_WIDTH = 248;
    const CARD_HEIGHT = 188;
    /** Fallback cleanup delay after the 180ms CSS fold transition. */
    const FOLD_CLEANUP_MS = 220;
    /** Outer band of a group header that resolves to a top-level before/after drop. */
    const HEADER_EDGE_MIN = 4;
    const HEADER_EDGE_MAX = 8;
    const HEADER_EDGE_RATIO = 0.25;
    /** Element children without depending on a live `HTMLCollection`. */
    function childElements(el) {
        if (el.children)
            return Array.from(el.children);
        return Array.from(el.childNodes ?? []).filter((node) => node.nodeType === 1);
    }
    function isInside(node, ancestor) {
        let cursor = node;
        while (cursor) {
            if (cursor === ancestor)
                return true;
            cursor = cursor.parentNode;
        }
        return false;
    }
    function createElement(tag) {
        return document.createElement(tag);
    }
    function clearChildren(el) {
        for (const child of Array.from(el.childNodes ?? []))
            el.removeChild(child);
    }
    function removeNode(node) {
        if (!node)
            return;
        if (typeof node.remove === "function")
            node.remove();
        else
            node.parentNode?.removeChild(node);
    }
    function setOrder(el, order) {
        const next = String(order);
        if (el.style && el.style.order === next)
            return false;
        if (el.style)
            el.style.order = next;
        return true;
    }
    function clearOrder(el) {
        if (!el.style)
            return;
        if (typeof el.style.removeProperty === "function")
            el.style.removeProperty("order");
        else
            delete el.style.order;
    }
    function clearMaxHeight(el) {
        if (!el.style)
            return;
        if (typeof el.style.removeProperty === "function")
            el.style.removeProperty("max-height");
        else
            delete el.style.maxHeight;
    }
    function prefersReducedMotion() {
        try {
            return (typeof window !== "undefined" &&
                typeof window.matchMedia === "function" &&
                window.matchMedia("(prefers-reduced-motion: reduce)").matches === true);
        }
        catch {
            return false;
        }
    }
    /** Walk up from `node` (inclusive) and return the first element carrying `attr`. */
    function closestAttr(node, attr) {
        let cursor = node;
        while (cursor) {
            if (cursor.nodeType === 1) {
                const el = cursor;
                if (el.hasAttribute?.(attr))
                    return el;
            }
            cursor = cursor.parentNode;
        }
        return null;
    }
    function setAttr(el, name, value) {
        if (el.getAttribute?.(name) === value)
            return false;
        el.setAttribute?.(name, value);
        return true;
    }
    function removeAttr(el, name) {
        if (!el.hasAttribute?.(name))
            return false;
        el.removeAttribute?.(name);
        return true;
    }
    function readCollapsed() {
        try {
            if (typeof localStorage === "undefined")
                return new Set();
            const raw = localStorage.getItem(STORAGE_KEY);
            if (typeof raw !== "string" || raw === "")
                return new Set();
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed))
                return new Set();
            const ids = new Set();
            for (const entry of parsed) {
                if (typeof entry === "string" && entry !== "")
                    ids.add(entry);
            }
            return ids;
        }
        catch {
            return new Set();
        }
    }
    function writeCollapsed(ids) {
        try {
            if (typeof localStorage === "undefined")
                return;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
        }
        catch {
            // Storage may be unavailable (private mode, quota); grouping still works.
        }
    }
    /** Top-level block tokens (`group:<id>` / `ws:<key>`) in user-chosen visual order. */
    function readTopOrder() {
        try {
            if (typeof localStorage === "undefined")
                return [];
            const raw = localStorage.getItem(TOP_ORDER_STORAGE_KEY);
            if (typeof raw !== "string" || raw === "")
                return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed))
                return [];
            const order = [];
            const seen = new Set();
            for (const entry of parsed) {
                if (typeof entry !== "string" || entry === "" || seen.has(entry))
                    continue;
                if (!entry.startsWith("group:") && !entry.startsWith("ws:"))
                    continue;
                if (entry === "group:" || entry === "ws:")
                    continue;
                seen.add(entry);
                order.push(entry);
            }
            return order;
        }
        catch {
            return [];
        }
    }
    function writeTopOrder(order) {
        try {
            if (typeof localStorage === "undefined")
                return;
            localStorage.setItem(TOP_ORDER_STORAGE_KEY, JSON.stringify(Array.from(order)));
        }
        catch {
            // Storage may be unavailable; ordering still works for this session.
        }
    }
    function isTextInput(target) {
        const tag = target.tagName;
        return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable === true;
    }
    function accentOf(value) {
        return typeof value === "string" && ACCENT_IDS.includes(value)
            ? value
            : DEFAULT_COLOR;
    }
    /** Read a layout metric defensively; unknown sources count as zero. */
    function num(value) {
        return typeof value === "number" && Number.isFinite(value) ? value : 0;
    }
    /** True when `el` is a vertically scrollable container. */
    function isScrollableY(el) {
        if (typeof el.scrollTop !== "number")
            return false;
        let overflowY = "";
        if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
            try {
                const style = window.getComputedStyle(el);
                overflowY = style?.overflowY || style?.overflow || "";
            }
            catch {
                overflowY = "";
            }
        }
        if (overflowY === "" && el.style) {
            overflowY = el.style.overflowY || el.style.overflow || "";
        }
        if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay")
            return true;
        const scrollH = num(el.scrollHeight);
        const clientH = num(el.clientHeight);
        return clientH > 0 && scrollH > clientH && overflowY !== "hidden" && overflowY !== "clip";
    }
    /** Walk up from `el` to find the nearest vertically scrollable ancestor. */
    function findScrollContainer(el) {
        let cursor = el ? el.parentNode : null;
        while (cursor) {
            if (cursor.nodeType === 1) {
                const candidate = cursor;
                if (isScrollableY(candidate))
                    return candidate;
            }
            cursor = cursor.parentNode;
        }
        return null;
    }
    function readGroups(getData) {
        const normalized = normalizeWorkspaceGroupsData(getData());
        if (normalized === "")
            return [];
        try {
            const parsed = JSON.parse(normalized);
            if (!Array.isArray(parsed))
                return [];
            const groups = [];
            for (const item of parsed) {
                if (item === null || typeof item !== "object")
                    continue;
                const record = item;
                if (typeof record.id !== "string" || typeof record.name !== "string" || !Array.isArray(record.workspaces)) {
                    continue;
                }
                const workspaces = record.workspaces.filter((key) => typeof key === "string");
                const group = {
                    id: record.id,
                    name: record.name,
                    color: accentOf(record.color),
                    workspaces,
                };
                if (typeof record.slot === "number")
                    group.slot = record.slot;
                groups.push(group);
            }
            return groups;
        }
        catch {
            return [];
        }
    }
    /** Serialize with a fixed key order so a written blob is already canonical. */
    function serializeGroups(groups) {
        if (groups.length === 0)
            return "";
        return JSON.stringify(groups.map((group) => {
            const record = {
                id: group.id,
                name: group.name,
                color: group.color ?? DEFAULT_COLOR,
                workspaces: group.workspaces,
            };
            if (group.slot !== undefined)
                record.slot = group.slot;
            return record;
        }));
    }
    /**
     * Observe `[role="tree"]` containers, apply the Flex-`order` grouping, mount the
     * group headers and the single floating panel (context menu or group card).
     */
    function installWorkspaceGroups(options) {
        if (typeof document === "undefined" ||
            typeof MutationObserver === "undefined" ||
            !document.body ||
            typeof document.body.querySelectorAll !== "function" ||
            typeof document.body.addEventListener !== "function") {
            return Object.assign(() => { }, { refresh: () => { }, setStatuses: () => { }, addWorkspaceToGroup: () => { } });
        }
        const body = document.body;
        let disposed = false;
        let scheduled = false;
        let collapsed = readCollapsed();
        /** Persisted top-level order; empty means "use the slot/rank baseline". */
        let topOrder = readTopOrder();
        let layoutChanged = false;
        let workspaceStatuses = options.getStatuses?.() ?? new Map();
        const headersByTree = new Map();
        const railsByTree = new Map();
        const railSources = new Map();
        const memberAnimCleanup = new Map();
        const headerContentKey = new WeakMap();
        const segmentByRow = new Map();
        const segmentByEl = new Map();
        const segmentEls = new Set();
        const statusRows = new Set();
        const orderEls = new Set();
        const treeEls = new Set();
        const selected = new Set();
        let panel = null;
        let panelKind = null;
        let panelGroupId = null;
        let panelKeys = [];
        /** Card target; `null` means “create a new group”. */
        let cardGroupId = null;
        let cardColor = DEFAULT_COLOR;
        let cardInput = null;
        let lastAnchor = { x: POPOVER_EDGE_MARGIN, y: POPOVER_EDGE_MARGIN };
        /** Pending `requestAnimationFrame` handle for rail measuring. */
        let railFrame = null;
        /** Groups whose fold/expand is animating; their rails measure live members. */
        const animatingGroups = new Set();
        /** Member transitions still in flight per animating group; the last one ends the fold. */
        const animatingMembers = new Map();
        /** Trees with the rail transition disabled, counted per animating group. */
        const railAnimTrees = new Map();
        const treeAnimCount = new Map();
        /** Safety timers that end a fold if `transitionend` never arrives. */
        const railAnimTimers = new Map();
        /** rAF handle for the frame-by-frame rail measurement loop during a fold. */
        let railAnimFrame = null;
        /** Pending frame and remaining budget of the loader chase loop. */
        let loaderFrame = null;
        let loaderFramesLeft = 0;
        /** Disposer for an in-flight fold/expand scroll-anchoring loop. */
        let cancelScrollAnchor = null;
        let dragKey = null;
        let dragGroupId = null;
        let dropEl = null;
        let dropKind = null;
        /** Target group of a group drag; `null` for a workspace drag. */
        let dropGroupId = null;
        /** Original tree index of the ungrouped row a group drag targets. */
        let dropSlot = null;
        /** True when a workspace drag's before/after marker is a top-level insertion. */
        let dropTopLevel = false;
        /** Top-level insertion anchor: a group id or an ungrouped original tree index. */
        let dropTopGroupId = null;
        let dropTopSlot = null;
        /** Slot each visible group is currently rendered at; drives group drags. */
        const resolvedSlots = new Map();
        const label = (key) => {
            const text = options.t(key);
            return typeof text === "string" && text !== "" ? text : key;
        };
        // ── Data mutations ────────────────────────────────────────────────────────
        const commitGroups = (next) => {
            layoutChanged = true;
            options.setData(serializeGroups(next));
            syncAll();
        };
        /** Forget a workspace's top-level position once it has joined a group. */
        const dropTopToken = (key) => {
            if (topOrder.length === 0)
                return;
            const token = `ws:${key}`;
            const next = topOrder.filter((item) => item !== token);
            if (next.length === topOrder.length)
                return;
            topOrder = next;
            writeTopOrder(topOrder);
        };
        /** Drop keys from every group and from `keep` when it ends up empty. */
        const withoutKeys = (groups, keys) => {
            const next = [];
            for (const group of groups) {
                const remains = group.workspaces.filter((key) => !keys.has(key));
                if (remains.length === 0)
                    continue;
                next.push({ ...group, workspaces: remains });
            }
            return next;
        };
        /** Tree slot of the first live workspace among `keys`; `0` when none is live. */
        const slotForKeys = (keys) => {
            for (const key of keys) {
                let best = null;
                for (const segment of segmentByEl.values()) {
                    if (segment.key !== key)
                        continue;
                    if (best === null || segment.index < best)
                        best = segment.index;
                }
                if (best !== null)
                    return best;
            }
            return 0;
        };
        const assignKeysToGroup = (groupId, keys) => {
            const moving = new Set(keys);
            const groups = withoutKeys(readGroups(options.getData), moving);
            let found = false;
            const next = groups.map((group) => {
                if (group.id !== groupId)
                    return group;
                found = true;
                return { ...group, workspaces: [...group.workspaces, ...keys.filter((key) => !group.workspaces.includes(key))] };
            });
            if (!found)
                return;
            for (const key of keys)
                dropTopToken(key);
            commitGroups(next);
        };
        /**
         * Add one key to `groupId`: migrate it out of any other group, keep it a
         * single member of the target, and expand a collapsed target so the new
         * workspace is immediately visible. A group that no longer exists is a no-op.
         */
        const addWorkspaceToGroup = (groupId, key) => {
            if (disposed || key === "")
                return;
            const groups = readGroups(options.getData);
            if (!groups.some((group) => group.id === groupId))
                return;
            const next = [];
            for (const group of groups) {
                const remains = group.workspaces.filter((item) => item !== key);
                if (group.id === groupId) {
                    next.push({ ...group, workspaces: [...remains, key] });
                }
                else if (remains.length > 0) {
                    next.push({ ...group, workspaces: remains });
                }
            }
            if (collapsed.has(groupId)) {
                const expanded = new Set(collapsed);
                expanded.delete(groupId);
                collapsed = expanded;
                writeCollapsed(expanded);
            }
            dropTopToken(key);
            commitGroups(next);
        };
        const ungroupKeys = (keys) => {
            commitGroups(withoutKeys(readGroups(options.getData), new Set(keys)));
        };
        /** Move one workspace to the end of `groupId` (or out of every group). */
        const moveWorkspace = (workspaceKey, groupId, index) => {
            if (groupId === null) {
                ungroupKeys([workspaceKey]);
                return;
            }
            dropTopToken(workspaceKey);
            const groups = withoutKeys(readGroups(options.getData), new Set([workspaceKey]));
            const next = groups.map((group) => {
                if (group.id !== groupId)
                    return group;
                const members = [...group.workspaces];
                const at = index === undefined ? members.length : Math.max(0, Math.min(index, members.length));
                members.splice(at, 0, workspaceKey);
                return { ...group, workspaces: members };
            });
            commitGroups(next);
        };
        const createGroup = (name, color, keys) => {
            const groups = withoutKeys(readGroups(options.getData), new Set(keys));
            const base = `g${Date.now().toString(36)}`;
            let id = base;
            let counter = 1;
            while (groups.some((group) => group.id === id)) {
                id = `${base}-${counter}`;
                counter += 1;
            }
            const trimmed = name.trim();
            const next = [
                ...groups,
                {
                    id,
                    name: trimmed === "" ? label("workspaceGroups.untitled") : trimmed,
                    color,
                    slot: slotForKeys(keys),
                    workspaces: [...keys],
                },
            ];
            commitGroups(next);
        };
        const updateGroup = (groupId, name, color) => {
            const trimmed = name.trim();
            const groups = readGroups(options.getData);
            const current = groups.find((group) => group.id === groupId);
            if (!current)
                return;
            const nextName = trimmed === "" ? current.name : trimmed;
            if (nextName === current.name && color === current.color)
                return;
            commitGroups(groups.map((group) => (group.id === groupId ? { ...group, name: nextName, color } : group)));
        };
        const dissolveGroup = (groupId) => {
            commitGroups(readGroups(options.getData).filter((group) => group.id !== groupId));
        };
        const cancelMemberAnim = (el) => {
            const cleanup = memberAnimCleanup.get(el);
            if (cleanup)
                cleanup();
        };
        /**
         * Animate a member section smoothly between expanded (`max-height: none`)
         * and collapsed (`max-height: 0`). Restores `max-height: none` after
         * expanding so nested sessions inside a workspace are never clipped.
         * Returns whether a transition was actually started.
         */
        const startMemberAnim = (el, collapsing, groupId) => {
            cancelMemberAnim(el);
            if (disposed || !el.style || prefersReducedMotion())
                return false;
            const height = Math.max(num(el.scrollHeight), num(el.offsetHeight));
            if (height <= 0)
                return false;
            let members = animatingMembers.get(groupId);
            if (!members) {
                members = new Set();
                animatingMembers.set(groupId, members);
            }
            members.add(el);
            setAttr(el, ANIMATING_ATTR, "true");
            if (collapsing) {
                el.style.maxHeight = `${height}px`;
                void el.offsetHeight;
                setAttr(el, COLLAPSED_ATTR, "true");
                clearMaxHeight(el);
            }
            else {
                el.style.maxHeight = "0px";
                removeAttr(el, COLLAPSED_ATTR);
                void el.offsetHeight;
                el.style.maxHeight = `${height}px`;
            }
            let done = false;
            let timer = null;
            const onEnd = (event) => {
                const prop = event.propertyName;
                if (prop && prop !== "max-height")
                    return;
                finish();
            };
            const finish = () => {
                if (done)
                    return;
                done = true;
                if (timer !== null) {
                    clearTimeout(timer);
                    timer = null;
                }
                el.removeEventListener?.("transitionend", onEnd);
                clearMaxHeight(el);
                removeAttr(el, ANIMATING_ATTR);
                memberAnimCleanup.delete(el);
                if (!disposed) {
                    const pending = animatingMembers.get(groupId);
                    if (pending) {
                        pending.delete(el);
                        if (pending.size === 0)
                            endRailAnimation(groupId);
                    }
                    scheduleRails();
                }
            };
            memberAnimCleanup.set(el, finish);
            el.addEventListener?.("transitionend", onEnd);
            timer = setTimeout(finish, FOLD_CLEANUP_MS);
            return true;
        };
        const stopScrollAnchor = () => {
            const cancel = cancelScrollAnchor;
            cancelScrollAnchor = null;
            if (cancel)
                cancel();
        };
        /**
         * Keep the clicked group header pinned at its pre-toggle viewport Y while
         * the fold/expand layout and `max-height` transition run. Aborts immediately
         * if the user scrolls manually so the plugin never fights the scrollbar.
         */
        const startScrollAnchor = (header, anchorTop, container) => {
            stopScrollAnchor();
            if (disposed || typeof header.getBoundingClientRect !== "function")
                return;
            let stopped = false;
            let rafId = null;
            let timer = null;
            let expectedScrollTop = container.scrollTop;
            const startedAt = Date.now();
            const onUserScroll = () => {
                stop();
            };
            const stop = () => {
                if (stopped)
                    return;
                stopped = true;
                if (rafId !== null && typeof cancelAnimationFrame === "function") {
                    cancelAnimationFrame(rafId);
                }
                rafId = null;
                if (timer !== null) {
                    clearTimeout(timer);
                    timer = null;
                }
                container.removeEventListener?.("wheel", onUserScroll, true);
                container.removeEventListener?.("touchmove", onUserScroll, true);
                if (cancelScrollAnchor === stop)
                    cancelScrollAnchor = null;
            };
            const compensate = () => {
                if (stopped || disposed)
                    return;
                if (Math.abs(container.scrollTop - expectedScrollTop) > 0.5) {
                    stop();
                    return;
                }
                const delta = header.getBoundingClientRect().top - anchorTop;
                if (Math.abs(delta) > 0.5) {
                    container.scrollTop += delta;
                    expectedScrollTop = container.scrollTop;
                }
            };
            cancelScrollAnchor = stop;
            container.addEventListener?.("wheel", onUserScroll, { passive: true, capture: true });
            container.addEventListener?.("touchmove", onUserScroll, { passive: true, capture: true });
            compensate();
            const step = () => {
                rafId = null;
                if (stopped || disposed)
                    return;
                compensate();
                if (stopped)
                    return;
                if (Date.now() - startedAt >= FOLD_CLEANUP_MS) {
                    stop();
                    return;
                }
                if (typeof requestAnimationFrame === "function") {
                    rafId = requestAnimationFrame(step);
                }
                else {
                    stop();
                }
            };
            if (typeof requestAnimationFrame === "function") {
                rafId = requestAnimationFrame(step);
            }
            timer = setTimeout(() => {
                compensate();
                stop();
            }, FOLD_CLEANUP_MS);
        };
        const findHeaderForGroup = (groupId) => {
            for (const map of headersByTree.values()) {
                const header = map.get(groupId);
                if (header)
                    return header;
            }
            return null;
        };
        const toggleGroup = (groupId, anchorHeader) => {
            const header = anchorHeader ?? findHeaderForGroup(groupId);
            const scrollContainer = header ? findScrollContainer(header) : null;
            const anchorTop = header && scrollContainer && typeof header.getBoundingClientRect === "function"
                ? header.getBoundingClientRect().top
                : null;
            const collapsing = !collapsed.has(groupId);
            let started = 0;
            for (const map of railsByTree.values()) {
                const rail = map.get(groupId);
                if (!rail)
                    continue;
                const source = railSources.get(rail);
                if (!source)
                    continue;
                for (const member of source.members) {
                    if (startMemberAnim(member, collapsing, groupId))
                        started += 1;
                }
            }
            // Disable the rail transition and start the per-frame measuring loop
            // before `syncAll()` commits the collapsed state and writes rail styles.
            if (started > 0)
                beginRailAnimation(groupId);
            const next = new Set(collapsed);
            if (collapsing)
                next.add(groupId);
            else
                next.delete(groupId);
            collapsed = next;
            writeCollapsed(next);
            layoutChanged = true;
            syncAll();
            if (header && scrollContainer && anchorTop !== null) {
                startScrollAnchor(header, anchorTop, scrollContainer);
            }
        };
        // ── Selection ─────────────────────────────────────────────────────────────
        const setSelected = (key, on) => {
            if (on)
                selected.add(key);
            else
                selected.delete(key);
        };
        const clearSelection = () => {
            if (selected.size === 0)
                return;
            selected.clear();
            syncAll();
        };
        const toggleSelection = (key) => {
            setSelected(key, !selected.has(key));
            closePanel();
            syncAll();
        };
        // ── Tree discovery ────────────────────────────────────────────────────────
        // `collectWorkspaceSegments()` lives in `workspace-hide.ts` so the hider
        // and the grouping controller can never drift into two discovery rules.
        const collectSegments = (tree) => collectWorkspaceSegments(tree);
        const isHidden = (key) => options.isWorkspaceHidden?.(key) === true;
        // ── Native ongoing loader ─────────────────────────────────────────────────
        // Optional upgrade path: when the host exposes `react-dom/client` and the
        // primitives module, every collapsed ongoing indicator is an actual official
        // `StateDot` rendered into a plugin-owned container, so the ring is
        // pixel-identical and follows the shipped component automatically. The tree
        // carries `data-ui-mod-workspace-group-native-loader="true"` so the stylesheet drops its
        // hand-drawn ring and keeps only the icon-hiding rules.
        const nativeMount = typeof mountNativeOngoingLoader === "function" ? mountNativeOngoingLoader : null;
        /** Group-header loaders, keyed by the header that owns the chevron slot. */
        const headerLoaders = new Map();
        /** Row overlays, one map per tree so teardown can clear them in one go. */
        const loadersByTree = new Map();
        /** Workspace key whose overlay is currently suppressed by a pointer. */
        let hoveredLoaderKey = null;
        const createLoaderNode = () => {
            const node = createElement("span");
            node.className = LOADER_CLASS;
            node.setAttribute("aria-hidden", "true");
            return node;
        };
        const mountHeaderLoader = (header) => {
            if (nativeMount === null || headerLoaders.has(header))
                return;
            const arrow = childElements(header)[0] ?? null;
            if (!arrow)
                return;
            const node = createLoaderNode();
            arrow.appendChild(node);
            headerLoaders.set(header, { node, row: null, unmount: nativeMount(node) });
        };
        const unmountHeaderLoader = (header) => {
            const record = headerLoaders.get(header);
            if (!record)
                return;
            headerLoaders.delete(header);
            record.unmount();
            removeNode(record.node);
        };
        const syncHeaderLoader = (header, isCollapsed, status) => {
            if (nativeMount !== null && isCollapsed && status === "ongoing")
                mountHeaderLoader(header);
            else
                unmountHeaderLoader(header);
        };
        const mountRowLoader = (tree, key, row) => {
            if (nativeMount === null)
                return;
            let map = loadersByTree.get(tree);
            if (!map) {
                map = new Map();
                loadersByTree.set(tree, map);
            }
            if (map.has(key))
                return;
            const node = createLoaderNode();
            node.setAttribute(LOADER_ATTR, key);
            tree.appendChild(node);
            const record = { node, row, unmount: nativeMount(node) };
            map.set(key, record);
            positionRowLoader(tree, record);
            if (hoveredLoaderKey === key)
                setAttr(node, HIDDEN_ATTR, "true");
        };
        const unmountRowLoader = (tree, key) => {
            const map = loadersByTree.get(tree);
            const record = map?.get(key);
            if (!map || !record)
                return;
            map.delete(key);
            record.unmount();
            removeNode(record.node);
            if (map.size === 0)
                loadersByTree.delete(tree);
            if (hoveredLoaderKey === key)
                hoveredLoaderKey = null;
        };
        const clearTreeLoaders = (tree) => {
            const map = loadersByTree.get(tree);
            if (!map)
                return;
            for (const [key, record] of Array.from(map.entries())) {
                record.unmount();
                removeNode(record.node);
                map.delete(key);
            }
            loadersByTree.delete(tree);
            hoveredLoaderKey = null;
        };
        /**
         * Whether `el` is really painted: a row inside a clipped fold (an ancestor
         * with `height: 0; overflow: hidden`) still reports a box, so the overlay
         * would float over unrelated rows unless that ancestor is checked too.
         */
        const isRenderedInTree = (el, tree) => {
            let cursor = el;
            while (cursor !== null && cursor !== tree) {
                if (typeof cursor.getClientRects === "function" && cursor.getClientRects().length === 0)
                    return false;
                if (typeof getComputedStyle === "function") {
                    const style = getComputedStyle(cursor);
                    if (style.visibility === "hidden" || style.display === "none")
                        return false;
                }
                if (cursor !== el && cursor.clientHeight === 0 && cursor.scrollHeight > 0)
                    return false;
                cursor = cursor.parentElement;
            }
            return true;
        };
        /** Centre the overlay on the row's first icon slot, in tree coordinates. */
        const positionRowLoader = (tree, record) => {
            const row = record.row;
            if (!row)
                return;
            const slot = childElements(row)[0] ?? row;
            const treeRect = tree.getBoundingClientRect?.();
            const slotRect = slot.getBoundingClientRect?.();
            let left;
            let top;
            let width;
            let height;
            if (treeRect && slotRect) {
                left = slotRect.left - treeRect.left;
                top = slotRect.top - treeRect.top;
                width = slotRect.width;
                height = slotRect.height;
            }
            else {
                left = num(slot.offsetLeft);
                top = num(slot.offsetTop);
                width = num(slot.offsetWidth);
                height = num(slot.offsetHeight);
            }
            if (!record.node.style)
                return;
            // A row with no box (hidden tree, collapsed member, zero-height during a
            // fold) must not park its overlay at the tree origin, and a row clipped by
            // a folded ancestor must not float over its neighbours.
            if ((width === 0 && height === 0) || !isRenderedInTree(slot, tree)) {
                record.node.style.visibility = "hidden";
                return;
            }
            record.node.style.visibility = "visible";
            record.node.style.left = `${left}px`;
            record.node.style.top = `${top}px`;
            record.node.style.width = `${width}px`;
            record.node.style.height = `${height}px`;
        };
        const positionLoaders = (tree) => {
            const map = loadersByTree.get(tree);
            if (!map)
                return;
            for (const record of map.values())
                positionRowLoader(tree, record);
        };
        /** Walk up from an event target to the workspace row it belongs to. */
        const workspaceRowFrom = (target) => {
            let cursor = target;
            while (cursor) {
                if (cursor.nodeType === 1) {
                    const el = cursor;
                    const key = el.getAttribute?.(ROW_KEY_ATTR);
                    if (typeof key === "string" && key.startsWith(WORKSPACE_ROW_PREFIX))
                        return el;
                }
                cursor = cursor.parentNode;
            }
            return null;
        };
        /** Suppress the overlay under the pointer so it never covers the chevron. */
        const setHoveredLoader = (key) => {
            if (key === hoveredLoaderKey)
                return;
            hoveredLoaderKey = key;
            for (const map of loadersByTree.values()) {
                for (const [loaderKey, record] of map) {
                    if (loaderKey === key)
                        setAttr(record.node, HIDDEN_ATTR, "true");
                    else
                        removeAttr(record.node, HIDDEN_ATTR);
                }
            }
        };
        const onPointerOver = (event) => {
            const row = workspaceRowFrom(event.target);
            const key = row?.getAttribute(ROW_KEY_ATTR) ?? null;
            setHoveredLoader(key === null ? null : key.slice(WORKSPACE_ROW_PREFIX.length));
        };
        const onPointerOut = (event) => {
            const from = workspaceRowFrom(event.target);
            const to = workspaceRowFrom(event.relatedTarget ?? null);
            if (from !== null && from === to)
                return;
            setHoveredLoader(null);
        };
        // ── Headers ───────────────────────────────────────────────────────────────
        const renderHeader = (header, group, count, isCollapsed, hiddenCount = 0) => {
            const color = group.color ?? DEFAULT_COLOR;
            const contentKey = `${group.name}|${count}|${isCollapsed ? 1 : 0}|${color}|${hiddenCount}`;
            setAttr(header, "role", "button");
            setAttr(header, "tabindex", "0");
            setAttr(header, "aria-expanded", isCollapsed ? "false" : "true");
            setAttr(header, "aria-label", group.name);
            setAttr(header, COLOR_ATTR, color);
            // The header is the drag handle for the whole group.
            setAttr(header, "draggable", "true");
            if (isCollapsed)
                setAttr(header, COLLAPSED_ATTR, "true");
            else
                removeAttr(header, COLLAPSED_ATTR);
            if (headerContentKey.get(header) === contentKey)
                return;
            headerContentKey.set(header, contentKey);
            // The loader lives inside the chevron slot, so its React root must go
            // before the slot is rebuilt.
            unmountHeaderLoader(header);
            clearChildren(header);
            const arrow = createElement("span");
            arrow.className = WG_CLASS.arrow;
            arrow.setAttribute("aria-hidden", "true");
            arrow.appendChild(createSpriteIcon("chevron-right-outline", 14));
            header.appendChild(arrow);
            const name = createElement("span");
            name.className = WG_CLASS.name;
            name.textContent = group.name;
            header.appendChild(name);
            const badge = createElement("span");
            badge.className = WG_CLASS.count;
            badge.setAttribute("data-ui-mod-workspace-group-count", "true");
            badge.textContent = String(count);
            header.appendChild(badge);
            const actions = createElement("span");
            actions.className = WG_CLASS.actions;
            // Official ProjectRow order: `···` (edit) first, then manage-hidden when
            // there are hidden members, and `project-add` pinned last. Only the two
            // real actions carry a tooltip; the ellipsis keeps its aria-label alone.
            const more = createElement("button");
            more.setAttribute("type", "button");
            more.setAttribute(ACTION_ATTR, "edit");
            more.className = WG_CLASS.iconBtn;
            more.setAttribute("aria-label", label("workspaceGroups.edit"));
            more.setAttribute("aria-haspopup", "dialog");
            more.appendChild(createSpriteIcon("ellipsis-outline", 14));
            actions.appendChild(more);
            if (hiddenCount > 0) {
                const manage = createElement("button");
                manage.setAttribute("type", "button");
                manage.setAttribute(ACTION_ATTR, "manage-hidden");
                manage.className = WG_CLASS.iconBtn;
                const manageLabel = `${label("workspaceHide.manageHidden")} (${hiddenCount})`;
                manage.setAttribute("aria-label", manageLabel);
                manage.setAttribute(TOOLTIP_ATTR, manageLabel);
                manage.setAttribute("aria-haspopup", "menu");
                manage.appendChild(createSpriteIcon("eye-off-outline", 14));
                actions.appendChild(manage);
            }
            const add = createElement("button");
            add.setAttribute("type", "button");
            add.setAttribute(ACTION_ATTR, "add-members");
            add.className = WG_CLASS.iconBtn;
            add.setAttribute("aria-label", label("workspaceGroups.addMembers"));
            add.setAttribute(TOOLTIP_ATTR, label("workspaceGroups.addMembers"));
            add.appendChild(createSpriteIcon("project-add-outline", 14));
            actions.appendChild(add);
            header.appendChild(actions);
        };
        const ensureHeader = (tree, groupId) => {
            let map = headersByTree.get(tree);
            if (!map) {
                map = new Map();
                headersByTree.set(tree, map);
            }
            const existing = map.get(groupId);
            if (existing && existing.parentNode === tree)
                return existing;
            if (existing)
                removeNode(existing);
            const header = createElement("div");
            header.setAttribute(HEADER_ATTR, groupId);
            header.className = WG_CLASS.header;
            tree.appendChild(header);
            map.set(groupId, header);
            layoutChanged = true;
            return header;
        };
        // ── Colour rails ──────────────────────────────────────────────────────────
        /** One absolutely positioned pill per visible group; created lazily. */
        const ensureRail = (tree, groupId, color) => {
            let map = railsByTree.get(tree);
            if (!map) {
                map = new Map();
                railsByTree.set(tree, map);
            }
            const existing = map.get(groupId);
            if (existing && existing.parentNode === tree) {
                if (setAttr(existing, COLOR_ATTR, color))
                    layoutChanged = true;
                return existing;
            }
            if (existing) {
                railSources.delete(existing);
                removeNode(existing);
            }
            const rail = createElement("div");
            rail.setAttribute(RAIL_ATTR, groupId);
            rail.setAttribute(COLOR_ATTR, color);
            rail.setAttribute("aria-hidden", "true");
            // Fade in on the first measurement so a fresh rail never pops.
            if (rail.style)
                rail.style.opacity = "0";
            tree.appendChild(rail);
            map.set(groupId, rail);
            layoutChanged = true;
            return rail;
        };
        const setRailSpan = (rail, top, height) => {
            if (!rail.style)
                return;
            rail.style.top = `${Math.round(top * 10) / 10}px`;
            rail.style.height = `${Math.round(height * 10) / 10}px`;
            if (rail.style.opacity !== "1")
                rail.style.opacity = "1";
        };
        /**
         * Collapsed: the pill sits inside the header, `5px` off both rounded ends.
         * Expanded: it starts under the header and ends `4px` above the last member.
         */
        const positionRail = (rail, source) => {
            const headerTop = num(source.header.offsetTop);
            const headerHeight = num(source.header.offsetHeight);
            const last = source.members[source.members.length - 1];
            // A fold commits `collapsed` before the members finish shrinking. While
            // that animation runs, measure the live last-member box instead so the
            // rail follows the max-height transition frame for frame; the final
            // measurement after the animation restores the collapsed header pill.
            if (source.collapsed && !animatingGroups.has(source.groupId)) {
                setRailSpan(rail, headerTop + 5, Math.max(8, headerHeight - 10));
                return;
            }
            const top = headerTop + 4;
            const bottom = last ? num(last.offsetTop) + num(last.offsetHeight) - 4 : headerTop + headerHeight - 4;
            setRailSpan(rail, top, Math.max(8, bottom - top));
        };
        const positionRails = (tree) => {
            const map = railsByTree.get(tree);
            if (map) {
                for (const rail of map.values()) {
                    const source = railSources.get(rail);
                    if (source)
                        positionRail(rail, source);
                }
            }
            // Loader overlays ride the same measurement pass, so they track the
            // official fold animation frame for frame.
            positionLoaders(tree);
        };
        const positionAllRails = () => {
            for (const tree of Array.from(new Set([...railsByTree.keys(), ...loadersByTree.keys()])))
                positionRails(tree);
        };
        /**
         * Mark the trees of a folding group as animating and start a rAF loop that
         * re-measures every rail each frame. The stylesheet drops the rail's
         * `top`/`height` transition for those trees, so a measured frame lands
         * exactly where the member `max-height` transition is instead of restarting
         * a 180ms slide on every `ResizeObserver` tick (the old double-easing trail).
         */
        const beginRailAnimation = (groupId) => {
            if (disposed)
                return;
            const trees = new Set();
            for (const [tree, map] of railsByTree) {
                if (map.has(groupId))
                    trees.add(tree);
            }
            if (trees.size === 0)
                return;
            if (!animatingGroups.has(groupId)) {
                animatingGroups.add(groupId);
                railAnimTrees.set(groupId, trees);
                for (const tree of trees)
                    treeAnimCount.set(tree, (treeAnimCount.get(tree) ?? 0) + 1);
            }
            for (const tree of trees)
                setAttr(tree, ANIMATING_ATTR, "true");
            const previous = railAnimTimers.get(groupId);
            if (previous !== undefined)
                clearTimeout(previous);
            railAnimTimers.set(groupId, setTimeout(() => endRailAnimation(groupId), FOLD_CLEANUP_MS));
            if (typeof requestAnimationFrame !== "function") {
                positionAllRails();
                return;
            }
            if (railAnimFrame !== null)
                return;
            const step = () => {
                railAnimFrame = null;
                if (disposed)
                    return;
                positionAllRails();
                if (animatingGroups.size > 0)
                    railAnimFrame = requestAnimationFrame(step);
            };
            railAnimFrame = requestAnimationFrame(step);
        };
        /** Clear the animating attribute once the last member transition ends, then measure once more. */
        const endRailAnimation = (groupId) => {
            if (!animatingGroups.has(groupId))
                return;
            animatingGroups.delete(groupId);
            const timer = railAnimTimers.get(groupId);
            if (timer !== undefined) {
                clearTimeout(timer);
                railAnimTimers.delete(groupId);
            }
            const members = animatingMembers.get(groupId);
            animatingMembers.delete(groupId);
            if (members) {
                for (const el of Array.from(members)) {
                    const cleanup = memberAnimCleanup.get(el);
                    if (cleanup)
                        cleanup();
                }
            }
            for (const tree of railAnimTrees.get(groupId) ?? []) {
                const remaining = (treeAnimCount.get(tree) ?? 1) - 1;
                if (remaining > 0)
                    treeAnimCount.set(tree, remaining);
                else {
                    treeAnimCount.delete(tree);
                    removeAttr(tree, ANIMATING_ATTR);
                }
            }
            railAnimTrees.delete(groupId);
            if (animatingGroups.size === 0 && railAnimFrame !== null) {
                if (typeof cancelAnimationFrame === "function")
                    cancelAnimationFrame(railAnimFrame);
                railAnimFrame = null;
            }
            if (!disposed)
                positionAllRails();
        };
        /**
         * Re-measure the workdir overlays frame by frame. ResizeObserver only fires
         * when a box changes size, while the official collapse/expand glides rows
         * with transforms and height transitions; a bounded chase keeps the circle
         * glued to its slot for the whole ~300ms window and then stops.
         */
        const chaseLoaders = () => {
            if (nativeMount === null || loadersByTree.size === 0)
                return;
            if (typeof requestAnimationFrame !== "function")
                return;
            loaderFramesLeft = Math.max(loaderFramesLeft, 20);
            if (loaderFrame !== null)
                return;
            const step = () => {
                loaderFrame = null;
                positionAllRails();
                loaderFramesLeft -= 1;
                if (loaderFramesLeft > 0)
                    loaderFrame = requestAnimationFrame(step);
            };
            loaderFrame = requestAnimationFrame(step);
        };
        const scheduleRails = () => {
            if (disposed || railFrame !== null)
                return;
            chaseLoaders();
            if (typeof requestAnimationFrame !== "function") {
                positionAllRails();
                return;
            }
            railFrame = requestAnimationFrame(() => {
                railFrame = null;
                if (!disposed)
                    positionAllRails();
            });
        };
        /**
         * Member rows and headers are re-measured when the official animation resizes
         * them, so the rail grows and shrinks with the same 180ms curve.
         */
        const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(() => scheduleRails()) : null;
        const syncRailObservers = () => {
            if (!resizeObserver)
                return;
            resizeObserver.disconnect();
            for (const [tree, map] of railsByTree) {
                resizeObserver.observe(tree);
                for (const rail of map.values()) {
                    const source = railSources.get(rail);
                    if (!source)
                        continue;
                    resizeObserver.observe(source.header);
                    for (const member of source.members)
                        resizeObserver.observe(member);
                }
            }
        };
        // ── Floating panel (context menu and group card) ───────────────────────────
        const closePanel = () => {
            if (panel)
                removeNode(panel);
            panel = null;
            panelKind = null;
            panelGroupId = null;
            panelKeys = [];
            cardGroupId = null;
            cardInput = null;
        };
        /** Anchor for the next panel: a pointer event, a row rect, or the last spot. */
        const anchorPanel = (el, width, height, anchor, event, align = "end") => {
            const point = event;
            const atPoint = typeof point?.clientX === "number";
            if (atPoint && point) {
                // Pointer menus stay left-aligned at the cursor, with the same measured
                // width/height and viewport guard as every other popover.
                const x = point.clientX;
                const y = point.clientY;
                const at = {
                    left: x,
                    right: x,
                    top: y - POPOVER_GAP,
                    bottom: y - POPOVER_GAP,
                };
                positionPopover(el, at, "start", width, height);
            }
            else {
                const rect = anchor && typeof anchor.getBoundingClientRect === "function"
                    ? anchor.getBoundingClientRect()
                    : null;
                const at = rect
                    ?? { left: lastAnchor.x, right: lastAnchor.x, top: lastAnchor.y - POPOVER_GAP, bottom: lastAnchor.y - POPOVER_GAP };
                positionPopover(el, at, align, width, height);
            }
            lastAnchor = {
                x: Number.parseFloat(el.style.left) || lastAnchor.x,
                y: Number.parseFloat(el.style.top) || lastAnchor.y,
            };
        };
        const panelButton = (attrs, className, text) => {
            const button = createElement("button");
            button.setAttribute("type", "button");
            button.className = className;
            for (const [name, value] of Object.entries(attrs))
                button.setAttribute(name, value);
            if (text !== "")
                button.textContent = text;
            return button;
        };
        /** One shared menu row: 14px sprite icon, name, trailing sprite check. */
        const spriteMenuRow = (attrs, glyph, name, checked) => {
            const item = panelButton(attrs, WG_CLASS.item, "");
            const icon = createElement("span");
            icon.className = WG_CLASS.itemIcon;
            icon.setAttribute("aria-hidden", "true");
            icon.appendChild(createSpriteIcon(glyph, 14));
            item.appendChild(icon);
            const text = createElement("span");
            text.className = WG_CLASS.itemName;
            text.textContent = name;
            item.appendChild(text);
            const check = createElement("span");
            check.className = WH_CLASS.check;
            check.setAttribute("aria-hidden", "true");
            if (checked)
                check.appendChild(createSpriteIcon("check-outline", 14));
            item.appendChild(check);
            return item;
        };
        /** Display name for a key: top-level segment row text, falling back to the key. */
        const segmentTitle = (key) => {
            for (const segment of segmentByEl.values()) {
                if (segment.key !== key)
                    continue;
                const text = typeof segment.row.textContent === "string" ? segment.row.textContent.trim() : "";
                if (text !== "")
                    return text;
            }
            return key;
        };
        /** A small filled circle; the group colour comes from the CSS variable. */
        const colorDot = (color, className) => {
            const dot = createElement("span");
            dot.className = className;
            dot.setAttribute("aria-hidden", "true");
            dot.setAttribute(DOT_ATTR, color);
            return dot;
        };
        const renderMenu = () => {
            if (!panel)
                return;
            clearChildren(panel);
            panel.appendChild(spriteMenuRow({ [ACTION_ATTR]: "new-group" }, "plus-outline", label("workspaceGroups.new"), false));
            const groups = readGroups(options.getData);
            if (groups.length > 0) {
                const caption = createElement("div");
                caption.className = WG_CLASS.label;
                caption.textContent = label("workspaceGroups.into");
                panel.appendChild(caption);
                for (const group of groups) {
                    const item = panelButton({ [ACTION_ATTR]: "assign", [PICK_ATTR]: group.id }, WG_CLASS.item, "");
                    const icon = createElement("span");
                    icon.className = WG_CLASS.itemIcon;
                    icon.setAttribute("aria-hidden", "true");
                    icon.appendChild(colorDot(group.color ?? DEFAULT_COLOR, WG_CLASS.itemDot));
                    item.appendChild(icon);
                    const text = createElement("span");
                    text.className = WG_CLASS.itemName;
                    text.textContent = group.name;
                    item.appendChild(text);
                    panel.appendChild(item);
                }
            }
            const hideable = panelKeys.filter((key) => !isHidden(key));
            if (hideable.length > 0 &&
                options.hideWorkspaces !== undefined &&
                options.canHideWorkspaces?.() !== false) {
                const text = hideable.length > 1
                    ? label("workspaceHide.hideMany").replace("{count}", String(hideable.length))
                    : label("workspaceHide.hide");
                panel.appendChild(spriteMenuRow({ [ACTION_ATTR]: "hide-workspaces" }, "eye-off-outline", text, false));
            }
            const grouped = groups.some((group) => panelKeys.some((key) => group.workspaces.includes(key)));
            if (grouped) {
                panel.appendChild(spriteMenuRow({ [ACTION_ATTR]: "remove" }, "close-outline", label("workspaceGroups.remove"), false));
            }
        };
        const paintCardDots = () => {
            if (!panel)
                return;
            for (const node of Array.from(panel.querySelectorAll?.(`[${DOT_ATTR}]`) ?? [])) {
                const el = node;
                const color = el.getAttribute(DOT_ATTR);
                const on = color === cardColor;
                setAttr(el, "aria-pressed", on ? "true" : "false");
                if (on)
                    setAttr(el, "data-ui-mod-workspace-group-dot-on", "true");
                else
                    removeAttr(el, "data-ui-mod-workspace-group-dot-on");
            }
        };
        const renderCard = () => {
            if (!panel)
                return;
            clearChildren(panel);
            const groups = readGroups(options.getData);
            const group = cardGroupId === null ? null : groups.find((item) => item.id === cardGroupId) ?? null;
            if (cardGroupId !== null && group === null) {
                closePanel();
                return;
            }
            cardColor = group?.color ?? cardColor;
            const header = createElement("div");
            header.className = WG_CLASS.cardHeader;
            panel.appendChild(header);
            const title = createElement("div");
            title.className = WG_CLASS.cardTitle;
            title.textContent = label(group ? "workspaceGroups.cardEdit" : "workspaceGroups.cardNew");
            header.appendChild(title);
            if (group) {
                // Top-right delete affordance: icon only, with tooltip instead of a
                // native title and no full-width destructive menu row.
                const remove = panelButton({ [ACTION_ATTR]: "dissolve" }, WG_CLASS.cardDeleteBtn, "");
                remove.setAttribute("aria-label", label("workspaceGroups.dissolve"));
                remove.setAttribute(TOOLTIP_ATTR, label("workspaceGroups.dissolve"));
                remove.appendChild(createSpriteIcon("trash-outline", 14));
                header.appendChild(remove);
            }
            const input = createElement("input");
            input.setAttribute("type", "text");
            input.setAttribute(NAME_INPUT_ATTR, "true");
            input.setAttribute("placeholder", label("workspaceGroups.namePlaceholder"));
            input.setAttribute("aria-label", label("workspaceGroups.name"));
            input.className = WG_CLASS.input;
            input.value = group?.name ?? "";
            panel.appendChild(input);
            cardInput = input;
            const dots = createElement("div");
            dots.className = WG_CLASS.dots;
            for (const color of ACCENT_IDS) {
                const button = createElement("button");
                button.setAttribute("type", "button");
                button.setAttribute(ACTION_ATTR, "color");
                button.setAttribute(DOT_ATTR, color);
                button.setAttribute("aria-label", label(`workspaceGroups.color.${color}`));
                button.className = WG_CLASS.dotBtn;
                const dot = colorDot(color, WG_CLASS.dot);
                button.appendChild(dot);
                dots.appendChild(button);
            }
            panel.appendChild(dots);
            const actions = createElement("div");
            actions.className = WG_CLASS.actionsRow;
            actions.appendChild(panelButton({ [ACTION_ATTR]: "cancel" }, WG_CLASS.cancelBtn, label("workspaceGroups.cancel")));
            actions.appendChild(panelButton({ [ACTION_ATTR]: "save" }, WG_CLASS.doneBtn, label("workspaceGroups.done")));
            panel.appendChild(actions);
            paintCardDots();
            if (typeof input.focus === "function") {
                input.focus();
                input.select?.();
            }
        };
        const openMenu = (keys, event) => {
            closePanel();
            panel = createElement("div");
            panel.setAttribute(MENU_ATTR, "true");
            panel.setAttribute("role", "menu");
            panel.className = `${WG_CLASS.panel} ${WG_CLASS.menu}`;
            panelKeys = [...keys];
            panelKind = "menu";
            renderMenu();
            body.appendChild(panel);
            anchorPanel(panel, MENU_WIDTH, MENU_HEIGHT, null, event);
        };
        const openCard = (groupId, anchor, event, align = "end") => {
            closePanel();
            panel = createElement("div");
            panel.setAttribute(CARD_ATTR, groupId ?? "");
            panel.setAttribute("role", "dialog");
            panel.className = `${WG_CLASS.panel} ${WG_CLASS.card}`;
            panelKind = "card";
            cardGroupId = groupId;
            const group = groupId === null ? null : readGroups(options.getData).find((item) => item.id === groupId);
            cardColor = group?.color ?? DEFAULT_COLOR;
            body.appendChild(panel);
            renderCard();
            anchorPanel(panel, CARD_WIDTH, CARD_HEIGHT, anchor, event, align);
        };
        /** Eye-off on a header: only this group's hidden members, restorable in place. */
        const renderHidden = () => {
            if (!panel)
                return;
            const group = panelGroupId === null ? null : readGroups(options.getData).find((item) => item.id === panelGroupId);
            if (!group) {
                closePanel();
                return;
            }
            clearChildren(panel);
            const caption = createElement("div");
            caption.className = WG_CLASS.label;
            caption.textContent = label("workspaceHide.manageHidden");
            panel.appendChild(caption);
            const list = createElement("div");
            list.className = WH_CLASS.list;
            list.setAttribute("role", "group");
            panel.appendChild(list);
            const keys = group.workspaces.filter(isHidden);
            if (keys.length === 0) {
                const empty = createElement("div");
                empty.className = WG_CLASS.label;
                empty.textContent = label("workspaceHide.manageHiddenEmpty");
                list.appendChild(empty);
                return;
            }
            for (const key of keys) {
                list.appendChild(spriteMenuRow({ [ACTION_ATTR]: "unhide-member", [PICK_ATTR]: key }, "folder-close", segmentTitle(key), false));
            }
            const separator = createElement("div");
            separator.className = WG_CLASS.separator;
            separator.setAttribute("aria-hidden", "true");
            panel.appendChild(separator);
            const all = panelButton({ [ACTION_ATTR]: "unhide-group-hidden" }, `${WG_CLASS.item} ${WG_CLASS.primary}`, "");
            const allIcon = createElement("span");
            allIcon.className = WG_CLASS.itemIcon;
            allIcon.setAttribute("aria-hidden", "true");
            allIcon.appendChild(createSpriteIcon("eye-outline", 14));
            all.appendChild(allIcon);
            const allName = createElement("span");
            allName.className = WG_CLASS.itemName;
            allName.textContent = label("workspaceHide.unhideAll");
            all.appendChild(allName);
            panel.appendChild(all);
        };
        /** The only header panel left: restore hidden members of one group. */
        const openGroupPanel = (groupId, anchor) => {
            closePanel();
            panel = createElement("div");
            panel.setAttribute(GROUP_PANEL_ATTR, "hidden");
            panel.setAttribute("role", "menu");
            panel.className = `${WG_CLASS.panel} ${WG_CLASS.menu}`;
            panelKind = "hidden";
            panelGroupId = groupId;
            body.appendChild(panel);
            renderHidden();
            anchorPanel(panel, MENU_WIDTH, MENU_HEIGHT, anchor);
        };
        const refreshPanel = () => {
            if (!panel)
                return;
            if (panelKind === "hidden")
                renderHidden();
            else if (panelKind === "menu")
                renderMenu();
        };
        const cardNameValue = () => {
            const input = cardInput;
            return input && typeof input.value === "string" ? input.value : "";
        };
        const commitCard = () => {
            const name = cardNameValue();
            const color = cardColor;
            const groupId = cardGroupId;
            const keys = [...panelKeys];
            closePanel();
            if (groupId === null) {
                if (keys.length === 0)
                    return;
                createGroup(name, color, keys);
                clearSelection();
                return;
            }
            updateGroup(groupId, name, color);
        };
        const handlePanelAction = (target) => {
            const action = target.getAttribute(ACTION_ATTR);
            if (action === "close") {
                closePanel();
                return;
            }
            if (panelKind === "card") {
                if (action === "color") {
                    cardColor = accentOf(target.getAttribute(DOT_ATTR));
                    paintCardDots();
                    return;
                }
                if (action === "cancel") {
                    closePanel();
                    return;
                }
                if (action === "save") {
                    commitCard();
                    return;
                }
                if (action === "dissolve") {
                    const groupId = cardGroupId;
                    closePanel();
                    if (groupId !== null)
                        dissolveGroup(groupId);
                }
                return;
            }
            if (panelKind === "hidden") {
                const key = target.getAttribute(PICK_ATTR);
                if (action === "unhide-member" && key) {
                    options.unhideWorkspaces?.([key]);
                    refreshPanel();
                    return;
                }
                if (action === "unhide-group-hidden" && panelGroupId !== null) {
                    const group = readGroups(options.getData).find((item) => item.id === panelGroupId);
                    const keys = group?.workspaces.filter(isHidden) ?? [];
                    if (keys.length > 0)
                        options.unhideWorkspaces?.(keys);
                    refreshPanel();
                }
                return;
            }
            if (action === "new-group") {
                const keys = [...panelKeys];
                openCard(null, null);
                panelKeys = keys;
                return;
            }
            if (action === "assign") {
                const groupId = target.getAttribute(PICK_ATTR);
                const keys = [...panelKeys];
                closePanel();
                if (groupId) {
                    assignKeysToGroup(groupId, keys);
                    clearSelection();
                }
                return;
            }
            if (action === "hide-workspaces") {
                const keys = [...panelKeys];
                closePanel();
                options.hideWorkspaces?.(keys);
                clearSelection();
                return;
            }
            if (action === "remove") {
                const keys = [...panelKeys];
                closePanel();
                ungroupKeys(keys);
                clearSelection();
            }
        };
        // ── Interaction ───────────────────────────────────────────────────────────
        const emitClick = (event) => {
            return event.button === undefined || event.button === 0;
        };
        const onClick = (event) => {
            if (disposed)
                return;
            const target = event.target;
            if (!target || target.nodeType !== 1) {
                closePanel();
                return;
            }
            const element = target;
            if (panel && isInside(element, panel)) {
                event.preventDefault?.();
                event.stopPropagation?.();
                const holder = closestAttr(element, ACTION_ATTR);
                if (holder)
                    handlePanelAction(holder);
                return;
            }
            const header = closestAttr(element, HEADER_ATTR);
            if (header) {
                event.preventDefault?.();
                event.stopPropagation?.();
                const groupId = header.getAttribute(HEADER_ATTR) ?? "";
                const holder = closestAttr(element, ACTION_ATTR);
                const action = holder?.getAttribute(ACTION_ATTR) ?? null;
                closePanel();
                if (action === "edit") {
                    // Anchor the edit card to the clicked `···` button (left edges aligned,
                    // like the official `ContextMenuButton`) rather than the whole row.
                    openCard(groupId === "" ? null : groupId, holder ?? header, undefined, "start");
                    return;
                }
                if (action === "add-members" && groupId !== "" && holder) {
                    options.onAddWorkspace?.(groupId);
                    return;
                }
                if (action === "manage-hidden" && groupId !== "" && holder) {
                    openGroupPanel(groupId, holder);
                    return;
                }
                if (groupId !== "")
                    toggleGroup(groupId, header);
                return;
            }
            const row = closestAttr(element, ROW_KEY_ATTR);
            const segment = row ? segmentByRow.get(row) : undefined;
            if (segment) {
                if (!emitClick(event))
                    return;
                if (event.shiftKey === true || event.ctrlKey === true || event.metaKey === true) {
                    event.preventDefault?.();
                    event.stopPropagation?.();
                    toggleSelection(segment.key);
                    return;
                }
                closePanel();
                clearSelection();
                return;
            }
            closePanel();
            clearSelection();
        };
        const onContextMenu = (event) => {
            if (disposed)
                return;
            const target = event.target;
            if (!target || target.nodeType !== 1)
                return;
            const element = target;
            if (panel && isInside(element, panel)) {
                event.preventDefault?.();
                return;
            }
            const header = closestAttr(element, HEADER_ATTR);
            if (header) {
                event.preventDefault?.();
                event.stopPropagation?.();
                const groupId = header.getAttribute(HEADER_ATTR) ?? "";
                openCard(groupId === "" ? null : groupId, header, event);
                return;
            }
            const row = closestAttr(element, ROW_KEY_ATTR);
            const segment = row ? segmentByRow.get(row) : undefined;
            if (segment) {
                event.preventDefault?.();
                event.stopPropagation?.();
                if (!selected.has(segment.key)) {
                    selected.clear();
                    selected.add(segment.key);
                    syncAll();
                }
                openMenu([...selected], event);
                return;
            }
            closePanel();
        };
        const onKeyDown = (event) => {
            if (disposed)
                return;
            const key = event.key;
            const target = event.target;
            if (key === "Escape") {
                if (panel) {
                    event.preventDefault?.();
                    event.stopPropagation?.();
                    closePanel();
                    return;
                }
                if (selected.size > 0) {
                    event.preventDefault?.();
                    event.stopPropagation?.();
                    clearSelection();
                }
                return;
            }
            if (!target || target.nodeType !== 1)
                return;
            if (key === "Enter" && panelKind === "card" && cardInput && isInside(target, cardInput)) {
                event.preventDefault?.();
                event.stopPropagation?.();
                commitCard();
                return;
            }
            const element = target;
            if (isTextInput(element) || panel !== null)
                return;
            if (key !== "Enter" && key !== " ")
                return;
            const header = closestAttr(element, HEADER_ATTR);
            if (!header || closestAttr(element, ACTION_ATTR))
                return;
            event.preventDefault?.();
            event.stopPropagation?.();
            const groupId = header.getAttribute(HEADER_ATTR);
            if (groupId)
                toggleGroup(groupId, header);
        };
        // ── Drag and drop ─────────────────────────────────────────────────────────
        const clearDropMarker = () => {
            if (dropEl) {
                removeAttr(dropEl, DROP_ATTR);
                removeAttr(dropEl, DROP_TOP_ATTR);
            }
            dropEl = null;
            dropKind = null;
            dropGroupId = null;
            dropSlot = null;
            dropTopLevel = false;
            dropTopGroupId = null;
            dropTopSlot = null;
        };
        const setDropMarker = (el, kind) => {
            if (dropEl === el && dropKind === kind)
                return;
            if (dropEl && dropEl !== el) {
                removeAttr(dropEl, DROP_ATTR);
                removeAttr(dropEl, DROP_TOP_ATTR);
            }
            dropEl = el;
            dropKind = kind;
            el.setAttribute?.(DROP_ATTR, kind);
        };
        /**
         * Mark a workspace drag. `anchor` is non-null only for a top-level insertion,
         * where `onDrop` records the desired visual order instead of joining a group.
         */
        const setWorkspaceDrop = (el, kind, anchor) => {
            setDropMarker(el, kind);
            if (anchor !== null)
                setAttr(el, DROP_TOP_ATTR, "true");
            else
                removeAttr(el, DROP_TOP_ATTR);
            dropTopLevel = anchor !== null;
            dropTopGroupId = anchor?.groupId ?? null;
            dropTopSlot = anchor?.index ?? null;
        };
        const resetDrag = () => {
            dragKey = null;
            dragGroupId = null;
            clearDropMarker();
        };
        /** The header (and the last visible member) of a rendered group. */
        const groupAnchor = (groupId) => {
            for (const map of railsByTree.values()) {
                const rail = map.get(groupId);
                if (!rail)
                    continue;
                const source = railSources.get(rail);
                if (!source)
                    continue;
                return {
                    header: source.header,
                    // A collapsed group ends at its header; its members are hidden.
                    last: source.collapsed ? null : source.members[source.members.length - 1] ?? null,
                };
            }
            return null;
        };
        /** Visible members of an expanded group, in group order. */
        const visibleMembersOf = (groupId) => {
            for (const source of railSources.values()) {
                if (source.header.getAttribute?.(HEADER_ATTR) === groupId && !source.collapsed)
                    return source.members;
            }
            return [];
        };
        /** Official `workspaceGroupHalf` rule: the pointer's half of `el`'s box. */
        const halfOf = (el, event) => {
            const rect = typeof el.getBoundingClientRect === "function" ? el.getBoundingClientRect() : null;
            const pointer = num(event.clientY);
            return rect && pointer >= rect.top + rect.height / 2 ? "after" : "before";
        };
        /** Viewport box of `el`; hosts that omit `bottom` fall back to `top + height`. */
        const boxOf = (el) => {
            if (typeof el.getBoundingClientRect !== "function")
                return null;
            const rect = el.getBoundingClientRect();
            if (!rect)
                return null;
            const top = num(rect.top);
            const declared = typeof rect.bottom === "number" && Number.isFinite(rect.bottom) ? rect.bottom : top + num(rect.height);
            const bottom = declared > top ? declared : top + num(rect.height);
            return { top, bottom, height: bottom - top };
        };
        /** Flex `order` of a rendered top-level block. */
        const orderOf = (el) => {
            const raw = el.style?.order;
            const parsed = typeof raw === "string" ? Number.parseFloat(raw) : Number.NaN;
            return Number.isFinite(parsed) ? parsed : 0;
        };
        /** The grouping tree that owns `node`, if any. */
        const treeOf = (node) => {
            let cursor = node;
            while (cursor) {
                if (cursor.nodeType === 1) {
                    const el = cursor;
                    if (el.getAttribute?.(TREE_ATTR) === "true")
                        return el;
                }
                cursor = cursor.parentNode;
            }
            return null;
        };
        /** The top-level segment under a drag target, whatever node the pointer hits. */
        const segmentAt = (node) => {
            let cursor = node;
            while (cursor) {
                if (cursor.nodeType === 1) {
                    const el = cursor;
                    const byEl = segmentByEl.get(el);
                    if (byEl)
                        return byEl;
                    const byRow = segmentByRow.get(el);
                    if (byRow)
                        return byRow;
                }
                cursor = cursor.parentNode;
            }
            return null;
        };
        /** Visible top-level blocks, sorted by the same flex `order` the browser uses. */
        const dropBlocks = (tree) => {
            const blocks = [];
            for (const child of childElements(tree)) {
                const el = child;
                const groupId = el.getAttribute?.(HEADER_ATTR);
                if (typeof groupId === "string" && groupId !== "") {
                    const box = boxOf(el);
                    if (!box || box.height <= 0)
                        continue;
                    const tail = groupAnchor(groupId)?.last ?? el;
                    const tailBox = tail === el ? box : boxOf(tail);
                    blocks.push({
                        head: el,
                        tail,
                        bottom: tailBox && tailBox.bottom > box.bottom ? tailBox.bottom : box.bottom,
                        groupId,
                        index: null,
                    });
                    continue;
                }
                const segment = segmentByEl.get(el);
                if (!segment || el.hasAttribute?.(MEMBER_ATTR) || isHidden(segment.key))
                    continue;
                const box = boxOf(el);
                if (!box || box.height <= 0)
                    continue;
                blocks.push({ head: el, tail: el, bottom: box.bottom, groupId: null, index: segment.index });
            }
            blocks.sort((a, b) => orderOf(a.head) - orderOf(b.head));
            return blocks;
        };
        /** Stable token of a visible top-level block, matching `topOrder` entries. */
        const blockToken = (block) => {
            if (block.groupId !== null)
                return `group:${block.groupId}`;
            const segment = segmentByEl.get(block.head);
            return segment ? `ws:${segment.key}` : null;
        };
        /**
         * Resolve a pointer resting outside every row into a top-level before/after.
         * Every insertion point that has a following block is normalised to that
         * block's `before`, so the line never jumps between the two halves of a gap.
         */
        const topLevelDropFor = (event, tree) => {
            const blocks = dropBlocks(tree);
            const first = blocks[0];
            const last = blocks[blocks.length - 1];
            if (!first || !last)
                return null;
            const pointer = num(event.clientY);
            let cursor = 0;
            while (cursor < blocks.length) {
                const block = blocks[cursor];
                if (block && pointer < block.bottom)
                    break;
                cursor += 1;
            }
            if (cursor === 0)
                return { el: first.head, kind: "before", groupId: first.groupId, index: first.index };
            if (cursor >= blocks.length)
                return { el: last.tail, kind: "after", groupId: last.groupId, index: last.index };
            const next = blocks[cursor];
            if (!next)
                return null;
            return { el: next.head, kind: "before", groupId: next.groupId, index: next.index };
        };
        /**
         * A pointer between two members of an expanded group still belongs to that
         * group: resolve it to a member-level insertion (normalised to the next
         * member's `before`) instead of promoting it to a top-level gap.
         */
        const memberDropInGap = (event, tree) => {
            const pointer = num(event.clientY);
            for (const block of dropBlocks(tree)) {
                if (block.groupId === null || block.tail === block.head)
                    continue;
                const headBox = boxOf(block.head);
                if (!headBox || pointer < headBox.bottom || pointer > block.bottom)
                    continue;
                const members = visibleMembersOf(block.groupId);
                if (members.length === 0)
                    continue;
                for (const member of members) {
                    const box = boxOf(member);
                    if (box && pointer < box.top + box.height / 2)
                        return { el: member, kind: "before" };
                }
                const last = members[members.length - 1];
                if (last)
                    return { el: last, kind: "after" };
            }
            return null;
        };
        const onDragStart = (event) => {
            if (disposed)
                return;
            const target = event.target;
            if (!target || target.nodeType !== 1)
                return;
            // A group header drags the whole group; the official rows stay untouched.
            const header = closestAttr(target, HEADER_ATTR);
            const draggedGroup = header?.getAttribute(HEADER_ATTR) ?? "";
            if (draggedGroup !== "") {
                event.stopPropagation?.();
                dragGroupId = draggedGroup;
                dragKey = null;
                clearDropMarker();
                return;
            }
            const segment = segmentAt(target);
            if (!segment)
                return;
            dragKey = segment.key;
            dragGroupId = null;
            clearDropMarker();
        };
        const onDragOver = (event) => {
            if (disposed)
                return;
            const target = event.target;
            if (!target || target.nodeType !== 1)
                return;
            const element = target;
            if (dragGroupId !== null) {
                const header = closestAttr(element, HEADER_ATTR);
                const segment = header ? null : segmentAt(target);
                const targetGroupId = header
                    ? header.getAttribute(HEADER_ATTR)
                    : (segment?.el.getAttribute(MEMBER_ATTR) ?? null);
                if (targetGroupId) {
                    if (targetGroupId === dragGroupId) {
                        clearDropMarker();
                        return;
                    }
                    const anchor = groupAnchor(targetGroupId);
                    if (!anchor)
                        return;
                    event.preventDefault?.();
                    event.stopPropagation?.();
                    const kind = halfOf(header ?? segment?.row ?? anchor.header, event);
                    dropGroupId = targetGroupId;
                    dropSlot = null;
                    setDropMarker(kind === "after" ? (anchor.last ?? anchor.header) : anchor.header, kind);
                    return;
                }
                // Otherwise the whole group may land among the ungrouped workspaces.
                if (!segment || segment.el.getAttribute(MEMBER_ATTR)) {
                    clearDropMarker();
                    return;
                }
                event.preventDefault?.();
                event.stopPropagation?.();
                const kind = halfOf(segment.row, event);
                dropGroupId = null;
                dropSlot = segment.index;
                setDropMarker(segment.el, kind);
                return;
            }
            if (dragKey === null)
                return;
            const header = closestAttr(element, HEADER_ATTR);
            if (header) {
                event.preventDefault?.();
                event.stopPropagation?.();
                const groupId = header.getAttribute(HEADER_ATTR) ?? "";
                const box = boxOf(header);
                const pointer = num(event.clientY);
                const edge = box && box.height > 0
                    ? Math.min(HEADER_EDGE_MAX, Math.max(HEADER_EDGE_MIN, box.height * HEADER_EDGE_RATIO))
                    : 0;
                if (box && edge > 0 && pointer < box.top + edge) {
                    setWorkspaceDrop(header, "before", { groupId, index: null });
                    return;
                }
                if (box && edge > 0 && pointer > box.bottom - edge) {
                    // A folded (or member-less) group ends at its header; its lower band is
                    // the gap after the group, not another chance to join it. Normalise it
                    // to the next block's `before` so the line matches the gap itself.
                    const anchor = groupAnchor(groupId);
                    if (anchor && anchor.last === null) {
                        const tree = treeOf(header);
                        const blocks = tree ? dropBlocks(tree) : [];
                        const at = blocks.findIndex((block) => block.groupId === groupId);
                        const next = at !== -1 && at + 1 < blocks.length ? blocks[at + 1] : null;
                        if (next)
                            setWorkspaceDrop(next.head, "before", { groupId: next.groupId, index: next.index });
                        else
                            setWorkspaceDrop(anchor.last ?? header, "after", { groupId, index: null });
                        return;
                    }
                }
                setWorkspaceDrop(header, "into", null);
                return;
            }
            const segment = segmentAt(target);
            if (segment) {
                event.preventDefault?.();
                event.stopPropagation?.();
                let el = segment.el;
                let kind = halfOf(segment.row, event);
                // Adjacent members share one insertion point: an `after` on member[i]
                // is rendered as `before` on member[i+1] when one exists.
                const groupId = el.getAttribute?.(MEMBER_ATTR);
                if (groupId && kind === "after") {
                    const members = visibleMembersOf(groupId);
                    const index = members.indexOf(el);
                    const next = index === -1 ? null : members[index + 1];
                    if (next) {
                        el = next;
                        kind = "before";
                    }
                }
                setWorkspaceDrop(el, kind, null);
                return;
            }
            const tree = treeOf(target);
            const inside = tree ? memberDropInGap(event, tree) : null;
            if (inside) {
                event.preventDefault?.();
                event.stopPropagation?.();
                setWorkspaceDrop(inside.el, inside.kind, null);
                return;
            }
            const gap = tree ? topLevelDropFor(event, tree) : null;
            if (!gap) {
                clearDropMarker();
                return;
            }
            event.preventDefault?.();
            event.stopPropagation?.();
            setWorkspaceDrop(gap.el, gap.kind, { groupId: gap.groupId, index: gap.index });
        };
        /** Original tree key of the top-level block at `index`, if one is visible. */
        const workspaceKeyAt = (index) => {
            for (const segment of segmentByEl.values()) {
                if (segment.index === index)
                    return segment.key;
            }
            return null;
        };
        /**
         * Move a whole group to the target block, persisting its slot and (once a
         * top-level order exists) the matching token position so it survives reload.
         */
        const placeGroup = (groupId, targetGroupId, targetSlot, kind, tree) => {
            const groups = readGroups(options.getData);
            const from = groups.findIndex((group) => group.id === groupId);
            const moved = groups[from];
            if (!moved)
                return;
            const rest = groups.filter((group) => group.id !== groupId);
            let slot;
            let insertAt = rest.length;
            if (targetGroupId !== null) {
                const index = rest.findIndex((group) => group.id === targetGroupId);
                if (index === -1)
                    return;
                slot = resolvedSlots.get(targetGroupId) ?? rest[index]?.slot ?? 0;
                insertAt = kind === "before" ? index : index + 1;
            }
            else if (targetSlot !== null) {
                // An ungrouped row is an insertion point in the original tree order.
                slot = Math.max(0, kind === "before" ? targetSlot : targetSlot + 1);
            }
            else {
                return;
            }
            const next = [...rest];
            next.splice(insertAt, 0, { ...moved, slot });
            const unchanged = next.every((group, index) => group.id === groups[index]?.id && group.slot === groups[index]?.slot);
            if (unchanged)
                return;
            if (topOrder.length > 0 && tree) {
                // Rebuild from the current visual order so a newly created target block
                // is guaranteed to be an anchor we can insert next to.
                const tokens = dropBlocks(tree)
                    .map(blockToken)
                    .filter((token) => token !== null);
                const movedToken = `group:${groupId}`;
                const nextOrder = tokens.filter((token) => token !== movedToken);
                const at = targetGroupId !== null
                    ? nextOrder.indexOf(`group:${targetGroupId}`)
                    : targetSlot !== null
                        ? nextOrder.indexOf(`ws:${workspaceKeyAt(targetSlot)}`)
                        : -1;
                const insertAt = at === -1 ? nextOrder.length : kind === "before" ? at : at + 1;
                nextOrder.splice(insertAt, 0, movedToken);
                topOrder = nextOrder;
                writeTopOrder(topOrder);
            }
            commitGroups(next);
        };
        /**
         * Land a workspace between top-level blocks without joining either group.
         * The desired visual order is recorded in `topOrder`; group `slot`s and the
         * workspace's original tree index are left untouched, so an array order that
         * differs from the visual order can never reshuffle unrelated groups.
         */
        const placeWorkspaceTopLevel = (workspaceKey, targetGroupId, targetSlot, kind, tree, targetWorkspaceKey = null) => {
            if (tree === null) {
                if (readGroups(options.getData).some((group) => group.workspaces.includes(workspaceKey))) {
                    ungroupKeys([workspaceKey]);
                }
                return;
            }
            const groups = readGroups(options.getData);
            const oldGroupId = groups.find((group) => group.workspaces.includes(workspaceKey))?.id ?? null;
            const blocks = dropBlocks(tree);
            const tokens = blocks.map(blockToken);
            const movedToken = `ws:${workspaceKey}`;
            const at = blocks.findIndex((block) => {
                if (targetGroupId !== null)
                    return block.groupId === targetGroupId;
                if (targetWorkspaceKey !== null)
                    return blockToken(block) === `ws:${targetWorkspaceKey}`;
                return block.index === targetSlot;
            });
            const targetToken = at !== -1 ? tokens[at] ?? null : null;
            // Dropping a row into the gap it already occupies changes nothing.
            if (targetToken === movedToken && oldGroupId === null)
                return;
            // Resolve the anchor on the unfiltered sequence: it may be the dragged row
            // itself or a group that dissolves when its last member leaves.
            const anchorIdx = targetToken !== null ? tokens.indexOf(targetToken) : -1;
            if (oldGroupId !== null)
                ungroupKeys([workspaceKey]);
            const deadToken = oldGroupId !== null && !readGroups(options.getData).some((group) => group.id === oldGroupId)
                ? `group:${oldGroupId}`
                : null;
            const removed = new Set([movedToken]);
            if (deadToken !== null)
                removed.add(deadToken);
            const nextOrder = tokens.filter((token) => token !== null && !removed.has(token));
            let insertAt = nextOrder.length;
            if (anchorIdx !== -1) {
                const rawInsertAt = kind === "before" ? anchorIdx : anchorIdx + 1;
                let removedBefore = 0;
                for (let index = 0; index < rawInsertAt; index += 1) {
                    const token = tokens[index];
                    if (typeof token === "string" && removed.has(token))
                        removedBefore += 1;
                }
                insertAt = Math.max(0, rawInsertAt - removedBefore);
            }
            nextOrder.splice(insertAt, 0, movedToken);
            topOrder = nextOrder;
            writeTopOrder(topOrder);
            syncAll();
        };
        const onDrop = (event) => {
            if (disposed)
                return;
            if (dragGroupId !== null) {
                const groupId = dragGroupId;
                const targetGroupId = dropGroupId;
                const targetSlot = dropSlot;
                const kind = dropKind;
                const tree = dropEl ? treeOf(dropEl) : null;
                event.preventDefault?.();
                event.stopPropagation?.();
                resetDrag();
                if (kind === "before" || kind === "after")
                    placeGroup(groupId, targetGroupId, targetSlot, kind, tree);
                return;
            }
            if (dragKey === null || dropEl === null || dropKind === null) {
                resetDrag();
                return;
            }
            event.preventDefault?.();
            event.stopPropagation?.();
            const workspaceKey = dragKey;
            const target = dropEl;
            const kind = dropKind;
            const topLevel = dropTopLevel;
            const topGroupId = dropTopGroupId;
            const topSlot = dropTopSlot;
            const tree = treeOf(target);
            resetDrag();
            if (kind === "into") {
                const groupId = target.getAttribute(HEADER_ATTR);
                if (groupId)
                    moveWorkspace(workspaceKey, groupId);
                return;
            }
            if (topLevel) {
                placeWorkspaceTopLevel(workspaceKey, topGroupId, topSlot, kind, tree);
                return;
            }
            const segment = segmentByEl.get(target) ?? segmentAt(target);
            if (!segment)
                return;
            const groupId = target.getAttribute(MEMBER_ATTR);
            if (!groupId) {
                placeWorkspaceTopLevel(workspaceKey, null, segment.index, kind, tree, segment.key);
                return;
            }
            const group = readGroups(options.getData).find((item) => item.id === groupId);
            const members = group?.workspaces ?? [];
            const index = members.indexOf(segment.key);
            const at = index === -1 ? members.length : kind === "before" ? index : index + 1;
            moveWorkspace(workspaceKey, groupId, at);
        };
        const onDragEnd = () => {
            resetDrag();
        };
        // ── Applying the grouping ─────────────────────────────────────────────────
        const applyTree = (tree, segments, groups) => {
            treeEls.add(tree);
            if (tree.getAttribute(TREE_ATTR) !== "true") {
                tree.setAttribute(TREE_ATTR, "true");
                layoutChanged = true;
            }
            // Tell the stylesheet whether the shipped StateDot is available; the CSS
            // ring only draws while this attribute is absent.
            if (nativeMount !== null)
                setAttr(tree, NATIVE_ATTR, "true");
            else
                removeAttr(tree, NATIVE_ATTR);
            const segmentByKey = new Map();
            for (const segment of segments) {
                segmentByRow.set(segment.row, segment);
                segmentByEl.set(segment.el, segment);
                if (!segmentByKey.has(segment.key))
                    segmentByKey.set(segment.key, segment);
            }
            const claimed = new Set();
            const active = [];
            for (const group of groups) {
                const members = [];
                let firstIndex = null;
                for (const key of group.workspaces) {
                    if (claimed.has(key))
                        continue;
                    const segment = segmentByKey.get(key);
                    if (!segment)
                        continue;
                    claimed.add(key);
                    if (firstIndex === null)
                        firstIndex = segment.index;
                    // Hidden members are still claimed so they never reappear as ungrouped
                    // rows, but they take no part in counting, rails or status bubbling.
                    if (isHidden(key))
                        continue;
                    members.push(segment);
                }
                // A group whose every member is hidden keeps its header, so the group
                // can still be restored from the sidebar.
                if (firstIndex === null)
                    continue;
                // A group is anchored to the tree slot of its first selected workspace;
                // a group without a stored slot sits exactly where that workspace was.
                const wanted = group.slot ?? firstIndex ?? segments.length;
                active.push({ group, members, slot: Math.max(0, Math.min(wanted, segments.length)) });
            }
            for (const segment of segments) {
                segmentEls.add(segment.el);
                if (isHidden(segment.key)) {
                    cancelMemberAnim(segment.el);
                    let cleaned = false;
                    cleaned = removeAttr(segment.el, MEMBER_ATTR) || cleaned;
                    cleaned = removeAttr(segment.el, COLOR_ATTR) || cleaned;
                    cleaned = removeAttr(segment.el, COLLAPSED_ATTR) || cleaned;
                    cleaned = removeAttr(segment.el, END_ATTR) || cleaned;
                    cleaned = removeAttr(segment.el, SELECTED_ATTR) || cleaned;
                    if (cleaned)
                        layoutChanged = true;
                    clearOrder(segment.el);
                    orderEls.delete(segment.el);
                    removeAttr(segment.row, STATUS_ATTR);
                    statusRows.delete(segment.row);
                    continue;
                }
                const isSelected = selected.has(segment.key);
                const selectionFlipped = isSelected
                    ? setAttr(segment.el, SELECTED_ATTR, "true")
                    : removeAttr(segment.el, SELECTED_ATTR);
                if (selectionFlipped)
                    layoutChanged = true;
                const rowCollapsed = segment.row.getAttribute?.("aria-expanded") === "false";
                const wsStatus = rowCollapsed ? (workspaceStatuses.get(segment.key) ?? null) : null;
                if (wsStatus !== null) {
                    setAttr(segment.row, STATUS_ATTR, wsStatus);
                    statusRows.add(segment.row);
                }
                else {
                    removeAttr(segment.row, STATUS_ATTR);
                    statusRows.delete(segment.row);
                }
            }
            const blocks = [];
            for (let index = 0; index < active.length; index += 1) {
                const entry = active[index];
                if (!entry)
                    continue;
                blocks.push({ slot: entry.slot, rank: 0, tie: index, entry: { group: entry.group, members: entry.members }, segment: null });
            }
            for (const segment of segments) {
                if (claimed.has(segment.key) || isHidden(segment.key))
                    continue;
                blocks.push({ slot: segment.index, rank: 1, tie: segment.index, entry: null, segment });
            }
            blocks.sort((a, b) => a.slot - b.slot || a.rank - b.rank || a.tie - b.tie);
            // Reorder only the blocks the user has actually placed: tokens absent from
            // `topOrder` (new groups, newly ungrouped rows) keep their baseline slot.
            if (topOrder.length > 0) {
                const positions = new Map();
                for (let index = 0; index < topOrder.length; index += 1) {
                    const token = topOrder[index];
                    if (token !== undefined && !positions.has(token))
                        positions.set(token, index);
                }
                const tokenOf = (block) => {
                    if (block.entry)
                        return `group:${block.entry.group.id}`;
                    if (block.segment)
                        return `ws:${block.segment.key}`;
                    return null;
                };
                const indices = [];
                const known = [];
                for (let index = 0; index < blocks.length; index += 1) {
                    const block = blocks[index];
                    const token = block ? tokenOf(block) : null;
                    if (block && token !== null && positions.has(token)) {
                        indices.push(index);
                        known.push(block);
                    }
                }
                if (known.length > 1) {
                    known.sort((a, b) => (positions.get(tokenOf(a) ?? "") ?? 0) - (positions.get(tokenOf(b) ?? "") ?? 0));
                    for (let index = 0; index < indices.length; index += 1) {
                        const at = indices[index];
                        const block = known[index];
                        if (at !== undefined && block !== undefined)
                            blocks[at] = block;
                    }
                }
            }
            const liveGroupIds = new Set();
            /** Rows that should carry a native overlay after this pass. */
            const desiredLoaders = new Set();
            const wantsLoader = (key, row) => row.getAttribute?.("aria-expanded") === "false" && workspaceStatuses.get(key) === "ongoing";
            let cursor = 0;
            for (const block of blocks) {
                const base = cursor * GROUP_ORDER_STRIDE;
                if (block.segment) {
                    const segment = block.segment;
                    cancelMemberAnim(segment.el);
                    removeAttr(segment.el, MEMBER_ATTR);
                    removeAttr(segment.el, COLLAPSED_ATTR);
                    removeAttr(segment.el, ANIMATING_ATTR);
                    removeAttr(segment.el, COLOR_ATTR);
                    removeAttr(segment.el, END_ATTR);
                    if (setOrder(segment.el, base))
                        layoutChanged = true;
                    orderEls.add(segment.el);
                    if (wantsLoader(segment.key, segment.row))
                        desiredLoaders.add(segment.key);
                    cursor += 1;
                    continue;
                }
                const entry = block.entry;
                if (!entry)
                    continue;
                const { group, members } = entry;
                const color = group.color ?? DEFAULT_COLOR;
                const isCollapsed = collapsed.has(group.id);
                liveGroupIds.add(group.id);
                resolvedSlots.set(group.id, block.slot);
                const header = ensureHeader(tree, group.id);
                if (setOrder(header, base))
                    layoutChanged = true;
                orderEls.add(header);
                const headerEnd = isCollapsed ? setAttr(header, END_ATTR, "true") : removeAttr(header, END_ATTR);
                if (headerEnd)
                    layoutChanged = true;
                const hiddenCount = group.workspaces.filter((key) => segmentByKey.has(key) && isHidden(key)).length;
                renderHeader(header, group, members.length, isCollapsed, hiddenCount);
                const groupStatus = isCollapsed
                    ? aggregateGroupStatus(members.map((member) => member.key), workspaceStatuses)
                    : null;
                if (groupStatus !== null)
                    setAttr(header, STATUS_ATTR, groupStatus);
                else
                    removeAttr(header, STATUS_ATTR);
                syncHeaderLoader(header, isCollapsed, groupStatus);
                const rail = ensureRail(tree, group.id, color);
                railSources.set(rail, {
                    groupId: group.id,
                    header,
                    members: members.map((member) => member.el),
                    collapsed: isCollapsed,
                });
                for (let memberIndex = 0; memberIndex < members.length; memberIndex += 1) {
                    const member = members[memberIndex];
                    if (!member)
                        continue;
                    const isLast = memberIndex === members.length - 1;
                    segmentEls.add(member.el);
                    if (setOrder(member.el, base + memberIndex + 1))
                        layoutChanged = true;
                    orderEls.add(member.el);
                    if (setAttr(member.el, MEMBER_ATTR, group.id))
                        layoutChanged = true;
                    if (setAttr(member.el, COLOR_ATTR, color))
                        layoutChanged = true;
                    // A collapsed group hides its members, so their overlays must not
                    // float over rows nobody can see.
                    if (!isCollapsed && wantsLoader(member.key, member.row))
                        desiredLoaders.add(member.key);
                    const hidden = isCollapsed ? setAttr(member.el, COLLAPSED_ATTR, "true") : removeAttr(member.el, COLLAPSED_ATTR);
                    if (hidden)
                        layoutChanged = true;
                    const ends = isLast && !isCollapsed ? setAttr(member.el, END_ATTR, "true") : removeAttr(member.el, END_ATTR);
                    if (ends)
                        layoutChanged = true;
                }
                cursor += members.length + 1;
            }
            const map = headersByTree.get(tree);
            if (map) {
                for (const [groupId, header] of Array.from(map.entries())) {
                    if (liveGroupIds.has(groupId))
                        continue;
                    removeNode(header);
                    headerContentKey.delete(header);
                    map.delete(groupId);
                    if (orderEls.delete(header))
                        layoutChanged = true;
                    layoutChanged = true;
                }
            }
            const railMap = railsByTree.get(tree);
            if (railMap) {
                for (const [groupId, rail] of Array.from(railMap.entries())) {
                    if (liveGroupIds.has(groupId))
                        continue;
                    removeNode(rail);
                    railSources.delete(rail);
                    railMap.delete(groupId);
                    layoutChanged = true;
                }
            }
            for (const child of childElements(tree)) {
                if (child.hasAttribute?.(HEADER_ATTR))
                    continue;
                if (child.hasAttribute?.(RAIL_ATTR))
                    continue;
                if (child.hasAttribute?.(LOADER_ATTR))
                    continue;
                if (segments.some((segment) => segment.el === child))
                    continue;
                // Non-segment children (empty state, drop indicators) stay at the bottom.
                if (setOrder(child, (cursor + 1) * GROUP_ORDER_STRIDE))
                    layoutChanged = true;
                orderEls.add(child);
            }
            // Reconcile overlays once the group visibility is final: anything that
            // left the ongoing state, expanded, or moved under a collapsed group is
            // unmounted here, and only visible ongoing rows gain one.
            for (const key of Array.from(loadersByTree.get(tree)?.keys() ?? [])) {
                if (!desiredLoaders.has(key))
                    unmountRowLoader(tree, key);
            }
            for (const segment of segments) {
                if (!desiredLoaders.has(segment.key))
                    continue;
                mountRowLoader(tree, segment.key, segment.row);
            }
            scheduleRails();
            chaseLoaders();
        };
        const syncAll = () => {
            if (disposed)
                return;
            layoutChanged = false;
            const trees = typeof document.querySelectorAll === "function"
                ? Array.from(document.querySelectorAll(TREE_SELECTOR))
                : [];
            const groups = readGroups(options.getData);
            resolvedSlots.clear();
            const liveTrees = new Set();
            const liveRows = new Set();
            const liveSegments = new Set();
            const liveKeys = new Set();
            for (const tree of trees) {
                if (!tree || tree.nodeType !== 1)
                    continue;
                const segments = collectSegments(tree);
                if (segments.length === 0) {
                    teardownTree(tree);
                    continue;
                }
                liveTrees.add(tree);
                for (const segment of segments) {
                    liveRows.add(segment.row);
                    liveSegments.add(segment.el);
                    liveKeys.add(segment.key);
                }
                applyTree(tree, segments, groups);
            }
            for (const row of Array.from(segmentByRow.keys())) {
                if (!liveRows.has(row))
                    segmentByRow.delete(row);
            }
            for (const el of Array.from(segmentByEl.keys())) {
                if (!liveSegments.has(el))
                    segmentByEl.delete(el);
            }
            for (const tree of Array.from(headersByTree.keys())) {
                if (!liveTrees.has(tree))
                    teardownTree(tree);
            }
            for (const tree of Array.from(treeEls)) {
                if (!liveTrees.has(tree))
                    teardownTree(tree);
            }
            if (selected.size > 0) {
                let pruned = false;
                for (const key of Array.from(selected)) {
                    if (liveKeys.has(key))
                        continue;
                    selected.delete(key);
                    pruned = true;
                }
                if (pruned && panelKind === "menu")
                    closePanel();
            }
            if (panelKind === "card" && cardGroupId !== null && !groups.some((group) => group.id === cardGroupId)) {
                closePanel();
            }
            if (panelKind === "hidden" &&
                panelGroupId !== null &&
                !groups.some((group) => group.id === panelGroupId)) {
                closePanel();
            }
            syncRailObservers();
            if (layoutChanged)
                options.onLayoutChange?.();
        };
        const teardownTree = (tree) => {
            stopScrollAnchor();
            clearTreeLoaders(tree);
            for (const groupId of Array.from(railAnimTrees.keys())) {
                if (railAnimTrees.get(groupId)?.has(tree) === true)
                    endRailAnimation(groupId);
            }
            treeAnimCount.delete(tree);
            removeAttr(tree, ANIMATING_ATTR);
            const map = headersByTree.get(tree);
            if (map) {
                for (const header of map.values()) {
                    unmountHeaderLoader(header);
                    removeNode(header);
                    headerContentKey.delete(header);
                }
                headersByTree.delete(tree);
            }
            const railMap = railsByTree.get(tree);
            if (railMap) {
                for (const rail of railMap.values()) {
                    removeNode(rail);
                    railSources.delete(rail);
                }
                railsByTree.delete(tree);
            }
            for (const el of Array.from(segmentEls)) {
                if (!isInside(el, tree))
                    continue;
                cancelMemberAnim(el);
                removeAttr(el, MEMBER_ATTR);
                removeAttr(el, COLLAPSED_ATTR);
                removeAttr(el, ANIMATING_ATTR);
                removeAttr(el, COLOR_ATTR);
                removeAttr(el, END_ATTR);
                removeAttr(el, SELECTED_ATTR);
                clearMaxHeight(el);
                segmentEls.delete(el);
            }
            for (const row of Array.from(statusRows)) {
                if (!isInside(row, tree))
                    continue;
                removeAttr(row, STATUS_ATTR);
                statusRows.delete(row);
            }
            for (const el of Array.from(orderEls)) {
                if (!isInside(el, tree))
                    continue;
                clearOrder(el);
                orderEls.delete(el);
            }
            tree.removeAttribute?.(TREE_ATTR);
            tree.removeAttribute?.(NATIVE_ATTR);
            treeEls.delete(tree);
        };
        const scheduleSync = () => {
            if (disposed || scheduled)
                return;
            scheduled = true;
            queueMicrotask(() => {
                scheduled = false;
                if (!disposed)
                    syncAll();
            });
        };
        const isOwnNode = (node) => {
            if (node.nodeType !== 1)
                return false;
            const el = node;
            return (el.hasAttribute?.(HEADER_ATTR) ||
                el.hasAttribute?.(RAIL_ATTR) ||
                el.hasAttribute?.(MENU_ATTR) ||
                el.hasAttribute?.(CARD_ATTR) ||
                el.hasAttribute?.(GROUP_PANEL_ATTR) ||
                el.hasAttribute?.(TREE_ATTR));
        };
        const onMutations = (records) => {
            if (disposed)
                return;
            if (!Array.isArray(records) || records.length === 0) {
                scheduleSync();
                return;
            }
            for (const record of records) {
                if (record.type === "attributes") {
                    if (record.target && isOwnNode(record.target))
                        continue;
                    scheduleSync();
                    return;
                }
                if (record.type !== "childList") {
                    scheduleSync();
                    return;
                }
                const changed = [...Array.from(record.addedNodes ?? []), ...Array.from(record.removedNodes ?? [])];
                if (changed.length === 0 || changed.some((node) => !isOwnNode(node))) {
                    scheduleSync();
                    return;
                }
            }
        };
        // ── Wiring ────────────────────────────────────────────────────────────────
        body.addEventListener("click", onClick, true);
        body.addEventListener("contextmenu", onContextMenu, true);
        body.addEventListener("keydown", onKeyDown, true);
        body.addEventListener("dragstart", onDragStart, true);
        body.addEventListener("dragover", onDragOver, true);
        body.addEventListener("drop", onDrop, true);
        body.addEventListener("dragend", onDragEnd, true);
        // A pointer resting on a row must hide its overlay before the official
        // folder→chevron swap shows through.
        body.addEventListener("mouseover", onPointerOver, true);
        body.addEventListener("mouseout", onPointerOut, true);
        const unsubscribeHidden = options.subscribeHidden?.(scheduleSync) ?? null;
        const observer = new MutationObserver(onMutations);
        observer.observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });
        syncAll();
        const dispose = Object.assign(() => {
            if (disposed)
                return;
            disposed = true;
            scheduled = false;
            stopScrollAnchor();
            for (const timer of railAnimTimers.values())
                clearTimeout(timer);
            railAnimTimers.clear();
            railAnimTrees.clear();
            treeAnimCount.clear();
            animatingGroups.clear();
            animatingMembers.clear();
            if (railAnimFrame !== null && typeof cancelAnimationFrame === "function")
                cancelAnimationFrame(railAnimFrame);
            railAnimFrame = null;
            if (railFrame !== null && typeof cancelAnimationFrame === "function")
                cancelAnimationFrame(railFrame);
            railFrame = null;
            if (loaderFrame !== null && typeof cancelAnimationFrame === "function")
                cancelAnimationFrame(loaderFrame);
            loaderFrame = null;
            loaderFramesLeft = 0;
            resizeObserver?.disconnect();
            observer.disconnect();
            unsubscribeHidden?.();
            body.removeEventListener?.("click", onClick, true);
            body.removeEventListener?.("contextmenu", onContextMenu, true);
            body.removeEventListener?.("keydown", onKeyDown, true);
            body.removeEventListener?.("dragstart", onDragStart, true);
            body.removeEventListener?.("dragover", onDragOver, true);
            body.removeEventListener?.("drop", onDrop, true);
            body.removeEventListener?.("dragend", onDragEnd, true);
            closePanel();
            resetDrag();
            body.removeEventListener?.("mouseover", onPointerOver, true);
            body.removeEventListener?.("mouseout", onPointerOut, true);
            for (const map of headersByTree.values()) {
                for (const header of map.values()) {
                    unmountHeaderLoader(header);
                    removeNode(header);
                }
            }
            headersByTree.clear();
            for (const map of loadersByTree.values()) {
                for (const record of map.values()) {
                    record.unmount();
                    removeNode(record.node);
                }
            }
            loadersByTree.clear();
            headerLoaders.clear();
            for (const map of railsByTree.values()) {
                for (const rail of map.values())
                    removeNode(rail);
            }
            railsByTree.clear();
            railSources.clear();
            resolvedSlots.clear();
            for (const cleanup of Array.from(memberAnimCleanup.values()))
                cleanup();
            memberAnimCleanup.clear();
            for (const el of segmentEls) {
                removeAttr(el, MEMBER_ATTR);
                removeAttr(el, COLLAPSED_ATTR);
                removeAttr(el, ANIMATING_ATTR);
                removeAttr(el, COLOR_ATTR);
                removeAttr(el, END_ATTR);
                removeAttr(el, SELECTED_ATTR);
                clearMaxHeight(el);
            }
            segmentEls.clear();
            for (const row of statusRows)
                removeAttr(row, STATUS_ATTR);
            statusRows.clear();
            for (const el of orderEls)
                clearOrder(el);
            orderEls.clear();
            for (const tree of treeEls) {
                tree.removeAttribute?.(TREE_ATTR);
                tree.removeAttribute?.(NATIVE_ATTR);
                tree.removeAttribute?.(ANIMATING_ATTR);
            }
            treeEls.clear();
            segmentByRow.clear();
            segmentByEl.clear();
            selected.clear();
        }, {
            refresh: () => {
                if (!disposed)
                    syncAll();
            },
            setStatuses: (next) => {
                // Status snapshots republish on every turn boundary and list mutation;
                // identical content must not cost another full-DOM pass.
                if (sameStatuses(workspaceStatuses, next))
                    return;
                workspaceStatuses = next;
                if (!disposed)
                    scheduleSync();
            },
            addWorkspaceToGroup,
        });
        return dispose;
    }

    // ── src/sidebar-cleanup.ts ────────────────────────────────────────────

    /**
     * Left-sidebar cleanup helpers: dynamic discovery of `sidebar.panellist`
     * items and non-destructive DOM hiding of selected top navigation items and
     * the "More" button.
     */
    const SIDEBAR_NAV_SELECTOR = '[data-slot="sidebar"] nav';
    const MORE_BUTTON_SELECTOR = 'button[aria-haspopup="menu"]';
    /** Parse a comma-separated list of hidden panel ids into normalized unique tokens. */
    function parseHiddenSidebarPanels(value) {
        if (typeof value !== "string" || value === "")
            return [];
        const seen = new Set();
        const tokens = [];
        for (const part of value.split(",")) {
            const token = part.trim();
            if (token === "" || /\s/.test(token) || seen.has(token))
                continue;
            seen.add(token);
            tokens.push(token);
        }
        return tokens;
    }
    /** Toggle one panel id inside the comma-separated `hiddenSidebarPanels` string. */
    function toggleHiddenSidebarPanel(current, panelId) {
        const id = typeof panelId === "string" ? panelId.trim() : "";
        if (id === "" || /\s/.test(id))
            return parseHiddenSidebarPanels(current).join(",");
        const list = parseHiddenSidebarPanels(current);
        const index = list.indexOf(id);
        if (index >= 0) {
            list.splice(index, 1);
        }
        else {
            list.push(id);
        }
        return list.join(",");
    }
    function readSlotEntries(ctx, name) {
        return ctx.slots.entriesOfSlot?.(name) ?? ctx.slots.entries?.(name) ?? [];
    }
    function resolveEntryLabel(entry, fallbackId) {
        const rawLabel = entry.options?.label;
        if (typeof rawLabel === "function") {
            try {
                const resolved = rawLabel();
                if (typeof resolved === "string" && resolved.trim() !== "")
                    return resolved.trim();
            }
            catch {
                return fallbackId;
            }
        }
        else if (typeof rawLabel === "string" && rawLabel.trim() !== "") {
            return rawLabel.trim();
        }
        return fallbackId;
    }
    /**
     * Discover all currently registered top sidebar panel entries in display order,
     * appending the synthetic `"more"` entry at the end.
     */
    function discoverSidebarPanels(ctx, moreLabel) {
        const rawEntries = readSlotEntries(ctx, "sidebar.panellist");
        const collected = [];
        const seen = new Set();
        for (let index = 0; index < rawEntries.length; index += 1) {
            const entry = rawEntries[index];
            if (!entry)
                continue;
            const id = entry.options?.id;
            if (typeof id !== "string" || id === "" || id === "more" || seen.has(id))
                continue;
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
        const result = collected.map(({ id, label, order }) => ({ id, label, order }));
        result.push({
            id: "more",
            label: typeof moreLabel === "string" && moreLabel.trim() !== "" ? moreLabel.trim() : "More",
            order: Number.POSITIVE_INFINITY,
        });
        return result;
    }
    /** Resolve hidden panel ids into the active-locale labels and More flag. */
    function resolveHiddenPanelSpecs(ctx, hiddenCsv) {
        const hiddenIds = new Set(parseHiddenSidebarPanels(hiddenCsv));
        const hideMore = hiddenIds.has("more");
        const hiddenLabels = new Set();
        if (hiddenIds.size > 0) {
            for (const entry of readSlotEntries(ctx, "sidebar.panellist")) {
                const id = entry?.options?.id;
                if (typeof id !== "string" || id === "" || !hiddenIds.has(id))
                    continue;
                hiddenLabels.add(resolveEntryLabel(entry, id));
            }
        }
        return { hideMore, hiddenLabels };
    }
    function getElementChildren(el) {
        if (el.children)
            return Array.from(el.children);
        return Array.from(el.childNodes ?? []).filter((node) => node.nodeType === 1);
    }
    function isMoreMenuItem(el) {
        if (el.tagName === "BUTTON" && el.getAttribute?.("aria-haspopup") === "menu")
            return true;
        return typeof el.querySelector === "function" && el.querySelector(MORE_BUTTON_SELECTOR) !== null;
    }
    function readItemLabel(el) {
        const btn = el.tagName === "BUTTON"
            ? el
            : typeof el.querySelector === "function"
                ? (el.querySelector("button[aria-label]") ?? el.querySelector("button"))
                : null;
        if (!btn)
            return "";
        const ariaLabel = btn.getAttribute?.("aria-label");
        if (typeof ariaLabel === "string" && ariaLabel.trim() !== "")
            return ariaLabel.trim();
        return (btn.textContent ?? "").trim();
    }
    function isInsideSidebarSlot(node) {
        let cursor = node;
        while (cursor) {
            if (cursor.nodeType === 1 && cursor.getAttribute?.("data-slot") === "sidebar") {
                return true;
            }
            cursor = cursor.parentNode;
        }
        return false;
    }
    function nodeMatchesOrContainsSidebarNav(node) {
        if (node.nodeType !== 1)
            return false;
        const el = node;
        if (el.tagName === "NAV")
            return true;
        if (el.getAttribute?.("data-slot") === "sidebar")
            return true;
        if (typeof el.querySelector === "function") {
            return el.querySelector(SIDEBAR_NAV_SELECTOR) !== null || el.querySelector("nav") !== null;
        }
        return false;
    }
    function hasRelevantSidebarNavMutation(records) {
        for (const record of records) {
            if (isInsideSidebarSlot(record.target))
                return true;
            for (const node of Array.from(record.addedNodes ?? [])) {
                if (nodeMatchesOrContainsSidebarNav(node))
                    return true;
            }
            for (const node of Array.from(record.removedNodes ?? [])) {
                if (nodeMatchesOrContainsSidebarNav(node))
                    return true;
            }
        }
        return false;
    }
    /**
     * Mark hidden top sidebar panel items (and the `<nav>` container when every
     * item is hidden) with `data-ui-mod-hidden-panel="true"`, without wrapping or
     * reparenting React-owned DOM nodes.
     */
    function installSidebarPanelHider({ getHiddenSpecs, }) {
        if (typeof document === "undefined" ||
            typeof MutationObserver === "undefined" ||
            !document.body ||
            typeof document.querySelectorAll !== "function") {
            return Object.assign(() => { }, { refresh: () => { } });
        }
        let disposed = false;
        let scheduled = false;
        const setHiddenAttr = (el, hidden) => {
            if (hidden) {
                if (el.getAttribute?.(ATTR.hiddenPanel) !== "true") {
                    el.setAttribute?.(ATTR.hiddenPanel, "true");
                }
            }
            else if (el.hasAttribute?.(ATTR.hiddenPanel)) {
                el.removeAttribute?.(ATTR.hiddenPanel);
            }
        };
        const apply = () => {
            if (disposed)
                return;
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
                    if (shouldHide)
                        hiddenCount += 1;
                }
                setHiddenAttr(nav, children.length > 0 && hiddenCount === children.length);
            }
        };
        const scheduleRefresh = () => {
            if (disposed || scheduled)
                return;
            scheduled = true;
            queueMicrotask(() => {
                scheduled = false;
                if (!disposed)
                    apply();
            });
        };
        const observer = new MutationObserver((records) => {
            if (disposed)
                return;
            if (records.length === 0 || hasRelevantSidebarNavMutation(records)) {
                scheduleRefresh();
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        apply();
        const dispose = () => {
            if (disposed)
                return;
            disposed = true;
            scheduled = false;
            observer.disconnect();
            for (const el of Array.from(document.querySelectorAll(`[${ATTR.hiddenPanel}]`))) {
                el.removeAttribute?.(ATTR.hiddenPanel);
            }
        };
        return Object.assign(dispose, { refresh: apply });
    }

    // ── src/ui.ts ─────────────────────────────────────────────────────────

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
    const asString = (value) => (typeof value === "string" ? value : "");
    /**
     * Build every component once, bound to one `createElement`.
     *
     * `hooks` is optional: the Client passes React's `useState`/`useEffect`, while
     * the static preview and the contract harness render once and read the current
     * value directly. Session-scope components need the hooks only to repaint when
     * the Host settings change.
     */
    function createComponents(h, hooks = {}) {
        const useState = hooks.useState;
        const useEffect = hooks.useEffect;
        /**
         * Subscribe to the read-only `subagentModel` flag. With React hooks the
         * component repaints on change; without them the single render reads the
         * current value, which is exactly what a static fixture needs.
         */
        function useSubagentModelEnabled(getEnabled, subscribeEnabled) {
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
        function resolveModelRoute(selection) {
            const route = selection?.next ?? selection?.lastUsed;
            if (!route)
                return null;
            const provider = typeof route.provider === "string" ? route.provider.trim() : "";
            const model = typeof route.model === "string" ? route.model.trim() : "";
            if (provider === "" || model === "")
                return null;
            const effort = typeof route.reasoningEffort === "string" ? route.reasoningEffort.trim() : "";
            return {
                provider,
                model,
                effort,
                text: effort === "" ? `${provider}/${model}` : `${provider}/${model} · ${effort}`,
            };
        }
        /** A titled settings group; the title is a heading for navigation, not decoration. */
        function Group({ t, titleKey, children }) {
            return h("section", { className: CLASS.section }, h("h4", { className: CLASS.sectionTitle }, t(titleKey)), children);
        }
        /**
         * One labelled enum row: title + description left, segmented control right.
         * `dots` adds the 8px accent swatch before each option label; the check mark
         * and `aria-pressed` remain the non-colour selection cues.
         */
        function ControlRow({ t, labelKey, options, current, onPick, disabled, dots, }) {
            const descId = `ui-mod-${labelKey}-desc`;
            const buttons = options.map((value) => h("button", {
                key: value,
                type: "button",
                className: current === value ? `${CLASS.segBtn} ${CLASS.segBtnOn}` : CLASS.segBtn,
                "aria-pressed": current === value,
                "aria-describedby": descId,
                "aria-disabled": disabled === true,
                disabled: disabled === true,
                onClick: () => onPick(value),
            }, dots
                ? h("span", {
                    className: `${CLASS.dot} ${dots === "light" ? `${CLASS.dot}-light-${value}` : dots === "dark" ? `${CLASS.dot}-dark-${value}` : `${CLASS.dot}-${value}`}`,
                    "aria-hidden": "true",
                })
                : null, t(`${labelKey}.${value}`), current === value ? h("span", { className: CLASS.segMark, "aria-hidden": "true" }, "✓") : null));
            return h("div", { className: CLASS.group }, h("div", { className: CLASS.groupText }, h("div", { className: CLASS.title }, t(labelKey)), h("div", { className: CLASS.desc, id: descId }, t(`${labelKey}.desc`))), h("div", { className: CLASS.control }, h("div", { className: CLASS.seg, role: "group", "aria-label": t(labelKey), "aria-describedby": descId }, buttons)));
        }
        /** Boolean row with a real switch role; the on/off word is the non-colour cue. */
        function SwitchRow({ t, labelKey, checked, onChange, disabled, }) {
            const descId = `ui-mod-${labelKey}-desc`;
            return h("div", { className: CLASS.group }, h("div", { className: CLASS.groupText }, h("div", { className: CLASS.title }, t(labelKey)), h("div", { className: CLASS.desc, id: descId }, t(`${labelKey}.desc`))), h("div", { className: CLASS.control }, h("button", {
                type: "button",
                role: "switch",
                "aria-checked": checked === true,
                "aria-label": t(labelKey),
                "aria-describedby": descId,
                "aria-disabled": disabled === true,
                disabled: disabled === true,
                className: checked === true ? `${CLASS.switch} ${CLASS.switchOn}` : CLASS.switch,
                onClick: () => onChange(checked !== true),
            }, h("span", { className: CLASS.switchTrack, "aria-hidden": "true" }, h("span", { className: CLASS.switchKnob })), h("span", { className: CLASS.switchText }, t(`${labelKey}.${checked === true ? "on" : "off"}`)))));
        }
        /** Multi-select chip row for toggling which top sidebar panels are hidden. */
        function PanelHideRow({ t, labelKey, options, current, onToggle, disabled, }) {
            const descId = `ui-mod-${labelKey}-desc`;
            const hiddenSet = new Set(parseHiddenSidebarPanels(current));
            const buttons = options.map((item) => {
                const isHidden = hiddenSet.has(item.id);
                return h("button", {
                    key: item.id,
                    type: "button",
                    className: isHidden ? `${CLASS.segBtn} ${CLASS.segBtnOn}` : CLASS.segBtn,
                    "aria-pressed": isHidden,
                    "aria-describedby": descId,
                    "aria-disabled": disabled === true,
                    "data-ui-mod-panel-id": item.id,
                    disabled: disabled === true,
                    onClick: () => onToggle(item.id),
                }, item.label, isHidden ? h("span", { className: CLASS.segMark }, `· ${t(`${labelKey}.hidden`)}`) : null);
            });
            return h("div", { className: CLASS.group }, h("div", { className: CLASS.groupText }, h("div", { className: CLASS.title }, t(labelKey)), h("div", { className: CLASS.desc, id: descId }, t(`${labelKey}.desc`))), h("div", { className: CLASS.control }, h("div", { className: CLASS.seg, role: "group", "aria-label": t(labelKey), "aria-describedby": descId }, buttons)));
        }
        /** Direct Settings button replacing the bottom "... More" account launcher. */
        function DirectSettingsLauncher({ t, wide, settingsOpen, openSettings, settingsShortcut, }) {
            const collapsed = wide === false;
            const label = t("sidebar.directSettings.button");
            return h("button", {
                type: "button",
                className: CLASS.directSettings,
                "data-collapsed": collapsed,
                "aria-label": label,
                "aria-expanded": settingsOpen,
                "aria-keyshortcuts": settingsShortcut?.aria,
                title: label,
                onClick: () => openSettings?.(),
            }, h("svg", {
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
            }, h("circle", { cx: 8, cy: 8, r: 2.25 }), h("path", {
                d: "M8 2.2v1.3M8 12.5v1.3M2.2 8h1.3M12.5 8h1.3M3.9 3.9l.9.9M11.2 11.2l.9.9M12.1 3.9l-.9.9M4.8 11.2l-.9.9",
            })), collapsed ? null : h("span", { className: CLASS.directSettingsLabel }, label));
        }
        /** HOC wrapper for `sidebar.session.action` that suppresses the New Session button. */
        function HideNewSessionAction() {
            return null;
        }
        /** Visible, non-colour-only status for loading, read-only and failed writes. */
        function Notice({ t, status, writable, notice, }) {
            if (notice)
                return h("div", { className: CLASS.notice, role: "alert" }, `${t("error.write")} ${t("notice.retry")}`);
            if (status === "loading")
                return h("div", { className: CLASS.notice, role: "status" }, t("status.loading"));
            if (writable === false)
                return h("div", { className: CLASS.notice, role: "status" }, t("status.readOnly"));
            return null;
        }
        /**
         * Collect the model route of every subagent below one session.
         *
         * Labels mirror the official catalog row: `primaryLabel` is the row title,
         * `secondaryLabel` is the name shown as "负责人" when the title is a
         * description (or the id when the entry has no description). The collector
         * walks nested catalogs so a deeper child can still enrich its hover card.
         */
        function collectSubagentRoutes({ projectionsBySession, summaries, sessionId, }) {
            const routes = [];
            const visited = new Set();
            const visit = (currentId) => {
                if (!currentId || visited.has(currentId))
                    return;
                visited.add(currentId);
                const catalog = projectionsBySession?.[currentId]?.values?.subagentCatalog;
                if (!Array.isArray(catalog))
                    return;
                for (const rawEntry of catalog) {
                    if (!rawEntry || typeof rawEntry !== "object")
                        continue;
                    const entry = rawEntry;
                    const id = asString(entry.id);
                    if (id === "")
                        continue;
                    const summary = summaries?.[id] ?? {};
                    const description = asString(entry.label) || asString(summary.title);
                    const mode = asString(entry.mode);
                    const name = mode === "continuable" || mode === "external" ? asString(entry.name) || id : id;
                    const primaryLabel = description || name;
                    const secondaryLabel = description ? name : undefined;
                    // Live projections are keyed by the child session id; summaries carry a
                    // second copy. Prefer the live one, fall back to the summary.
                    const modelSelection = projectionsBySession?.[id]?.values?.modelSelection ?? summary.projectionValues?.modelSelection;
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
        function SubagentModelBridge({ getEnabled, subscribeEnabled, setSubagentRoutes, useSessions, sessionId, }) {
            const enabled = useSubagentModelEnabled(getEnabled, subscribeEnabled);
            const projectionsBySession = useSessions((state) => state.projectionsBySession);
            const summaries = useSessions((state) => state.byId) ?? {};
            const routeKey = typeof sessionId === "string" && sessionId.length > 0 ? sessionId : "__default__";
            const syncRoutes = () => {
                setSubagentRoutes(routeKey, enabled ? collectSubagentRoutes({ projectionsBySession, summaries, sessionId }) : []);
            };
            if (typeof useEffect === "function") {
                useEffect(() => {
                    syncRoutes();
                    // Leaving the session must not leave its routes in the observer.
                    return () => {
                        setSubagentRoutes(routeKey, []);
                    };
                }, [setSubagentRoutes, enabled, projectionsBySession, summaries, sessionId, routeKey]);
            }
            else {
                // Static fixture / preview: no hooks, so publish once during the render.
                syncRoutes();
            }
            return null;
        }
        function resolveModelBadgeText(raw) {
            if (typeof raw === "string")
                return raw.trim();
            if (raw !== null && typeof raw === "object") {
                for (const key of ["zh", "en"]) {
                    const value = raw[key];
                    if (typeof value === "string" && value.trim() !== "")
                        return value.trim();
                }
                for (const value of Object.values(raw)) {
                    if (typeof value === "string" && value.trim() !== "")
                        return value.trim();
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
        function MainModelProviderLabel({ provider, model, placement }) {
            const providerId = typeof provider?.id === "string" ? provider.id.trim() : "";
            const providerName = (typeof provider?.name === "string" ? provider.name.trim() : "") || providerId;
            const modelName = (typeof model?.name === "string" ? model.name.trim() : "") ||
                (typeof model?.id === "string" ? model.id.trim() : "");
            const badgeText = resolveModelBadgeText(model?.badge?.text);
            const badgeTone = typeof model?.badge?.tone === "string" ? model.badge.tone.trim() : "";
            const badgeEl = badgeText !== ""
                ? h("span", {
                    className: CLASS.modelBadge,
                    ...(badgeTone !== "" ? { "data-tone": badgeTone } : {}),
                }, badgeText)
                : null;
            if (placement === "trigger" && providerName !== "") {
                return h("span", {
                    className: CLASS.modelLabel,
                    "data-ui-mod-model-placement": "trigger",
                    "data-ui-mod-model-provider": providerId || providerName,
                    title: `${providerName} / ${modelName}`,
                }, badgeEl, h("span", { className: CLASS.modelProvider }, providerName), h("span", { className: CLASS.modelSep, "aria-hidden": "true" }, "/"), h("span", { className: CLASS.modelName }, modelName));
            }
            if (placement === "menu" && providerName !== "") {
                return h("span", {
                    className: CLASS.modelMenu,
                    "data-ui-mod-model-placement": "menu",
                    "data-ui-mod-model-provider": providerId || providerName,
                    title: `${providerName} / ${modelName}`,
                }, h("span", { className: CLASS.modelMenuName }, h("span", { className: CLASS.modelName }, modelName), badgeEl), h("span", { className: CLASS.modelMenuProvider }, providerName));
            }
            return h("span", { className: CLASS.modelLabel }, h("span", { className: CLASS.modelName }, modelName), badgeEl);
        }
        /**
         * The live preview card. It reads no local state beyond the labels in its
         * table: the tokens are already global, so every rule that repaints the
         * transcript repaints this card too. It is `aria-hidden` because it
         * duplicates content with no interactive element.
         */
        function LivePreview({ t, settings, }) {
            return h("div", { className: CLASS.preview, "aria-hidden": "true" }, h("div", { className: CLASS.previewLabel }, t("preview.label")), h("div", { className: CLASS.previewBody }, h("h3", null, t("preview.heading")), h("p", null, t("preview.before"), h("strong", null, t("preview.strong")), t("preview.after")), h("p", null, h("span", { className: CLASS.previewLink }, t("preview.link")), " ", h("code", null, t("preview.code"))), h("blockquote", null, t("preview.quote")), h("div", { className: "md-code-block" }, h("div", { className: "md-code-block-banner", "data-code-block-banner": "" }, h("span", null, "ts")), h("pre", null, h("code", null, h("span", { className: "line" }, h("span", { className: "ui-mod-tok-comment" }, "// colours come from the token layer")), h("span", { className: "line" }, h("span", { className: "ui-mod-tok-keyword" }, "const"), " surface = ", h("span", { className: "ui-mod-tok-string" }, '"mist"'), h("span", { className: "ui-mod-tok-punc" }, ";")), h("span", { className: "line" }, h("span", { className: "ui-mod-tok-fn" }, "render"), h("span", { className: "ui-mod-tok-punc" }, "(surface, { accent: "), h("span", { className: "ui-mod-tok-num" }, "4"), h("span", { className: "ui-mod-tok-punc" }, " });"))))), h("table", null, h("thead", null, h("tr", null, h("th", null, t("preview.table.head")), h("th", null, t("preview.table.value")))), h("tbody", null, h("tr", null, h("td", null, t("preview.table.surface")), h("td", null, `${t(`light.${settings.light}`)} / ${t(`dark.${settings.dark}`)}`)), h("tr", null, h("td", null, t("preview.table.accent")), h("td", null, t(`accent.${settings.accent}`)))))));
        }
        /** The quick row in General: the three choices worth one click. */
        function QuickRow({ t, useStore, choose, }) {
            const light = useStore((state) => state.light);
            const dark = useStore((state) => state.dark);
            const accent = useStore((state) => state.accent);
            const status = useStore((state) => state.status);
            const writable = useStore((state) => state.writable);
            const notice = useStore((state) => state.notice);
            const disabled = status !== "ready" || writable === false;
            return h("div", { className: CLASS.page, role: "group", "aria-label": t("title") }, h(Notice, { t, status, writable, notice }), h(ControlRow, {
                t,
                labelKey: "light",
                options: LIGHT_IDS,
                current: light,
                onPick: (v) => choose("light", v),
                disabled,
                dots: "light",
            }), h(ControlRow, {
                t,
                labelKey: "dark",
                options: DARK_IDS,
                current: dark,
                onPick: (v) => choose("dark", v),
                disabled,
                dots: "dark",
            }), h(ControlRow, {
                t,
                labelKey: "accent",
                options: ACCENT_IDS,
                current: accent,
                onPick: (v) => choose("accent", v),
                disabled,
                dots: true,
            }));
        }
        /**
         * The fine-tune page (`settings.section`).
         *
         * Owner props carry `close`; this page never leaves Settings, so it does not
         * use it — the shell still owns dismissal.
         */
        function FineTuneSection({ t, useStore, choose, resetAll, getSidebarPanels, subscribeSidebarPanels, }) {
            // Select primitives rather than the whole state object: the store snapshot
            // identity changes on every write, so `(state) => state` would re-render on
            // unrelated fields and the default `Object.is` comparison would never help.
            const light = useStore((state) => state.light);
            const dark = useStore((state) => state.dark);
            const accent = useStore((state) => state.accent);
            const ink = useStore((state) => state.ink);
            const leading = useStore((state) => state.leading);
            const reasoningScroll = useStore((state) => state.reasoningScroll);
            const composerHeight = useStore((state) => state.composerHeight);
            const subagentModel = useStore((state) => state.subagentModel);
            const showModelProvider = useStore((state) => state.showModelProvider);
            const stepAutoAccordion = useStore((state) => state.stepAutoAccordion);
            const showSystemPrompt = useStore((state) => state.showSystemPrompt);
            const workspaceGroups = useStore((state) => state.workspaceGroups);
            const sidebarDirectSettings = useStore((state) => state.sidebarDirectSettings);
            const hideSidebarNewSession = useStore((state) => state.hideSidebarNewSession);
            const hiddenSidebarPanels = useStore((state) => state.hiddenSidebarPanels);
            const hideWorkspaces = useStore((state) => state.hideWorkspaces);
            const status = useStore((state) => state.status);
            const writable = useStore((state) => state.writable);
            const atDefaults = useStore((state) => state.atDefaults);
            const notice = useStore((state) => state.notice);
            const disabled = status !== "ready" || writable === false;
            const settings = { light, dark, accent };
            if (typeof useState === "function" && typeof useEffect === "function") {
                const [, setPanelRevision] = useState(0);
                useEffect(() => {
                    if (typeof subscribeSidebarPanels !== "function")
                        return undefined;
                    return subscribeSidebarPanels(() => setPanelRevision((prev) => prev + 1));
                }, [subscribeSidebarPanels]);
            }
            const panelOptions = typeof getSidebarPanels === "function"
                ? getSidebarPanels()
                : [{ id: "more", label: t("sidebar.hidePanels.more"), order: Number.POSITIVE_INFINITY }];
            return h("div", { className: CLASS.page }, h("div", { className: CLASS.head }, h("p", { className: CLASS.lead }, t("page.lead")), h("button", {
                type: "button",
                className: CLASS.reset,
                disabled: disabled || atDefaults === true,
                onClick: () => resetAll(),
            }, t("reset"))), h(Notice, { t, status, writable, notice }), h(LivePreview, { t, settings }), h(Group, { t, titleKey: "group.appearance" }, h(ControlRow, {
                t,
                labelKey: "light",
                options: LIGHT_IDS,
                current: light,
                onPick: (v) => choose("light", v),
                disabled,
                dots: "light",
            }), h(ControlRow, {
                t,
                labelKey: "dark",
                options: DARK_IDS,
                current: dark,
                onPick: (v) => choose("dark", v),
                disabled,
                dots: "dark",
            }), h(ControlRow, {
                t,
                labelKey: "accent",
                options: ACCENT_IDS,
                current: accent,
                onPick: (v) => choose("accent", v),
                disabled,
                dots: true,
            })), h(Group, { t, titleKey: "group.reading" }, h(ControlRow, {
                t,
                labelKey: "ink",
                options: INK_IDS,
                current: ink,
                onPick: (v) => choose("ink", v),
                disabled,
            }), h(ControlRow, {
                t,
                labelKey: "leading",
                options: LEADING_IDS,
                current: leading,
                onPick: (v) => choose("leading", v),
                disabled,
            })), h(Group, { t, titleKey: "group.enhancement" }, h(ControlRow, {
                t,
                labelKey: "reasoningScroll",
                options: REASONING_SCROLL_IDS,
                current: reasoningScroll,
                onPick: (v) => choose("reasoningScroll", v),
                disabled,
            }), h(ControlRow, {
                t,
                labelKey: "composerHeight",
                options: COMPOSER_HEIGHT_IDS,
                current: composerHeight,
                onPick: (v) => choose("composerHeight", v),
                disabled,
            }), h(SwitchRow, {
                t,
                labelKey: "subagentModel",
                checked: subagentModel,
                onChange: (v) => choose("subagentModel", v),
                disabled,
            }), h(SwitchRow, {
                t,
                labelKey: "showModelProvider",
                checked: showModelProvider,
                onChange: (v) => choose("showModelProvider", v),
                disabled,
            }), h(SwitchRow, {
                t,
                labelKey: "stepAutoAccordion",
                checked: stepAutoAccordion,
                onChange: (v) => choose("stepAutoAccordion", v),
                disabled,
            }), h(SwitchRow, {
                t,
                labelKey: "showSystemPrompt",
                checked: showSystemPrompt,
                onChange: (v) => choose("showSystemPrompt", v),
                disabled,
            })), h(Group, { t, titleKey: "group.sidebar" }, h(SwitchRow, {
                t,
                labelKey: "sidebarDirectSettings",
                checked: sidebarDirectSettings,
                onChange: (v) => choose("sidebarDirectSettings", v),
                disabled,
            }), h(SwitchRow, {
                t,
                labelKey: "hideSidebarNewSession",
                checked: hideSidebarNewSession,
                onChange: (v) => choose("hideSidebarNewSession", v),
                disabled,
            }), h(PanelHideRow, {
                t,
                labelKey: "hiddenSidebarPanels",
                options: panelOptions,
                current: hiddenSidebarPanels,
                onToggle: (panelId) => choose("hiddenSidebarPanels", toggleHiddenSidebarPanel(hiddenSidebarPanels, panelId)),
                disabled,
            }), h(SwitchRow, {
                t,
                labelKey: "workspaceGroups",
                checked: workspaceGroups,
                onChange: (v) => choose("workspaceGroups", v),
                disabled,
            }), h(SwitchRow, {
                t,
                labelKey: "hideWorkspaces",
                checked: hideWorkspaces,
                onChange: (v) => choose("hideWorkspaces", v),
                disabled,
            })));
        }
        return {
            Group,
            ControlRow,
            SwitchRow,
            PanelHideRow,
            Notice,
            LivePreview,
            SubagentModelBridge,
            MainModelProviderLabel,
            DirectSettingsLauncher,
            HideNewSessionAction,
            QuickRow,
            FineTuneSection,
        };
    }

    // ── src/sidebar-panels.ts ─────────────────────────────────────────────

    /**
     * Right-sidebar Settings tab for `dsh-ui-mod`.
     *
     * Registers as an `extension` tab type in `sidebarRightTabs` and mounts its
     * body into `sidebar.right.pane.tab` (session scope) without touching the
     * root-scoped settings store handle.
     */
    const SETTINGS_TAB_ID = "dsh-ui-mod:settings";
    const SETTINGS_TAB_KIND = "ui-mod-settings";
    function sbReadSettingsSections(ctx) {
        const rawEntries = ctx.slots.entries?.("settings.section") ?? ctx.slots.entriesOfSlot?.("settings.section") ?? [];
        const items = [];
        for (let index = 0; index < rawEntries.length; index += 1) {
            const entry = rawEntries[index];
            const id = entry?.options?.id;
            if (typeof id !== "string" || id === "")
                continue;
            const rawLabel = entry?.options?.label;
            let label = id;
            if (typeof rawLabel === "function") {
                try {
                    const resolved = rawLabel();
                    if (typeof resolved === "string" && resolved.trim() !== "")
                        label = resolved;
                }
                catch {
                    label = id;
                }
            }
            else if (typeof rawLabel === "string" && rawLabel.trim() !== "") {
                label = rawLabel;
            }
            const order = typeof entry?.options?.order === "number" ? entry.options.order : 0;
            items.push({ id, order, label, index });
        }
        items.sort((a, b) => (a.order !== b.order ? a.order - b.order : a.index - b.index));
        return items.map(({ id, order, label }) => ({ id, order, label }));
    }
    /** Build the right-sidebar Settings icon and tab body component bound to one `createElement`. */
    function createSidebarPanels(h, hooks = {}) {
        const useState = hooks.useState;
        const useEffect = hooks.useEffect;
        function useStateSafe(initial) {
            if (typeof useState === "function") {
                return useState(initial);
            }
            const value = typeof initial === "function" ? initial() : initial;
            return [value, () => { }];
        }
        function useEffectSafe(effect, deps) {
            if (typeof useEffect === "function") {
                useEffect(effect, deps);
            }
        }
        function SettingsTabIcon(props) {
            const size = typeof props?.size === "number" ? props.size : 16;
            return h("svg", {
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
            }, h("circle", { cx: 8, cy: 8, r: 2.25 }), h("path", {
                d: "M8 2.2v1.3M8 12.5v1.3M2.2 8h1.3M12.5 8h1.3M3.9 3.9l.9.9M11.2 11.2l.9.9M12.1 3.9l-.9.9M4.8 11.2l-.9.9",
            }));
        }
        function SidebarSettingsTab({ t, renderFactorySlot, useTabInfo, tabActions, getSections, subscribeSections, subscribeLocale, }) {
            const [, setRevision] = useStateSafe(0);
            const [selectedId, setSelectedId] = useStateSafe(() => getSections()[0]?.id ?? null);
            useEffectSafe(() => {
                const bump = () => setRevision((prev) => prev + 1);
                const unsubSections = subscribeSections(bump);
                const unsubLocale = subscribeLocale(bump);
                return () => {
                    unsubSections();
                    unsubLocale();
                };
            }, [subscribeSections, subscribeLocale]);
            const tabInfo = typeof useTabInfo === "function" ? useTabInfo() : undefined;
            const sections = getSections();
            const activeId = selectedId !== null && sections.some((item) => item.id === selectedId)
                ? selectedId
                : (sections[0]?.id ?? null);
            const closeTab = () => {
                if (typeof tabActions?.close === "function")
                    tabActions.close();
                else
                    tabInfo?.tab?.actions?.close?.();
            };
            const nav = sections.length > 0
                ? h("nav", { className: SB_CLASS.nav, "aria-label": t("sidebar.settings.navLabel") }, sections.map((section) => {
                    const isActive = section.id === activeId;
                    return h("button", {
                        key: section.id,
                        type: "button",
                        className: isActive ? `${SB_CLASS.navBtn} ${SB_CLASS.navBtnOn}` : SB_CLASS.navBtn,
                        "aria-pressed": isActive,
                        "aria-current": isActive ? "page" : undefined,
                        "data-ui-mod-section-id": section.id,
                        onClick: () => setSelectedId(section.id),
                    }, section.label);
                }))
                : null;
            let bodyContent;
            if (activeId === null) {
                bodyContent = h("div", { className: SB_CLASS.empty }, t("sidebar.settings.empty"));
            }
            else if (typeof renderFactorySlot !== "function") {
                bodyContent = h("div", { className: SB_CLASS.empty }, t("sidebar.settings.unavailable"));
            }
            else {
                bodyContent = renderFactorySlot("settings.section.view", {
                    id: activeId,
                    close: closeTab,
                });
            }
            return h("div", { className: SB_CLASS.root, "data-ui-mod-sidebar-tab": "settings" }, nav, h("div", { className: SB_CLASS.body }, bodyContent));
        }
        return {
            SettingsTabIcon: SettingsTabIcon,
            SidebarSettingsTab: SidebarSettingsTab,
        };
    }
    /**
     * Optionally register the Settings right-sidebar tab when the host provides
     * `ctx.inject` and `sidebarRightTabs`. Silently no-ops otherwise.
     */
    function registerSidebarPanels(ctx, localeNs, t, panels) {
        if (typeof ctx.inject !== "function")
            return;
        ctx.inject(["sidebarRightTabs"], (subCtx) => {
            const tabs = subCtx.sidebarRightTabs;
            if (!tabs || typeof tabs.register !== "function")
                return;
            subCtx.effect(() => tabs.register({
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
            }), "dsh-ui-mod: sidebar-right settings tab");
            const injected = {
                getSections: () => sbReadSettingsSections(subCtx),
                subscribeSections: (listener) => subCtx.slots.subscribe?.("settings.section", listener) ?? (() => { }),
                subscribeLocale: (listener) => subCtx.locale.subscribe?.(listener) ?? (() => { }),
            };
            subCtx.slots.inject("sidebar.right.pane.tab", () => subCtx.slots.register({
                name: "sidebar.right.pane.tab",
                key: SETTINGS_TAB_ID,
                locale: localeNs,
                inject: () => injected,
            }, panels.SidebarSettingsTab));
        });
    }

    // ── src/system-prompt.ts ──────────────────────────────────────────────

    /**
     * Initial full System prompt disclosure for `conversation.chat.node`.
     *
     * DSH's `isVisibleChatNode` intentionally hides non-sectioned `system-prompt`
     * nodes from the Chat flow. This module registers two lightweight `target: "chat"`
     * definitions (`ui-mod-system-prompt-msg` and `ui-mod-system-prompt-req`) that project
     * only the conversation's initial system prompt as kind `"ui-mod-system-prompt"` with
     * `groupTree: "turn"` and `anchorSeq` placed before Turn 1's first user message,
     * plus a collapsed disclosure renderer (`SystemPromptView`) with expand & copy.
     *
     * Hot-reloadable via `showSystemPrompt` and strictly isolated from the root store.
     */
    function spBaseSeq(location, fallbackSeq) {
        if (location?.kind === "step") {
            return location.turn.start?.seq ?? location.step.start?.seq ?? fallbackSeq;
        }
        if (location?.kind === "turn") {
            return location.turn.start?.seq ?? fallbackSeq;
        }
        return fallbackSeq;
    }
    function spAnchorSeq(location, fallbackSeq) {
        return Math.max(0, spBaseSeq(location, fallbackSeq) - 0.5);
    }
    function spHiddenNode(key, id, anchorSeq, location, text) {
        return {
            key,
            kind: "ui-mod-system-prompt",
            id,
            target: "chat",
            anchorSeq,
            location,
            visibility: "hidden",
            groupTree: "turn",
            data: { text },
        };
    }
    function spInjectSlot(ctx, owner, register) {
        let innerDispose = null;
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
            if (typeof outerDispose === "function")
                outerDispose();
            if (innerDispose !== null) {
                const fn = innerDispose;
                innerDispose = null;
                fn();
            }
        };
    }
    /** Build the collapsed System prompt disclosure component (no root store). */
    function createSystemPromptView(h, hooks = {}) {
        const useState = hooks.useState;
        const useEffect = hooks.useEffect;
        function useStateSafe(initial) {
            if (typeof useState === "function") {
                return useState(initial);
            }
            const value = typeof initial === "function" ? initial() : initial;
            return [value, () => { }];
        }
        function useEffectSafe(effect, deps) {
            if (typeof useEffect === "function") {
                useEffect(effect, deps);
            }
        }
        function PromptIcon() {
            return h("svg", {
                width: 14,
                height: 14,
                viewBox: "0 0 16 16",
                fill: "none",
                stroke: "currentColor",
                strokeWidth: 1.4,
                strokeLinecap: "round",
                strokeLinejoin: "round",
                "aria-hidden": "true",
            }, h("rect", { x: 2.5, y: 2, width: 11, height: 12, rx: 1.75 }), h("path", { d: "M5.2 5.6h5.6M5.2 8.2h5.6M5.2 10.8h3.6" }));
        }
        function ChevronIcon({ direction, className }) {
            return h("svg", {
                width: 14,
                height: 14,
                viewBox: "0 0 16 16",
                fill: "none",
                stroke: "currentColor",
                strokeWidth: 1.5,
                strokeLinecap: "round",
                strokeLinejoin: "round",
                className,
                "aria-hidden": "true",
            }, h("path", { d: direction === "up" ? "M4.5 9.8L8 6.2l3.5 3.6" : "M4.5 6.2L8 9.8l3.5-3.6" }));
        }
        return function SystemPromptView({ node, t }) {
            const [open, setOpen] = useStateSafe(false);
            const [copied, setCopied] = useStateSafe(false);
            const [timerBox] = useStateSafe(() => ({ id: null }));
            useEffectSafe(() => () => {
                if (timerBox.id !== null) {
                    clearTimeout(timerBox.id);
                    timerBox.id = null;
                }
            }, [timerBox]);
            const rawText = node?.data?.text;
            const text = typeof rawText === "string" ? rawText : "";
            if (text.trim() === "")
                return null;
            const handleCopy = () => {
                const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
                if (!clipboard || typeof clipboard.writeText !== "function")
                    return;
                const markCopied = () => {
                    if (timerBox.id !== null)
                        clearTimeout(timerBox.id);
                    setCopied(true);
                    timerBox.id = setTimeout(() => {
                        timerBox.id = null;
                        setCopied(false);
                    }, 1500);
                };
                try {
                    const result = clipboard.writeText(text);
                    if (result !== null && typeof result === "object" && "then" in result && typeof result.then === "function") {
                        result.then(markCopied, () => { });
                    }
                    else {
                        markCopied();
                    }
                }
                catch {
                    // Ignore clipboard errors in restricted contexts.
                }
            };
            const leading = h("span", { className: SP_CLASS.leading }, h("span", { className: SP_CLASS.iconIdle }, h(PromptIcon)), h(ChevronIcon, { direction: "down", className: SP_CLASS.chevronHover }));
            const charLabel = t("systemPrompt.chars").replace("{count}", String(text.length));
            const copyLabel = copied ? t("systemPrompt.copied") : t("systemPrompt.copy");
            return h("div", { className: SP_CLASS.root, "data-open": open ? "true" : undefined }, h("button", {
                type: "button",
                className: SP_CLASS.toggle,
                "aria-expanded": open,
                "data-ui-mod-system-prompt-toggle": "true",
                onClick: () => setOpen((prev) => !prev),
            }, leading, h("span", { className: SP_CLASS.title }, t("systemPrompt.title")), h("span", { className: SP_CLASS.sep, "aria-hidden": "true" }), h("span", { className: SP_CLASS.chars }, charLabel)), h("div", {
                className: SP_CLASS.collapse,
                "aria-hidden": open ? undefined : "true",
            }, h("div", { className: SP_CLASS.collapseInner }, h("div", { className: SP_CLASS.body, "data-ui-mod-system-prompt-body": "true" }, h("div", { className: SP_CLASS.bar }, h("button", {
                type: "button",
                className: SP_CLASS.copy,
                "data-ui-mod-system-prompt-copy": "true",
                "aria-label": copyLabel,
                tabIndex: open ? undefined : -1,
                onClick: handleCopy,
            }, copyLabel)), h("pre", { className: SP_CLASS.pre }, text)))));
        };
    }
    /** Build the two `uiConversation` definitions for the initial system prompt. */
    function createSystemPromptDefinitions(uiConv) {
        const msgDefinition = {
            kind: "ui-mod-system-prompt-msg",
            target: "chat",
            match: (event) => event.type === "system/message" || ("surfaceOp" in event && event.surfaceOp !== "append")
                ? { id: String(event.seq), role: "start" }
                : null,
            start: (_context, match, reader) => {
                if (match.event.type === "assistant/live-chunk") {
                    throw new Error("ui-mod-system-prompt-msg requires a durable event");
                }
                return uiConv.inspectSystemPrompt(reader.previous("ui-mod-system-prompt-msg")?.state, match.event);
            },
            update: (context) => context.state,
            buildViewNode: (context) => {
                const state = context.state?.introduced;
                const isAppendSystem = context.start?.event.type === "system/message" && context.start.event.surfaceOp === "append";
                const isUpdate = state?.update === true;
                if (state === undefined || !isAppendSystem || state.text.trim() === "" || isUpdate) {
                    const current = context.current.get("chat");
                    if (current?.kind !== "ui-mod-system-prompt")
                        return null;
                    return spHiddenNode(context.key, context.id, current.anchorSeq, current.location, current.data.text);
                }
                const location = context.start?.location ?? context.matches[0]?.location ?? { kind: "unresolved" };
                const anchorSeq = spAnchorSeq(location, state.seq);
                return {
                    key: context.key,
                    kind: "ui-mod-system-prompt",
                    id: context.id,
                    target: "chat",
                    anchorSeq,
                    location,
                    visibility: "visible",
                    groupTree: "turn",
                    data: { text: state.text },
                };
            },
        };
        const reqDefinition = {
            kind: "ui-mod-system-prompt-req",
            target: "chat",
            match: (event) => (event.type === "request/header" ? { id: String(event.seq), role: "start" } : null),
            start: (_context, match, reader) => {
                if (match.event.type !== "request/header") {
                    throw new Error("ui-mod-system-prompt-req start requires request/header");
                }
                const previous = reader.previous("ui-mod-system-prompt-req")?.state;
                const systemContext = reader.previous("ui-mod-system-prompt-msg");
                const system = systemContext?.state.effective;
                const location = match.location.kind === "step"
                    ? { turn: match.location.turn.turn, step: match.location.step.step }
                    : {};
                const inspection = uiConv.inspectRequestPrompt(previous?.prompt, match.event, system);
                const systemEvent = systemContext?.matches[0]?.event;
                const shownByMsg = system !== undefined &&
                    systemEvent?.type === "system/message" &&
                    systemEvent.surfaceOp === "append" &&
                    system.text.trim() !== "" &&
                    ((system.turn === location.turn && system.step === location.step) || (!system.update && previous === undefined));
                const anchorSeq = spAnchorSeq(match.location, match.event.seq);
                return {
                    anchorSeq,
                    showsPrompt: !shownByMsg && previous === undefined,
                    ...inspection,
                };
            },
            update: (context) => context.state,
            buildViewNode: (context) => {
                const state = context.state;
                if (state === undefined)
                    return null;
                const visible = state.showsPrompt && state.prompt.system.trim() !== "";
                if (!visible) {
                    const current = context.current.get("chat");
                    if (current?.kind !== "ui-mod-system-prompt")
                        return null;
                    return spHiddenNode(context.key, context.id, state.anchorSeq, current.location, state.prompt.system);
                }
                const location = context.start?.location ?? context.matches[0]?.location ?? { kind: "unresolved" };
                return {
                    key: context.key,
                    kind: "ui-mod-system-prompt",
                    id: context.id,
                    target: "chat",
                    anchorSeq: state.anchorSeq,
                    location,
                    visibility: "visible",
                    groupTree: "turn",
                    data: { text: state.prompt.system },
                };
            },
        };
        return { msgDefinition, reqDefinition };
    }
    /**
     * Optionally mount the initial System prompt disclosure when `uiConversation`
     * is available and `showSystemPrompt` is enabled. Hot-updates on toggle.
     */
    function registerSystemPrompt({ ctx, localeNs, h, hooks, getEnabled, subscribeEnabled, }) {
        if (typeof ctx.inject !== "function")
            return;
        const SystemPromptView = createSystemPromptView(h, hooks);
        ctx.inject(["uiConversation"], (subCtx) => {
            const uiConv = subCtx.uiConversation;
            if (!uiConv || typeof uiConv.events?.register !== "function")
                return;
            const { msgDefinition, reqDefinition } = createSystemPromptDefinitions(uiConv);
            let slotDispose = null;
            let msgDispose = null;
            let reqDispose = null;
            let tornDown = false;
            const mount = () => {
                if (tornDown || slotDispose !== null)
                    return;
                slotDispose = spInjectSlot(subCtx, "conversation.chat.node", () => subCtx.slots.register({
                    name: "conversation.chat.node",
                    key: "ui-mod-system-prompt",
                    locale: localeNs,
                }, SystemPromptView));
                msgDispose = uiConv.events.register(msgDefinition);
                reqDispose = uiConv.events.register(reqDefinition);
            };
            const unmount = () => {
                // Dispose event definitions before the renderer slot so Chat never falls back to JsonBlock.
                if (reqDispose !== null) {
                    const fn = reqDispose;
                    reqDispose = null;
                    fn();
                }
                if (msgDispose !== null) {
                    const fn = msgDispose;
                    msgDispose = null;
                    fn();
                }
                if (slotDispose !== null) {
                    const fn = slotDispose;
                    slotDispose = null;
                    fn();
                }
            };
            const sync = () => {
                if (tornDown)
                    return;
                if (getEnabled() === true)
                    mount();
                else
                    unmount();
            };
            sync();
            const unsubToggle = subscribeEnabled(sync);
            subCtx.effect(() => () => {
                tornDown = true;
                unsubToggle();
                unmount();
            }, "dsh-ui-mod: system-prompt");
        });
    }

    // ── src/client-main.ts ────────────────────────────────────────────────

    /**
     * Client entry: publish the token layer, keep the reasoning-scroll attribute in
     * sync, and register the Settings entries plus the two read-only session
     * contributions.
     *
     * The build script provides `React`, `storeModule`, `h` and `LOCALE` around this
     * file, and appends `return api;`.
     */
    const NAMESPACE = "ui-mod";
    const SOURCE = "dsh-ui-mod";
    const LOCALE_NS = "settings.uiMod";
    const ROW_ORDER = 10.8;
    const SECTION_ORDER = 17;
    /** Static `contextMenu.icon` keys; the official contribution type is key-only. */
    const HIDE_ICON_KEY = "dsh-ui-mod.workspace-hide";
    const UNHIDE_ICON_KEY = "dsh-ui-mod.workspace-unhide";
    /** Id of the single `shell.overlay` entry that hosts the group directory picker. */
    const GROUP_PICKER_OVERLAY_ID = "dsh-ui-mod.group-directory-picker";
    /** Sentinel returned by `renderFactorySlot` when `directory.browser` is absent. */
    const PICKER_UNAVAILABLE = Object.freeze({ __uiModPickerFallback: true });
    const ui = createComponents(h, { useState: React.useState, useEffect: React.useEffect });
    const sidebarPanels = createSidebarPanels(h, { useState: React.useState, useEffect: React.useEffect });
    /**
     * Normalize what `ctx.inject` hands back. Cordis returns a `Fiber` object whose
     * disposal is `fiber.dispose()`, not a callable disposer, so a `typeof` check
     * alone would silently drop it and leak the injected fiber until page teardown.
     */
    function toDisposer(handle) {
        if (typeof handle === "function")
            return handle;
        if (handle !== null && handle !== undefined && typeof handle.dispose === "function") {
            return () => {
                handle.dispose();
            };
        }
        return null;
    }
    /**
     * The renderer always supplies React's hooks; a bare host/test may not. These
     * shims keep the tiny overlay component honest without adding a hook dependency.
     */
    function overlayUseState(initial) {
        const useState = React.useState;
        if (typeof useState === "function")
            return useState(initial);
        const value = typeof initial === "function" ? initial() : initial;
        return [value, () => { }];
    }
    function overlayUseEffect(effect, deps) {
        const useEffect = React.useEffect;
        if (typeof useEffect === "function")
            useEffect(effect, deps);
    }
    function createStore() {
        return storeModule.defineStore({
            init: () => ({
                ...DEFAULTS,
                status: "loading",
                writable: false,
                atDefaults: true,
                revision: -1,
                notice: null,
            }),
            actions: {
                sync(state, next) {
                    Object.assign(state, next);
                },
                pick(state, field, value) {
                    if (Object.prototype.hasOwnProperty.call(FIELD_OPTIONS, field)) {
                        state[field] = value;
                        state.atDefaults = isDefaultSettings(state);
                    }
                },
            },
        });
    }
    const inject = ["slots", "locale", "theme", "configForms"];
    function apply(ctx) {
        ctx.effect(() => {
            const tag = document.createElement("style");
            tag.dataset.plugin = SOURCE;
            tag.dataset.pluginCss = `${SOURCE}/surface`;
            tag.textContent = `${buildSurfaceCss()}\n\n${buildUiCss()}`;
            document.head.appendChild(tag);
            return () => tag.remove();
        }, "dsh-ui-mod: stylesheet");
        ctx.effect(() => installOfficialTooltip(document), "dsh-ui-mod: tooltip");
        ctx.effect(() => ctx.locale.register(LOCALE_NS, { zh: LOCALE.zh.settings, en: LOCALE.en.settings }), "dsh-ui-mod: dictionaries");
        const t = ctx.locale.bind(LOCALE_NS);
        const form = ctx.configForms.get(NAMESPACE);
        const store = createStore();
        let current = readSettings(form.getSnapshot().value);
        const subagentRoutesBySession = new Map();
        const subagentListeners = new Set();
        let lastSubagentEnabled = current.subagentModel === true;
        const showSystemPromptListeners = new Set();
        let lastShowSystemPrompt = current.showSystemPrompt === true;
        let pendingWrites = 0;
        let layer = null;
        let destroyed = false;
        let notice = null;
        let hoverDispose = null;
        let stepAccordionDispose = null;
        let workspaceGroupsDispose = null;
        let workspaceStatuses = new Map();
        let statusInjectDispose = null;
        let directSettingsDispose = null;
        let hideNewSessionDispose = null;
        let modelProviderLabelDispose = null;
        let panelHiderDispose = null;
        let hiderHandle = null;
        let hiderDispose = null;
        let hiddenUnsub = null;
        let workspacesInjectDispose = null;
        let contextMenusInjectDispose = null;
        let contextMenuDispose = null;
        let contextMenuIconDispose = null;
        let registerHideMenu = null;
        let groupPickerDispose = null;
        let workspacesCreate = null;
        let workspaceList = null;
        let workspaceServiceAvailable = false;
        /** Minimal controller for the one directory-picker request in flight. */
        const groupPicker = {
            targetGroupId: null,
            busy: false,
            listeners: new Set(),
        };
        const hiddenListeners = new Set();
        const faces = new Map();
        const injectSlot = (owner, register) => {
            let innerDispose = null;
            const registerOnce = () => {
                innerDispose = register();
                return innerDispose;
            };
            let outerDispose = null;
            if (typeof ctx.slots.inject === "function") {
                outerDispose = toDisposer(ctx.slots.inject(owner, registerOnce));
            }
            else {
                // A lightweight host without `slots.inject` still gets the registration;
                // its disposer travels with this wrapper.
                registerOnce();
            }
            return () => {
                outerDispose?.();
                if (innerDispose !== null) {
                    const fn = innerDispose;
                    innerDispose = null;
                    fn();
                }
            };
        };
        // ── Group directory picker ─────────────────────────────────────────────────
        const notifyGroupPicker = () => {
            for (const listener of Array.from(groupPicker.listeners)) {
                try {
                    listener();
                }
                catch (error) {
                    console.error("dsh-ui-mod: directory picker listener failed", error);
                }
            }
        };
        const closeGroupPicker = () => {
            groupPicker.targetGroupId = null;
            groupPicker.busy = false;
            notifyGroupPicker();
        };
        const openGroupDirectoryPicker = (groupId) => {
            if (destroyed || workspacesCreate === null)
                return;
            groupPicker.targetGroupId = groupId;
            groupPicker.busy = false;
            notifyGroupPicker();
        };
        /** Picked path → official `workspaces.create` → join the group and expand it. */
        const onPickerPicked = (path) => {
            if (destroyed ||
                groupPicker.busy ||
                groupPicker.targetGroupId === null ||
                workspacesCreate === null ||
                typeof path !== "string" ||
                path.trim() === "") {
                return;
            }
            const groupId = groupPicker.targetGroupId;
            groupPicker.busy = true;
            notifyGroupPicker();
            void (async () => {
                try {
                    const created = await workspacesCreate({ path });
                    const key = workspaceKeyOf(typeof created?.workspaceId === "string" ? created.workspaceId : "");
                    if (key !== "" && !destroyed) {
                        workspaceGroupsDispose?.addWorkspaceToGroup(groupId, key);
                        if (hiderHandle?.isHidden(key) === true)
                            hiderHandle.unhide([key]);
                    }
                }
                catch (error) {
                    console.warn("dsh-ui-mod: workspace create failed", error);
                }
                finally {
                    if (!destroyed)
                        closeGroupPicker();
                }
            })();
        };
        const onPickerCancel = () => {
            if (!destroyed)
                closeGroupPicker();
        };
        const onPickerError = (message) => {
            console.warn("dsh-ui-mod: directory picker failed", message);
            if (!destroyed)
                closeGroupPicker();
        };
        /** Renderless overlay: forwards the picker conversation to DSH's Factory slot. */
        const GroupDirectoryPickerOverlay = (props) => {
            const [, setRevision] = overlayUseState(0);
            overlayUseEffect(() => {
                const listener = () => setRevision((prev) => prev + 1);
                groupPicker.listeners.add(listener);
                return () => {
                    groupPicker.listeners.delete(listener);
                };
            }, []);
            const renderFactorySlot = props?.renderFactorySlot;
            if (typeof renderFactorySlot !== "function")
                return null;
            const rendered = renderFactorySlot("directory.browser", {
                open: groupPicker.targetGroupId !== null,
                busy: groupPicker.busy,
                onPicked: onPickerPicked,
                onCancel: onPickerCancel,
                onError: onPickerError,
            }, { fallback: PICKER_UNAVAILABLE });
            if (rendered === PICKER_UNAVAILABLE) {
                // No host factory: close immediately. Never notify from render phase.
                groupPicker.targetGroupId = null;
                groupPicker.busy = false;
                return null;
            }
            return rendered;
        };
        const notifySubagentModel = () => {
            const enabled = current.subagentModel === true;
            if (enabled === lastSubagentEnabled)
                return;
            lastSubagentEnabled = enabled;
            for (const listener of Array.from(subagentListeners)) {
                try {
                    listener();
                }
                catch (error) {
                    console.error("dsh-ui-mod: subagent-model listener failed", error);
                }
            }
        };
        const notifyShowSystemPrompt = () => {
            const enabled = current.showSystemPrompt === true;
            if (enabled === lastShowSystemPrompt)
                return;
            lastShowSystemPrompt = enabled;
            for (const listener of Array.from(showSystemPromptListeners)) {
                try {
                    listener();
                }
                catch (error) {
                    console.error("dsh-ui-mod: show-system-prompt listener failed", error);
                }
            }
        };
        const getSubagentRoutes = () => {
            const merged = [];
            for (const routes of subagentRoutesBySession.values())
                merged.push(...routes);
            return merged;
        };
        const setSubagentRoutes = (sessionId, entries) => {
            const key = typeof sessionId === "string" && sessionId.length > 0 ? sessionId : "__default__";
            const normalized = Array.isArray(entries)
                ? entries.filter((entry) => Boolean(entry) && typeof entry === "object")
                : [];
            if (normalized.length === 0) {
                subagentRoutesBySession.delete(key);
            }
            else {
                subagentRoutesBySession.set(key, normalized);
            }
            hoverDispose?.refresh();
        };
        /** Read-only injection for session-scope slots (never a store handle). */
        const injectSubagentModel = () => ({
            getEnabled: () => current.subagentModel === true,
            subscribeEnabled: (listener) => {
                subagentListeners.add(listener);
                return () => {
                    subagentListeners.delete(listener);
                };
            },
            setSubagentRoutes,
        });
        const statusOf = (snapshot) => snapshot.status ?? "ready";
        const writableOf = (snapshot) => snapshot.writable !== false && statusOf(snapshot) === "ready";
        const storeState = (snapshot) => ({
            ...current,
            status: statusOf(snapshot),
            writable: writableOf(snapshot),
            atDefaults: isDefaultSettings(current),
            revision: snapshot.revision ?? -1,
            notice,
        });
        const syncStore = (snapshot) => {
            if (destroyed)
                return;
            notifySubagentModel();
            notifyShowSystemPrompt();
            const next = storeState(snapshot);
            for (const face of faces.values()) {
                try {
                    face.sync(next);
                }
                catch (error) {
                    console.error("dsh-ui-mod: store sync failed", error);
                }
            }
        };
        /** The only DOM feature left: read-only model rows in official HoverCards. */
        const syncHoverModels = () => {
            if (destroyed)
                return;
            if (current.subagentModel === true) {
                if (hoverDispose === null) {
                    hoverDispose = installSubagentHoverModels({
                        getRoutes: getSubagentRoutes,
                        label: () => t("subagentModel.hoverLabel"),
                    });
                }
            }
            else if (hoverDispose !== null) {
                hoverDispose();
                hoverDispose = null;
                subagentRoutesBySession.clear();
            }
        };
        const syncStepAutoAccordion = () => {
            if (destroyed)
                return;
            if (current.stepAutoAccordion === true) {
                if (stepAccordionDispose === null) {
                    stepAccordionDispose = installStepAutoAccordion();
                }
            }
            else if (stepAccordionDispose !== null) {
                stepAccordionDispose();
                stepAccordionDispose = null;
            }
        };
        /** Relay keeps the grouping subscription valid across hider restarts. */
        const subscribeHidden = (listener) => {
            hiddenListeners.add(listener);
            return () => {
                hiddenListeners.delete(listener);
            };
        };
        const relayHidden = () => {
            for (const listener of Array.from(hiddenListeners)) {
                try {
                    listener();
                }
                catch (error) {
                    console.error("dsh-ui-mod: hidden-workspace subscriber failed", error);
                }
            }
        };
        const installHideMenu = () => {
            if (destroyed || contextMenuDispose !== null)
                return;
            if (current.hideWorkspaces !== true || typeof registerHideMenu !== "function")
                return;
            const dispose = registerHideMenu();
            if (typeof dispose === "function")
                contextMenuDispose = dispose;
            if (contextMenuIconDispose === null)
                contextMenuIconDispose = installContextMenuIcons();
        };
        const uninstallHideMenu = () => {
            if (contextMenuDispose !== null) {
                const dispose = contextMenuDispose;
                contextMenuDispose = null;
                dispose();
            }
            if (contextMenuIconDispose !== null) {
                const icons = contextMenuIconDispose;
                contextMenuIconDispose = null;
                icons();
            }
        };
        /** Keyed icon slots for the two mutually exclusive workspace menu actions. */
        const installContextMenuIcons = () => {
            const icon = (glyph) => () => h("svg", { width: 14, height: 14, "aria-hidden": "true", focusable: "false" }, h("use", { href: `#dsw-icon-${glyph}-regular` }));
            const hide = ctx.slots.register({ name: "contextMenu.icon", key: HIDE_ICON_KEY }, icon("eye-off-outline"));
            const unhide = ctx.slots.register({ name: "contextMenu.icon", key: UNHIDE_ICON_KEY }, icon("eye-outline"));
            return () => {
                hide();
                unhide();
            };
        };
        /** Create or destroy the visual hider; the setting is a true hot switch. */
        const syncWorkspaceHider = () => {
            if (destroyed)
                return;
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
            }
            else {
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
        const syncWorkspaceGroups = () => {
            if (destroyed)
                return;
            if (current.workspaceGroups === true) {
                document.documentElement.setAttribute(ATTR.workspaceGroups, "on");
                if (workspaceGroupsDispose === null) {
                    workspaceGroupsDispose = installWorkspaceGroups({
                        getData: () => current.workspaceGroupsData,
                        setData: (next) => choose("workspaceGroupsData", next),
                        t,
                        getStatuses: () => workspaceStatuses,
                        isWorkspaceHidden: (key) => hiderHandle?.isHidden(key) === true,
                        subscribeHidden,
                        onAddWorkspace: openGroupDirectoryPicker,
                        unhideWorkspaces: (keys) => hiderHandle?.unhide(keys),
                        hideWorkspaces: (keys) => hiderHandle?.hide(keys),
                        canHideWorkspaces: () => current.hideWorkspaces === true,
                    });
                    // The frame-wide overlay has the same lifetime as the grouping feature:
                    // it is not registered while `workspaceGroups` is off.
                    if (groupPickerDispose === null) {
                        groupPickerDispose = injectSlot("shell.overlay", () => ctx.slots.register({ name: "shell.overlay", id: GROUP_PICKER_OVERLAY_ID }, GroupDirectoryPickerOverlay));
                    }
                }
                else {
                    workspaceGroupsDispose.refresh();
                }
            }
            else {
                document.documentElement.removeAttribute(ATTR.workspaceGroups);
                if (workspaceGroupsDispose !== null) {
                    workspaceGroupsDispose();
                    workspaceGroupsDispose = null;
                }
                if (groupPickerDispose !== null) {
                    groupPickerDispose();
                    groupPickerDispose = null;
                }
                closeGroupPicker();
            }
        };
        const syncDirectSettings = () => {
            if (destroyed)
                return;
            if (current.sidebarDirectSettings === true) {
                if (directSettingsDispose === null) {
                    directSettingsDispose = injectSlot("settings.launcher", () => ctx.slots.register({
                        name: "settings.launcher",
                        priority: -10,
                        locale: LOCALE_NS,
                    }, ui.DirectSettingsLauncher));
                }
            }
            else if (directSettingsDispose !== null) {
                directSettingsDispose();
                directSettingsDispose = null;
            }
        };
        const syncHideNewSession = () => {
            if (destroyed)
                return;
            if (current.hideSidebarNewSession === true) {
                document.documentElement.setAttribute(ATTR.hideNewSession, "on");
                if (hideNewSessionDispose === null) {
                    hideNewSessionDispose = injectSlot("sidebar.session.action", () => ctx.slots.register({
                        name: "sidebar.session.action",
                        id: SOURCE,
                        priority: -10,
                        locale: LOCALE_NS,
                    }, ui.HideNewSessionAction));
                }
            }
            else {
                document.documentElement.removeAttribute(ATTR.hideNewSession);
                if (hideNewSessionDispose !== null) {
                    hideNewSessionDispose();
                    hideNewSessionDispose = null;
                }
            }
        };
        const syncModelProviderLabel = () => {
            if (destroyed)
                return;
            if (current.showModelProvider === true) {
                if (modelProviderLabelDispose === null) {
                    modelProviderLabelDispose = injectSlot("conversation.input.model.label", () => ctx.slots.register({ name: "conversation.input.model.label" }, ui.MainModelProviderLabel));
                }
            }
            else if (modelProviderLabelDispose !== null) {
                modelProviderLabelDispose();
                modelProviderLabelDispose = null;
            }
        };
        const syncHiddenSidebarPanels = () => {
            if (destroyed)
                return;
            if (current.hiddenSidebarPanels !== "") {
                if (panelHiderDispose === null) {
                    panelHiderDispose = installSidebarPanelHider({
                        getHiddenSpecs: () => resolveHiddenPanelSpecs(ctx, current.hiddenSidebarPanels),
                    });
                }
                else {
                    panelHiderDispose.refresh();
                }
            }
            else if (panelHiderDispose !== null) {
                panelHiderDispose();
                panelHiderDispose = null;
            }
        };
        const applySurface = () => {
            if (destroyed)
                return;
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
        const refresh = (force) => {
            if (destroyed)
                return;
            const snapshot = form.getSnapshot();
            if (force === true || pendingWrites === 0)
                current = readSettings(snapshot.value);
            notifySubagentModel();
            notifyShowSystemPrompt();
            syncStore(snapshot);
            if (force === true || pendingWrites === 0)
                applySurface();
        };
        const publish = (field, value) => {
            for (const face of faces.values()) {
                try {
                    face.pick(field, value);
                }
                catch (error) {
                    console.error("dsh-ui-mod: store pick failed", error);
                }
            }
        };
        const commit = (field, value) => {
            pendingWrites += 1;
            return Promise.resolve()
                .then(() => {
                if (destroyed)
                    return { skipped: true };
                if (!writableOf(form.getSnapshot()))
                    return { skipped: true, reverted: true };
                return form.set(field, value);
            })
                .then((accepted) => {
                if (!destroyed)
                    pendingWrites -= 1;
                return accepted;
            }, (error) => {
                if (!destroyed)
                    pendingWrites -= 1;
                throw error;
            });
        };
        const settle = (accepted) => {
            if (destroyed)
                return;
            if (accepted !== null && typeof accepted === "object" && "skipped" in accepted) {
                if (accepted.reverted === true)
                    refresh(true);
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
        const fail = (error) => {
            if (destroyed)
                return;
            notice = "error.write";
            console.error("dsh-ui-mod: settings write failed; keeping the last accepted value", error);
            refresh(true);
        };
        const choose = (field, value) => {
            if (destroyed)
                return;
            if (!Object.prototype.hasOwnProperty.call(FIELD_OPTIONS, field))
                return;
            const allowed = FIELD_OPTIONS[field];
            let nextValue = value;
            if (Array.isArray(allowed)) {
                if (!allowed.includes(value))
                    return;
            }
            else if (allowed === "string") {
                if (typeof value !== "string")
                    return;
                nextValue = normalizeStringField(field, value);
            }
            else if (typeof value !== "boolean") {
                return;
            }
            const snapshot = form.getSnapshot();
            if (!writableOf(snapshot))
                return;
            if (current[field] === nextValue)
                return;
            notice = null;
            current = { ...current, [field]: nextValue };
            notifySubagentModel();
            notifyShowSystemPrompt();
            publish(field, nextValue);
            applySurface();
            commit(field, nextValue).then(settle, fail);
        };
        const resetAll = async () => {
            if (destroyed)
                return;
            if (!writableOf(form.getSnapshot()))
                return;
            const fields = changedFields(current);
            if (fields.length === 0)
                return;
            notice = null;
            const next = { ...current };
            for (const field of fields) {
                next[field] = DEFAULTS[field];
                publish(field, DEFAULTS[field]);
            }
            current = next;
            notifySubagentModel();
            notifyShowSystemPrompt();
            applySurface();
            for (const field of fields) {
                let accepted;
                try {
                    accepted = await commit(field, DEFAULTS[field]);
                }
                catch (error) {
                    fail(error);
                    return;
                }
                if (destroyed)
                    return;
                if (accepted !== null && typeof accepted === "object" && "skipped" in accepted) {
                    if (accepted.reverted === true)
                        refresh(true);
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
        ctx.effect(() => form.subscribe(() => refresh()), "dsh-ui-mod: settings subscription");
        if (typeof ctx.slots.subscribe === "function") {
            ctx.effect(() => ctx.slots.subscribe?.("sidebar.panellist", () => panelHiderDispose?.refresh()) ?? (() => { }), "dsh-ui-mod: sidebar panel list subscription");
        }
        if (typeof ctx.locale.subscribe === "function") {
            ctx.effect(() => ctx.locale.subscribe?.(() => panelHiderDispose?.refresh()) ?? (() => { }), "dsh-ui-mod: sidebar locale subscription");
        }
        refresh(true);
        ctx.effect(() => () => {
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
            if (groupPickerDispose !== null) {
                groupPickerDispose();
                groupPickerDispose = null;
            }
            groupPicker.targetGroupId = null;
            groupPicker.busy = false;
            groupPicker.listeners.clear();
            workspacesCreate = null;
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
                }
                catch (error) {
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
        }, "dsh-ui-mod: surface teardown");
        const subscribeSidebarPanels = (listener) => {
            const unsubSlots = ctx.slots.subscribe?.("sidebar.panellist", listener) ?? (() => { });
            const unsubLocale = ctx.locale.subscribe?.(listener) ?? (() => { });
            return () => {
                unsubSlots();
                unsubLocale();
            };
        };
        const injectFace = (entryKey) => (actions) => {
            if (!destroyed) {
                faces.set(entryKey, actions);
                syncStore(form.getSnapshot());
            }
            if (entryKey === "settings.section") {
                return {
                    choose,
                    resetAll,
                    getSidebarPanels: () => discoverSidebarPanels(ctx, t("sidebar.hidePanels.more")),
                    subscribeSidebarPanels,
                };
            }
            return { choose, resetAll };
        };
        ctx.slots.inject("settings.general.item", () => ctx.slots.register({
            name: "settings.general.item",
            id: SOURCE,
            order: ROW_ORDER,
            locale: LOCALE_NS,
            store,
            inject: injectFace("settings.general.item"),
        }, ui.QuickRow));
        // Invisible bridge that publishes routes to the HoverCard observer.
        ctx.slots.inject("conversation.session.panel.section", () => ctx.slots.register({
            name: "conversation.session.panel.section",
            id: SOURCE,
            order: 205,
            label: () => t("subagentModel.panelTitle"),
            locale: LOCALE_NS,
            inject: injectSubagentModel,
        }, ui.SubagentModelBridge));
        ctx.slots.inject("settings.section", () => ctx.slots.register({
            name: "settings.section",
            id: SOURCE,
            order: SECTION_ORDER,
            label: () => t("title"),
            locale: LOCALE_NS,
            store,
            inject: injectFace("settings.section"),
        }, ui.FineTuneSection));
        registerSidebarPanels(ctx, LOCALE_NS, t, sidebarPanels);
        if (typeof ctx.inject === "function") {
            // `uiSession` must be declared alongside its `sessionStatus` sub-service:
            // Cordis admits a service property only for names in the fiber's inject
            // set, and declares no parent for a dotted name. Reading `subCtx.uiSession`
            // without it throws `cannot get property "uiSession" without inject`.
            const injectHandle = ctx.inject(["uiSession", "uiSession.sessionStatus", "sessions", "workspaces"], (subCtx) => {
                if (destroyed)
                    return;
                const statusObs = subCtx.uiSession?.sessionStatus;
                const sessionsObs = subCtx.sessions?.list;
                const workspacesObs = subCtx.workspaces?.list;
                if (!statusObs ||
                    typeof statusObs.getSnapshot !== "function" ||
                    typeof statusObs.subscribe !== "function" ||
                    !sessionsObs ||
                    typeof sessionsObs.getSnapshot !== "function" ||
                    typeof sessionsObs.subscribe !== "function" ||
                    !workspacesObs ||
                    typeof workspacesObs.getSnapshot !== "function" ||
                    typeof workspacesObs.subscribe !== "function") {
                    return;
                }
                const recomputeStatuses = () => {
                    if (destroyed)
                        return;
                    workspaceStatuses = aggregateWorkspaceStatuses(statusObs.getSnapshot(), sessionsObs.getSnapshot(), workspacesObs.getSnapshot());
                    workspaceGroupsDispose?.setStatuses(workspaceStatuses);
                };
                // The subscriptions belong to the injected context's effect scope: Cordis
                // disposes them before this callback runs again on a service reload, so a
                // re-entry cannot accumulate duplicate subscriptions.
                subCtx.effect(() => {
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
                            }
                            catch (error) {
                                console.error("dsh-ui-mod: status unsubscribe failed", error);
                            }
                        }
                    };
                }, "dsh-ui-mod: collapsed workspace statuses");
            });
            statusInjectDispose = toDisposer(injectHandle);
        }
        if (typeof ctx.inject === "function") {
            // Optional workspace list: official titles win, the DOM row text is the
            // fallback both when titles are empty and when the service is unavailable.
            const handle = ctx.inject(["workspaces"], (subCtx) => {
                if (destroyed)
                    return;
                const service = subCtx.workspaces;
                const create = service?.create;
                // Keep the official create/reuse call available to the group picker even
                // when the list observable is absent; bound so `this` stays on the service.
                workspacesCreate = typeof create === "function" ? create.bind(service) : null;
                const observable = service?.list;
                const canList = observable !== undefined &&
                    typeof observable.getSnapshot === "function" &&
                    typeof observable.subscribe === "function";
                const recompute = () => {
                    if (destroyed || !canList || observable === undefined)
                        return;
                    const snapshot = observable.getSnapshot();
                    // The initial snapshot is `items: []` with phase `pending`/`loading`.
                    // Treating that empty list as an authoritative "no workspaces exist"
                    // would prune every remembered hidden key on cold start.
                    const ready = snapshot?.phase === "ready" &&
                        (snapshot.error === null || snapshot.error === undefined);
                    if (!ready) {
                        workspaceServiceAvailable = false;
                        workspaceList = null;
                        hiderHandle?.refresh();
                        return;
                    }
                    workspaceServiceAvailable = true;
                    const items = Array.isArray(snapshot.items) ? snapshot.items : [];
                    const next = [];
                    for (const item of items) {
                        const key = workspaceKeyOf(typeof item?.workspaceId === "string" ? item.workspaceId : "");
                        if (key === "")
                            continue;
                        next.push({ key, title: typeof item?.title === "string" ? item.title : "" });
                    }
                    workspaceList = next;
                    hiderHandle?.refresh();
                };
                subCtx.effect(() => {
                    if (!canList || observable === undefined) {
                        return () => {
                            workspacesCreate = null;
                            closeGroupPicker();
                        };
                    }
                    recompute();
                    const unsubscribe = observable.subscribe(recompute);
                    return () => {
                        unsubscribe();
                        // A service reload or fiber disposal invalidates the bound call; drop
                        // it and dismiss any picker waiting on it.
                        workspacesCreate = null;
                        closeGroupPicker();
                    };
                });
            });
            workspacesInjectDispose = toDisposer(handle);
        }
        if (typeof ctx.inject === "function") {
            // `contextMenus` is optional: a host without it still gets the toolbar
            // button and the plugin's own group-context menu.
            const handle = ctx.inject(["contextMenus"], (subCtx) => {
                if (destroyed)
                    return;
                const menus = subCtx.contextMenus;
                if (!menus || typeof menus.register !== "function")
                    return;
                registerHideMenu = () => {
                    // `ContextMenuContribution.icon` is a static `{ key }`, so the two
                    // states are separate, mutually exclusive contributions whose `resolve`
                    // empties the other one at open time.
                    const hide = menus.register({
                        id: HIDE_ICON_KEY,
                        target: "workspace",
                        order: 150,
                        resolve: (target) => {
                            const key = workspaceKeyOf(typeof target?.workspaceId === "string" ? target.workspaceId : "");
                            if (key === "" || hiderHandle === null || hiderHandle.isHidden(key))
                                return [];
                            return [
                                {
                                    id: "hide-workspace",
                                    label: t("workspaceHide.hide"),
                                    icon: { key: HIDE_ICON_KEY },
                                    run: () => hiderHandle?.hide([key]),
                                },
                            ];
                        },
                    });
                    const unhide = menus.register({
                        id: UNHIDE_ICON_KEY,
                        target: "workspace",
                        order: 150,
                        resolve: (target) => {
                            const key = workspaceKeyOf(typeof target?.workspaceId === "string" ? target.workspaceId : "");
                            if (key === "" || hiderHandle?.isHidden(key) !== true)
                                return [];
                            return [
                                {
                                    id: "unhide-workspace",
                                    label: t("workspaceHide.show"),
                                    icon: { key: UNHIDE_ICON_KEY },
                                    run: () => hiderHandle?.unhide([key]),
                                },
                            ];
                        },
                    });
                    return () => {
                        hide();
                        unhide();
                    };
                };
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
            subscribeEnabled: (listener) => {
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

    return api;
  },
});
