/**
 * Client half of `dsh-ui-mod` — GENERATED FILE, do not edit.
 *
 * Source: src/{schema,palettes,styles,hover-models,step-accordion,workspace-scroll,workspace-groups,sidebar-cleanup,ui,sidebar-panels,system-prompt,client-main}.ts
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
 *    decorations → one plugin-owned stylesheet keyed by <html data-rs-*>.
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
          "subagentModel.aria": "子代理模型：{model}",
          "subagentModel.desc": "在子智能体悬浮详情卡与子代理会话输入框的原模型位置只读显示当前使用的 provider/model（不可修改）。",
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
          "workspaceGroups.desc": "按分组把左侧栏工作目录折叠收纳，标题行可一键折叠整组；分组通过工作区行悬停出现的按钮「归入分组」维护。",
          "workspaceGroups.off": "关",
          "workspaceGroups.on": "开",
          "workspaceGroupsData": "工作区分组数据",
          "workspaceGroupsData.desc": "分组的持久化结构（JSON），由左侧栏的分组操作自动维护，无需手动编辑。",
          "workspaceSessionScroll": "工作目录会话滚轴",
          "workspaceSessionScroll.desc": "展开工作目录下全部会话，超过 8 条时在左侧显示滚轴，替代官方超过 5 条后的折叠隐藏",
          "workspaceSessionScroll.off": "关",
          "workspaceSessionScroll.on": "开"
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
          "subagentModel": "Subagent model badge",
          "subagentModel.aria": "Subagent model: {model}",
          "subagentModel.desc": "Shows the subagent's current provider/model read-only in its hover card and at the input bar's original model position (not editable).",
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
          "workspaceGroups.desc": "Collapse left-sidebar workspaces into named groups with a one-click group toggle; assign a workspace from the hover button on its row.",
          "workspaceGroups.off": "Off",
          "workspaceGroups.on": "On",
          "workspaceGroupsData": "Workspace group data",
          "workspaceGroupsData.desc": "Persisted group structure (JSON), maintained automatically by the sidebar group actions; no manual editing needed.",
          "workspaceSessionScroll": "Workspace session scrollbar",
          "workspaceSessionScroll.desc": "Show all sessions under each workspace and add a left-side scrollbar past eight instead of collapsing past five",
          "workspaceSessionScroll.off": "Off",
          "workspaceSessionScroll.on": "On"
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
        workspaceSessionScroll: null,
        workspaceGroups: null,
        workspaceGroupsData: "string",
        sidebarDirectSettings: null,
        hideSidebarNewSession: null,
        hiddenSidebarPanels: "string",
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
        workspaceSessionScroll: true,
        workspaceGroups: true,
        workspaceGroupsData: "",
        sidebarDirectSettings: true,
        hideSidebarNewSession: true,
        hiddenSidebarPanels: "",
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
     * Accepts only `Array<{ id: string; name: string; workspaces: string[] }>`:
     * unknown shapes, empty input and malformed JSON all collapse to `""` (the
     * documented default). Group ids are unique, a workspace key may belong to at
     * most one group, and a group that ends up empty is dropped. The serialized
     * form is stable (fixed key order) so repeated normalization is idempotent.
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
            groups.push({ id, name: name === "" ? id : name, workspaces });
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
            workspaceSessionScroll: readField(raw, "workspaceSessionScroll"),
            workspaceGroups: readField(raw, "workspaceGroups"),
            workspaceGroupsData: readField(raw, "workspaceGroupsData"),
            sidebarDirectSettings: readField(raw, "sidebarDirectSettings"),
            hideSidebarNewSession: readField(raw, "hideSidebarNewSession"),
            hiddenSidebarPanels: readField(raw, "hiddenSidebarPanels"),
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
     * A divider is punctuation between blocks (around 1.5–2:1); a rule is a
     * container edge, where WCAG 1.4.11's 3:1 genuinely applies — at less than that
     * the reader cannot tell "this is code" from "this is prose". The accent is the
     * page's scaffolding and shares the rule's 3:1 floor.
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
                "--dsh-rs-rule": "#7A838F",
                "--dsh-rs-divider": "#C1C7D0",
                "--dsh-rs-quote-ink": "#4A525D",
                "--dsh-rs-banner-ink": "#46525E",
                "--dsh-rs-stripe": "#ECF0F5",
            },
            paper: {
                "--dsw-alias-markdown-inline-code": "#F1EDE4",
                "--dsw-alias-markdown-code-block-banner": "#EAE5DA",
                "--dsw-alias-markdown-citation": "#F1EDE4",
                "--dsw-alias-markdown-tag": "#ECE6DA",
                "--dsw-alias-markdown-placeholder": "#EDE8DD",
                "--dsh-rs-rule": "#7C8591",
                "--dsh-rs-divider": "#C6C1B6",
                "--dsh-rs-quote-ink": "#4C4A44",
                "--dsh-rs-banner-ink": "#554C40",
                "--dsh-rs-stripe": "#F2EEE5",
            },
            sage: {
                "--dsw-alias-markdown-inline-code": "#EBF0ED",
                "--dsw-alias-markdown-code-block-banner": "#E5EDE7",
                "--dsw-alias-markdown-citation": "#EBF0ED",
                "--dsw-alias-markdown-tag": "#E6EEE9",
                "--dsw-alias-markdown-placeholder": "#E7EFEA",
                "--dsh-rs-rule": "#75857C",
                "--dsh-rs-divider": "#C0CCC4",
                "--dsh-rs-quote-ink": "#46514A",
                "--dsh-rs-banner-ink": "#45574C",
                "--dsh-rs-stripe": "#EAF0EC",
            },
            stock: {
                "--dsw-alias-markdown-inline-code": "#F2F0EB",
                "--dsw-alias-markdown-code-block-banner": "#F4F2ED",
                "--dsw-alias-markdown-citation": "#F4F2ED",
                "--dsw-alias-markdown-tag": "#F3F1EC",
                "--dsw-alias-markdown-placeholder": "#F4F2ED",
                "--dsh-rs-rule": "#7C8591",
                "--dsh-rs-divider": "#C3C9D2",
                "--dsh-rs-quote-ink": "#4A525D",
                "--dsh-rs-banner-ink": "#46525E",
                "--dsh-rs-stripe": "#F7F7F5",
            },
        },
        dark: {
            soft: {
                "--dsw-alias-markdown-inline-code": "#272A32",
                "--dsw-alias-markdown-code-block-banner": "#262A31",
                "--dsw-alias-markdown-citation": "#262A32",
                "--dsw-alias-markdown-tag": "#2A2E36",
                "--dsw-alias-markdown-placeholder": "#242830",
                "--dsh-rs-rule": "#6B7480",
                "--dsh-rs-divider": "#4A505A",
                "--dsh-rs-quote-ink": "#B0B8C2",
                "--dsh-rs-banner-ink": "#C4CBD5",
                "--dsh-rs-stripe": "#202329",
            },
            midnight: {
                "--dsw-alias-markdown-inline-code": "#202634",
                "--dsw-alias-markdown-code-block-banner": "#232A38",
                "--dsw-alias-markdown-citation": "#232A38",
                "--dsw-alias-markdown-tag": "#272E3E",
                "--dsw-alias-markdown-placeholder": "#1E2431",
                "--dsh-rs-rule": "#6E7886",
                "--dsh-rs-divider": "#454F60",
                "--dsh-rs-quote-ink": "#B4BDCA",
                "--dsh-rs-banner-ink": "#C8D0DB",
                "--dsh-rs-stripe": "#1A1F2A",
            },
            dusk: {
                "--dsw-alias-markdown-inline-code": "#282422",
                "--dsw-alias-markdown-code-block-banner": "#2B2724",
                "--dsw-alias-markdown-citation": "#2B2724",
                "--dsw-alias-markdown-tag": "#302B27",
                "--dsw-alias-markdown-placeholder": "#242120",
                "--dsh-rs-rule": "#7C736B",
                "--dsh-rs-divider": "#4F4842",
                "--dsh-rs-quote-ink": "#C2BAB2",
                "--dsh-rs-banner-ink": "#D2C9C0",
                "--dsh-rs-stripe": "#221F1D",
            },
            stock: {
                "--dsw-alias-markdown-inline-code": "#262626",
                "--dsw-alias-markdown-code-block-banner": "#242424",
                "--dsw-alias-markdown-citation": "#242424",
                "--dsw-alias-markdown-tag": "#292929",
                "--dsw-alias-markdown-placeholder": "#222222",
                "--dsh-rs-rule": "#6B7480",
                "--dsh-rs-divider": "#4A505A",
                "--dsh-rs-quote-ink": "#B0B8C2",
                "--dsh-rs-banner-ink": "#C4CBD5",
                "--dsh-rs-stripe": "#1C1C1E",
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
        put("--dsh-rs-accent", accent.light.accent, accent.dark.accent);
        put("--dsh-rs-inline-ink", accent.light.inlineInk, accent.dark.inlineInk);
        put("--dsh-rs-inline-border", accent.light.inlineBorder, accent.dark.inlineBorder);
        put("--dsh-rs-accent-wash", accent.light.wash, accent.dark.wash);
        put("--dsw-specific-bubble", accent.light.bubble, accent.dark.bubble);
        put("--dsw-specific-bubble-highlight", accent.light.bubbleHighlight, accent.dark.bubbleHighlight);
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
     * `<html data-rs-*>` attributes, so disabling the plugin simply removes them
     * and the shipped look returns.
     *
     * `buildUiCss()` styles only the Settings entries. It uses the host's
     * `--dsw-alias-*`, `--dsw-radius-*` and `--dsw-font-family` design tokens, so
     * the rows match DSH's own preference rows in both themes.
     */
    /** `<html>` attributes that switch the rule-driven layers on. */
    const ATTR = Object.freeze({
        reasoningScroll: "data-rs-reasoning-scroll",
        composerHeight: "data-rs-composer-height",
        workspaceSessionScroll: "data-rs-ws-scroll",
        workspaceGroups: "data-rs-workspace-groups",
        hideNewSession: "data-rs-hide-new-session",
        hiddenPanel: "data-rs-hidden-panel",
    });
    /** Markdown containers this plugin may style: the real transcript and the preview. */
    const SCOPE = ':is([class*="_markdown_"], [data-markdown-variant], .rs-previewBody)';
    /** The expanded reasoning body the official UI renders. */
    const REASONING_BODY = '[data-variant="think"][data-expanded] [data-slot="conversation.chat.reasoning.body"]';
    /** The official container for the whole tool-call step group. */
    const PROCESS_GROUP_BODY = "[data-step-process-body]";
    /** The official composer seat, where `--dsh-composer-text-max-height` lives. */
    const COMPOSER_SEAT = "[data-composer-seat]";
    /** The class names the Settings components render. */
    const CLASS = Object.freeze({
        page: "rs-page",
        head: "rs-head",
        lead: "rs-lead",
        reset: "rs-reset",
        section: "rs-section",
        sectionTitle: "rs-sectionTitle",
        group: "rs-group",
        groupText: "rs-groupText",
        title: "rs-title",
        desc: "rs-desc",
        control: "rs-control",
        seg: "rs-seg",
        segBtn: "rs-segBtn",
        segBtnOn: "rs-segBtnOn",
        segMark: "rs-segMark",
        dot: "rs-dot",
        switch: "rs-switch",
        switchOn: "rs-switchOn",
        switchTrack: "rs-switchTrack",
        switchKnob: "rs-switchKnob",
        switchText: "rs-switchText",
        notice: "rs-notice",
        subagentBadge: "rs-subagentBadge",
        subagentText: "rs-subagentText",
        subagentEffort: "rs-subagentEffort",
        hoverModel: "rs-hoverModel",
        hoverModelLabel: "rs-hoverModelLabel",
        hoverModelValue: "rs-hoverModelValue",
        modelLabel: "rs-model-label",
        modelProvider: "rs-model-provider",
        modelSep: "rs-model-sep",
        modelName: "rs-model-name",
        modelBadge: "rs-model-badge",
        modelMenu: "rs-model-menu",
        modelMenuName: "rs-model-menu-name",
        modelMenuProvider: "rs-model-menu-provider",
        preview: "rs-preview",
        previewLabel: "rs-previewLabel",
        previewBody: "rs-previewBody",
        previewLink: "rs-previewLink",
        directSettings: "rs-direct-settings",
        directSettingsIcon: "rs-direct-settings-icon",
        directSettingsLabel: "rs-direct-settings-label",
    });
    /** Class names for the right-sidebar Settings panel. */
    const SB_CLASS = Object.freeze({
        root: "rs-sb-root",
        nav: "rs-sb-nav",
        navBtn: "rs-sb-navBtn",
        navBtnOn: "rs-sb-navBtnOn",
        body: "rs-sb-body",
        empty: "rs-sb-empty",
    });
    /** Class names for the left-sidebar workspace group controller. */
    const WG_CLASS = Object.freeze({
        header: "rs-wsg-header",
        arrow: "rs-wsg-arrow",
        name: "rs-wsg-name",
        count: "rs-wsg-count",
        actions: "rs-wsg-actions",
        iconBtn: "rs-wsg-iconBtn",
        assign: "rs-wsg-assign",
        popover: "rs-wsg-popover",
        popoverHead: "rs-wsg-popoverHead",
        item: "rs-wsg-item",
        itemOn: "rs-wsg-itemOn",
        primary: "rs-wsg-primary",
        input: "rs-wsg-input",
    });
    /** Class names for the initial System prompt disclosure row. */
    const SP_CLASS = Object.freeze({
        root: "rs-sysprompt",
        toggle: "rs-sysprompt-toggle",
        leading: "rs-sysprompt-leading",
        iconIdle: "rs-sysprompt-iconIdle",
        chevronHover: "rs-sysprompt-chevronHover",
        title: "rs-sysprompt-title",
        sep: "rs-sysprompt-sep",
        chars: "rs-sysprompt-chars",
        body: "rs-sysprompt-body",
        bar: "rs-sysprompt-bar",
        copy: "rs-sysprompt-copy",
        pre: "rs-sysprompt-pre",
    });
    /** One CSS rule block, indented for a readable generated stylesheet. */
    const rule = (selector, body) => `${selector} {\n${body}\n}`;
    /**
     * The rule-driven half of the plugin: Markdown hierarchy, emphasis, heading
     * ink, structural colour, zebra stripes, code-block borders, reasoning-chain
     * scroll and composer height.
     */
    function buildSurfaceCss() {
        const blocks = [];
        // Ink variables, keyed off the colour scheme the presenter sets on <body>.
        blocks.push(rule(":root", `  --dsh-rs-heading-ink: ${HEADING_INK_LIGHT};\n  --dsh-rs-strong-ink: ${STRONG_INK_LIGHT};`), rule("body[data-ds-dark-theme]", `  --dsh-rs-heading-ink: ${HEADING_INK_DARK};\n  --dsh-rs-strong-ink: ${STRONG_INK_DARK};`));
        // ── Typography and emphasis (always on) ─────────────────────────────────
        blocks.push(rule(`${SCOPE} :is(h1,h2,h3,h4,h5,h6)`, "  color: var(--dsh-rs-heading-ink);"), 
        // CJK Regular→Bold is roughly one device pixel at 14px; the darker ink is
        // the second channel that keeps emphasis visible when the face lacks 700.
        rule(`${SCOPE} strong,\n${SCOPE} b`, "  font-weight: 700;\n  color: var(--dsh-rs-strong-ink);"), rule(`${SCOPE} :is(h1,h2,h3,h4,h5,h6) :is(strong,b)`, "  font-weight: inherit;\n  color: inherit;"), rule(`${SCOPE} :is(h1,h2,h3)`, "  margin: 28px 0 12px;\n  line-height: 1.3;\n  scroll-margin-top: 20px;"), rule(`${SCOPE} :is(h4,h5,h6)`, "  margin: 18px 0 8px;\n  line-height: 1.35;\n  scroll-margin-top: 20px;"), rule(`${SCOPE} blockquote`, [
            "  margin: 12px 0 0;",
            "  padding: 8px 12px;",
            "  border-left-color: var(--dsh-rs-accent);",
            "  border-radius: var(--dsw-radius-xs);",
            "  color: var(--dsh-rs-quote-ink);",
            "  background: var(--dsh-rs-accent-wash);",
        ].join("\n")), rule(`${SCOPE} table th`, "  background: var(--dsw-alias-bg-module-platform);\n  border-bottom-color: var(--dsh-rs-accent);"), rule(`${SCOPE} [data-code-block-banner]`, "  background: var(--dsw-alias-markdown-code-block-banner);\n  border-bottom: .5px solid var(--dsh-rs-divider);"));
        // ── Structural colour (always on; neutral accent turns it grey) ─────────
        blocks.push(rule(`${SCOPE} :not(pre) > code`, "  color: var(--dsh-rs-inline-ink);\n  border: 1px solid var(--dsh-rs-inline-border);"), rule(`${SCOPE} li::marker`, "  color: var(--dsh-rs-accent);"), rule(`${SCOPE} hr`, "  background: var(--dsh-rs-divider);"), rule(`${SCOPE} table td`, "  border-bottom-color: var(--dsh-rs-divider);"), rule(`${SCOPE} [data-code-block-banner],\n${SCOPE} [data-code-block-banner] :is(span,div)`, "  color: var(--dsh-rs-banner-ink);"));
        // ── Built-in reading defaults (no scattered switches) ──────────────────
        blocks.push(rule(`${SCOPE} table tbody tr:nth-child(even)`, "  background: var(--dsh-rs-stripe);"), rule(`${SCOPE} .md-code-block`, ["  border: .5px solid var(--dsh-rs-rule);", "  border-radius: var(--dsw-radius-sm);", "  overflow: hidden;"].join("\n")));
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
            "  --dsh-scrollbar-thumb: color-mix(in srgb, var(--dsh-rs-accent) 28%, var(--dsw-alias-scrollbar-bg-l2));",
            "  --dsh-scrollbar-thumb-hover: color-mix(in srgb, var(--dsh-rs-accent) 55%, var(--dsw-alias-scrollbar-hover-l2));",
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
        // ── Workspace session left-side scroll ──────────────────────────────────
        // Replaces the collapsed overflow button under each workspace group with a
        // local left-gutter scrollbar rail (mounted by `workspace-scroll.ts` when a
        // workspace has > 8 direct sessions) and a sticky workspace header. Direct
        // session rows yield `16px` via `margin-inline-start` (plus `4px`
        // `padding-inline-start`), so `.sessionRow` starts at `+16px` and with its
        // 3px transparent border (`background-clip: padding-box`) the visible
        // hover/selected bubble starts at `+19px`, the 16px leading `.slot` sits at
        // `+23..+39px` (dot center `+31px`), and the session title starts at
        // `+45px`. The rail spans `+4..+18px`
        // (`left: calc(var(--dsh-workspace-indent, 0px) + 4px); width: 14px`), ending
        // 1px before the `+19px` visible bubble. Inside the rail, the visual bar is
        // `2..3px` wide: at rest `left: 9px; width: 2px` (absolute `+13..+15px`,
        // aligned straight down from the folder icon's left edge), widening to
        // `left: 8.5px; width: 3px` on hover/proximity/drag (absolute `+12.5..+15.5px`,
        // leaving `8.5px` left and `2.5px` right grab margin inside the 14px rail and
        // a crisp `3.5px` visual gap before the `+19px` bubble). A 44px left gutter
        // band (`+0..+44px`, `workspace-scroll.ts`) wakes the rail and channels the
        // wheel without blocking `+18..+44px` (leaving visible session bubbles,
        // leading slot and status dot clickable); `overflow-y: hidden` keeps wheel
        // events over session titles (`>= +45px`) flowing to the outer sidebar.
        const wsScope = `html[${ATTR.workspaceSessionScroll}="on"]`;
        const wsGroup = `${wsScope} [data-rs-ws-group="scrollable"]`;
        const wsRail = `${wsGroup} > .rs-ws-rail`;
        blocks.push(rule(`${wsScope} button[data-row-key^="overflow:"]:not([data-rs-ws-overflow-visible="true"])`, "  display: none !important;"), rule(wsGroup, [
            "  position: relative;",
            "  overflow-x: hidden;",
            "  overflow-y: hidden;",
        ].join("\n")), rule(`${wsGroup} > [data-rs-ws-header="true"]`, [
            "  position: sticky;",
            "  top: 0;",
            "  z-index: 3;",
            "  display: block;",
            "  background: var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-layer-1));",
        ].join("\n")), rule(`${wsGroup} > [data-row-key^="session:"],\n${wsGroup} > :not([data-rs-ws-group]):not([role="group"]) > [data-row-key^="session:"]`, [
            "  margin-inline-start: calc(var(--dsh-workspace-indent, 0px) + 16px);",
            "  padding-inline-start: 4px;",
        ].join("\n")), rule(wsRail, [
            "  position: absolute;",
            "  left: calc(var(--dsh-workspace-indent, 0px) + 4px);",
            "  width: 14px;",
            "  margin-top: 0 !important;",
            "  z-index: 2;",
            "  box-sizing: border-box;",
            "  cursor: default;",
            "  background: transparent !important;",
        ].join("\n")), rule(`${wsRail}::before`, [
            '  content: "";',
            "  position: absolute;",
            "  top: 0;",
            "  bottom: 0;",
            "  left: 9px;",
            "  width: 2px;",
            "  border-radius: 999px;",
            "  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 14%, transparent);",
            "  opacity: 0;",
            "  pointer-events: none;",
            "  transition: opacity 180ms ease, width 140ms ease, left 140ms ease, background-color 140ms ease;",
        ].join("\n")), 
        // Hovering anywhere inside the scrollable workspace early-reveals a soft
        // track, so users do not have to hunt for the invisible rail.
        rule(`${wsGroup}:hover > .rs-ws-rail::before,\n${wsGroup}:hover > .rs-ws-rail > .rs-ws-thumb`, "  opacity: 0.45;"), rule(`${wsRail}:hover::before,\n${wsRail}[data-rs-ws-proximity="true"]::before,\n${wsRail}[data-rs-ws-active="true"]::before,\n${wsRail}[data-rs-ws-dragging="true"]::before`, "  opacity: 1;"), rule(`${wsRail} > .rs-ws-thumb`, [
            "  position: absolute;",
            "  top: 0;",
            "  left: 9px;",
            "  width: 2px;",
            "  border-radius: 999px;",
            "  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 55%, transparent);",
            "  opacity: 0;",
            "  transition: opacity 180ms ease, width 140ms ease, left 140ms ease, background-color 140ms ease;",
        ].join("\n")), rule(`${wsRail}:hover > .rs-ws-thumb,\n${wsRail}[data-rs-ws-proximity="true"] > .rs-ws-thumb,\n${wsRail}[data-rs-ws-active="true"] > .rs-ws-thumb,\n${wsRail}[data-rs-ws-dragging="true"] > .rs-ws-thumb`, "  opacity: 1;"), rule(`${wsRail}:hover::before,\n${wsRail}[data-rs-ws-proximity="true"]::before,\n${wsRail}[data-rs-ws-dragging="true"]::before,\n${wsRail}:hover > .rs-ws-thumb,\n${wsRail}[data-rs-ws-proximity="true"] > .rs-ws-thumb,\n${wsRail}[data-rs-ws-dragging="true"] > .rs-ws-thumb`, [
            "  left: 8.5px;",
            "  width: 3px;",
        ].join("\n")), rule(`${wsRail}:hover > .rs-ws-thumb`, "  cursor: grab;"), rule(`${wsRail} > .rs-ws-thumb:hover`, "  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 80%, transparent);"), rule(`${wsRail}[data-rs-ws-dragging="true"]`, "  cursor: grabbing;"), rule(`${wsRail}[data-rs-ws-dragging="true"] > .rs-ws-thumb`, [
            "  cursor: grabbing;",
            "  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 80%, transparent);",
        ].join("\n")));
        // ── Left-sidebar cleanup ──────────────────────────────────────────────────
        blocks.push(rule(`html[${ATTR.hideNewSession}="on"] [data-slot="sidebar"] div:has(> [data-slot="sidebar.session.action"])`, "  display: none !important;"), rule(`[${ATTR.hiddenPanel}="true"]`, "  display: none !important;"));
        // ── Workspace groups (left sidebar) ───────────────────────────────────────
        // Grouping is purely visual: the controller only sets `data-rs-wsg-*`
        // markers and inline `order`, so this stylesheet owns the whole look. The
        // tree becomes a flex column so `order` can reorder the official group
        // sections without wrapping or reparenting a single React node.
        const wsgScope = `html[${ATTR.workspaceGroups}="on"]`;
        const wsgTree = `${wsgScope} [role="tree"][data-rs-wsg-tree="true"]`;
        const wsgHeader = `${wsgTree} > [data-rs-wsg-header]`;
        // Any workspace row inside the tree; the controller only mounts the button on
        // top-level rows, so nested child workspaces simply never match.
        const wsgRow = `${wsgTree} [data-row-key^="workspace:"]`;
        blocks.push(rule(wsgTree, [
            "  display: flex;",
            "  flex-direction: column;",
            "  min-width: 0;",
        ].join("\n")), rule(wsgHeader, [
            "  display: flex;",
            "  align-items: center;",
            "  gap: 6px;",
            "  box-sizing: border-box;",
            "  min-height: 28px;",
            "  padding: 0 8px 0 calc(var(--dsh-sidebar-row-padding, 8px) + var(--dsh-workspace-indent, 0px));",
            "  border-radius: var(--dsw-radius-md);",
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
            "  background: var(--dsw-alias-interactive-bg-hover);",
        ].join("\n")), rule(`${wsgHeader}:focus-visible`, [
            "  outline: 2px solid var(--dsw-alias-state-business-primary);",
            "  outline-offset: -2px;",
        ].join("\n")), rule(`${wsgHeader} > .${WG_CLASS.arrow}`, [
            "  flex: none;",
            "  width: 0;",
            "  height: 0;",
            "  border-top: 4px solid transparent;",
            "  border-bottom: 4px solid transparent;",
            "  border-left: 5px solid currentColor;",
            "  transform: rotate(90deg);",
            "  transition: transform .15s;",
        ].join("\n")), rule(`${wsgHeader}[aria-expanded="false"] > .${WG_CLASS.arrow}`, "  transform: rotate(0deg);"), rule(`${wsgHeader} > .${WG_CLASS.name}`, [
            "  flex: 0 1 auto;",
            "  min-width: 0;",
            "  overflow: hidden;",
            "  text-overflow: ellipsis;",
            "  white-space: nowrap;",
        ].join("\n")), rule(`${wsgHeader} > .${WG_CLASS.count}`, [
            "  flex: none;",
            "  min-width: 16px;",
            "  padding: 0 5px;",
            "  border-radius: 999px;",
            "  background: var(--dsw-alias-bg-module-platform);",
            "  color: var(--dsw-alias-label-tertiary);",
            "  font-size: 11px;",
            "  line-height: 16px;",
            "  text-align: center;",
            "  font-variant-numeric: tabular-nums;",
        ].join("\n")), rule(`${wsgHeader} > .${WG_CLASS.actions}`, [
            "  display: none;",
            "  flex: none;",
            "  align-items: center;",
            "  gap: 2px;",
            "  margin-inline-start: auto;",
        ].join("\n")), rule(`${wsgHeader}:hover > .${WG_CLASS.actions},\n${wsgHeader}:focus-within > .${WG_CLASS.actions}`, "  display: inline-flex;"), rule(`${wsgHeader} .${WG_CLASS.iconBtn}`, [
            "  appearance: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  width: 18px;",
            "  height: 18px;",
            "  padding: 0;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-xs);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  font: inherit;",
            "  font-size: 12px;",
            "  line-height: 1;",
            "  cursor: pointer;",
        ].join("\n")), rule(`${wsgHeader} .${WG_CLASS.iconBtn}:hover`, [
            "  color: var(--dsw-alias-label-primary);",
            "  background: var(--dsw-alias-bg-module-platform);",
        ].join("\n")), 
        // The assign affordance stays invisible until the workspace row is hovered
        // or focused, matching the official row actions instead of adding chrome.
        rule(`${wsgRow} > .${WG_CLASS.assign}`, [
            "  display: none;",
            "  flex: none;",
            "  align-items: center;",
            "  justify-content: center;",
            "  width: 18px;",
            "  height: 18px;",
            "  padding: 0;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-xs);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  font: inherit;",
            "  font-size: 12px;",
            "  line-height: 1;",
            "  cursor: pointer;",
        ].join("\n")), rule(`${wsgRow}:hover > .${WG_CLASS.assign},\n${wsgRow}:focus-within > .${WG_CLASS.assign}`, "  display: inline-flex;"), rule(`${wsgRow} > .${WG_CLASS.assign}:hover`, [
            "  color: var(--dsw-alias-label-primary);",
            "  background: var(--dsw-alias-bg-module-platform);",
        ].join("\n")), rule(`${wsgScope} [data-rs-wsg-member][data-rs-wsg-collapsed="true"]`, "  display: none !important;"), rule(`${wsgScope} [data-rs-wsg-popover="true"]`, [
            "  position: fixed;",
            "  z-index: 2147483000;",
            "  box-sizing: border-box;",
            "  display: flex;",
            "  flex-direction: column;",
            "  gap: 2px;",
            "  min-width: 200px;",
            "  max-width: 280px;",
            "  padding: 6px;",
            "  border: .5px solid var(--dsw-alias-border-l2);",
            "  border-radius: var(--dsw-radius-md);",
            "  background: var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-layer-1));",
            "  box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);",
            "  font-family: var(--dsw-font-family);",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  color: var(--dsw-alias-label-primary);",
        ].join("\n")), rule(`.${WG_CLASS.popoverHead}`, [
            "  padding: 4px 8px;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  font-size: 11px;",
            "  overflow: hidden;",
            "  text-overflow: ellipsis;",
            "  white-space: nowrap;",
        ].join("\n")), rule(`.${WG_CLASS.item}`, [
            "  appearance: none;",
            "  padding: 5px 8px;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-xs);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-primary);",
            "  font: inherit;",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  text-align: start;",
            "  white-space: nowrap;",
            "  overflow: hidden;",
            "  text-overflow: ellipsis;",
            "  cursor: pointer;",
        ].join("\n")), rule(`.${WG_CLASS.item}:hover`, "  background: var(--dsw-alias-interactive-bg-hover);"), rule(`.${WG_CLASS.itemOn}`, "  color: var(--dsw-alias-state-business-primary);"), rule(`.${WG_CLASS.primary}`, "  font-weight: 600;"), rule(`.${WG_CLASS.input}`, [
            "  box-sizing: border-box;",
            "  width: 100%;",
            "  padding: 4px 8px;",
            "  border: .5px solid var(--dsw-alias-border-l2);",
            "  border-radius: var(--dsw-radius-xs);",
            "  background: var(--dsw-specific-input-major, var(--dsw-alias-bg-base));",
            "  color: var(--dsw-alias-label-primary);",
            "  font: inherit;",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  outline: none;",
        ].join("\n")), rule(`.${WG_CLASS.input}:focus`, "  border-color: var(--dsw-alias-state-business-primary);"));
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
        // Inline read-only model indicator in the official input-bar position. It
        // copies the official ModelSelect's typography exactly: transparent, no
        // border, 13/20 secondary ink, no chevron and no pointer cursor.
        rule(`.${CLASS.subagentBadge}`, [
            "  display: inline-flex;",
            "  align-items: center;",
            "  box-sizing: border-box;",
            "  height: 28px;",
            "  padding: 0 8px;",
            "  max-width: 360px;",
            "  min-width: 0;",
            "  border: none;",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-secondary);",
            "  font-family: var(--dsw-font-family);",
            "  font-size: 13px;",
            "  line-height: 20px;",
            "  font-weight: 400;",
            "  cursor: default;",
        ].join("\n")), rule(`.${CLASS.subagentText}`, "  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;"), rule(`.${CLASS.subagentEffort}`, "  flex: none;\n  margin-left: 4px;\n  color: var(--dsw-alias-label-caption);"), 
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
        ].join("\n")), rule('button:has([data-rs-model-placement="menu"])', [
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
            "  border-left: 2px solid var(--dsh-rs-divider);",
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
        ].join("\n")), rule(`.${CLASS.previewBody} pre code`, "  font-family: var(--ds-font-family-code);\n  font-size: .875em;\n  background: transparent;\n  border: 0;\n  padding: 0;"), rule(`.${CLASS.previewBody} pre code .line`, "  display: block;"), rule(`.${CLASS.previewBody} .md-code-block-banner`, "  padding: 0 10px;\n  min-height: 22px;\n  font-size: 11px;\n  line-height: 22px;"), rule(`.${CLASS.previewBody} table`, "  width: 100%;\n  border-collapse: collapse;\n  margin: 10px 0 0;\n  font-size: .95em;"), rule(`.${CLASS.previewBody} :is(th,td)`, "  text-align: left;\n  padding: 5px 8px;\n  border-bottom: 1px solid var(--dsh-rs-divider);"), rule(`.${CLASS.previewBody} th`, "  background: var(--dsw-alias-bg-module-platform);\n  border-bottom-color: var(--dsh-rs-divider);\n  font-weight: 600;"));
        // Syntax-preview spans. Class-based rather than inline styles so the preview
        // markup stays declarative and the palette is defined in one place.
        const PREVIEW_TOKENS = {
            "rs-tok-keyword": "--shiki-token-keyword",
            "rs-tok-string": "--shiki-token-string",
            "rs-tok-fn": "--shiki-token-function",
            "rs-tok-comment": "--shiki-token-comment",
            "rs-tok-num": "--shiki-token-constant",
            "rs-tok-punc": "--shiki-token-punctuation",
            "rs-tok-param": "--shiki-token-parameter",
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
            "  transition: color 100ms ease;",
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
        ].join("\n")), rule(`.${SP_CLASS.iconIdle}`, "  display: inline-flex;\n  opacity: 1;\n  transition: opacity 100ms ease;"), rule(`.${SP_CLASS.chevronHover}`, "  position: absolute;\n  inset: 0;\n  margin: auto;\n  opacity: 0;\n  transition: opacity 100ms ease;"), rule(`.${SP_CLASS.toggle}:hover .${SP_CLASS.iconIdle}`, "  opacity: 0;"), rule(`.${SP_CLASS.toggle}:hover .${SP_CLASS.chevronHover}`, "  opacity: 1;"), rule(`.${SP_CLASS.title}`, [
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
        ].join("\n")), rule(`.${SP_CLASS.body}`, [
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
            "  --dsh-scrollbar-thumb: color-mix(in srgb, var(--dsh-rs-accent) 28%, var(--dsw-alias-scrollbar-bg-l2));",
            "  --dsh-scrollbar-thumb-hover: color-mix(in srgb, var(--dsh-rs-accent) 55%, var(--dsw-alias-scrollbar-hover-l2));",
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
        return blocks.join("\n\n");
    }

    // ── src/hover-models.ts ───────────────────────────────────────────────

    // ── Subagent model rows in the official HoverCard ───────────────────────────
    /** The official panel-details card carries this stable semantic attribute. */
    const HOVER_CARD_SELECTOR = "[data-session-panel-details]";
    /** Our injected row; also the attribute the cleanup/dispose path removes. */
    const HOVER_MODEL_SELECTOR = "[data-rs-hover-model]";
    /** Idempotence key recorded on the card, so our own mutation cannot loop. */
    const HOVER_KEY_ATTRIBUTE = "data-rs-hover-model-key";
    const isOwnHoverNode = (node) => Boolean(node.hasAttribute("data-rs-hover-model") || node.classList.contains("rs-hoverModel"));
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
     * marked `data-rs-hover-model`, so it can be updated and removed without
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
            row.className = "rs-hoverModel";
            row.setAttribute("data-rs-hover-model", "");
            const labelNode = document.createElement("span");
            labelNode.className = "rs-hoverModelLabel";
            labelNode.textContent = prefix;
            const valueNode = document.createElement("span");
            valueNode.className = "rs-hoverModelValue";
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
        "rs-system-prompt",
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

    // ── src/workspace-scroll.ts ───────────────────────────────────────────

    /**
     * Auto-expand collapsed workspace session groups and mount a left-gutter
     * scrollbar rail for workspaces with more than 8 direct sessions, without
     * wrapping or reparenting any React-owned DOM nodes.
     */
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
    function clampScroll(value, min, max) {
        if (value < min)
            return min;
        if (value > max)
            return max;
        return value;
    }
    function isOverflowButton(node) {
        if (!node || node.nodeType !== 1)
            return false;
        const el = node;
        if (el.tagName !== "BUTTON")
            return false;
        const rowKey = el.getAttribute?.("data-row-key");
        return typeof rowKey === "string" && rowKey.startsWith("overflow:");
    }
    function isOwnWorkspaceRail(node) {
        if (!node || node.nodeType !== 1)
            return false;
        const el = node;
        return el.getAttribute?.(WS_RAIL_ATTR) === "true" || el.getAttribute?.(WS_THUMB_ATTR) === "true";
    }
    function isWorkspaceOrSessionRow(node) {
        if (!node || node.nodeType !== 1)
            return false;
        const el = node;
        const rowKey = el.getAttribute?.("data-row-key");
        if (typeof rowKey !== "string")
            return false;
        return rowKey.startsWith("workspace:") || rowKey.startsWith("session:") || rowKey.startsWith("overflow:");
    }
    function nodeMatchesOrContainsWorkspaceTarget(node) {
        if (node.nodeType !== 1)
            return false;
        if (isOwnWorkspaceRail(node))
            return false;
        if (isWorkspaceOrSessionRow(node))
            return true;
        const el = node;
        if (typeof el.querySelector === "function") {
            return (el.querySelector(OVERFLOW_ANY_SELECTOR) !== null ||
                el.querySelector(WORKSPACE_ROW_SELECTOR) !== null ||
                el.querySelector('[data-row-key^="session:"]') !== null);
        }
        if (typeof el.querySelectorAll === "function") {
            return (el.querySelectorAll(OVERFLOW_ANY_SELECTOR).length > 0 ||
                el.querySelectorAll(WORKSPACE_ROW_SELECTOR).length > 0 ||
                el.querySelectorAll('[data-row-key^="session:"]').length > 0);
        }
        return false;
    }
    function getParentElement(node) {
        if (node.parentElement)
            return node.parentElement;
        const parent = node.parentNode;
        if (parent && parent.nodeType === 1)
            return parent;
        return null;
    }
    function getElementChildren(el) {
        if (el.children)
            return Array.from(el.children);
        return Array.from(el.childNodes ?? []).filter((node) => node.nodeType === 1);
    }
    function isDocumentBoundary(el) {
        if (!el)
            return true;
        if (typeof document !== "undefined" && (el === document.body || el === document.documentElement))
            return true;
        return el.tagName === "BODY" || el.tagName === "HTML";
    }
    function isTreeOrGroupRole(el) {
        if (!el)
            return false;
        const role = el.getAttribute?.("role");
        return role === "tree" || role === "group";
    }
    function hasClassToken(el, token) {
        return typeof el.className === "string" && el.className.includes(token);
    }
    function getDirectSessionRows(groupEl) {
        const rows = [];
        for (const child of getElementChildren(groupEl)) {
            if (child.getAttribute?.("role") === "group")
                continue;
            if (child.getAttribute?.(WS_RAIL_ATTR) === "true")
                continue;
            const key = child.getAttribute?.("data-row-key");
            if (typeof key === "string" && key.startsWith("session:")) {
                rows.push({ childEl: child, sessionEl: child });
                continue;
            }
            if (typeof child.querySelector === "function") {
                const inner = child.querySelector(SESSION_ROW_SELECTOR);
                if (inner) {
                    rows.push({ childEl: child, sessionEl: inner });
                }
            }
        }
        return rows;
    }
    function findWorkspaceGroup(workspaceRow) {
        let headerChild = workspaceRow;
        let candidate = getParentElement(workspaceRow);
        const directFallback = candidate && !isDocumentBoundary(candidate) ? { groupEl: candidate, headerChild: workspaceRow } : null;
        let sessionFallback = null;
        while (candidate && !isDocumentBoundary(candidate)) {
            if (isTreeOrGroupRole(candidate))
                break;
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
    function hasMeasuredRect(el) {
        if (typeof el.getBoundingClientRect !== "function")
            return false;
        const rect = el.getBoundingClientRect();
        return Boolean(rect && typeof rect.top === "number" && typeof rect.height === "number" && rect.height > 0);
    }
    function getRowOffsetTop(row) {
        if (typeof row.childEl.offsetTop === "number" && row.childEl.offsetTop > 0) {
            return row.childEl.offsetTop;
        }
        if (typeof row.sessionEl.offsetTop === "number" && row.sessionEl.offsetTop > 0) {
            return row.sessionEl.offsetTop;
        }
        return 0;
    }
    function parseTransformTranslateY(transform) {
        if (!transform || transform === "none")
            return 0;
        const match = /^(matrix|matrix3d)\(([^)]+)\)$/.exec(transform.trim());
        if (!match?.[1] || !match[2])
            return 0;
        const parts = match[2].split(",").map((part) => Number(part.trim()));
        const is3d = match[1] === "matrix3d";
        if (parts.length !== (is3d ? 16 : 6))
            return 0;
        const ty = parts[is3d ? 13 : 5];
        return typeof ty === "number" && Number.isFinite(ty) ? ty : 0;
    }
    function getElementTranslateY(el) {
        const getStyle = typeof getComputedStyle === "function"
            ? getComputedStyle
            : typeof window !== "undefined" && typeof window.getComputedStyle === "function"
                ? window.getComputedStyle
                : null;
        if (!getStyle)
            return 0;
        return parseTransformTranslateY(getStyle(el)?.transform);
    }
    function getRowTranslateY(row, target) {
        let ty = getElementTranslateY(target);
        if (target === row.sessionEl && row.childEl !== row.sessionEl) {
            ty += getElementTranslateY(row.childEl);
        }
        return ty;
    }
    function measureSessionLayout(groupEl, sessionRows) {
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
                        if (measuredStep > 0)
                            rowStep = measuredStep;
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
    function getGlobalPointerTarget() {
        if (typeof window !== "undefined" && typeof window.addEventListener === "function")
            return window;
        if (typeof document !== "undefined" && typeof document.addEventListener === "function")
            return document;
        return null;
    }
    function readWorkspaceIndent(groupEl) {
        const getStyle = typeof getComputedStyle === "function"
            ? getComputedStyle
            : typeof window !== "undefined" && typeof window.getComputedStyle === "function"
                ? window.getComputedStyle
                : null;
        if (!getStyle)
            return 0;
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
    function installWorkspaceSessionAutoExpand() {
        if (typeof document === "undefined" ||
            typeof MutationObserver === "undefined" ||
            !document.body ||
            typeof document.body.querySelectorAll !== "function") {
            const noop = Object.assign(() => { }, { refresh: () => { } });
            return noop;
        }
        const clickCounts = new Map();
        const managedGroups = new Map();
        let scheduled = false;
        let disposed = false;
        const createManagedGroup = (groupEl, headerChild) => {
            const rail = document.createElement("div");
            rail.setAttribute(WS_RAIL_ATTR, "true");
            rail.className = "rs-ws-rail";
            rail.setAttribute("aria-hidden", "true");
            const thumb = document.createElement("div");
            thumb.setAttribute(WS_THUMB_ATTR, "true");
            thumb.className = "rs-ws-thumb";
            rail.appendChild(thumb);
            groupEl.appendChild(rail);
            let stopActiveDrag = null;
            let activeTimer = null;
            const clearActiveTimer = () => {
                if (activeTimer !== null) {
                    clearTimeout(activeTimer);
                    activeTimer = null;
                }
            };
            const markScrollActive = () => {
                clearActiveTimer();
                rail.setAttribute(WS_ACTIVE_ATTR, "true");
                activeTimer = setTimeout(() => {
                    activeTimer = null;
                    rail.removeAttribute(WS_ACTIVE_ATTR);
                }, WS_ACTIVE_TIMEOUT_MS);
            };
            const managed = {
                groupEl,
                headerChild,
                rail,
                thumb,
                sessionsTop: WS_DEFAULT_ROW_STEP,
                visibleSessionsHeight: WS_VISIBLE_SESSION_COUNT * WS_DEFAULT_ROW_STEP,
                rowStep: WS_DEFAULT_ROW_STEP,
                sessionCount: 0,
                updateRail: () => { },
                cleanup: () => { },
            };
            const getMaxScroll = () => {
                const scrollHeight = typeof groupEl.scrollHeight === "number" ? groupEl.scrollHeight : 0;
                const clientHeight = typeof groupEl.clientHeight === "number" ? groupEl.clientHeight : 0;
                if (scrollHeight > 0 && clientHeight > 0) {
                    return Math.max(0, scrollHeight - clientHeight);
                }
                return Math.max(0, (managed.sessionCount - WS_VISIBLE_SESSION_COUNT) * managed.rowStep);
            };
            const getTrackHeight = () => Math.max(0, managed.visibleSessionsHeight - WS_RAIL_INSET * 2);
            const getThumbMetrics = (maxScroll) => {
                const trackHeight = getTrackHeight();
                const visibleHeight = Math.max(1, managed.visibleSessionsHeight);
                const thumbHeight = Math.min(trackHeight, Math.max(WS_MIN_THUMB_HEIGHT, Math.round(trackHeight * (visibleHeight / Math.max(1, visibleHeight + maxScroll)))));
                const maxThumbTravel = Math.max(0, trackHeight - thumbHeight);
                return { thumbHeight, maxThumbTravel };
            };
            const updateRail = () => {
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
            const onWheel = (event) => {
                const wheelEvent = event;
                if (typeof wheelEvent.preventDefault === "function")
                    wheelEvent.preventDefault();
                if (typeof wheelEvent.stopPropagation === "function")
                    wheelEvent.stopPropagation();
                const maxScroll = getMaxScroll();
                const currentScroll = typeof groupEl.scrollTop === "number" ? groupEl.scrollTop : 0;
                const deltaY = typeof wheelEvent.deltaY === "number" ? wheelEvent.deltaY : 0;
                groupEl.scrollTop = clampScroll(currentScroll + deltaY, 0, maxScroll);
                markScrollActive();
                updateRail();
            };
            const getLeftGutterBounds = () => {
                const groupRect = typeof groupEl.getBoundingClientRect === "function" ? groupEl.getBoundingClientRect() : null;
                const railRect = typeof rail.getBoundingClientRect === "function" ? rail.getBoundingClientRect() : null;
                if (!groupRect)
                    return null;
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
            const isInLeftGutterZone = (event) => {
                const clientX = typeof event.clientX === "number" ? event.clientX : Number.NaN;
                const clientY = typeof event.clientY === "number" ? event.clientY : Number.NaN;
                if (!Number.isFinite(clientX) || !Number.isFinite(clientY))
                    return false;
                const bounds = getLeftGutterBounds();
                if (!bounds)
                    return false;
                const dx = clientX - bounds.gutterLeft;
                if (!(dx >= 0 && dx <= WS_PROXIMITY_WIDTH))
                    return false;
                return clientY >= bounds.top && clientY <= bounds.bottom;
            };
            const clearProximity = () => {
                if (rail.getAttribute(WS_PROXIMITY_ATTR) !== null)
                    rail.removeAttribute(WS_PROXIMITY_ATTR);
            };
            const onGroupPointerMove = (event) => {
                if (!isInLeftGutterZone(event)) {
                    clearProximity();
                    return;
                }
                if (rail.getAttribute(WS_PROXIMITY_ATTR) !== "true")
                    rail.setAttribute(WS_PROXIMITY_ATTR, "true");
            };
            const onGroupPointerLeave = () => {
                clearProximity();
            };
            // A wheel inside the left-gutter band scrolls the workspace exactly like
            // the rail, while the same wheel over a session title keeps bubbling out.
            const onGroupWheel = (event) => {
                const wheelEvent = event;
                if (wheelEvent.defaultPrevented)
                    return;
                if (!isInLeftGutterZone(wheelEvent))
                    return;
                onWheel(wheelEvent);
            };
            const onPointerDown = (event) => {
                const pointerEvent = event;
                if (typeof pointerEvent.button === "number" && pointerEvent.button !== 0)
                    return;
                if (typeof pointerEvent.preventDefault === "function")
                    pointerEvent.preventDefault();
                if (typeof pointerEvent.stopPropagation === "function")
                    pointerEvent.stopPropagation();
                if (stopActiveDrag)
                    stopActiveDrag();
                const maxScroll = getMaxScroll();
                const { thumbHeight, maxThumbTravel } = getThumbMetrics(maxScroll);
                const clientY = typeof pointerEvent.clientY === "number" ? pointerEvent.clientY : 0;
                if (pointerEvent.target !== thumb && maxScroll > 0) {
                    const rect = typeof rail.getBoundingClientRect === "function"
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
                const onPointerMove = (moveEvent) => {
                    const move = moveEvent;
                    const moveY = typeof move.clientY === "number" ? move.clientY : startY;
                    const currentMaxScroll = getMaxScroll();
                    const { maxThumbTravel: currentMaxTravel } = getThumbMetrics(currentMaxScroll);
                    const deltaY = moveY - startY;
                    const scrollDelta = currentMaxTravel > 0 ? (deltaY / currentMaxTravel) * currentMaxScroll : 0;
                    groupEl.scrollTop = clampScroll(startScrollTop + scrollDelta, 0, currentMaxScroll);
                    updateRail();
                };
                const stopDrag = () => {
                    rail.removeAttribute(WS_DRAGGING_ATTR);
                    if (globalTarget) {
                        globalTarget.removeEventListener("pointermove", onPointerMove);
                        globalTarget.removeEventListener("pointerup", stopDrag);
                        globalTarget.removeEventListener("pointercancel", stopDrag);
                    }
                    if (stopActiveDrag === stopDrag)
                        stopActiveDrag = null;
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
                if (stopActiveDrag)
                    stopActiveDrag();
                if (typeof rail.removeEventListener === "function") {
                    rail.removeEventListener("wheel", onWheel);
                    rail.removeEventListener("pointerdown", onPointerDown);
                }
                if (typeof groupEl.removeEventListener === "function") {
                    groupEl.removeEventListener("pointermove", onGroupPointerMove);
                    groupEl.removeEventListener("pointerleave", onGroupPointerLeave);
                    groupEl.removeEventListener("wheel", onGroupWheel);
                }
                if (typeof rail.remove === "function")
                    rail.remove();
                else
                    rail.parentNode?.removeChild(rail);
            };
            return managed;
        };
        const teardownGroup = (groupEl) => {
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
            if (groupEl.style)
                groupEl.style.maxHeight = "";
            if (typeof groupEl.scrollTop === "number")
                groupEl.scrollTop = 0;
        };
        const expandAll = () => {
            if (disposed || !document.body || typeof document.body.querySelectorAll !== "function")
                return;
            const buttons = Array.from(document.body.querySelectorAll(OVERFLOW_ANY_SELECTOR));
            const activeKeys = new Set();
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
                if (typeof button.click === "function")
                    button.click();
            }
            for (const key of Array.from(clickCounts.keys())) {
                if (!activeKeys.has(key))
                    clickCounts.delete(key);
            }
        };
        const syncGroups = () => {
            if (disposed || !document.body || typeof document.body.querySelectorAll !== "function")
                return;
            const workspaceRows = Array.from(document.body.querySelectorAll(WORKSPACE_ROW_SELECTOR));
            const activeGroups = new Set();
            const seenGroups = new Set();
            for (const workspaceRow of workspaceRows) {
                const match = findWorkspaceGroup(workspaceRow);
                if (!match)
                    continue;
                const { groupEl, headerChild } = match;
                if (seenGroups.has(groupEl))
                    continue;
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
                }
                else {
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
        const syncAll = () => {
            expandAll();
            syncGroups();
        };
        const shouldSchedule = (records) => {
            if (!Array.isArray(records) || records.length === 0)
                return true;
            let bodyHasCollapsed = null;
            const hasCollapsed = () => {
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
                    if (isOverflowButton(mutation.target))
                        return true;
                    continue;
                }
                if (mutation.type === "childList") {
                    const added = Array.from(mutation.addedNodes ?? []);
                    const removed = Array.from(mutation.removedNodes ?? []);
                    const onlyOwnRail = (added.length > 0 || removed.length > 0) &&
                        added.every((node) => isOwnWorkspaceRail(node)) &&
                        removed.every((node) => isOwnWorkspaceRail(node));
                    if (onlyOwnRail)
                        continue;
                    if (hasCollapsed())
                        return true;
                    for (const node of added) {
                        if (nodeMatchesOrContainsWorkspaceTarget(node))
                            return true;
                    }
                    for (const node of removed) {
                        if (nodeMatchesOrContainsWorkspaceTarget(node))
                            return true;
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
        const scheduleSync = () => {
            if (disposed || scheduled)
                return;
            scheduled = true;
            queueMicrotask(() => {
                scheduled = false;
                if (disposed)
                    return;
                syncAll();
            });
        };
        syncAll();
        const observer = new MutationObserver((records) => {
            if (shouldSchedule(records))
                scheduleSync();
        });
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["aria-expanded"],
        });
        const dispose = Object.assign(() => {
            disposed = true;
            scheduled = false;
            observer.disconnect();
            clickCounts.clear();
            for (const groupEl of Array.from(managedGroups.keys())) {
                teardownGroup(groupEl);
            }
            const buttons = Array.from(document.querySelectorAll(OVERFLOW_ANY_SELECTOR));
            for (const button of buttons) {
                if (button.getAttribute?.(WS_OVERFLOW_VISIBLE_ATTR) !== null) {
                    button.removeAttribute?.(WS_OVERFLOW_VISIBLE_ATTR);
                }
            }
        }, { refresh: syncAll });
        return dispose;
    }

    // ── src/workspace-groups.ts ───────────────────────────────────────────

    /**
     * Left-sidebar workspace groups.
     *
     * The official sidebar renders every workspace as a `.groupSection` div that is
     * a direct child of one `[role="tree"]` element (flat lists and the search tree
     * have different shapes and are therefore left alone). This controller groups
     * those top-level workspace sections **visually** with CSS Flex `order`:
     *
     *   - the tree gets `data-rs-wsg-tree="true"` (and `display: flex` in the
     *     stylesheet), every non-empty group gets a plugin-owned header row
     *     `[data-rs-wsg-header="<groupId>"]` at `order = i * 2`, and its workspace
     *     sections get `data-rs-wsg-member="<groupId>"` at `order = i * 2 + 1`;
     *   - ungrouped workspaces keep their original relative order at
     *     `order = 10000`, without a header.
     *
     * Nothing is wrapped or reparented: the only inserted nodes are the controller's
     * own header rows, one assign button per workspace row and one floating popover
     * appended to `document.body`. `dispose()` (or switching the feature off)
     * removes every node, every `data-rs-wsg-*` attribute and every inline
     * `style.order`, so the official markup is byte-identical again.
     */
    const TREE_SELECTOR = '[role="tree"]';
    const WORKSPACE_ROW_PREFIX = "workspace:";
    const TREE_ATTR = "data-rs-wsg-tree";
    const HEADER_ATTR = "data-rs-wsg-header";
    const MEMBER_ATTR = "data-rs-wsg-member";
    const COLLAPSED_ATTR = "data-rs-wsg-collapsed";
    const ASSIGN_ATTR = "data-rs-wsg-assign-btn";
    const POPOVER_ATTR = "data-rs-wsg-popover";
    const ACTION_ATTR = "data-rs-wsg-action";
    const PICK_ATTR = "data-rs-wsg-pick";
    const NEW_INPUT_ATTR = "data-rs-wsg-new-input";
    const RENAME_INPUT_ATTR = "data-rs-wsg-rename-input";
    const STORAGE_KEY = "dsh-ui-mod:workspace-groups-collapsed:v1";
    /** Sorts below every group so ungrouped workspaces stay last, in tree order. */
    const UNGROUPED_ORDER = 10000;
    const POPOVER_WIDTH = 220;
    const POPOVER_HEIGHT = 240;
    const MAX_TITLE_LENGTH = 48;
    /** Element children without depending on a live `HTMLCollection`. */
    function childElements(el) {
        if (el.children)
            return Array.from(el.children);
        return Array.from(el.childNodes ?? []).filter((node) => node.nodeType === 1);
    }
    function readRowKey(el) {
        const value = el.getAttribute?.("data-row-key");
        return typeof value === "string" ? value : null;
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
    function isTextInput(target) {
        const tag = target.tagName;
        return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable === true;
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
                groups.push({ id: record.id, name: record.name, workspaces });
            }
            return groups;
        }
        catch {
            return [];
        }
    }
    function serializeGroups(groups) {
        return groups.length === 0 ? "" : JSON.stringify(groups);
    }
    /**
     * Observe `[role="tree"]` containers, apply the Flex-`order` grouping, and mount
     * the assign button, the group headers and the single floating popover.
     */
    function installWorkspaceGroups(options) {
        if (typeof document === "undefined" ||
            typeof MutationObserver === "undefined" ||
            !document.body ||
            typeof document.body.querySelectorAll !== "function" ||
            typeof document.body.addEventListener !== "function") {
            return Object.assign(() => { }, { refresh: () => { } });
        }
        const body = document.body;
        let disposed = false;
        let scheduled = false;
        let collapsed = readCollapsed();
        let layoutChanged = false;
        const headersByTree = new Map();
        const headerContentKey = new WeakMap();
        const assignByRow = new Map();
        const segmentEls = new Set();
        const orderEls = new Set();
        const treeEls = new Set();
        let popover = null;
        let popoverKey = null;
        let popoverMode = "list";
        let popoverTitle = "";
        let popoverInput = null;
        let renameInput = null;
        let renamingId = null;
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
        const assignWorkspace = (groupId, workspaceKey) => {
            const groups = readGroups(options.getData);
            const next = [];
            for (const group of groups) {
                if (group.id === groupId) {
                    if (!group.workspaces.includes(workspaceKey)) {
                        next.push({ id: group.id, name: group.name, workspaces: [...group.workspaces, workspaceKey] });
                    }
                    else {
                        next.push(group);
                    }
                    continue;
                }
                const remains = group.workspaces.filter((key) => key !== workspaceKey);
                if (remains.length > 0)
                    next.push({ id: group.id, name: group.name, workspaces: remains });
            }
            commitGroups(next);
        };
        const unassignWorkspace = (workspaceKey) => {
            const groups = readGroups(options.getData);
            const next = [];
            for (const group of groups) {
                const remains = group.workspaces.filter((key) => key !== workspaceKey);
                if (remains.length === 0)
                    continue;
                next.push({ id: group.id, name: group.name, workspaces: remains });
            }
            commitGroups(next);
        };
        const createGroup = (name, workspaceKey) => {
            const groups = readGroups(options.getData);
            const base = `g${Date.now().toString(36)}`;
            let id = base;
            let counter = 1;
            while (groups.some((group) => group.id === id)) {
                id = `${base}-${counter}`;
                counter += 1;
            }
            const trimmed = name.trim();
            const next = [
                ...groups.map((group) => ({
                    id: group.id,
                    name: group.name,
                    workspaces: group.workspaces.filter((key) => key !== workspaceKey),
                })),
                { id, name: trimmed === "" ? label("workspaceGroups.untitled") : trimmed, workspaces: [workspaceKey] },
            ].filter((group) => group.workspaces.length > 0);
            commitGroups(next);
        };
        const renameGroup = (groupId, name) => {
            const trimmed = name.trim();
            if (trimmed === "")
                return;
            const groups = readGroups(options.getData);
            commitGroups(groups.map((group) => (group.id === groupId ? { ...group, name: trimmed } : group)));
        };
        const removeGroup = (groupId) => {
            const groups = readGroups(options.getData);
            commitGroups(groups.filter((group) => group.id !== groupId));
        };
        const toggleGroup = (groupId) => {
            const next = new Set(collapsed);
            if (next.has(groupId))
                next.delete(groupId);
            else
                next.add(groupId);
            collapsed = next;
            writeCollapsed(next);
            layoutChanged = true;
            syncAll();
        };
        // ── Tree discovery ────────────────────────────────────────────────────────
        /** Find the top-level workspace row of a tree segment, skipping nested groups. */
        const findWorkspaceRow = (segment) => {
            const own = readRowKey(segment);
            if (own !== null && own.startsWith(WORKSPACE_ROW_PREFIX))
                return segment;
            const queue = [segment];
            while (queue.length > 0) {
                const current = queue.shift();
                if (!current)
                    break;
                for (const child of childElements(current)) {
                    if (child.getAttribute?.("role") === "group")
                        continue;
                    if (child.hasAttribute?.(HEADER_ATTR))
                        continue;
                    const key = readRowKey(child);
                    if (key === null) {
                        queue.push(child);
                        continue;
                    }
                    if (key.startsWith(WORKSPACE_ROW_PREFIX))
                        return child;
                }
            }
            return null;
        };
        const collectSegments = (tree) => {
            const segments = [];
            for (const child of childElements(tree)) {
                if (child.hasAttribute?.(HEADER_ATTR))
                    continue;
                const el = child;
                const row = findWorkspaceRow(el);
                if (!row)
                    continue;
                const key = readRowKey(row)?.slice(WORKSPACE_ROW_PREFIX.length) ?? "";
                if (key === "")
                    continue;
                segments.push({ el, key, row });
            }
            return segments;
        };
        // ── Assign buttons ────────────────────────────────────────────────────────
        const ensureAssignButton = (row) => {
            const existing = assignByRow.get(row);
            if (existing && existing.parentNode === row)
                return;
            if (existing)
                removeNode(existing);
            const button = createElement("button");
            button.setAttribute("type", "button");
            button.setAttribute(ASSIGN_ATTR, readRowKey(row)?.slice(WORKSPACE_ROW_PREFIX.length) ?? "");
            button.setAttribute("aria-label", label("workspaceGroups.assign"));
            button.setAttribute("title", label("workspaceGroups.assign"));
            button.className = WG_CLASS.assign;
            button.textContent = "+";
            row.appendChild(button);
            assignByRow.set(row, button);
            layoutChanged = true;
        };
        // ── Headers ───────────────────────────────────────────────────────────────
        const renderHeader = (header, group, count, isCollapsed) => {
            const renaming = renamingId === group.id;
            // While renaming, keep the live input (value, selection, focus) untouched.
            if (renaming && renameInput && renameInput.parentNode === header)
                return renameInput;
            const contentKey = `${group.name}|${count}|${isCollapsed ? 1 : 0}|${renaming ? 1 : 0}`;
            if (headerContentKey.get(header) === contentKey)
                return null;
            headerContentKey.set(header, contentKey);
            header.setAttribute("role", "button");
            header.setAttribute("tabindex", "0");
            header.setAttribute("aria-expanded", isCollapsed ? "false" : "true");
            header.setAttribute("aria-label", group.name);
            if (isCollapsed)
                header.setAttribute(COLLAPSED_ATTR, "true");
            else
                header.removeAttribute(COLLAPSED_ATTR);
            clearChildren(header);
            const arrow = createElement("span");
            arrow.className = WG_CLASS.arrow;
            arrow.setAttribute("aria-hidden", "true");
            header.appendChild(arrow);
            if (renaming) {
                const input = createElement("input");
                input.setAttribute(RENAME_INPUT_ATTR, "true");
                input.setAttribute("type", "text");
                input.setAttribute("value", group.name);
                input.value = group.name;
                input.className = WG_CLASS.input;
                header.appendChild(input);
                const cancel = createElement("button");
                cancel.setAttribute("type", "button");
                cancel.setAttribute(ACTION_ATTR, "rename-cancel");
                cancel.className = WG_CLASS.iconBtn;
                cancel.setAttribute("aria-label", label("workspaceGroups.cancel"));
                cancel.textContent = "×";
                header.appendChild(cancel);
                renameInput = input;
                return input;
            }
            const name = createElement("span");
            name.className = WG_CLASS.name;
            name.textContent = group.name;
            header.appendChild(name);
            const badge = createElement("span");
            badge.className = WG_CLASS.count;
            badge.setAttribute("data-rs-wsg-count", "true");
            badge.textContent = String(count);
            header.appendChild(badge);
            const actions = createElement("span");
            actions.className = WG_CLASS.actions;
            const rename = createElement("button");
            rename.setAttribute("type", "button");
            rename.setAttribute(ACTION_ATTR, "rename");
            rename.className = WG_CLASS.iconBtn;
            rename.setAttribute("aria-label", label("workspaceGroups.rename"));
            rename.setAttribute("title", label("workspaceGroups.rename"));
            rename.textContent = "✎";
            const remove = createElement("button");
            remove.setAttribute("type", "button");
            remove.setAttribute(ACTION_ATTR, "delete");
            remove.className = WG_CLASS.iconBtn;
            remove.setAttribute("aria-label", label("workspaceGroups.delete"));
            remove.setAttribute("title", label("workspaceGroups.delete"));
            remove.textContent = "×";
            actions.appendChild(rename);
            actions.appendChild(remove);
            header.appendChild(actions);
            return null;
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
        // ── Popover ───────────────────────────────────────────────────────────────
        const closePopover = () => {
            if (popover)
                removeNode(popover);
            popover = null;
            popoverKey = null;
            popoverMode = "list";
            popoverInput = null;
            popoverTitle = "";
        };
        const popoverItem = (text, attrs, className) => {
            const button = createElement("button");
            button.setAttribute("type", "button");
            button.className = className;
            for (const [name, value] of Object.entries(attrs))
                button.setAttribute(name, value);
            button.textContent = text;
            return button;
        };
        const renderPopover = () => {
            if (!popover || popoverKey === null)
                return;
            const workspaceKey = popoverKey;
            clearChildren(popover);
            popoverInput = null;
            const head = createElement("div");
            head.className = WG_CLASS.popoverHead;
            head.textContent = popoverTitle === "" ? workspaceKey : popoverTitle;
            popover.appendChild(head);
            if (popoverMode === "create") {
                const input = createElement("input");
                input.setAttribute(NEW_INPUT_ATTR, "true");
                input.setAttribute("type", "text");
                input.setAttribute("placeholder", label("workspaceGroups.newPlaceholder"));
                input.className = WG_CLASS.input;
                popover.appendChild(input);
                popoverInput = input;
                popover.appendChild(popoverItem(label("workspaceGroups.create"), { [ACTION_ATTR]: "create" }, `${WG_CLASS.item} ${WG_CLASS.primary}`));
                popover.appendChild(popoverItem(label("workspaceGroups.cancel"), { [ACTION_ATTR]: "cancel" }, WG_CLASS.item));
                return;
            }
            const groups = readGroups(options.getData);
            const current = groups.find((group) => group.workspaces.includes(workspaceKey));
            for (const group of groups) {
                const picked = current?.id === group.id;
                popover.appendChild(popoverItem(`${picked ? "✓ " : ""}${group.name}`, { [ACTION_ATTR]: "assign", [PICK_ATTR]: group.id }, picked ? `${WG_CLASS.item} ${WG_CLASS.itemOn}` : WG_CLASS.item));
            }
            if (current) {
                popover.appendChild(popoverItem(label("workspaceGroups.remove"), { [ACTION_ATTR]: "remove" }, WG_CLASS.item));
            }
            popover.appendChild(popoverItem(label("workspaceGroups.new"), { [ACTION_ATTR]: "new" }, WG_CLASS.item));
        };
        const openPopover = (workspaceKey, event) => {
            closePopover();
            const point = event;
            const x = typeof point.clientX === "number" ? point.clientX : 0;
            const y = typeof point.clientY === "number" ? point.clientY : 0;
            popover = createElement("div");
            popover.setAttribute(POPOVER_ATTR, "true");
            popover.setAttribute("role", "menu");
            popover.className = WG_CLASS.popover;
            popover.style.position = "fixed";
            const viewportWidth = typeof window !== "undefined" && typeof window.innerWidth === "number" ? window.innerWidth : 0;
            const viewportHeight = typeof window !== "undefined" && typeof window.innerHeight === "number" ? window.innerHeight : 0;
            const left = viewportWidth > 0 ? Math.max(4, Math.min(x, viewportWidth - POPOVER_WIDTH - 8)) : x;
            const top = viewportHeight > 0 ? Math.max(4, Math.min(y + 18, viewportHeight - POPOVER_HEIGHT)) : y + 18;
            popover.style.left = `${left}px`;
            popover.style.top = `${top}px`;
            popoverTitle = "";
            const row = findRowByKey(workspaceKey);
            if (row) {
                const title = (row.textContent ?? "").trim();
                if (title !== "")
                    popoverTitle = title.slice(0, MAX_TITLE_LENGTH);
            }
            popoverKey = workspaceKey;
            popoverMode = "list";
            renderPopover();
            body.appendChild(popover);
        };
        const findRowByKey = (workspaceKey) => {
            const key = `${WORKSPACE_ROW_PREFIX}${workspaceKey}`;
            for (const row of assignByRow.keys()) {
                if (readRowKey(row) === key)
                    return row;
            }
            return null;
        };
        const startCreateMode = () => {
            if (!popover)
                return;
            popoverMode = "create";
            renderPopover();
            const input = popoverInput;
            if (input && typeof input.focus === "function") {
                input.focus();
                input.select?.();
            }
        };
        const startRename = (groupId) => {
            renameInput = null;
            renamingId = groupId;
            for (const map of headersByTree.values()) {
                const header = map.get(groupId);
                if (!header)
                    continue;
                const group = readGroups(options.getData).find((item) => item.id === groupId);
                if (!group)
                    continue;
                const input = renderHeader(header, group, group.workspaces.length, collapsed.has(groupId));
                if (input && typeof input.focus === "function") {
                    input.focus();
                    input.select?.();
                }
                break;
            }
        };
        const commitRename = (groupId) => {
            const input = renameInput;
            renamingId = null;
            renameInput = null;
            if (!input)
                return;
            const value = typeof input.value === "string" ? input.value : (input.textContent ?? "");
            renameGroup(groupId, value);
            syncAll();
        };
        const cancelRename = () => {
            renamingId = null;
            renameInput = null;
            syncAll();
        };
        const handlePopoverAction = (target) => {
            if (popoverKey === null)
                return;
            const workspaceKey = popoverKey;
            const action = target.getAttribute(ACTION_ATTR);
            if (action === "assign") {
                const groupId = target.getAttribute(PICK_ATTR);
                if (groupId)
                    assignWorkspace(groupId, workspaceKey);
                closePopover();
                return;
            }
            if (action === "remove") {
                unassignWorkspace(workspaceKey);
                closePopover();
                return;
            }
            if (action === "new") {
                startCreateMode();
                return;
            }
            if (action === "cancel") {
                popoverMode = "list";
                renderPopover();
                return;
            }
            if (action === "create") {
                const input = popoverInput;
                const value = input && typeof input.value === "string" ? input.value : "";
                createGroup(value, workspaceKey);
                closePopover();
            }
        };
        const handleHeaderClick = (header, target) => {
            const groupId = header.getAttribute(HEADER_ATTR);
            if (!groupId)
                return;
            const actionHolder = closestAttr(target, ACTION_ATTR);
            const action = actionHolder?.getAttribute(ACTION_ATTR) ?? null;
            if (action === "rename") {
                startRename(groupId);
                return;
            }
            if (action === "delete") {
                removeGroup(groupId);
                return;
            }
            if (action === "rename-cancel") {
                cancelRename();
                return;
            }
            toggleGroup(groupId);
        };
        // ── Event handling ────────────────────────────────────────────────────────
        const onClick = (event) => {
            if (disposed)
                return;
            const target = event.target;
            if (!target || target.nodeType !== 1) {
                closePopover();
                return;
            }
            const element = target;
            if (popover && isInside(element, popover)) {
                event.preventDefault?.();
                event.stopPropagation?.();
                const actionHolder = closestAttr(element, ACTION_ATTR);
                if (actionHolder)
                    handlePopoverAction(actionHolder);
                return;
            }
            const assign = closestAttr(element, ASSIGN_ATTR);
            if (assign) {
                event.preventDefault?.();
                event.stopPropagation?.();
                const workspaceKey = assign.getAttribute(ASSIGN_ATTR) ?? "";
                if (workspaceKey !== "")
                    openPopover(workspaceKey, event);
                return;
            }
            const header = closestAttr(element, HEADER_ATTR);
            if (header) {
                event.preventDefault?.();
                event.stopPropagation?.();
                closePopover();
                handleHeaderClick(header, element);
                return;
            }
            closePopover();
        };
        const onKeyDown = (event) => {
            if (disposed)
                return;
            const key = event.key;
            const target = event.target;
            if (key === "Escape") {
                if (popover) {
                    event.preventDefault?.();
                    event.stopPropagation?.();
                    closePopover();
                    return;
                }
                if (renamingId !== null) {
                    event.preventDefault?.();
                    event.stopPropagation?.();
                    cancelRename();
                }
                return;
            }
            if (!target || target.nodeType !== 1)
                return;
            if (key === "Enter") {
                if (popover && popoverMode === "create") {
                    event.preventDefault?.();
                    event.stopPropagation?.();
                    const input = popoverInput;
                    const value = input && typeof input.value === "string" ? input.value : "";
                    if (popoverKey !== null)
                        createGroup(value, popoverKey);
                    closePopover();
                    return;
                }
                if (renamingId !== null && renameInput && isInside(target, renameInput)) {
                    event.preventDefault?.();
                    event.stopPropagation?.();
                    commitRename(renamingId);
                    return;
                }
            }
            const element = target;
            if (isTextInput(element) || renamingId !== null)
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
                toggleGroup(groupId);
        };
        const onRenameBlur = () => {
            if (renamingId === null)
                return;
            // Commit on blur so a click elsewhere never leaves the header half-edited.
            commitRename(renamingId);
        };
        const attachRenameBlur = (input) => {
            if (!input)
                return;
            input.addEventListener("blur", onRenameBlur);
        };
        // ── Applying the grouping ─────────────────────────────────────────────────
        const applyTree = (tree, segments, groups) => {
            treeEls.add(tree);
            if (tree.getAttribute(TREE_ATTR) !== "true") {
                tree.setAttribute(TREE_ATTR, "true");
                layoutChanged = true;
            }
            const segmentByKey = new Map();
            for (const segment of segments) {
                if (!segmentByKey.has(segment.key))
                    segmentByKey.set(segment.key, segment);
            }
            const claimed = new Set();
            const active = [];
            for (const group of groups) {
                const members = [];
                for (const key of group.workspaces) {
                    const segment = segmentByKey.get(key);
                    if (!segment || claimed.has(segment))
                        continue;
                    claimed.add(segment);
                    members.push(segment);
                }
                if (members.length > 0)
                    active.push({ group, members });
            }
            const liveGroupIds = new Set();
            for (let index = 0; index < active.length; index += 1) {
                const entry = active[index];
                if (!entry)
                    continue;
                const { group, members } = entry;
                liveGroupIds.add(group.id);
                const isCollapsed = collapsed.has(group.id);
                const header = ensureHeader(tree, group.id);
                if (setOrder(header, index * 2))
                    layoutChanged = true;
                for (const member of members) {
                    segmentEls.add(member.el);
                    if (member.el.getAttribute(MEMBER_ATTR) !== group.id) {
                        member.el.setAttribute(MEMBER_ATTR, group.id);
                        layoutChanged = true;
                    }
                    if (isCollapsed) {
                        if (member.el.getAttribute(COLLAPSED_ATTR) !== "true") {
                            member.el.setAttribute(COLLAPSED_ATTR, "true");
                            layoutChanged = true;
                        }
                    }
                    else if (member.el.hasAttribute(COLLAPSED_ATTR)) {
                        member.el.removeAttribute(COLLAPSED_ATTR);
                        layoutChanged = true;
                    }
                    if (setOrder(member.el, index * 2 + 1))
                        layoutChanged = true;
                    orderEls.add(member.el);
                    ensureAssignButton(member.row);
                }
                const input = renderHeader(header, group, members.length, isCollapsed);
                attachRenameBlur(input);
            }
            const map = headersByTree.get(tree);
            if (map) {
                for (const [groupId, header] of Array.from(map.entries())) {
                    if (liveGroupIds.has(groupId))
                        continue;
                    removeNode(header);
                    headerContentKey.delete(header);
                    map.delete(groupId);
                    layoutChanged = true;
                }
            }
            for (const segment of segments) {
                if (!claimed.has(segment)) {
                    segmentEls.add(segment.el);
                    if (segment.el.hasAttribute(MEMBER_ATTR)) {
                        segment.el.removeAttribute(MEMBER_ATTR);
                        layoutChanged = true;
                    }
                    if (segment.el.hasAttribute(COLLAPSED_ATTR)) {
                        segment.el.removeAttribute(COLLAPSED_ATTR);
                        layoutChanged = true;
                    }
                    // Ungrouped sections keep their original relative order, below every group.
                    if (setOrder(segment.el, UNGROUPED_ORDER))
                        layoutChanged = true;
                    orderEls.add(segment.el);
                    ensureAssignButton(segment.row);
                }
            }
            for (const child of childElements(tree)) {
                if (child.hasAttribute?.(HEADER_ATTR))
                    continue;
                if (segments.some((segment) => segment.el === child))
                    continue;
                // Non-segment children (empty state, drop indicators) stay at the bottom.
                if (setOrder(child, UNGROUPED_ORDER))
                    layoutChanged = true;
                orderEls.add(child);
            }
        };
        const syncAll = () => {
            if (disposed)
                return;
            layoutChanged = false;
            const trees = typeof document.querySelectorAll === "function"
                ? Array.from(document.querySelectorAll(TREE_SELECTOR))
                : [];
            const groups = readGroups(options.getData);
            const liveTrees = new Set();
            for (const tree of trees) {
                if (!tree || tree.nodeType !== 1)
                    continue;
                const segments = collectSegments(tree);
                if (segments.length === 0) {
                    teardownTree(tree);
                    continue;
                }
                liveTrees.add(tree);
                applyTree(tree, segments, groups);
            }
            for (const tree of Array.from(headersByTree.keys())) {
                if (!liveTrees.has(tree))
                    teardownTree(tree);
            }
            for (const tree of Array.from(treeEls)) {
                if (!liveTrees.has(tree))
                    teardownTree(tree);
            }
            // Drop buttons whose workspace row is gone (React re-rendered or was removed).
            for (const [row, button] of Array.from(assignByRow.entries())) {
                let reachable = false;
                for (const tree of liveTrees) {
                    if (isInside(row, tree)) {
                        reachable = true;
                        break;
                    }
                }
                if (reachable)
                    continue;
                removeNode(button);
                assignByRow.delete(row);
            }
            if (popoverKey !== null && !findRowByKey(popoverKey))
                closePopover();
            if (layoutChanged)
                options.onLayoutChange?.();
        };
        const teardownTree = (tree) => {
            const map = headersByTree.get(tree);
            if (map) {
                for (const header of map.values()) {
                    removeNode(header);
                    headerContentKey.delete(header);
                }
                headersByTree.delete(tree);
            }
            for (const [row, button] of Array.from(assignByRow.entries())) {
                if (!isInside(row, tree))
                    continue;
                removeNode(button);
                assignByRow.delete(row);
            }
            for (const el of Array.from(segmentEls)) {
                if (!isInside(el, tree))
                    continue;
                el.removeAttribute?.(MEMBER_ATTR);
                el.removeAttribute?.(COLLAPSED_ATTR);
                segmentEls.delete(el);
            }
            for (const el of Array.from(orderEls)) {
                if (!isInside(el, tree))
                    continue;
                clearOrder(el);
                orderEls.delete(el);
            }
            tree.removeAttribute?.(TREE_ATTR);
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
                el.hasAttribute?.(POPOVER_ATTR) ||
                el.hasAttribute?.(ASSIGN_ATTR) ||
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
        body.addEventListener("keydown", onKeyDown, true);
        const observer = new MutationObserver(onMutations);
        observer.observe(body, { childList: true, subtree: true });
        syncAll();
        const dispose = Object.assign(() => {
            if (disposed)
                return;
            disposed = true;
            scheduled = false;
            observer.disconnect();
            body.removeEventListener?.("click", onClick, true);
            body.removeEventListener?.("keydown", onKeyDown, true);
            closePopover();
            for (const map of headersByTree.values()) {
                for (const header of map.values())
                    removeNode(header);
            }
            headersByTree.clear();
            for (const button of assignByRow.values())
                removeNode(button);
            assignByRow.clear();
            for (const el of segmentEls) {
                el.removeAttribute?.(MEMBER_ATTR);
                el.removeAttribute?.(COLLAPSED_ATTR);
            }
            segmentEls.clear();
            for (const el of orderEls)
                clearOrder(el);
            orderEls.clear();
            for (const tree of treeEls)
                tree.removeAttribute?.(TREE_ATTR);
            treeEls.clear();
            renameInput = null;
            renamingId = null;
            popoverInput = null;
        }, {
            refresh: () => {
                if (!disposed)
                    syncAll();
            },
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
     * item is hidden) with `data-rs-hidden-panel="true"`, without wrapping or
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
            const descId = `rs-${labelKey}-desc`;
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
            const descId = `rs-${labelKey}-desc`;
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
            const descId = `rs-${labelKey}-desc`;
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
                    "data-rs-panel-id": item.id,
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
         * Read-only `provider/model` badge for subagent sessions.
         *
         * DSH hides the model picker inside a subagent because the choice belongs to
         * the parent; without this badge the user cannot see which model the child is
         * actually running. The badge is a plain non-interactive `<span>`: it reads
         * the projection, renders nothing when the route is unknown, and never sends
         * an RPC or offers a click target.
         */
        function SubagentModelBadge({ t, getEnabled, subscribeEnabled, useSession, useProjection, }) {
            // Hooks must run unconditionally; the early returns happen after them.
            const enabled = useSubagentModelEnabled(getEnabled, subscribeEnabled);
            const subagent = useSession((state) => state.subagent);
            const selection = useProjection("modelSelection");
            if (!enabled || subagent === null || subagent === undefined)
                return null;
            const route = resolveModelRoute(selection);
            if (route === null)
                return null;
            const fullText = route.text;
            // Sits in the official model selector's place and inherits its typography:
            // provider/model in secondary ink, optional effort in caption ink, no
            // border, no chevron, no click target.
            return h("span", {
                className: CLASS.subagentBadge,
                "data-rs-subagent-model": "",
                title: fullText,
                "aria-label": t("subagentModel.aria").replace("{model}", fullText),
            }, h("span", { className: CLASS.subagentText }, `${route.provider}/${route.model}`), route.effort === "" ? null : h("span", { className: CLASS.subagentEffort }, route.effort));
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
                    "data-rs-model-placement": "trigger",
                    "data-rs-model-provider": providerId || providerName,
                    title: `${providerName} / ${modelName}`,
                }, badgeEl, h("span", { className: CLASS.modelProvider }, providerName), h("span", { className: CLASS.modelSep, "aria-hidden": "true" }, "/"), h("span", { className: CLASS.modelName }, modelName));
            }
            if (placement === "menu" && providerName !== "") {
                return h("span", {
                    className: CLASS.modelMenu,
                    "data-rs-model-placement": "menu",
                    "data-rs-model-provider": providerId || providerName,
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
            return h("div", { className: CLASS.preview, "aria-hidden": "true" }, h("div", { className: CLASS.previewLabel }, t("preview.label")), h("div", { className: CLASS.previewBody }, h("h3", null, t("preview.heading")), h("p", null, t("preview.before"), h("strong", null, t("preview.strong")), t("preview.after")), h("p", null, h("span", { className: CLASS.previewLink }, t("preview.link")), " ", h("code", null, t("preview.code"))), h("blockquote", null, t("preview.quote")), h("div", { className: "md-code-block" }, h("div", { className: "md-code-block-banner", "data-code-block-banner": "" }, h("span", null, "ts")), h("pre", null, h("code", null, h("span", { className: "line" }, h("span", { className: "rs-tok-comment" }, "// colours come from the token layer")), h("span", { className: "line" }, h("span", { className: "rs-tok-keyword" }, "const"), " surface = ", h("span", { className: "rs-tok-string" }, '"mist"'), h("span", { className: "rs-tok-punc" }, ";")), h("span", { className: "line" }, h("span", { className: "rs-tok-fn" }, "render"), h("span", { className: "rs-tok-punc" }, "(surface, { accent: "), h("span", { className: "rs-tok-num" }, "4"), h("span", { className: "rs-tok-punc" }, " });"))))), h("table", null, h("thead", null, h("tr", null, h("th", null, t("preview.table.head")), h("th", null, t("preview.table.value")))), h("tbody", null, h("tr", null, h("td", null, t("preview.table.surface")), h("td", null, `${t(`light.${settings.light}`)} / ${t(`dark.${settings.dark}`)}`)), h("tr", null, h("td", null, t("preview.table.accent")), h("td", null, t(`accent.${settings.accent}`)))))));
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
            const workspaceSessionScroll = useStore((state) => state.workspaceSessionScroll);
            const workspaceGroups = useStore((state) => state.workspaceGroups);
            const sidebarDirectSettings = useStore((state) => state.sidebarDirectSettings);
            const hideSidebarNewSession = useStore((state) => state.hideSidebarNewSession);
            const hiddenSidebarPanels = useStore((state) => state.hiddenSidebarPanels);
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
                labelKey: "workspaceSessionScroll",
                checked: workspaceSessionScroll,
                onChange: (v) => choose("workspaceSessionScroll", v),
                disabled,
            }), h(SwitchRow, {
                t,
                labelKey: "workspaceGroups",
                checked: workspaceGroups,
                onChange: (v) => choose("workspaceGroups", v),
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
            SubagentModelBadge,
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
    const SETTINGS_TAB_KIND = "reading-surface-settings";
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
                        "data-rs-section-id": section.id,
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
            return h("div", { className: SB_CLASS.root, "data-rs-sidebar-tab": "settings" }, nav, h("div", { className: SB_CLASS.body }, bodyContent));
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
     * definitions (`rs-system-prompt-msg` and `rs-system-prompt-req`) that project
     * only the conversation's initial system prompt as kind `"rs-system-prompt"` with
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
            kind: "rs-system-prompt",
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
            const leading = open
                ? h(ChevronIcon, { direction: "up" })
                : h("span", { className: SP_CLASS.leading }, h("span", { className: SP_CLASS.iconIdle }, h(PromptIcon)), h(ChevronIcon, { direction: "down", className: SP_CLASS.chevronHover }));
            const charLabel = t("systemPrompt.chars").replace("{count}", String(text.length));
            const copyLabel = copied ? t("systemPrompt.copied") : t("systemPrompt.copy");
            return h("div", { className: SP_CLASS.root, "data-open": open ? "true" : undefined }, h("button", {
                type: "button",
                className: SP_CLASS.toggle,
                "aria-expanded": open,
                "data-rs-system-prompt-toggle": "true",
                onClick: () => setOpen((prev) => !prev),
            }, open ? h("span", { className: SP_CLASS.leading }, leading) : leading, h("span", { className: SP_CLASS.title }, t("systemPrompt.title")), h("span", { className: SP_CLASS.sep, "aria-hidden": "true" }), h("span", { className: SP_CLASS.chars }, charLabel)), open
                ? h("div", { className: SP_CLASS.body, "data-rs-system-prompt-body": "true" }, h("div", { className: SP_CLASS.bar }, h("button", {
                    type: "button",
                    className: SP_CLASS.copy,
                    "data-rs-system-prompt-copy": "true",
                    "aria-label": copyLabel,
                    onClick: handleCopy,
                }, copyLabel)), h("pre", { className: SP_CLASS.pre }, text))
                : null);
        };
    }
    /** Build the two `uiConversation` definitions for the initial system prompt. */
    function createSystemPromptDefinitions(uiConv) {
        const msgDefinition = {
            kind: "rs-system-prompt-msg",
            target: "chat",
            match: (event) => event.type === "system/message" || ("surfaceOp" in event && event.surfaceOp !== "append")
                ? { id: String(event.seq), role: "start" }
                : null,
            start: (_context, match, reader) => {
                if (match.event.type === "assistant/live-chunk") {
                    throw new Error("rs-system-prompt-msg requires a durable event");
                }
                return uiConv.inspectSystemPrompt(reader.previous("rs-system-prompt-msg")?.state, match.event);
            },
            update: (context) => context.state,
            buildViewNode: (context) => {
                const state = context.state?.introduced;
                const isAppendSystem = context.start?.event.type === "system/message" && context.start.event.surfaceOp === "append";
                const isUpdate = state?.update === true;
                if (state === undefined || !isAppendSystem || state.text.trim() === "" || isUpdate) {
                    const current = context.current.get("chat");
                    if (current?.kind !== "rs-system-prompt")
                        return null;
                    return spHiddenNode(context.key, context.id, current.anchorSeq, current.location, current.data.text);
                }
                const location = context.start?.location ?? context.matches[0]?.location ?? { kind: "unresolved" };
                const anchorSeq = spAnchorSeq(location, state.seq);
                return {
                    key: context.key,
                    kind: "rs-system-prompt",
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
            kind: "rs-system-prompt-req",
            target: "chat",
            match: (event) => (event.type === "request/header" ? { id: String(event.seq), role: "start" } : null),
            start: (_context, match, reader) => {
                if (match.event.type !== "request/header") {
                    throw new Error("rs-system-prompt-req start requires request/header");
                }
                const previous = reader.previous("rs-system-prompt-req")?.state;
                const systemContext = reader.previous("rs-system-prompt-msg");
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
                    if (current?.kind !== "rs-system-prompt")
                        return null;
                    return spHiddenNode(context.key, context.id, state.anchorSeq, current.location, state.prompt.system);
                }
                const location = context.start?.location ?? context.matches[0]?.location ?? { kind: "unresolved" };
                return {
                    key: context.key,
                    kind: "rs-system-prompt",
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
                    key: "rs-system-prompt",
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
    const NAMESPACE = "reading-surface";
    const SOURCE = "dsh-ui-mod";
    const LOCALE_NS = "settings.readingSurface";
    const ROW_ORDER = 10.8;
    const SECTION_ORDER = 17;
    const ui = createComponents(h, { useState: React.useState, useEffect: React.useEffect });
    const sidebarPanels = createSidebarPanels(h, { useState: React.useState, useEffect: React.useEffect });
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
        let workspaceScrollDispose = null;
        let workspaceGroupsDispose = null;
        let directSettingsDispose = null;
        let hideNewSessionDispose = null;
        let modelProviderLabelDispose = null;
        let panelHiderDispose = null;
        const faces = new Map();
        const injectSlot = (owner, register) => {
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
        const syncWorkspaceSessionScroll = () => {
            if (destroyed)
                return;
            if (current.workspaceSessionScroll === true) {
                document.documentElement.setAttribute(ATTR.workspaceSessionScroll, "on");
                if (workspaceScrollDispose === null) {
                    workspaceScrollDispose = installWorkspaceSessionAutoExpand();
                }
            }
            else {
                document.documentElement.removeAttribute(ATTR.workspaceSessionScroll);
                if (workspaceScrollDispose !== null) {
                    workspaceScrollDispose();
                    workspaceScrollDispose = null;
                }
            }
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
                        // Re-measure the workspace scroll rail after any grouping change.
                        onLayoutChange: () => workspaceScrollDispose?.refresh(),
                    });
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
            syncWorkspaceSessionScroll();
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
            if (workspaceScrollDispose !== null) {
                workspaceScrollDispose();
                workspaceScrollDispose = null;
            }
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
            document.documentElement.removeAttribute(ATTR.workspaceSessionScroll);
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
        // Read-only model indicator in the official selector's place.
        ctx.slots.inject("conversation.input.right", () => ctx.slots.register({
            name: "conversation.input.right",
            id: SOURCE,
            order: 100,
            locale: LOCALE_NS,
            inject: injectSubagentModel,
        }, ui.SubagentModelBadge));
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
