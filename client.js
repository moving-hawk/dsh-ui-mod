/**
 * Client half of `dsh-reading-surface`.
 *
 * Two mechanisms, each used for what it is actually good at:
 *
 * 1. **Palette → `ctx.theme.overrideTokens()`.** Colours are theme tokens, so
 *    they go into the theme's token layer rather than into a stylesheet of my
 *    own: the layer composes with every other layer, the framework's presenter
 *    writes it onto `<body>`, and unloading the plugin removes it. A colour
 *    picker such as `dsh-theme-tuner` registers its own layer and wins if it
 *    activates after this one, which is the right precedence — an explicit
 *    colour choice should outrank a preset.
 *
 * 2. **Markdown emphasis, heading ink and the two optional decorations → one
 *    plugin-owned stylesheet.** These are the things that are *not* tokenised:
 *    `strong` is a literal `font-weight: 600` inside the Markdown module's
 *    hashed CSS, and headings inherit `--dsw-alias-label-primary` from the
 *    container, so softening body text softens headings with it. Both need real
 *    rules, and the rules need a stable hook. CSS modules in this build emit
 *    `_<name>_<hash>_<line>`, so `[class*="_markdown_"]` matches the Markdown
 *    container without depending on a hash that changes every build; the two
 *    global classes this build also emits (`.md-code-block`, `.md-table-wide`)
 *    are used where they exist. If a future build renames the module, the
 *    selector stops matching and the shipped look returns — a degraded look,
 *    never a broken one.
 *
 * Why emphasis needs more than a weight bump: for CJK faces the
 * Regular-to-Bold stroke difference is roughly one device pixel at 14px, and
 * `600` is exactly the threshold at which Blink decides a face is "already
 * bold" and stops synthesising. On a family with only 400 and 700 faces, `600`
 * and `700` resolve to the same face, so raising the number alone changes
 * nothing. The `deep` mode therefore adds a second, independent channel: a
 * darker ink for the emphasised run. That is what stays visible when the weight
 * is already maxed out — and on macOS, where PingFang SC has no Bold face and a
 * 700 request is truncated to Semibold, the ink shift is the only channel that
 * still works.
 *
 * Heading ink is deliberately *not* tied to body ink. A reading surface that
 * softens body text must not soften headings with it: the heading level is the
 * document's skeleton, and `#23272C` headings on `#FAF9F5` (14.3:1) read as
 * "washed out" next to the same text at 17.9:1. `heading: "full"` keeps them at
 * the shipped ink while body ink drops, which is what preserves the hierarchy.
 */

