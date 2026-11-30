/**
 * Client half of `dsh-ui-mod` — GENERATED FILE, do not edit.
 *
 * Source: src/{schema,palettes,styles,hover-models,ui,sidebar-panels,client-main}.ts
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
          "title": "阅读底色",
          "description": "为 DSH 网页界面提供顺势而为的阅读底色：八种表面、含素雅无色的六种点缀色、官方 token 四层景深、可调思考链滚轴与子代理模型只读显示，全部组合通过 WCAG 对比度校验。"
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
          "sidebar.plugins.backToList": "返回插件列表",
          "sidebar.plugins.cancel": "取消",
          "sidebar.plugins.collapse": "收起",
          "sidebar.plugins.confirmRemove": "确认卸载",
          "sidebar.plugins.desc": "在右侧栏管理已安装插件、启停状态与快捷设置",
          "sidebar.plugins.details": "详情",
          "sidebar.plugins.disabled": "已停用",
          "sidebar.plugins.dismiss": "关闭提示",
          "sidebar.plugins.empty": "没有匹配的插件",
          "sidebar.plugins.enabled": "已启用",
          "sidebar.plugins.filterAll": "全部",
          "sidebar.plugins.filterInstalled": "已安装",
          "sidebar.plugins.loadFailed": "加载插件列表失败",
          "sidebar.plugins.loading": "正在加载插件列表…",
          "sidebar.plugins.noRows": "该插件包没有可单独控制的条目",
          "sidebar.plugins.official": "官方",
          "sidebar.plugins.opFailed": "操作失败",
          "sidebar.plugins.openFull": "完整管理页",
          "sidebar.plugins.readOnly": "只读",
          "sidebar.plugins.refresh": "刷新",
          "sidebar.plugins.remove": "卸载",
          "sidebar.plugins.restartRequired": "改动已保存，重启 DSH 后生效",
          "sidebar.plugins.rowsTitle": "包含插件",
          "sidebar.plugins.searchPlaceholder": "搜索插件名称或包名…",
          "sidebar.plugins.settings": "设置",
          "sidebar.plugins.thirdParty": "第三方",
          "sidebar.plugins.title": "插件",
          "sidebar.plugins.unavailable": "当前环境未开启插件管理功能",
          "sidebar.settings.desc": "在右侧栏调整 DSH 全部设置，对照当前对话即时生效",
          "sidebar.settings.empty": "暂无可用的设置分组",
          "sidebar.settings.navLabel": "设置分组",
          "sidebar.settings.title": "设置",
          "sidebar.settings.unavailable": "当前宿主暂不支持内嵌渲染设置视图",
          "status.loading": "正在读取已保存的设置…",
          "status.readOnly": "当前为只读状态，修改不会写入。",
          "subagentModel": "子代理模型显示",
          "subagentModel.aria": "子代理模型：{model}",
          "subagentModel.desc": "在子智能体悬浮详情卡与子代理会话输入框的原模型位置只读显示当前使用的 provider/model（不可修改）。",
          "subagentModel.hoverLabel": "模型：",
          "subagentModel.off": "关",
          "subagentModel.on": "开",
          "subagentModel.panelTitle": "子代理模型",
          "title": "阅读底色"
        }
      },
      "en": {
        "meta": {
          "title": "Reading surface",
          "description": "A DSH reading surface built on official tokens: eight surfaces, six accents including plain neutral, input and bubble depth, adjustable reasoning scroll, and read-only subagent model display."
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
          "sidebar.plugins.backToList": "Back to plugins",
          "sidebar.plugins.cancel": "Cancel",
          "sidebar.plugins.collapse": "Collapse",
          "sidebar.plugins.confirmRemove": "Confirm uninstall",
          "sidebar.plugins.desc": "Manage installed plugins, enablement and quick settings in the right sidebar",
          "sidebar.plugins.details": "Details",
          "sidebar.plugins.disabled": "Disabled",
          "sidebar.plugins.dismiss": "Dismiss",
          "sidebar.plugins.empty": "No matching plugins",
          "sidebar.plugins.enabled": "Enabled",
          "sidebar.plugins.filterAll": "All",
          "sidebar.plugins.filterInstalled": "Installed",
          "sidebar.plugins.loadFailed": "Failed to load plugins",
          "sidebar.plugins.loading": "Loading plugins…",
          "sidebar.plugins.noRows": "No individual entries in this bundle",
          "sidebar.plugins.official": "Official",
          "sidebar.plugins.opFailed": "Operation failed",
          "sidebar.plugins.openFull": "Full page",
          "sidebar.plugins.readOnly": "Read-only",
          "sidebar.plugins.refresh": "Refresh",
          "sidebar.plugins.remove": "Uninstall",
          "sidebar.plugins.restartRequired": "Changes saved; restart DSH to take effect",
          "sidebar.plugins.rowsTitle": "Plugin entries",
          "sidebar.plugins.searchPlaceholder": "Search plugins by name or package…",
          "sidebar.plugins.settings": "Settings",
          "sidebar.plugins.thirdParty": "Third-party",
          "sidebar.plugins.title": "Plugins",
          "sidebar.plugins.unavailable": "Plugin management is not available in this environment",
          "sidebar.settings.desc": "Adjust all DSH settings in the right sidebar alongside the current conversation",
          "sidebar.settings.empty": "No settings sections available",
          "sidebar.settings.navLabel": "Settings sections",
          "sidebar.settings.title": "Settings",
          "sidebar.settings.unavailable": "Embedded settings rendering is unavailable in this host",
          "status.loading": "Loading your saved settings…",
          "status.readOnly": "This namespace is read-only; changes will not be written.",
          "subagentModel": "Subagent model badge",
          "subagentModel.aria": "Subagent model: {model}",
          "subagentModel.desc": "Shows the subagent's current provider/model read-only in its hover card and at the input bar's original model position (not editable).",
          "subagentModel.hoverLabel": "Model: ",
          "subagentModel.off": "Off",
          "subagentModel.on": "On",
          "subagentModel.panelTitle": "Subagent models",
          "title": "Reading surface"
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
    /** Every field, its accepted values in display order, or `null` for boolean. */
    const FIELD_OPTIONS = Object.freeze({
        light: LIGHT_IDS,
        dark: DARK_IDS,
        accent: ACCENT_IDS,
        ink: INK_IDS,
        leading: LEADING_IDS,
        reasoningScroll: REASONING_SCROLL_IDS,
        composerHeight: COMPOSER_HEIGHT_IDS,
        subagentModel: null,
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
    /** Read one field from a config snapshot, falling back to its default. */
    function readField(raw, field) {
        const source = raw !== null && typeof raw === "object" ? raw[field] : undefined;
        const value = unwrap(source);
        const allowed = FIELD_OPTIONS[field];
        if (allowed === null) {
            return (typeof value === "boolean" ? value : DEFAULTS[field]);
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
            const base = allowed === null ? z.boolean() : oneOf(allowed);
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
        preview: "rs-preview",
        previewLabel: "rs-previewLabel",
        previewBody: "rs-previewBody",
        previewLink: "rs-previewLink",
    });
    /** Class names for the right-sidebar Settings and Plugins panels. */
    const SB_CLASS = Object.freeze({
        root: "rs-sb-root",
        nav: "rs-sb-nav",
        navBtn: "rs-sb-navBtn",
        navBtnOn: "rs-sb-navBtnOn",
        body: "rs-sb-body",
        toolbar: "rs-sb-toolbar",
        toolbarRow: "rs-sb-toolbarRow",
        search: "rs-sb-search",
        filterGroup: "rs-sb-filterGroup",
        btn: "rs-sb-btn",
        btnOn: "rs-sb-btnOn",
        btnDanger: "rs-sb-btnDanger",
        banner: "rs-sb-banner",
        bannerError: "rs-sb-bannerError",
        bannerText: "rs-sb-bannerText",
        bannerClose: "rs-sb-bannerClose",
        list: "rs-sb-list",
        card: "rs-sb-card",
        cardHead: "rs-sb-cardHead",
        cardInfo: "rs-sb-cardInfo",
        cardTitleRow: "rs-sb-cardTitleRow",
        cardTitle: "rs-sb-cardTitle",
        cardMeta: "rs-sb-cardMeta",
        cardDesc: "rs-sb-cardDesc",
        cardActions: "rs-sb-cardActions",
        badge: "rs-sb-badge",
        badgeOfficial: "rs-sb-badgeOfficial",
        badgeError: "rs-sb-badgeError",
        diag: "rs-sb-diag",
        details: "rs-sb-details",
        detailsTitle: "rs-sb-detailsTitle",
        detailsActions: "rs-sb-detailsActions",
        rowList: "rs-sb-rowList",
        row: "rs-sb-row",
        rowInfo: "rs-sb-rowInfo",
        rowName: "rs-sb-rowName",
        rowPhase: "rs-sb-rowPhase",
        inlineHead: "rs-sb-inlineHead",
        inlineTitle: "rs-sb-inlineTitle",
        empty: "rs-sb-empty",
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
        ].join("\n")), rule(`.${CLASS.group}:last-child`, "  border-bottom: 0;"), rule(`.${CLASS.groupText}`, "  display: flex;\n  flex-direction: column;\n  flex: 1 1 200px;\n  gap: 4px;\n  min-width: 0;\n  padding-right: 16px;"), rule(`.${CLASS.title}`, "  font-size: 14px;\n  line-height: 22px;\n  font-weight: 400;"), rule(`.${CLASS.desc}`, "  font-size: 12px;\n  line-height: 18px;\n  font-weight: 400;\n  color: var(--dsw-alias-label-tertiary);"), rule(`.${CLASS.control}`, "  display: inline-flex;\n  flex: none;"), rule(`.${CLASS.seg}`, [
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
        // ── Right-sidebar Settings & Plugins panels ─────────────────────────────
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
        ].join("\n")), rule(`.${SB_CLASS.body}`, [
            "  flex: 1;",
            "  min-width: 0;",
            "  min-height: 0;",
            "  overflow-y: auto;",
            "  padding: 12px 14px;",
            "  box-sizing: border-box;",
        ].join("\n")), rule(`.${SB_CLASS.toolbar}`, [
            "  display: flex;",
            "  flex-direction: column;",
            "  gap: 8px;",
            "  flex: none;",
            "  padding: 10px 12px;",
            "  border-bottom: .5px solid var(--dsw-alias-border-l2);",
            "  background: var(--dsw-alias-bg-layer-1);",
        ].join("\n")), rule(`.${SB_CLASS.toolbarRow}`, "  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;"), rule(`.${SB_CLASS.search}`, [
            "  flex: 1 1 140px;",
            "  min-width: 0;",
            "  height: 28px;",
            "  padding: 0 10px;",
            "  box-sizing: border-box;",
            "  border: .5px solid var(--dsw-alias-border-l2);",
            "  border-radius: var(--dsw-radius-sm);",
            "  background: var(--dsw-alias-bg-module-platform);",
            "  color: var(--dsw-alias-label-primary);",
            "  font: inherit;",
            "  font-size: 12px;",
            "  line-height: 18px;",
        ].join("\n")), rule(`.${SB_CLASS.search}::placeholder`, "  color: var(--dsw-alias-label-caption);"), rule(`.${SB_CLASS.filterGroup}`, [
            "  display: inline-flex;",
            "  align-items: center;",
            "  gap: 2px;",
            "  padding: 2px;",
            "  border-radius: var(--dsw-radius-sm);",
            "  background: var(--dsw-alias-bg-module-platform);",
        ].join("\n")), rule(`.${SB_CLASS.btn}`, [
            "  appearance: none;",
            "  display: inline-flex;",
            "  align-items: center;",
            "  justify-content: center;",
            "  gap: 4px;",
            "  box-sizing: border-box;",
            "  padding: 4px 9px;",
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
        ].join("\n")), rule(`.${SB_CLASS.btn}:hover:not(:disabled)`, "  background: var(--dsw-alias-interactive-bg-hover);\n  border-color: var(--dsw-alias-border-l3);\n  color: var(--dsw-alias-label-primary);"), rule(`.${SB_CLASS.btn}:disabled`, "  opacity: .5;\n  cursor: not-allowed;"), rule(`.${SB_CLASS.btnOn}`, [
            "  background: var(--dsw-alias-bg-layer-2);",
            "  border-color: var(--dsw-alias-border-l3);",
            "  color: var(--dsw-alias-label-primary);",
            "  font-weight: 600;",
        ].join("\n")), rule(`.${SB_CLASS.btnDanger}`, "  border-color: var(--dsw-alias-state-error-primary, #d93025);\n  color: var(--dsw-alias-state-error-primary, #d93025);"), rule(`.${SB_CLASS.navBtn}:focus-visible,\n.${SB_CLASS.btn}:focus-visible,\n.${SB_CLASS.search}:focus-visible,\n.${SB_CLASS.bannerClose}:focus-visible`, "  outline: 2px solid var(--dsw-alias-state-business-primary);\n  outline-offset: 2px;"), rule(`.${SB_CLASS.banner}`, [
            "  display: flex;",
            "  align-items: center;",
            "  justify-content: space-between;",
            "  gap: 8px;",
            "  margin: 0 0 10px;",
            "  padding: 8px 10px;",
            "  border-left: 2px solid var(--dsw-alias-state-business-primary);",
            "  border-radius: var(--dsw-radius-xs);",
            "  background: var(--dsw-alias-bg-module-platform);",
            "  font-size: 12px;",
            "  line-height: 18px;",
            "  color: var(--dsw-alias-label-secondary);",
        ].join("\n")), rule(`.${SB_CLASS.bannerError}`, "  border-left-color: var(--dsw-alias-state-error-primary, #d93025);\n  color: var(--dsw-alias-label-primary);"), rule(`.${SB_CLASS.bannerText}`, "  flex: 1;\n  min-width: 0;\n  overflow-wrap: anywhere;"), rule(`.${SB_CLASS.bannerClose}`, [
            "  appearance: none;",
            "  flex: none;",
            "  padding: 2px 6px;",
            "  border: 0;",
            "  border-radius: var(--dsw-radius-xs);",
            "  background: transparent;",
            "  color: var(--dsw-alias-label-tertiary);",
            "  font: inherit;",
            "  font-size: 12px;",
            "  cursor: pointer;",
        ].join("\n")), rule(`.${SB_CLASS.list}`, "  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  min-width: 0;"), rule(`.${SB_CLASS.card}`, [
            "  display: flex;",
            "  flex-direction: column;",
            "  gap: 8px;",
            "  padding: 10px 12px;",
            "  border: .5px solid var(--dsw-alias-border-l2);",
            "  border-radius: var(--dsw-radius-md);",
            "  background: var(--dsw-alias-bg-layer-1);",
            "  min-width: 0;",
        ].join("\n")), rule(`.${SB_CLASS.cardHead}`, "  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 8px;\n  min-width: 0;"), rule(`.${SB_CLASS.cardInfo}`, "  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;"), rule(`.${SB_CLASS.cardTitleRow}`, "  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;"), rule(`.${SB_CLASS.cardTitle}`, "  font-size: 13px;\n  line-height: 20px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n  overflow-wrap: anywhere;"), rule(`.${SB_CLASS.cardMeta}`, "  font-family: var(--ds-font-family-code);\n  font-size: 11px;\n  line-height: 16px;\n  color: var(--dsw-alias-label-tertiary);\n  overflow-wrap: anywhere;"), rule(`.${SB_CLASS.cardDesc}`, "  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-secondary);\n  overflow-wrap: anywhere;"), rule(`.${SB_CLASS.cardActions}`, "  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex: none;"), rule(`.${SB_CLASS.badge}`, [
            "  display: inline-flex;",
            "  align-items: center;",
            "  padding: 1px 6px;",
            "  border-radius: 999px;",
            "  background: var(--dsw-alias-bg-module-platform);",
            "  border: .5px solid var(--dsw-alias-border-l2);",
            "  font-size: 11px;",
            "  line-height: 16px;",
            "  color: var(--dsw-alias-label-secondary);",
            "  white-space: nowrap;",
        ].join("\n")), rule(`.${SB_CLASS.badgeOfficial}`, "  border-color: var(--dsw-alias-state-business-primary);\n  color: var(--dsw-alias-state-business-primary);"), rule(`.${SB_CLASS.badgeError}`, "  border-color: var(--dsw-alias-state-error-primary, #d93025);\n  color: var(--dsw-alias-state-error-primary, #d93025);"), rule(`.${SB_CLASS.diag}`, [
            "  padding: 6px 8px;",
            "  border-radius: var(--dsw-radius-xs);",
            "  border-left: 2px solid var(--dsw-alias-state-error-primary, #d93025);",
            "  background: var(--dsw-alias-bg-module-platform);",
            "  font-family: var(--ds-font-family-code);",
            "  font-size: 11px;",
            "  line-height: 16px;",
            "  color: var(--dsw-alias-label-secondary);",
            "  overflow-wrap: anywhere;",
        ].join("\n")), rule(`.${SB_CLASS.details}`, [
            "  display: flex;",
            "  flex-direction: column;",
            "  gap: 8px;",
            "  padding-top: 8px;",
            "  border-top: .5px solid var(--dsw-alias-border-l2);",
        ].join("\n")), rule(`.${SB_CLASS.detailsTitle}`, "  font-size: 11px;\n  line-height: 16px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-tertiary);"), rule(`.${SB_CLASS.detailsActions}`, "  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;"), rule(`.${SB_CLASS.rowList}`, "  display: flex;\n  flex-direction: column;\n  gap: 6px;"), rule(`.${SB_CLASS.row}`, [
            "  display: flex;",
            "  align-items: center;",
            "  justify-content: space-between;",
            "  gap: 8px;",
            "  padding: 6px 8px;",
            "  border-radius: var(--dsw-radius-sm);",
            "  background: var(--dsw-alias-bg-module-platform);",
            "  min-width: 0;",
        ].join("\n")), rule(`.${SB_CLASS.rowInfo}`, "  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;"), rule(`.${SB_CLASS.rowName}`, "  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-primary);\n  overflow-wrap: anywhere;"), rule(`.${SB_CLASS.rowPhase}`, "  font-family: var(--ds-font-family-code);\n  font-size: 11px;\n  line-height: 16px;\n  color: var(--dsw-alias-label-tertiary);"), rule(`.${SB_CLASS.inlineHead}`, [
            "  display: flex;",
            "  align-items: center;",
            "  gap: 8px;",
            "  flex: none;",
            "  padding: 8px 12px;",
            "  border-bottom: .5px solid var(--dsw-alias-border-l2);",
            "  background: var(--dsw-alias-bg-layer-1);",
        ].join("\n")), rule(`.${SB_CLASS.inlineTitle}`, "  font-size: 13px;\n  line-height: 20px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;"), rule(`.${SB_CLASS.empty}`, "  padding: 24px 12px;\n  text-align: center;\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-tertiary);"));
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
        function FineTuneSection({ t, useStore, choose, resetAll, }) {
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
            const status = useStore((state) => state.status);
            const writable = useStore((state) => state.writable);
            const atDefaults = useStore((state) => state.atDefaults);
            const notice = useStore((state) => state.notice);
            const disabled = status !== "ready" || writable === false;
            const settings = { light, dark, accent };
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
            })));
        }
        return {
            Group,
            ControlRow,
            SwitchRow,
            Notice,
            LivePreview,
            SubagentModelBadge,
            SubagentModelBridge,
            QuickRow,
            FineTuneSection,
        };
    }

    // ── src/sidebar-panels.ts ─────────────────────────────────────────────

    /**
     * Right-sidebar Settings and Plugins tabs for `dsh-ui-mod`.
     *
     * Both tabs register as `extension` tab types in `sidebarRightTabs` and mount
     * their bodies into `sidebar.right.pane.tab` (session scope) without touching
     * the root-scoped settings store handle.
     */
    const SETTINGS_TAB_ID = "dsh-ui-mod:settings";
    const SETTINGS_TAB_KIND = "reading-surface-settings";
    const PLUGINS_TAB_ID = "dsh-ui-mod:plugins";
    const PLUGINS_TAB_KIND = "reading-surface-plugins";
    function sbFormatManagementError(err) {
        if (typeof err === "string")
            return err;
        if (!err || typeof err !== "object")
            return "";
        if (typeof err.diagnostic === "string" && err.diagnostic.trim() !== "") {
            return `${err.code}: ${err.diagnostic.trim()}`;
        }
        return typeof err.code === "string" ? err.code : "";
    }
    function sbUnwrapRemote(raw) {
        if (raw !== null && typeof raw === "object" && "ok" in raw) {
            const tagged = raw;
            if (tagged.ok === true)
                return { ok: true, value: tagged.value };
            const err = tagged.error;
            if (typeof err === "string")
                return { ok: false, error: err };
            if (err && typeof err === "object") {
                return { ok: false, error: err.message ?? err.code ?? "remote error" };
            }
            return { ok: false, error: "remote error" };
        }
        return { ok: true, value: raw };
    }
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
            items.push({ id, order, label, module: entry?.module, index });
        }
        items.sort((a, b) => (a.order !== b.order ? a.order - b.order : a.index - b.index));
        return items.map(({ id, order, label, module }) => ({ id, order, label, module }));
    }
    function sbResolveLocalized(ctx, value, fallback) {
        if (value === undefined || value === null)
            return fallback;
        if (typeof value === "string")
            return value.trim() !== "" ? value : fallback;
        if (typeof value !== "object")
            return fallback;
        if (typeof ctx.locale.resolveText === "function") {
            try {
                const resolved = ctx.locale.resolveText(value);
                if (typeof resolved === "string" && resolved.trim() !== "")
                    return resolved;
            }
            catch {
                // Fall through to manual locale lookup.
            }
        }
        const active = (ctx.locale.getLocale?.()?.active ?? ctx.locale.getSnapshot?.()?.active ?? "").toLowerCase();
        const shortActive = active.includes("-") ? (active.split("-")[0] ?? "") : active;
        const candidates = [active, shortActive, "zh", "en"].filter((key) => key !== "");
        for (const key of candidates) {
            const match = value[key];
            if (typeof match === "string" && match.trim() !== "")
                return match;
        }
        for (const entry of Object.values(value)) {
            if (typeof entry === "string" && entry.trim() !== "")
                return entry;
        }
        return fallback;
    }
    function sbPickMetaName(meta, resolveLocalized, fallback) {
        const candidate = meta?.displayName ?? meta?.name ?? meta?.title;
        return resolveLocalized(candidate, fallback);
    }
    function sbFindSectionForBundle(bundle, sections) {
        for (const section of sections) {
            if (section.module === bundle.name || section.id === bundle.name)
                return section.id;
        }
        const rows = Array.isArray(bundle.rows) ? bundle.rows : [];
        for (const row of rows) {
            for (const section of sections) {
                if (section.module === row.moduleName || section.id === row.moduleName)
                    return section.id;
            }
        }
        return null;
    }
    function sbCombineBundles(bundles, plugins, sections, resolveLocalized) {
        const pluginByEntryId = new Map();
        for (const plugin of plugins) {
            if (typeof plugin.entryId === "string" && plugin.entryId !== "") {
                pluginByEntryId.set(plugin.entryId, plugin);
            }
        }
        const combined = bundles.map((bundle) => {
            const rawRows = Array.isArray(bundle.rows) ? bundle.rows : [];
            const rows = rawRows.map((row) => {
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
            if (a.official !== b.official)
                return a.official ? 1 : -1;
            if (a.enabled !== b.enabled)
                return a.enabled ? -1 : 1;
            return a.displayName.localeCompare(b.displayName);
        });
        return combined;
    }
    /** Build the right-sidebar icons and tab body components bound to one `createElement`. */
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
        function PluginsTabIcon(props) {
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
            }, h("rect", { x: 2.25, y: 2.25, width: 4.75, height: 4.75, rx: 1 }), h("rect", { x: 9, y: 2.25, width: 4.75, height: 4.75, rx: 1 }), h("rect", { x: 2.25, y: 9, width: 4.75, height: 4.75, rx: 1 }), h("rect", { x: 9, y: 9, width: 4.75, height: 4.75, rx: 1 }));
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
        function SidebarPluginsTab({ t, renderFactorySlot, loadInventory, loadBundles, loadPlugins, setBundleEnabled, setPluginEnabled, removeBundle, subscribeChanges, getSettingsSections, resolveLocalized, openFullList, }) {
            const [loading, setLoading] = useStateSafe(true);
            const [available, setAvailable] = useStateSafe(true);
            const [bundles, setBundles] = useStateSafe([]);
            const [search, setSearch] = useStateSafe("");
            const [filterMode, setFilterMode] = useStateSafe("installed");
            const [expandedName, setExpandedName] = useStateSafe(null);
            const [confirmRemoveName, setConfirmRemoveName] = useStateSafe(null);
            const [busyKeys, setBusyKeys] = useStateSafe({});
            const [banner, setBanner] = useStateSafe(null);
            const [inlineSection, setInlineSection] = useStateSafe(null);
            const [refreshTick, setRefreshTick] = useStateSafe(0);
            const triggerRefresh = () => {
                setRefreshTick((prev) => prev + 1);
            };
            useEffectSafe(() => {
                let cancelled = false;
                const run = async () => {
                    try {
                        const inv = await loadInventory();
                        if (cancelled)
                            return;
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
                        if (cancelled)
                            return;
                        if (!bundleRes.ok) {
                            setBanner({ kind: "error", text: `${t("sidebar.plugins.loadFailed")}: ${bundleRes.error}` });
                            setLoading(false);
                            return;
                        }
                        const pluginList = pluginRes.ok ? pluginRes.value : [];
                        const sections = getSettingsSections();
                        setBundles(sbCombineBundles(bundleRes.value, pluginList, sections, resolveLocalized));
                        setLoading(false);
                    }
                    catch (error) {
                        if (cancelled)
                            return;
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
            const withBusy = async (key, action) => {
                if (busyKeys[key])
                    return;
                setBusyKeys((prev) => ({ ...prev, [key]: true }));
                try {
                    const res = await action();
                    if (!res.ok) {
                        setBanner({ kind: "error", text: `${t("sidebar.plugins.opFailed")}: ${res.error}` });
                    }
                    else {
                        const val = res.value;
                        const errMsg = sbFormatManagementError(val?.error);
                        if (errMsg !== "") {
                            setBanner({ kind: "error", text: `${t("sidebar.plugins.opFailed")}: ${errMsg}` });
                        }
                        else if (val?.application === "restart-required" || val?.restartRequired === true) {
                            setBanner({ kind: "info", text: t("sidebar.plugins.restartRequired") });
                        }
                    }
                }
                catch (error) {
                    const message = error instanceof Error ? error.message : String(error);
                    setBanner({ kind: "error", text: `${t("sidebar.plugins.opFailed")}: ${message}` });
                }
                finally {
                    setBusyKeys((prev) => {
                        const next = { ...prev };
                        delete next[key];
                        return next;
                    });
                    triggerRefresh();
                }
            };
            if (inlineSection !== null) {
                return h("div", { className: SB_CLASS.root, "data-rs-sidebar-tab": "plugins-settings" }, h("div", { className: SB_CLASS.inlineHead }, h("button", {
                    type: "button",
                    className: SB_CLASS.btn,
                    "data-rs-action": "back-to-plugins",
                    onClick: () => setInlineSection(null),
                }, t("sidebar.plugins.backToList")), h("div", { className: SB_CLASS.inlineTitle }, inlineSection.title)), h("div", { className: SB_CLASS.body }, typeof renderFactorySlot === "function"
                    ? renderFactorySlot("settings.section.view", {
                        id: inlineSection.id,
                        close: () => setInlineSection(null),
                    })
                    : h("div", { className: SB_CLASS.empty }, t("sidebar.settings.unavailable"))));
            }
            const query = search.trim().toLowerCase();
            const visibleBundles = bundles.filter((bundle) => {
                if (filterMode === "installed" && !bundle.installed && !bundle.enabled && bundle.official) {
                    return false;
                }
                if (query === "")
                    return true;
                return (bundle.displayName.toLowerCase().includes(query) ||
                    bundle.name.toLowerCase().includes(query) ||
                    bundle.description.toLowerCase().includes(query));
            });
            const toolbar = h("div", { className: SB_CLASS.toolbar }, h("div", { className: SB_CLASS.toolbarRow }, h("input", {
                type: "search",
                className: SB_CLASS.search,
                value: search,
                placeholder: t("sidebar.plugins.searchPlaceholder"),
                "aria-label": t("sidebar.plugins.searchPlaceholder"),
                onChange: (event) => setSearch(event?.target?.value ?? ""),
            }), h("button", {
                type: "button",
                className: SB_CLASS.btn,
                "data-rs-action": "refresh",
                onClick: () => triggerRefresh(),
            }, t("sidebar.plugins.refresh"))), h("div", { className: SB_CLASS.toolbarRow }, h("div", { className: SB_CLASS.filterGroup, role: "group" }, h("button", {
                type: "button",
                className: filterMode === "installed" ? `${SB_CLASS.btn} ${SB_CLASS.btnOn}` : SB_CLASS.btn,
                "aria-pressed": filterMode === "installed",
                "data-rs-filter": "installed",
                onClick: () => setFilterMode("installed"),
            }, t("sidebar.plugins.filterInstalled")), h("button", {
                type: "button",
                className: filterMode === "all" ? `${SB_CLASS.btn} ${SB_CLASS.btnOn}` : SB_CLASS.btn,
                "aria-pressed": filterMode === "all",
                "data-rs-filter": "all",
                onClick: () => setFilterMode("all"),
            }, t("sidebar.plugins.filterAll"))), typeof openFullList === "function"
                ? h("button", {
                    type: "button",
                    className: SB_CLASS.btn,
                    "data-rs-action": "open-full",
                    onClick: () => openFullList(),
                }, t("sidebar.plugins.openFull"))
                : null));
            const bannerNode = banner !== null
                ? h("div", {
                    className: banner.kind === "error" ? `${SB_CLASS.banner} ${SB_CLASS.bannerError}` : SB_CLASS.banner,
                    role: banner.kind === "error" ? "alert" : "status",
                }, h("span", { className: SB_CLASS.bannerText }, banner.text), h("button", {
                    type: "button",
                    className: SB_CLASS.bannerClose,
                    "aria-label": t("sidebar.plugins.dismiss"),
                    onClick: () => setBanner(null),
                }, "×"))
                : null;
            let contentNode;
            if (loading) {
                contentNode = h("div", { className: SB_CLASS.empty, role: "status" }, t("sidebar.plugins.loading"));
            }
            else if (!available) {
                contentNode = h("div", { className: SB_CLASS.empty, role: "status" }, t("sidebar.plugins.unavailable"));
            }
            else if (visibleBundles.length === 0) {
                contentNode = h("div", { className: SB_CLASS.empty }, t("sidebar.plugins.empty"));
            }
            else {
                contentNode = h("div", { className: SB_CLASS.list }, visibleBundles.map((bundle) => {
                    const isExpanded = expandedName === bundle.name;
                    const isBusy = busyKeys[bundle.name] === true;
                    const isConfirming = confirmRemoveName === bundle.name;
                    const bundleReadOnly = typeof bundle.readOnlyReason === "string" && bundle.readOnlyReason !== "";
                    return h("article", { key: bundle.name, className: SB_CLASS.card, "data-rs-bundle": bundle.name }, h("div", { className: SB_CLASS.cardHead }, h("div", { className: SB_CLASS.cardInfo }, h("div", { className: SB_CLASS.cardTitleRow }, h("span", { className: SB_CLASS.cardTitle }, bundle.displayName), h("span", {
                        className: bundle.official ? `${SB_CLASS.badge} ${SB_CLASS.badgeOfficial}` : SB_CLASS.badge,
                    }, bundle.official ? t("sidebar.plugins.official") : t("sidebar.plugins.thirdParty")), bundle.errorText
                        ? h("span", { className: `${SB_CLASS.badge} ${SB_CLASS.badgeError}` }, "!")
                        : null), h("div", { className: SB_CLASS.cardMeta }, bundle.version !== "" ? `${bundle.name} · v${bundle.version}` : bundle.name), bundle.description !== ""
                        ? h("div", { className: SB_CLASS.cardDesc }, bundle.description)
                        : null), h("div", { className: SB_CLASS.cardActions }, h("button", {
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
                    }, h("span", { className: CLASS.switchTrack, "aria-hidden": "true" }, h("span", { className: CLASS.switchKnob }))), h("button", {
                        type: "button",
                        className: SB_CLASS.btn,
                        "aria-expanded": isExpanded,
                        "data-rs-expand-bundle": bundle.name,
                        onClick: () => {
                            setConfirmRemoveName(null);
                            setExpandedName(isExpanded ? null : bundle.name);
                        },
                    }, isExpanded ? t("sidebar.plugins.collapse") : t("sidebar.plugins.details")))), bundle.errorText ? h("div", { className: SB_CLASS.diag, role: "alert" }, bundle.errorText) : null, isExpanded
                        ? h("div", { className: SB_CLASS.details }, h("div", { className: SB_CLASS.detailsActions }, bundle.settingsSectionId !== null
                            ? h("button", {
                                type: "button",
                                className: SB_CLASS.btn,
                                "data-rs-open-settings": bundle.settingsSectionId,
                                onClick: () => {
                                    if (bundle.settingsSectionId !== null) {
                                        setInlineSection({ id: bundle.settingsSectionId, title: bundle.displayName });
                                    }
                                },
                            }, t("sidebar.plugins.settings"))
                            : null, bundle.removable && !bundleReadOnly
                            ? isConfirming
                                ? [
                                    h("button", {
                                        key: "confirm",
                                        type: "button",
                                        className: `${SB_CLASS.btn} ${SB_CLASS.btnDanger}`,
                                        disabled: isBusy,
                                        "data-rs-confirm-remove": bundle.name,
                                        onClick: () => {
                                            setConfirmRemoveName(null);
                                            void withBusy(bundle.name, () => removeBundle(bundle.name));
                                        },
                                    }, t("sidebar.plugins.confirmRemove")),
                                    h("button", {
                                        key: "cancel",
                                        type: "button",
                                        className: SB_CLASS.btn,
                                        "data-rs-cancel-remove": bundle.name,
                                        onClick: () => setConfirmRemoveName(null),
                                    }, t("sidebar.plugins.cancel")),
                                ]
                                : h("button", {
                                    type: "button",
                                    className: `${SB_CLASS.btn} ${SB_CLASS.btnDanger}`,
                                    disabled: isBusy,
                                    "data-rs-remove-bundle": bundle.name,
                                    onClick: () => setConfirmRemoveName(bundle.name),
                                }, t("sidebar.plugins.remove"))
                            : null), h("div", { className: SB_CLASS.detailsTitle }, t("sidebar.plugins.rowsTitle")), bundle.rows.length === 0
                            ? h("div", { className: SB_CLASS.cardMeta }, t("sidebar.plugins.noRows"))
                            : h("div", { className: SB_CLASS.rowList }, bundle.rows.map((row) => {
                                const rowKey = row.entryId ?? row.rowId;
                                const rowBusy = row.entryId ? busyKeys[row.entryId] === true : false;
                                const rowDisabled = !row.entryId ||
                                    (typeof row.readOnlyReason === "string" && row.readOnlyReason !== "") ||
                                    rowBusy;
                                return h("div", { key: rowKey, className: SB_CLASS.row, "data-rs-row": rowKey }, h("div", { className: SB_CLASS.rowInfo }, h("span", { className: SB_CLASS.rowName }, row.displayName), h("span", { className: SB_CLASS.rowPhase }, [
                                    row.moduleName,
                                    row.fiberPhase ? row.fiberPhase : null,
                                    row.readOnlyReason ? t("sidebar.plugins.readOnly") : null,
                                ]
                                    .filter((part) => Boolean(part))
                                    .join(" · ")), row.diagnostic ? h("div", { className: SB_CLASS.diag }, row.diagnostic) : null), h("button", {
                                    type: "button",
                                    role: "switch",
                                    "aria-checked": row.enabled,
                                    "aria-label": row.displayName,
                                    disabled: rowDisabled,
                                    className: row.enabled ? `${CLASS.switch} ${CLASS.switchOn}` : CLASS.switch,
                                    "data-rs-toggle-row": row.entryId ?? "",
                                    onClick: () => {
                                        if (!row.entryId || rowDisabled)
                                            return;
                                        const targetId = row.entryId;
                                        void withBusy(targetId, () => setPluginEnabled(targetId, !row.enabled));
                                    },
                                }, h("span", { className: CLASS.switchTrack, "aria-hidden": "true" }, h("span", { className: CLASS.switchKnob }))));
                            })))
                        : null);
                }));
            }
            return h("div", { className: SB_CLASS.root, "data-rs-sidebar-tab": "plugins" }, toolbar, h("div", { className: SB_CLASS.body }, bannerNode, contentNode));
        }
        return {
            SettingsTabIcon: SettingsTabIcon,
            PluginsTabIcon: PluginsTabIcon,
            SidebarSettingsTab: SidebarSettingsTab,
            SidebarPluginsTab: SidebarPluginsTab,
        };
    }
    /**
     * Optionally register the Settings and Plugins right-sidebar tabs when the host
     * provides `ctx.inject` and the required services. Silently no-ops otherwise.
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
        ctx.inject(["sidebarRightTabs", "remote", "remote.pluginManager", "remote.pluginInventory"], (subCtx) => {
            const tabs = subCtx.sidebarRightTabs;
            const remote = subCtx.remote;
            const pluginManager = remote?.pluginManager;
            const pluginInventory = remote?.pluginInventory;
            if (!tabs || typeof tabs.register !== "function" || !pluginManager || !pluginInventory)
                return;
            subCtx.effect(() => tabs.register({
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
            }), "dsh-ui-mod: sidebar-right plugins tab");
            const nav = subCtx.get?.("pluginNavigation") ?? subCtx.pluginNavigation;
            const openFullList = typeof nav?.openList === "function" ? () => nav.openList?.() : undefined;
            const injected = {
                loadInventory: async () => sbUnwrapRemote(await pluginInventory.list()),
                loadBundles: async () => sbUnwrapRemote(await pluginManager.listBundles()),
                loadPlugins: async () => sbUnwrapRemote(await pluginManager.listPlugins()),
                setBundleEnabled: async (name, enabled) => sbUnwrapRemote(await pluginManager.setBundleEnabled(name, enabled)),
                setPluginEnabled: async (entryId, enabled) => sbUnwrapRemote(await pluginManager.setPluginEnabled(entryId, enabled)),
                removeBundle: async (name) => sbUnwrapRemote(await pluginManager.removeBundle(name)),
                subscribeChanges: (listener) => {
                    const unsubRemote = remote?.$on?.("plugin-manager/changed", listener);
                    const unsubReset = subCtx.on?.("connection/reset", listener);
                    return () => {
                        if (typeof unsubRemote === "function")
                            unsubRemote();
                        if (typeof unsubReset === "function")
                            unsubReset();
                    };
                },
                getSettingsSections: () => sbReadSettingsSections(subCtx),
                resolveLocalized: (value, fallback) => sbResolveLocalized(subCtx, value, fallback),
                openFullList,
            };
            subCtx.slots.inject("sidebar.right.pane.tab", () => subCtx.slots.register({
                name: "sidebar.right.pane.tab",
                key: PLUGINS_TAB_ID,
                locale: localeNs,
                inject: () => injected,
            }, panels.SidebarPluginsTab));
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
        let pendingWrites = 0;
        let layer = null;
        let destroyed = false;
        let notice = null;
        let hoverDispose = null;
        const faces = new Map();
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
        const applySurface = () => {
            if (destroyed)
                return;
            layer = ctx.theme.overrideTokens(SOURCE, buildTokenMap(current));
            document.documentElement.setAttribute(ATTR.reasoningScroll, current.reasoningScroll);
            document.documentElement.setAttribute(ATTR.composerHeight, current.composerHeight);
            syncHoverModels();
        };
        const refresh = (force) => {
            if (destroyed)
                return;
            const snapshot = form.getSnapshot();
            if (force === true || pendingWrites === 0)
                current = readSettings(snapshot.value);
            notifySubagentModel();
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
            if (Array.isArray(allowed)) {
                if (!allowed.includes(value))
                    return;
            }
            else if (typeof value !== "boolean") {
                return;
            }
            const snapshot = form.getSnapshot();
            if (!writableOf(snapshot))
                return;
            if (current[field] === value)
                return;
            notice = null;
            current = { ...current, [field]: value };
            notifySubagentModel();
            publish(field, value);
            applySurface();
            commit(field, value).then(settle, fail);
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
            subagentRoutesBySession.clear();
            document.documentElement.removeAttribute(ATTR.reasoningScroll);
            document.documentElement.removeAttribute(ATTR.composerHeight);
            faces.clear();
            subagentListeners.clear();
        }, "dsh-ui-mod: surface teardown");
        const injectFace = (entryKey) => (actions) => {
            if (!destroyed) {
                faces.set(entryKey, actions);
                syncStore(form.getSnapshot());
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