window.__ModuleLoader__.load({
  id: "dsh-reading-surface",
  factory(require) {
    const React = require("react");
    const storeModule = require("@deepseek-ai/dsh-client-store");
    if (!storeModule || typeof storeModule.defineStore !== "function") {
      throw new Error("dsh-reading-surface: @deepseek-ai/dsh-client-store did not export defineStore(); this build targets DSH 0.2.x");
    }
    const h = React.createElement;

    /** Settings namespace — the profile entry id declared in cordis.patch.yml. */
    const NAMESPACE = "reading-surface";
    /** Stylesheet tag identity; also the slot ids. */
    const SOURCE = "dsh-reading-surface";
    /** Locale keyspace bound to both registrations' `t()`. */
    const LOCALE_NS = "settings.readingSurface";
    /** Quick row sits between the built-in Appearance (10) and font-size (11) rows. */
    const ROW_ORDER = 10.8;
    /** Fine-tune page sits right after General (0) / Models (10) / Plugins (15). */
    const SECTION_ORDER = 17;
    /** `<html>` attributes that switch the rule-driven layers on. */
    const ATTR_EMPHASIS = "data-rs-emphasis";
    const ATTR_HEADING = "data-rs-heading";

    // ------------------------------------------------------------- palettes
    /**
     * Shipped light values for the tokens this plugin repaints, as the token
     * sheet's own expressions.
     *
     * `overrideTokens` needs a `{ light, dark }` pair per token, so a token only
     * one side redefines needs the other side's shipped value to fill the pair.
     * Keeping the expressions (rather than resolved hex) means a future sheet
     * that re-points a static still flows into the untouched side. `stock` in
     * either selector emits nothing at all — re-emitting a shipped value would
     * pin a token the base theme should stay free to change.
     */
    const STOCK_LIGHT = {
      "--dsw-alias-bg-base": "var(--dsw-static-neutral-bluish-00)",
      "--dsw-alias-bg-layer-1": "var(--dsw-static-neutral-bluish-00)",
      "--dsw-alias-bg-layer-2": "var(--dsw-static-neutral-bluish-00)",
      "--dsw-alias-bg-layer-3": "var(--dsw-static-neutral-bluish-00)",
      "--dsw-alias-bg-overlay": "var(--dsw-static-neutral-bluish-150)",
      "--dsw-alias-bg-module-platform": "var(--dsw-static-neutral-bluish-60)",
      "--dsw-alias-bg-document-preview": "var(--dsw-static-neutral-bluish-100)",
      "--dsw-specific-sidebar-fill": "var(--dsw-static-neutral-bluish-50)",
      "--dsw-alias-link": "var(--dsw-static-deepseek-500)",
      "--dsw-alias-markdown-code-block": "var(--dsw-static-neutral-bluish-50)",
      "--dsw-alias-markdown-code-block-banner": "var(--dsw-static-neutral-bluish-50)",
      "--dsw-alias-markdown-inline-code": "var(--dsw-static-neutral-50)",
      "--dsw-alias-markdown-citation": "var(--dsw-static-neutral-bluish-100)",
      "--dsw-alias-markdown-tag": "var(--dsw-static-neutral-bluish-75)",
      "--dsw-alias-markdown-placeholder": "var(--dsw-static-neutral-bluish-60)",
      "--dsw-alias-markdown-code-segment-selected": "var(--dsw-static-neutral-bluish-00)",
      "--dsw-alias-markdown-code-segment-unselected": "var(--dsw-static-neutral-bluish-75)",
      "--dsw-alias-interactive-bg-hover-solid": "var(--dsw-static-neutral-bluish-75)",
      "--dsw-menu-surface-fill": "#f8f9fa94",
      "--dsw-alias-menu-group-header-fill": "#f8f9faf0",
    };

    const STOCK_DARK = {
      "--dsw-alias-bg-base": "var(--dsw-static-neutral-bluish-950)",
      "--dsw-alias-bg-layer-1": "var(--dsw-static-neutral-bluish-875)",
      "--dsw-alias-bg-layer-2": "var(--dsw-static-neutral-bluish-850)",
      "--dsw-alias-bg-layer-3": "var(--dsw-static-neutral-bluish-800)",
      "--dsw-alias-bg-overlay": "var(--dsw-static-neutral-bluish-700)",
      "--dsw-alias-bg-module-platform": "var(--dsw-static-neutral-bluish-800)",
      "--dsw-alias-bg-document-preview": "var(--dsw-static-neutral-bluish-950)",
      "--dsw-specific-sidebar-fill": "var(--dsw-static-neutral-bluish-900)",
      "--dsw-alias-link": "var(--dsw-static-deepseek-400)",
      "--dsw-alias-markdown-code-block": "var(--dsw-static-neutral-bluish-900)",
      "--dsw-alias-markdown-code-block-banner": "var(--dsw-static-neutral-bluish-850)",
      "--dsw-alias-markdown-inline-code": "var(--dsw-static-neutral-800)",
      "--dsw-alias-markdown-citation": "var(--dsw-static-neutral-bluish-800)",
      "--dsw-alias-markdown-tag": "var(--dsw-static-neutral-bluish-850)",
      "--dsw-alias-markdown-placeholder": "var(--dsw-static-neutral-bluish-850)",
      "--dsw-alias-markdown-code-segment-selected": "var(--dsw-static-neutral-bluish-800)",
      "--dsw-alias-markdown-code-segment-unselected": "var(--dsw-static-neutral-bluish-900)",
      "--dsw-alias-interactive-bg-hover-solid": "var(--dsw-static-neutral-bluish-800)",
      "--dsw-menu-surface-fill": "#43454a73",
      "--dsw-alias-menu-group-header-fill": "#303136f0",
    };

    /**
     * Light surface presets.
     *
     * `paper` is the warm off-white the plugin ships. The base sits at L* 97.9 —
     * about 5% below white in relative luminance, and only C* 2.05 of chroma, so
     * it reads as paper beside white without ever reading as sepia. Body ink at
     * its default (`soft`, `#23272C`) lands at 14.3:1 on it, inside the
     * 12–16.5:1 band that GitHub, Wikipedia, Notion and Obsidian all occupy, and
     * well under the 18.9:1 of black on white that the eye reads as glare.
     *
     * The raised and recessed surfaces are re-derived, not just the page: a
     * palette that only repaints `bg-base` leaves the shipped code block
     * (`#F9FAFB`, L* 98.2) *brighter* than the page, so code would look like it
     * floats. Here every raised surface is lighter than the page (`#FFFDFB`,
     * `#FFFFFF`) and every recessed one is darker (`#F2F0E9`, `#EAE7DE`), which
     * keeps the elevation order the shipped sheet assumes.
     *
     * Two shipped values are also outright defects on white, and this fixes
     * them: inline code `#FAFAFA` on `#FFFFFF` is a 1.01:1 difference, i.e.
     * invisible; the link colour `#4176E6` is 4.23:1, below the 4.5:1 minimum
     * for body text. `#EAE7DE` and `#2F63CF` clear both.
     */
    const LIGHT_PRESETS = {
      paper: {
        "--dsw-alias-bg-base": "#FAF9F5",
        "--dsw-alias-bg-layer-1": "#FFFDFB",
        "--dsw-alias-bg-layer-2": "#FFFFFF",
        "--dsw-alias-bg-layer-3": "#FFFFFF",
        "--dsw-alias-bg-overlay": "#EFEDE5",
        "--dsw-alias-bg-module-platform": "#F2F0E9",
        "--dsw-alias-bg-document-preview": "#EDEAE1",
        "--dsw-specific-sidebar-fill": "#F1EFE8",
        "--dsw-alias-link": "#2F63CF",
        "--dsw-alias-markdown-code-block": "#F2F0E9",
        "--dsw-alias-markdown-code-block-banner": "#EDEAE1",
        "--dsw-alias-markdown-inline-code": "#EAE7DE",
        "--dsw-alias-markdown-citation": "#EFEDE5",
        "--dsw-alias-markdown-tag": "#EFEDE5",
        "--dsw-alias-markdown-placeholder": "#EDEAE1",
        "--dsw-alias-markdown-code-segment-selected": "#FFFDFB",
        "--dsw-alias-markdown-code-segment-unselected": "#EFEDE5",
        "--dsw-alias-interactive-bg-hover-solid": "#EFEDE5",
        "--dsw-menu-surface-fill": "#faf9f594",
        "--dsw-alias-menu-group-header-fill": "#faf9f5f0",
      },
      /**
       * A neutral-cool alternative for people who read the warm tint as yellow.
       * Same luminance ladder, chroma pushed slightly blue instead of amber.
       */
      mist: {
        "--dsw-alias-bg-base": "#F6F7F9",
        "--dsw-alias-bg-layer-1": "#FCFDFE",
        "--dsw-alias-bg-layer-2": "#FFFFFF",
        "--dsw-alias-bg-layer-3": "#FFFFFF",
        "--dsw-alias-bg-overlay": "#EEF1F5",
        "--dsw-alias-bg-module-platform": "#F2F4F7",
        "--dsw-alias-bg-document-preview": "#EDF0F4",
        "--dsw-specific-sidebar-fill": "#F1F3F6",
        "--dsw-alias-link": "#2563EB",
        "--dsw-alias-markdown-code-block": "#F2F4F7",
        "--dsw-alias-markdown-code-block-banner": "#EDF0F4",
        "--dsw-alias-markdown-inline-code": "#EFF2F6",
        "--dsw-alias-markdown-citation": "#EDF0F4",
        "--dsw-alias-markdown-tag": "#EDF0F4",
        "--dsw-alias-markdown-placeholder": "#EDF0F4",
        "--dsw-alias-markdown-code-segment-selected": "#FCFDFE",
        "--dsw-alias-markdown-code-segment-unselected": "#EEF1F5",
        "--dsw-alias-interactive-bg-hover-solid": "#EEF1F5",
        "--dsw-menu-surface-fill": "#f6f7f994",
        "--dsw-alias-menu-group-header-fill": "#f6f7f9f0",
      },
    };

    /**
     * Dark surface presets.
     *
     * `soft` lifts the shipped base (`#151517`, L* 6.8) to `#1A1B1F` (L* 9.8).
     * Same reasoning as the light side: a long transcript reads better with a
     * little less absolute contrast at the top end. Raised surfaces step up
     * roughly L* 3 each, so elevation still reads in a dark room.
     */
    const DARK_PRESETS = {
      soft: {
        "--dsw-alias-bg-base": "#1A1B1F",
        "--dsw-alias-bg-layer-1": "#222329",
        "--dsw-alias-bg-layer-2": "#282A30",
        "--dsw-alias-bg-layer-3": "#2E3037",
        "--dsw-alias-bg-module-platform": "#24262B",
        "--dsw-alias-bg-document-preview": "#1A1B1F",
        "--dsw-specific-sidebar-fill": "#161719",
        "--dsw-alias-link": "#7FB2FF",
        "--dsw-alias-markdown-code-block": "#1F2026",
        "--dsw-alias-markdown-code-block-banner": "#282A30",
        "--dsw-alias-markdown-inline-code": "#2A2C32",
        "--dsw-alias-markdown-citation": "#24262B",
        "--dsw-alias-markdown-tag": "#24262B",
        "--dsw-alias-markdown-placeholder": "#24262B",
        "--dsw-alias-markdown-code-segment-selected": "#2A2C32",
        "--dsw-alias-markdown-code-segment-unselected": "#1F2026",
        "--dsw-alias-interactive-bg-hover-solid": "#26282E",
        "--dsw-menu-surface-fill": "#3e404673",
        "--dsw-alias-menu-group-header-fill": "#2c2e34f0",
      },
    };

    // ------------------------------------------------------------------- ink
    /**
     * Body ink levels, independent of the surface.
     *
     * Five label tokens move together so the hierarchy survives a level change:
     * `primary` (body), `primary-dimmed` (the next step up, used by a few
     * emphasis surfaces), `secondary`, `tertiary` and `caption`. Contrast on
     * paper: soft 14.3 / 6.0 / 4.6 / 3.1, medium 15.7 / 6.8 / 5.2 / 3.3, deep
     * 17.9 / 7.7 / 5.9 / 3.7. On the shipped white the same three land at 15.0 /
     * 16.6 / 18.9 for body, so every level stays legible on every light surface.
     */
    const INK_PRESETS = {
      soft: {
        light: ["#23272C", "#1B1F24", "#5B6067", "#6C727B", "#8A9099"],
        dark: ["#DDE1E7", "#E9ECF1", "#A7ADB6", "#868D96", "#6E747D"],
      },
      medium: {
        light: ["#1B1F24", "#14181C", "#525860", "#646A73", "#838A93"],
        dark: ["#E9ECF1", "#F2F4F8", "#B6BCC4", "#949BA4", "#787F88"],
      },
      deep: {
        light: ["#0F1115", "#0A0C0F", "#4A5057", "#5C626A", "#7A8189"],
        dark: ["#F9FAFB", "#FFFFFF", "#CFD3D6", "#ADB2B8", "#8A9096"],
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

    /**
     * Heading ink, always the full-strength end of the scale regardless of body
     * ink. `#0F1115` on paper is 17.9:1 and `#F9FAFB` on soft graphite 16.5:1 —
     * i.e. the shipped heading contrast, kept while the body drops to 14.3:1.
     */
    const HEADING_INK_LIGHT = "#0F1115";
    const HEADING_INK_DARK = "#F9FAFB";
    /** Emphasised run ink; one step past the deepest body level. */
    const STRONG_INK_LIGHT = "#0B0E12";
    const STRONG_INK_DARK = "#FFFFFF";

    /**
     * Markdown leading, expressed the way the shipped sheet expresses it: a
     * `font` shorthand whose size tracks the user's content font size and whose
     * line-height adds the same delta, so the ratio is preserved when the font
     * size setting changes.
     */
    const LEADING = {
      compact: "calc(21px + var(--dsh-content-font-delta))",
      normal: "calc(24px + var(--dsh-content-font-delta))",
      loose: "calc(28px + var(--dsh-content-font-delta))",
    };

    /** Accepted ids, in the order the controls list them. */
    const LIGHT_IDS = ["paper", "mist", "stock"];
    const DARK_IDS = ["soft", "stock"];
    const INK_IDS = ["soft", "medium", "deep"];
    const HEADING_IDS = ["full", "body"];
    const EMPHASIS_IDS = ["deep", "weight", "stock"];
    const LEADING_IDS = ["compact", "normal", "loose"];

    /** Read one volatile-or-plain config field, validating against the allowed ids. */
    function readField(value, key, allowed, fallback) {
      const raw = value !== null && typeof value === "object" ? value[key] : undefined;
      const plain = raw !== null && typeof raw === "object" && typeof raw.get === "function" ? raw.get() : raw;
      return allowed.includes(plain) ? plain : fallback;
    }

    /** Read one boolean field, tolerating a volatile wrapper. */
    function readFlag(value, key, fallback) {
      const raw = value !== null && typeof value === "object" ? value[key] : undefined;
      const plain = raw !== null && typeof raw === "object" && typeof raw.get === "function" ? raw.get() : raw;
      return typeof plain === "boolean" ? plain : fallback;
    }

    /** Resolve the persisted settings, tolerating a missing or not-yet-loaded form. */
    function readSettings(value) {
      return {
        light: readField(value, "light", LIGHT_IDS, "paper"),
        dark: readField(value, "dark", DARK_IDS, "soft"),
        ink: readField(value, "ink", INK_IDS, "soft"),
        heading: readField(value, "heading", HEADING_IDS, "full"),
        emphasis: readField(value, "emphasis", EMPHASIS_IDS, "deep"),
        leading: readField(value, "leading", LEADING_IDS, "normal"),
        zebra: readFlag(value, "zebra", true),
        codeBorder: readFlag(value, "codeBorder", true),
      };
    }

    /**
     * Fold every selection into the `{ light, dark }` pair map
     * `theme.overrideTokens` requires.
     *
     * Order matters only for readability: surface presets first, then the ink
     * triple, then leading. A later write wins, so ink always overrides a surface
     * preset that happens to mention a label token (none do today, but the order
     * makes the intent explicit).
     */
    function buildTokenMap(settings) {
      const tokens = {};
      const put = (name, light, dark) => {
        tokens[name] = {
          light: light ?? STOCK_LIGHT[name] ?? STOCK_DARK[name],
          dark: dark ?? STOCK_DARK[name] ?? STOCK_LIGHT[name],
        };
      };

      const lightPreset = LIGHT_PRESETS[settings.light] ?? {};
      const darkPreset = DARK_PRESETS[settings.dark] ?? {};
      for (const name of new Set([...Object.keys(lightPreset), ...Object.keys(darkPreset)])) {
        put(name, lightPreset[name], darkPreset[name]);
      }

      const ink = INK_PRESETS[settings.ink] ?? INK_PRESETS.soft;
      INK_TOKENS.forEach((name, index) => put(name, ink.light[index], ink.dark[index]));

      // The stripe is a token, not a `:root` declaration: it references the
      // palette's own layer tokens, and those live on `<body>` (the presenter
      // writes them there), so a `:root` declaration would resolve against
      // `<html>`, find nothing, and fall back to transparent.
      put("--dsh-rs-stripe", "var(--dsw-alias-bg-layer-1)", "var(--dsw-alias-bg-layer-2)");

      const leading = LEADING[settings.leading] ?? LEADING.normal;
      const shorthand = (size) => `${size} / ${leading} var(--dsw-font-family)`;
      put(
        "--dsw-font-markdown-base",
        shorthand("var(--dsh-content-font-size,14px)"),
        shorthand("var(--dsh-content-font-size,14px)")
      );
      put(
        "--dsw-font-markdown-base-strong",
        `600 ${shorthand("var(--dsh-content-font-size,14px)")}`,
        `600 ${shorthand("var(--dsh-content-font-size,14px)")}`
      );

      return tokens;
    }

    // ------------------------------------------------------------- stylesheet
    /**
     * The rule-driven half of the plugin.
     *
     * Everything here is a rule rather than a token because the thing it targets
     * is not exposed as a token: `strong` weight, heading ink (headings inherit
     * the body ink token), the table stripe and the code-block hairline.
     */
    function buildCss() {
      const scope = ':is([class*="_markdown_"], [data-markdown-variant])';
      const chunks = [
        // Ink variables, keyed off the colour scheme the presenter sets on <body>.
        // The stripe is not here: it references the palette's layer tokens, which
        // only resolve on `<body>`, so it travels in the token layer instead.
        ":root{--dsh-rs-heading-ink:" + HEADING_INK_LIGHT + ";--dsh-rs-strong-ink:" + STRONG_INK_LIGHT + "}",
        "body[data-ds-dark-theme]{--dsh-rs-heading-ink:" + HEADING_INK_DARK + ";" +
          "--dsh-rs-strong-ink:" + STRONG_INK_DARK + "}",
      ];

      // Heading ink. Only `full` needs a rule: `body` means "inherit", which is
      // the shipped behaviour, so it stays rule-free on purpose.
      chunks.push(
        "html[" + ATTR_HEADING + '="full"] ' + scope + " :is(h1,h2,h3,h4,h5,h6){\n" +
          "  color:var(--dsh-rs-heading-ink);\n" +
          "}"
      );

      // Emphasis. Specificity (0,2,2) beats the shipped (0,1,1) `strong` rule
      // without `!important`, so disabling this plugin restores the shipped weight.
      chunks.push(
        "html[" + ATTR_EMPHASIS + '="deep"] ' + scope + " strong,\n" +
          "html[" + ATTR_EMPHASIS + '="deep"] ' + scope + " b{\n" +
          "  font-weight:700;\n" +
          "  color:var(--dsh-rs-strong-ink);\n" +
          "}"
      );
      chunks.push(
        "html[" + ATTR_EMPHASIS + '="weight"] ' + scope + " strong,\n" +
          "html[" + ATTR_EMPHASIS + '="weight"] ' + scope + " b{\n" +
          "  font-weight:700;\n" +
          "}"
      );
      // A heading already carries its own weight; emphasis inside one must not
      // stack a second step. This mirrors the shipped `font-weight:inherit`.
      chunks.push(
        "html[" + ATTR_EMPHASIS + "] " + scope + " :is(h1,h2,h3,h4,h5,h6) :is(strong,b){\n" +
          "  font-weight:inherit;\n" +
          "  color:inherit;\n" +
          "}"
      );

      // Optional decorations, keyed off body-level flags so the same stylesheet
      // serves both states.
      chunks.push(
        "html[data-rs-zebra] " + scope + " table tbody tr:nth-child(even){\n" +
          "  background:var(--dsh-rs-stripe);\n" +
          "}"
      );
      chunks.push(
        "html[data-rs-code-border] " + scope + " .md-code-block{\n" +
          "  border:.5px solid var(--dsw-alias-border-l2);\n" +
          "  border-radius:var(--dsw-radius-sm);\n" +
          "  overflow:hidden;\n" +
          "}"
      );

      return chunks.join("\n");
    }

    // ------------------------------------------------------------- row styles
    /** Class names the controls render; `UI_CSS` styles exactly these. */
    const cls = {
      page: "rs-page",
      lead: "rs-lead",
      group: "rs-group",
      groupText: "rs-groupText",
      title: "rs-title",
      desc: "rs-desc",
      control: "rs-control",
      seg: "rs-seg",
      segBtn: "rs-segBtn",
      segBtnOn: "rs-segBtnOn",
      preview: "rs-preview",
      previewLabel: "rs-previewLabel",
      previewBody: "rs-previewBody",
      swatches: "rs-swatches",
      swatch: "rs-swatch",
      swatchOn: "rs-swatchOn",
      swatchName: "rs-swatchName",
    };

    const UI_CSS = [
      // Row rhythm copied from the host's own preference rows: .5px l2 hairline
      // between rows, 16px vertical padding, title 14/22, description 12/18.
      "." + cls.page + "{display:flex;flex-direction:column;width:100%;",
      "font-family:var(--dsw-font-family);color:var(--dsw-alias-label-primary);}",
      "." + cls.lead + "{margin:0 0 4px;font-size:12px;line-height:18px;",
      "color:var(--dsw-alias-label-tertiary);}",
      "." + cls.group + "{display:flex;align-items:center;gap:8px;padding:14px 0;",
      "border-bottom:.5px solid var(--dsw-alias-border-l2);}",
      "." + cls.group + ":last-child{border-bottom:0;}",
      "." + cls.groupText + "{display:flex;flex-direction:column;flex:1;gap:4px;",
      "min-width:0;padding-right:16px;}",
      "." + cls.title + "{font-size:14px;line-height:22px;font-weight:400;}",
      "." + cls.desc + "{font-size:12px;line-height:18px;font-weight:400;",
      "color:var(--dsw-alias-label-tertiary);}",
      "." + cls.control + "{display:inline-flex;flex:none;}",
      "." + cls.seg + "{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;",
      "padding:2px;border-radius:var(--dsw-radius-md);",
      "background:var(--dsw-alias-bg-module-platform);}",
      "." + cls.segBtn + "{appearance:none;box-sizing:border-box;padding:4px 10px;",
      "border-radius:var(--dsw-radius-xs);border:0;background:transparent;cursor:pointer;",
      "font:inherit;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);",
      "white-space:nowrap;transition:background .15s,color .15s;}",
      "." + cls.segBtn + ":hover{background:var(--dsw-alias-interactive-bg-hover);",
      "color:var(--dsw-alias-label-primary);}",
      "." + cls.segBtnOn + "{background:var(--dsw-alias-bg-layer-1);",
      "color:var(--dsw-alias-label-primary);",
      "box-shadow:0 0 0 .5px var(--dsw-alias-border-l2);}",
      "." + cls.segBtn + ":focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);",
      "outline-offset:1px;}",
      // Live preview: renders with the real tokens, so it needs no state of its own.
      "." + cls.preview + "{margin:4px 0 16px;padding:14px 16px;",
      "border:.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);",
      "background:var(--dsw-alias-bg-base);}",
      "." + cls.previewLabel + "{font-size:11px;line-height:16px;letter-spacing:.02em;",
      "text-transform:uppercase;color:var(--dsw-alias-label-caption);margin-bottom:6px;}",
      "." + cls.previewBody + "{font:var(--dsw-font-markdown-base);",
      "color:var(--dsw-alias-label-primary);}",
      "." + cls.previewBody + " h3{font:var(--dsw-font-markdown-h3);margin:0 0 8px;}",
      "." + cls.previewBody + " p{margin:8px 0 0;}",
      // The preview must lie about nothing: it is styled by the same attribute
      // switches the transcript uses, so every option shows its real effect.
      "." + cls.previewBody + " strong{font-weight:600;}",
      "html[" + ATTR_HEADING + '="full"] ' + "." + cls.previewBody + " h3{color:var(--dsh-rs-heading-ink);}",
      "html[" + ATTR_EMPHASIS + '="deep"] ' + "." + cls.previewBody + " strong{font-weight:700;color:var(--dsh-rs-strong-ink);}",
      "html[" + ATTR_EMPHASIS + '="weight"] ' + "." + cls.previewBody + " strong{font-weight:700;}",
      "html[data-rs-zebra] " + "." + cls.previewBody + " table tbody tr:nth-child(even){background:var(--dsh-rs-stripe);}",
      "." + cls.previewBody + " code{font-family:var(--ds-font-family-code);font-size:.875em;",
      "background:var(--dsw-alias-markdown-inline-code);",
      "border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-xs);",
      "padding:0 5px;}",
      "." + cls.swatches + "{display:flex;gap:8px;margin:0 0 4px;flex-wrap:wrap;}",
      "." + cls.swatch + "{appearance:none;display:flex;flex-direction:column;gap:6px;",
      "align-items:flex-start;padding:8px;border-radius:var(--dsw-radius-sm);cursor:pointer;",
      "border:.5px solid var(--dsw-alias-border-l2);background:transparent;}",
      "." + cls.swatchOn + "{border-color:var(--dsw-alias-label-secondary);",
      "box-shadow:0 0 0 .5px var(--dsw-alias-label-secondary);}",
      "." + cls.swatchName + "{font-size:11px;line-height:16px;",
      "color:var(--dsw-alias-label-secondary);}",
    ].join("");

    // ------------------------------------------------------------------ store
    /** Shared UI state: the persisted triple mirrored so both registrations re-render. */
    function createStore() {
      return storeModule.defineStore({
        init: () => ({
          light: "paper",
          dark: "soft",
          ink: "soft",
          heading: "full",
          emphasis: "deep",
          leading: "normal",
          zebra: true,
          codeBorder: true,
          writable: true,
          revision: -1,
        }),
        actions: {
          sync(d, next) {
            Object.assign(d, next);
          },
          pick(d, field, value) {
            d[field] = value;
          },
        },
      });
    }

    // ------------------------------------------------------------ components
    /** One labelled control row: title + description on the left, segmented on the right. */
    function ControlRow(props) {
      const { t, labelKey, options, current, onPick } = props;
      return h(
        "div",
        { className: cls.group },
        h(
          "div",
          { className: cls.groupText },
          h("div", { className: cls.title }, t(labelKey)),
          h("div", { className: cls.desc }, t(labelKey + ".desc"))
        ),
        h(
          "div",
          { className: cls.control },
          h(
            "div",
            { className: cls.seg, role: "group", "aria-label": t(labelKey) },
            options.map((value) =>
              h(
                "button",
                {
                  key: value,
                  type: "button",
                  className: current === value ? cls.segBtn + " " + cls.segBtnOn : cls.segBtn,
                  "aria-pressed": current === value,
                  onClick: () => onPick(value),
                },
                t(labelKey + "." + value)
              )
            )
          )
        )
      );
    }

    /** The live preview card. Reads nothing from state: the tokens are already global. */
    function Preview(props) {
      const { t } = props;
      return h(
        "div",
        { className: cls.preview, "aria-hidden": "true" },
        h("div", { className: cls.previewLabel }, t("preview.label")),
        h(
          "div",
          { className: cls.previewBody },
          h("h3", null, t("preview.heading")),
          h(
            "p",
            null,
            t("preview.before"),
            h("strong", null, t("preview.strong")),
            t("preview.after"),
            h("code", null, t("preview.code"))
          )
        )
      );
    }

    /**
     * The fine-tune page (`settings.section`).
     *
     * Owner props carry `close`; this page never leaves settings, so it does not
     * use it — the shell still owns dismissal.
     */
    function FineTuneSection(props) {
      const { t, useStore, choose } = props;
      // Select primitives rather than the whole state object: the store's snapshot
      // identity changes on every write, so `(s) => s` would re-render on unrelated
      // fields too, and the default `Object.is` comparison would never help.
      const light = useStore((s) => s.light);
      const dark = useStore((s) => s.dark);
      const ink = useStore((s) => s.ink);
      const heading = useStore((s) => s.heading);
      const emphasis = useStore((s) => s.emphasis);
      const leading = useStore((s) => s.leading);
      const zebra = useStore((s) => s.zebra);
      const codeBorder = useStore((s) => s.codeBorder);
      const state = { light, dark, ink, heading, emphasis, leading, zebra, codeBorder };
      return h(
        "div",
        { className: cls.page },
        h("p", { className: cls.lead }, t("page.lead")),
        h(Preview, { t }),
        h(ControlRow, {
          t,
          labelKey: "light",
          options: LIGHT_IDS,
          current: state.light,
          onPick: (value) => choose("light", value),
        }),
        h(ControlRow, {
          t,
          labelKey: "dark",
          options: DARK_IDS,
          current: state.dark,
          onPick: (value) => choose("dark", value),
        }),
        h(ControlRow, {
          t,
          labelKey: "ink",
          options: INK_IDS,
          current: state.ink,
          onPick: (value) => choose("ink", value),
        }),
        h(ControlRow, {
          t,
          labelKey: "heading",
          options: HEADING_IDS,
          current: state.heading,
          onPick: (value) => choose("heading", value),
        }),
        h(ControlRow, {
          t,
          labelKey: "emphasis",
          options: EMPHASIS_IDS,
          current: state.emphasis,
          onPick: (value) => choose("emphasis", value),
        }),
        h(ControlRow, {
          t,
          labelKey: "leading",
          options: LEADING_IDS,
          current: state.leading,
          onPick: (value) => choose("leading", value),
        }),
        h(ControlRow, {
          t,
          labelKey: "zebra",
          options: ["on", "off"],
          current: state.zebra ? "on" : "off",
          onPick: (value) => choose("zebra", value === "on"),
        }),
        h(ControlRow, {
          t,
          labelKey: "codeBorder",
          options: ["on", "off"],
          current: state.codeBorder ? "on" : "off",
          onPick: (value) => choose("codeBorder", value === "on"),
        })
      );
    }

    /** The quick row in General: the three choices worth one click. */
    function QuickRow(props) {
      const { t, useStore, choose } = props;
      const light = useStore((s) => s.light);
      const dark = useStore((s) => s.dark);
      const emphasis = useStore((s) => s.emphasis);
      return h(
        "div",
        { className: cls.page, role: "group", "aria-label": t("title") },
        h(ControlRow, {
          t,
          labelKey: "light",
          options: LIGHT_IDS,
          current: light,
          onPick: (value) => choose("light", value),
        }),
        h(ControlRow, {
          t,
          labelKey: "dark",
          options: DARK_IDS,
          current: dark,
          onPick: (value) => choose("dark", value),
        }),
        h(ControlRow, {
          t,
          labelKey: "emphasis",
          options: EMPHASIS_IDS,
          current: emphasis,
          onPick: (value) => choose("emphasis", value),
        })
      );
    }

    // ------------------------------------------------------------- dictionaries
    const zh = {
      title: "阅读底色",
      "page.lead": "改动立即生效，无需重启。下面每个选项都只影响 Markdown 正文与代码块的呈现。",
      light: "浅色底色",
      "light.desc": "长文阅读用的页面底色，菜单、代码块与侧边栏一起平移。",
      "light.paper": "纸感暖白",
      "light.mist": "中性浅灰",
      "light.stock": "原版纯白",
      dark: "深色底色",
      "dark.desc": "夜间阅读用的底色；正文墨色由下面的「正文墨色」单独控制。",
      "dark.soft": "柔石墨",
      "dark.stock": "原版近黑",
      ink: "正文墨色",
      "ink.desc": "只改正文与次要文字的深浅，标题不受影响。",
      "ink.soft": "柔和",
      "ink.medium": "标准",
      "ink.deep": "浓黑",
      heading: "标题颜色",
      "heading.desc": "标题始终保持最深一级，避免与正文一起变淡。",
      "heading.full": "保持最深",
      "heading.body": "跟随正文",
      emphasis: "粗体强调",
      "emphasis.desc": "中文在 600 字重下几乎看不出加粗，这里换 700 并加深墨色。",
      "emphasis.deep": "加粗 + 加深",
      "emphasis.weight": "只加粗",
      "emphasis.stock": "原样",
      leading: "行高",
      "leading.desc": "Markdown 正文的行距，随字号设置等比缩放。",
      "leading.compact": "紧凑",
      "leading.normal": "标准",
      "leading.loose": "宽松",
      zebra: "表格斑马纹",
      "zebra.desc": "给表格偶数行加一层极浅的底色，横向读数不容易串行。",
      "zebra.on": "开",
      "zebra.off": "关",
      codeBorder: "代码块描边",
      "codeBorder.desc": "给围栏代码块加一圈发丝描边，与页面底色拉开层次。",
      "codeBorder.on": "开",
      "codeBorder.off": "关",
      "preview.label": "实时预览",
      "preview.heading": "标题保持最深一级",
      "preview.before": "正文用当前墨色，",
      "preview.strong": "加粗的短语",
      "preview.after": "应当一眼可见，行内代码 ",
      "preview.code": "dsh --profile web",
    };

    const en = {
      title: "Reading surface",
      "page.lead": "Every change applies immediately, no restart. Each option affects Markdown body text and code blocks only.",
      light: "Light surface",
      "light.desc": "Page tone for long reading; menus, code blocks and the sidebar shift with it.",
      "light.paper": "Paper",
      "light.mist": "Mist",
      "light.stock": "Stock white",
      dark: "Dark surface",
      "dark.desc": "Night-reading base tone; body ink is controlled separately below.",
      "dark.soft": "Soft graphite",
      "dark.stock": "Stock black",
      ink: "Body ink",
      "ink.desc": "Changes body and secondary text only; headings are unaffected.",
      "ink.soft": "Soft",
      "ink.medium": "Standard",
      "ink.deep": "Deep",
      heading: "Heading colour",
      "heading.desc": "Headings stay at the deepest level so they never fade with body text.",
      "heading.full": "Deepest",
      "heading.body": "Follow body",
      emphasis: "Bold emphasis",
      "emphasis.desc": "600 is nearly invisible in Chinese text, so this uses 700 plus a deeper ink.",
      "emphasis.deep": "Bold + ink",
      "emphasis.weight": "Bold only",
      "emphasis.stock": "Shipped",
      leading: "Line height",
      "leading.desc": "Markdown body leading; scales with the font-size setting.",
      "leading.compact": "Compact",
      "leading.normal": "Normal",
      "leading.loose": "Loose",
      zebra: "Table stripes",
      "zebra.desc": "Tints even rows very lightly so the eye keeps its place across a wide table.",
      "zebra.on": "On",
      "zebra.off": "Off",
      codeBorder: "Code-block border",
      "codeBorder.desc": "Adds a hairline around fenced code blocks so they separate from the page.",
      "codeBorder.on": "On",
      "codeBorder.off": "Off",
      "preview.label": "Live preview",
      "preview.heading": "Headings keep the deepest ink",
      "preview.before": "Body text uses the current ink; ",
      "preview.strong": "a bold phrase",
      "preview.after": " should stand out at a glance. Inline code ",
      "preview.code": "dsh --profile web",
    };

    /** Required services (cordis fiber inject). */
    const inject = ["slots", "locale", "theme", "configForms"];

    /**
     * Client plugin body: own the stylesheet, publish the token layer and the two
     * attributes on every settings change, and register both the quick row and
     * the fine-tune page.
     */
    function apply(ctx) {
      ctx.effect(() => {
        const tag = document.createElement("style");
        tag.dataset.plugin = SOURCE;
        tag.dataset.pluginCss = SOURCE + "/surface";
        tag.textContent = buildCss() + "\n" + UI_CSS;
        document.head.appendChild(tag);
        return () => tag.remove();
      }, "dsh-reading-surface: stylesheet");

      ctx.effect(() => ctx.locale.register(LOCALE_NS, { zh, en }), "dsh-reading-surface: dictionaries");
      /** Bound translator for text the shell asks for outside a render (the nav label). */
      const t = ctx.locale.bind(LOCALE_NS);

      const form = ctx.configForms.get(NAMESPACE);
      const store = createStore();

      /** Current settings; the optimistic copy while a write is in flight. */
      let current = readSettings(form.getSnapshot().value);
      /** Writes of ours not yet answered; while > 0 the local copy is authoritative. */
      let pendingWrites = 0;
      /** Removes the token layer this plugin currently owns. */
      let layer = null;
      /** Store actions of the materialized instances; set on first render. */
      let bound = null;

      /**
       * Publish `current` onto the document: the palette and leading as a token
       * layer, the three rule switches as attributes. Replacing the layer under
       * the same source id is how `overrideTokens` handles an update.
       */
      const applySurface = () => {
        layer = ctx.theme.overrideTokens(SOURCE, buildTokenMap(current));
        const root = document.documentElement;
        root.setAttribute(ATTR_EMPHASIS, current.emphasis);
        root.setAttribute(ATTR_HEADING, current.heading);
        root.toggleAttribute("data-rs-zebra", current.zebra === true);
        root.toggleAttribute("data-rs-code-border", current.codeBorder === true);
      };

      const syncStore = (writable, revision) => {
        if (bound !== null) bound.sync({ ...current, writable, revision });
      };

      /**
       * Adopt the durable value unless a write of ours is still in flight — the
       * echo of our own write must not snap a choice back mid-click.
       */
      const refresh = (force) => {
        const snapshot = form.getSnapshot();
        const writable = snapshot.writable !== false;
        if (force === true || pendingWrites === 0) {
          current = readSettings(snapshot.value);
          syncStore(writable, snapshot.revision ?? -1);
          applySurface();
        } else {
          syncStore(writable, snapshot.revision ?? -1);
        }
      };

      const choose = (field, value) => {
        const allowed =
          field === "light" ? LIGHT_IDS
            : field === "dark" ? DARK_IDS
              : field === "ink" ? INK_IDS
                : field === "heading" ? HEADING_IDS
                  : field === "emphasis" ? EMPHASIS_IDS
                    : field === "leading" ? LEADING_IDS
                      : null;
        if (allowed !== null && !allowed.includes(value)) return;
        if (allowed === null && typeof value !== "boolean") return;
        current = { ...current, [field]: value };
        if (bound !== null) bound.pick(field, value);
        applySurface();
        pendingWrites += 1;
        Promise.resolve(form.set(field, value)).then(
          (accepted) => {
            pendingWrites -= 1;
            if (accepted === false) refresh(true);
          },
          (error) => {
            pendingWrites -= 1;
            console.error("dsh-reading-surface: settings write failed; keeping the last accepted value", error);
            refresh(true);
          }
        );
      };

      ctx.effect(() => form.subscribe(() => refresh()), "dsh-reading-surface: settings subscription");
      refresh(true);

      ctx.effect(
        () => () => {
          if (layer !== null) {
            layer();
            layer = null;
          }
          const root = document.documentElement;
          root.removeAttribute(ATTR_EMPHASIS);
          root.removeAttribute(ATTR_HEADING);
          root.removeAttribute("data-rs-zebra");
          root.removeAttribute("data-rs-code-border");
        },
        "dsh-reading-surface: surface teardown"
      );

      // The store definition is shared by both registrations, so the quick row and
      // the fine-tune page always show the same state.
      const injectFace = (actions) => {
        bound = actions;
        syncStore(form.getSnapshot().writable !== false, form.getSnapshot().revision ?? -1);
        return { choose };
      };

      ctx.slots.inject("settings.general.item", () =>
        ctx.slots.register(
          {
            name: "settings.general.item",
            id: SOURCE,
            order: ROW_ORDER,
            locale: LOCALE_NS,
            store,
            inject: injectFace,
          },
          QuickRow
        )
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
            inject: injectFace,
          },
          FineTuneSection
        )
      );
    }

    return { inject, apply };
  },
});
