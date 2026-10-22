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
 * 2. **Markdown emphasis, heading ink, chrome colours and the two optional
 *    decorations → one plugin-owned stylesheet.** These are the things that are *not* tokenised:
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
    // ------------------------------------------------------- syntax & chrome
    /**
     * Syntax-highlighting palette for fenced code blocks.
     *
     * These are `--shiki-*` variables, not DSH tokens: the code block is rendered
     * by shiki with the `css-variables` theme, which emits every span as
     * `style="color:var(--shiki-token-keyword)"`. Overriding the variables
     * therefore repaints a whole block without re-highlighting anything.
     *
     * The shipped palette was designed for a white page and does not survive the
     * move to paper. On `#F2F0E9` seven of the nine shipped colours fall below
     * 4.5:1 — the worst is the comment grey at 2.91:1 — and the other two sit at
     * 4.05:1 and 4.40:1. They are also cold: `#1c7ed6` is a 208° blue on a 45°
     * page, which is close to the complement of the paper and reads as a stain.
     *
     * This palette is built the other way round: hues are pulled into the warm
     * half of the wheel, and every lightness is chosen so the worst case on the
     * *brightest* code-block background (`#F9FAFB`, the stock white surface)
     * still clears 4.5:1. Measured worst values: comment 4.97:1 light, 5.16:1 dark.
     *
     * `--shiki-background` is a `var()` reference rather than a hex literal on
     * purpose: the block's own background comes from
     * `--dsw-alias-markdown-code-block`, which differs per surface preset
     * (`#F2F0E9` paper, `#F2F4F7` mist, `#F9FAFB` stock). Pinning a literal
     * paints a 1.04:1 seam between shiki's background and the container's on every
     * preset except paper.
     */
    const SYNTAX = {
      light: {
        "--shiki-foreground": "#23272C",
        "--shiki-background": "var(--dsw-alias-markdown-code-block)",
        "--shiki-token-constant": "#1b696c",
        "--shiki-token-string": "#317033",
        "--shiki-token-string-expression": "#236d4b",
        "--shiki-token-comment": "#6e6659",
        "--shiki-token-keyword": "#a03f31",
        "--shiki-token-parameter": "#8b5722",
        "--shiki-token-function": "#7048a3",
        "--shiki-token-punctuation": "#5B6067",
        "--shiki-token-link": "var(--dsw-alias-link)",
      },
      dark: {
        "--shiki-foreground": "#DDE1E7",
        "--shiki-background": "var(--dsw-alias-markdown-code-block)",
        "--shiki-token-constant": "#5ebcc0",
        "--shiki-token-string": "#7ec081",
        "--shiki-token-string-expression": "#78c4a0",
        "--shiki-token-comment": "#949188",
        "--shiki-token-keyword": "#dc8372",
        "--shiki-token-parameter": "#d49d63",
        "--shiki-token-function": "#b299e0",
        "--shiki-token-punctuation": "#A7ADB6",
        "--shiki-token-link": "var(--dsw-alias-link)",
      },
    };

    /**
     * Bash command-line syntax highlighting palette.
     * 11 semantic tokens from palette.json (contrast verified against paper/soft/stock >= 4.77:1).
     */
    const SH_TOKENS = {
      light: {
        "--dsh-rs-sh-cmd": "#23272C",
        "--dsh-rs-sh-sub": "#2c406c",
        "--dsh-rs-sh-flag": "#1f6257",
        "--dsh-rs-sh-flag-value": "#3a7268",
        "--dsh-rs-sh-arg": "#565c64",
        "--dsh-rs-sh-path": "#3e444b",
        "--dsh-rs-sh-str": "#765218",
        "--dsh-rs-sh-var": "#18647a",
        "--dsh-rs-sh-op": "#535b67",
        "--dsh-rs-sh-redirect": "#8d4634",
        "--dsh-rs-sh-comment": "#70685c",
      },
      dark: {
        "--dsh-rs-sh-cmd": "#DDE1E7",
        "--dsh-rs-sh-sub": "#9cb5ed",
        "--dsh-rs-sh-flag": "#5ebaa8",
        "--dsh-rs-sh-flag-value": "#5a998c",
        "--dsh-rs-sh-arg": "#9da3ae",
        "--dsh-rs-sh-path": "#c1c6ce",
        "--dsh-rs-sh-str": "#cda057",
        "--dsh-rs-sh-var": "#5ab9d4",
        "--dsh-rs-sh-op": "#97a0ac",
        "--dsh-rs-sh-redirect": "#d6836f",
        "--dsh-rs-sh-comment": "#8e8b82",
      },
    };

    /**
     * Terminal session block palette (prompt low contrast, output muted).
     * 2 semantic tokens from palette.json (contrast verified against paper/soft/stock >= 4.64:1).
     */
    const TERM_TOKENS = {
      light: {
        "--dsh-rs-term-prompt": "#666C75",
        "--dsh-rs-term-output": "#444A53",
      },
      dark: {
        "--dsh-rs-term-prompt": "#868D96",
        "--dsh-rs-term-output": "#B3B8C0",
      },
    };

    /**
     * Chrome colours: everything that is neither body text nor a heading.
     *
     * The split is the whole design argument. Block-level landmarks — the
     * blockquote's left rule, list markers, the table header underline — share
     * **one** accent hue, because they are the page's scaffolding and a reader
     * scans them as a set. Inline code is the opposite: a micro-typographic
     * interruption inside a sentence, so it gets its own treatment (a tinted plate
     * with a hairline) rather than the accent.
     *
     * The accent is a 19° terracotta. Two constraints picked it: it is the
     * complement of the 220° link blue, so "structural" and "clickable" never
     * blur; and it already belongs to the page's warm family, so it reads as ink
     * rather than as decoration.
     *
     * Each light surface gets its own chrome set. A warm sand plate on the cool
     * `mist` page looks like a stain — the same argument as the warm-grey comment
     * colour, one level up — so `mist` gets a 213° cool plate and a 215° accent,
     * and `stock` gets the neutral version. All three are contrast-verified.
     */
    const CHROME_LIGHT = {
      paper: {
        "--dsw-alias-markdown-inline-code": "#EFEAE1",
        "--dsw-alias-markdown-code-block-banner": "#EAE5D9",
        "--dsw-alias-markdown-citation": "#EFECE3",
        "--dsw-alias-markdown-tag": "#ECE8DC",
        "--dsw-alias-markdown-placeholder": "#EDEAE1",
        "--dsh-rs-accent": "#9C5838",
        "--dsh-rs-rule": "#8B887F",
        "--dsh-rs-divider": "#B5B0A6",
        "--dsh-rs-quote-ink": "#4D535A",
        "--dsh-rs-inline-ink": "#74401F",
        "--dsh-rs-inline-border": "#DCD5C5",
        "--dsh-rs-banner-ink": "#584E44",
        "--dsh-rs-stripe": "#F4F1EA",
      },
      mist: {
        "--dsw-alias-markdown-inline-code": "#E9EDF2",
        "--dsw-alias-markdown-code-block-banner": "#E7ECF1",
        "--dsw-alias-markdown-citation": "#EAEEF3",
        "--dsw-alias-markdown-tag": "#E8ECF1",
        "--dsw-alias-markdown-placeholder": "#E9EDF2",
        "--dsh-rs-accent": "#456A9E",
        "--dsh-rs-rule": "#8B8F96",
        "--dsh-rs-divider": "#B4B8BF",
        "--dsh-rs-quote-ink": "#4A525D",
        "--dsh-rs-inline-ink": "#2F4A63",
        "--dsh-rs-inline-border": "#D3DAE2",
        "--dsh-rs-banner-ink": "#46525E",
        "--dsh-rs-stripe": "#EDF0F4",
      },
      stock: {
        "--dsw-alias-markdown-inline-code": "#F2F0EB",
        "--dsw-alias-markdown-code-block-banner": "#F4F2ED",
        "--dsw-alias-markdown-citation": "#F4F2ED",
        "--dsw-alias-markdown-tag": "#F3F1EC",
        "--dsw-alias-markdown-placeholder": "#F4F2ED",
        "--dsh-rs-accent": "#9C5838",
        "--dsh-rs-rule": "#8B887F",
        "--dsh-rs-divider": "#B7B2A8",
        "--dsh-rs-quote-ink": "#4D535A",
        "--dsh-rs-inline-ink": "#74401F",
        "--dsh-rs-inline-border": "#E2DDD2",
        "--dsh-rs-banner-ink": "#584E44",
        "--dsh-rs-stripe": "#F5F3EE",
      },
    };

    /** Dark chrome. One set: the two dark surfaces differ by L* 3, not by hue. */
    const CHROME_DARK = {
      "--dsw-alias-markdown-inline-code": "#27282F",
      "--dsw-alias-markdown-code-block-banner": "#26282E",
      "--dsw-alias-markdown-citation": "#272930",
      "--dsw-alias-markdown-tag": "#292B33",
      "--dsw-alias-markdown-placeholder": "#25272D",
      // 31° amber rather than paper's 19° terracotta: on a dark ground a
      // low-saturation red-brown turns to dried blood, so the hue rotates
      // clockwise toward candlelight and the lightness lifts from L* 45 to 70.
      "--dsh-rs-accent": "#CCA376",
      "--dsh-rs-rule": "#706B65",
      "--dsh-rs-divider": "#5E5A55",
      "--dsh-rs-quote-ink": "#B0B6BF",
      "--dsh-rs-inline-ink": "#EAB595",
      "--dsh-rs-inline-border": "#3C3E49",
      "--dsh-rs-banner-ink": "#C8BDB2",
      "--dsh-rs-stripe": "#212328",
    };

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
        chrome: readFlag(value, "chrome", true),
        shellColors: readFlag(value, "shellColors", true),
        sessionBlocks: readFlag(value, "sessionBlocks", true),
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

      // Syntax highlighting. These are `--shiki-*` variables rather than DSH
      // tokens, but they travel through the same layer for the same reason: the
      // presenter writes them onto `<body>`, where shiki's inline `var()` lookups
      // resolve, and unloading the plugin removes them with everything else.
      for (const [name, light] of Object.entries(SYNTAX.light)) {
        put(name, light, SYNTAX.dark[name]);
      }

      // Bash command-line highlighting tokens.
      for (const [name, light] of Object.entries(SH_TOKENS.light)) {
        put(name, light, SH_TOKENS.dark[name]);
      }

      // Terminal session highlighting tokens.
      for (const [name, light] of Object.entries(TERM_TOKENS.light)) {
        put(name, light, TERM_TOKENS.dark[name]);
      }

      // Chrome. The light set follows the surface preset — a warm plate on the cool
      // `mist` page would read as a stain — while the dark set is shared, because
      // the two dark surfaces differ by L* 3 and not by hue.
      const chrome = CHROME_LIGHT[settings.light] ?? CHROME_LIGHT.paper;
      for (const [name, light] of Object.entries(chrome)) {
        put(name, light, CHROME_DARK[name]);
      }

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

      // ── chrome ────────────────────────────────────────────────────────────
      // Everything below targets an element that has no token of its own. The
      // colours themselves arrive as `--dsh-rs-*` variables from the token layer,
      // so this block never hardcodes a hex value — switching surface preset
      // repaints these elements without touching the stylesheet.

      // Inline code: a tinted plate with a hairline. The shipped rule already
      // paints a background from `--dsw-alias-markdown-inline-code`; what it does
      // not do is give the text its own ink or the plate a visible edge, which is
      // why the shipped chip reads as a smudge rather than as an object.
      chunks.push(
        "html[data-rs-chrome] " + scope + " :not(pre) > code{\n" +
          "  color:var(--dsh-rs-inline-ink);\n" +
          "  border:1px solid var(--dsh-rs-inline-border);\n" +
          "}"
      );

      // Blockquote: the accent rule plus a half-step down in ink. The shipped
      // blockquote reuses `--dsw-alias-label-caption` for the rule, which is the
      // same grey as a disabled control — it says "unavailable", not "quoted".
      chunks.push(
        "html[data-rs-chrome] " + scope + " blockquote{\n" +
          "  border-left-color:var(--dsh-rs-accent);\n" +
          "  color:var(--dsh-rs-quote-ink);\n" +
          "}"
      );

      // List markers and the table header underline share the accent: they are the
      // page's scaffolding, and a reader scans them as one set.
      chunks.push(
        "html[data-rs-chrome] " + scope + " li::marker{\n" +
          "  color:var(--dsh-rs-accent);\n" +
          "}"
      );
      chunks.push(
        "html[data-rs-chrome] " + scope + " table th{\n" +
          "  border-bottom-color:var(--dsh-rs-accent);\n" +
          "}"
      );

      // Rules and cell borders use a solid neutral instead of a translucent black: a
      // translucent hairline composites against whatever is behind it, so on paper
      // it drifts grey and on the dark surface it nearly disappears.
      //
      // They use `--dsh-rs-divider`, not `--dsh-rs-rule`. The two are deliberately
      // different values. A divider is punctuation between blocks — the table already
      // has zebra stripes doing the tracking work, and an `hr` is just a breath — so
      // it sits around 2:1. A code-block border is a container edge, where WCAG 1.4.11's
      // 3:1 genuinely applies: at less than that the reader cannot tell "this is code"
      // from "this is prose". Sharing one value made every divider as heavy as the
      // blockquote accent, which inverted the hierarchy.
      chunks.push(
        "html[data-rs-chrome] " + scope + " hr{\n" +
          "  background:var(--dsh-rs-divider);\n" +
          "}"
      );
      chunks.push(
        "html[data-rs-chrome] " + scope + " table td{\n" +
          "  border-bottom-color:var(--dsh-rs-divider);\n" +
          "}"
      );

      // The code-block banner shows the language name and the copy button.
      //
      // Setting `color` on the banner container alone does not work: the language
      // label carries its own colour rule (`._infostring_*` sets
      // `var(--dsw-alias-label-primary)`, the toolbar variant `._language_*` sets
      // `var(--dsw-alias-label-tertiary)`), and a rule on the element itself always
      // beats an inherited value. So the banner and its textual descendants are
      // targeted together. Buttons are excluded on purpose — the copy button has its
      // own hover/active colours that should keep working.
      chunks.push(
        "html[data-rs-chrome] " + scope + " [data-code-block-banner],\n" +
          "html[data-rs-chrome] " + scope + " [data-code-block-banner] :is(span,div){\n" +
          "  color:var(--dsh-rs-banner-ink);\n" +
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
          "  border:.5px solid var(--dsh-rs-rule);\n" +
          "  border-radius:var(--dsw-radius-sm);\n" +
          "  overflow:hidden;\n" +
          "}"
      );

      // ── Bash command line syntax highlighting ─────────────────────────────
      // Targets [data-command-text] within terminal blocks across the UI.
      // Note: [data-command-text] sits in the terminal header, NOT inside Markdown
      // containers, so the rule is deliberately not scoped to _markdown_.
      // Terminal output is handled by ANSI-to-HTML parser and already supports ANSI colors;
      // do not perform heuristic coloring on plain output.
      const shRules = [
        [".rs-sh-cmd", "--dsh-rs-sh-cmd"],
        [".rs-sh-sub", "--dsh-rs-sh-sub"],
        [".rs-sh-flag", "--dsh-rs-sh-flag"],
        [":is(.rs-sh-flag-value, .rs-sh-flagValue)", "--dsh-rs-sh-flag-value"],
        [".rs-sh-arg", "--dsh-rs-sh-arg"],
        [".rs-sh-path", "--dsh-rs-sh-path"],
        [".rs-sh-str", "--dsh-rs-sh-str"],
        [".rs-sh-var", "--dsh-rs-sh-var"],
        [".rs-sh-op", "--dsh-rs-sh-op"],
        [".rs-sh-redirect", "--dsh-rs-sh-redirect"],
        [".rs-sh-comment", "--dsh-rs-sh-comment"],
      ];
      for (const [selector, varName] of shRules) {
        chunks.push(
          "html[data-rs-shell] [data-command-text] " + selector + "{\n" +
            "  color:var(" + varName + ");\n" +
            "}"
        );
      }

      // ── Terminal session code block highlighting ─────────────────────────
      // Fenced code blocks identified as terminal sessions: prompt low-contrast,
      // command tokens colored via existing bash tokenizer classes, output lines muted.
      for (const [selector, varName] of shRules) {
        chunks.push(
          "html[data-rs-term] .md-code-block pre " + selector + "{\n" +
            "  color:var(" + varName + ");\n" +
            "}"
        );
      }
      chunks.push(
        "html[data-rs-term] .md-code-block pre .rs-term-prompt{\n" +
          "  color:var(--dsh-rs-term-prompt);\n" +
          "}"
      );
      chunks.push(
        "html[data-rs-term] .md-code-block pre .rs-term-output{\n" +
          "  color:var(--dsh-rs-term-output);\n" +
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
          chrome: true,
          shellColors: true,
          sessionBlocks: true,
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
      const chrome = useStore((s) => s.chrome);
      const shellColors = useStore((s) => s.shellColors);
      const sessionBlocks = useStore((s) => s.sessionBlocks);
      const zebra = useStore((s) => s.zebra);
      const codeBorder = useStore((s) => s.codeBorder);
      const state = { light, dark, ink, heading, emphasis, leading, chrome, shellColors, sessionBlocks, zebra, codeBorder };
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
          labelKey: "chrome",
          options: ["on", "off"],
          current: state.chrome ? "on" : "off",
          onPick: (value) => choose("chrome", value === "on"),
        }),
        h(ControlRow, {
          t,
          labelKey: "shellColors",
          options: ["on", "off"],
          current: state.shellColors ? "on" : "off",
          onPick: (value) => choose("shellColors", value === "on"),
        }),
        h(ControlRow, {
          t,
          labelKey: "sessionBlocks",
          options: ["on", "off"],
          current: state.sessionBlocks ? "on" : "off",
          onPick: (value) => choose("sessionBlocks", value === "on"),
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
      chrome: "非正文着色",
      "chrome.desc": "行内代码、引用线、列表符号、分隔线、表格线与代码块标题条上色，正文与标题不受影响。",
      "chrome.on": "开",
      "chrome.off": "关",
      shellColors: "命令行着色",
      "shellColors.desc": "给终端块里的命令、子命令、选项、路径与参数分别上色，输出内容保持原样。",
      "shellColors.on": "开",
      "shellColors.off": "关",
      sessionBlocks: "终端会话代码块",
      "sessionBlocks.desc": "提示符淡化、命令行着色、输出保持单色，改善终端会话的可读性。",
      "sessionBlocks.on": "开",
      "sessionBlocks.off": "关",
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
      chrome: "Coloured chrome",
      "chrome.desc": "Tints inline code, blockquote rules, list markers, dividers, table borders and the code-block banner. Body text and headings are untouched.",
      "chrome.on": "On",
      "chrome.off": "Off",
      shellColors: "Shell command colors",
      "shellColors.desc": "Tints commands, subcommands, flags, paths and arguments in terminal blocks. Command output is untouched.",
      "shellColors.on": "On",
      "shellColors.off": "Off",
      sessionBlocks: "Terminal session blocks",
      "sessionBlocks.desc": "Mutes prompts and outputs while highlighting commands in terminal session code blocks.",
      "sessionBlocks.on": "On",
      "sessionBlocks.off": "Off",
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

    // ----------------------------------------------------------- tokenizer
    /**
     * Pure bash command line tokenizer.
     * Inlined from /tmp/dsh/work/tokenizer/tokenize.mjs (passes 65 test cases).
     * Tokenizes a command line into 11 semantic token types + "space".
     *
     * Heuristics note: Known limitations (e.g. find -exec boolean flags,
     * 2>/dev/null path splitting, heredoc bodies) are accepted heuristics;
     * any misclassification only shifts hue/contrast slightly and does not
     * affect readability or text fidelity.
     */
    const PREFIX_COMMANDS = new Set([
      "sudo", "env", "nohup", "time", "doas", "pkexec", "xargs", "exec", "command", "builtin",
    ]);

    const NO_SUB_COMMANDS = new Set([
      "cat", "ls", "grep", "egrep", "fgrep", "rg", "ag",
      "echo", "printf", "cd", "pwd", "rm", "cp", "mv",
      "mkdir", "rmdir", "touch", "head", "tail", "less", "more",
      "find", "sed", "awk", "chmod", "chown", "chgrp",
      "ps", "kill", "pkill", "killall", "top", "htop",
      "df", "du", "free", "uname", "whoami", "id", "hostname",
      "ping", "curl", "wget", "ssh", "scp", "rsync",
      "tar", "gzip", "gunzip", "zip", "unzip", "bzip2", "xz",
      "sleep", "date", "clear", "export", "unset", "alias", "unalias",
      "which", "whereis", "type", "man", "source", "exit", "return",
    ]);

    const REDIR_REGEX = /^(?:(\d+>&-)|(\d+>&[0-9]+)|(&>>|&>)|(\d*>>)|(\d*>)|(<<<)|(<<-?[a-zA-Z0-9_]+)|(<<-?)|(\d*<[>&]?)|(<>))/;

    const LONG_FLAG_WITH_EQ = /^--[a-zA-Z0-9][-a-zA-Z0-9_]*=/;
    const LONG_FLAG = /^--[a-zA-Z0-9][-a-zA-Z0-9_]*/;
    const SHORT_FLAG_WITH_EQ = /^-[a-zA-Z0-9]=/;
    const SHORT_FLAG = /^-[a-zA-Z0-9]+/;

    function isPath(w) {
      if (w === "." || w === ".." || w === "~") return true;
      if (w.includes("/")) return true;
      if (w.startsWith("./") || w.startsWith("../") || w.startsWith("~/")) return true;
      if (/^\.[a-zA-Z0-9_-]+$/.test(w)) return true;
      if (/\.(sh|bash|zsh|py|pyc|js|mjs|cjs|ts|tsx|jsx|json|ya?ml|toml|ini|xml|html?|css|txt|md|markdown|tar|gz|tgz|bz2|xz|zip|7z|c|cpp|cc|h|hpp|rs|go|java|rb|php|log|conf|cfg|env|png|jpe?g|gif|svg|webp|pdf|sql|lock)$/i.test(w)) {
        return true;
      }
      return false;
    }

    function tokenize(command) {
      if (typeof command !== "string" || command.length === 0) return [];
      const n = command.length;
      const tokens = [];
      let i = 0;

      // Command segment state
      let seenCmd = false;
      let currentCmd = "";
      let inPrefix = false;
      let seenSub = false;
      let expectFlagValue = false;
      let expectRedirTarget = false;

      while (i < n) {
        // 1. Continuous whitespace -> type "space"
        if (command[i] === " " || command[i] === "\t") {
          let j = i + 1;
          while (j < n && (command[j] === " " || command[j] === "\t")) j++;
          tokens.push({ type: "space", start: i, end: j, text: command.slice(i, j) });
          i = j;
          continue;
        }

        // 2. Comments: # at word start to end of line -> type "comment"
        const atWordStart = i === 0 || tokens[tokens.length - 1].type === "space";
        if (atWordStart && command[i] === "#") {
          tokens.push({ type: "comment", start: i, end: n, text: command.slice(i) });
          break;
        }

        // 3. Redirections: >, >>, 2>&1, 2>, &>, <<EOF, etc. -> type "redirect"
        const redirMatch = command.slice(i).match(REDIR_REGEX);
        if (redirMatch) {
          const matchText = redirMatch[0];
          tokens.push({ type: "redirect", start: i, end: i + matchText.length, text: matchText });
          expectFlagValue = false;
          // Standalone fd redirects (2>&1, 2>&-) and here-docs with inline delimiter (<<EOF) don't expect a following file
          if (!/^\d*>&[0-9-]+$/.test(matchText) && !/^<<-?[a-zA-Z0-9_]+$/.test(matchText)) {
            expectRedirTarget = true;
          }
          i += matchText.length;
          continue;
        }

        // 4. Control operators: ||, &&, |;, ;&, ;, |, &, (, ) -> type "op"
        if (command.slice(i, i + 2) === "||" || command.slice(i, i + 2) === "&&" || command.slice(i, i + 2) === ";;") {
          const opText = command.slice(i, i + 2);
          tokens.push({ type: "op", start: i, end: i + 2, text: opText });
          seenCmd = false;
          currentCmd = "";
          inPrefix = false;
          seenSub = false;
          expectFlagValue = false;
          expectRedirTarget = false;
          i += 2;
          continue;
        }
        if (command[i] === "|" || command[i] === ";" || command[i] === "&" || command[i] === "(" || command[i] === ")") {
          const opText = command[i];
          tokens.push({ type: "op", start: i, end: i + 1, text: opText });
          seenCmd = false;
          currentCmd = "";
          inPrefix = false;
          seenSub = false;
          expectFlagValue = false;
          expectRedirTarget = false;
          i += 1;
          continue;
        }

        // 5. Quoted string literals: $'ansi-c', "double", 'single' -> type "str"
        if (command[i] === "$" && command[i + 1] === "'") {
          let j = i + 2;
          while (j < n) {
            if (command[j] === "\\") {
              j += 2;
            } else if (command[j] === "'") {
              j++;
              break;
            } else {
              j++;
            }
          }
          tokens.push({ type: "str", start: i, end: j, text: command.slice(i, j) });
          expectFlagValue = false;
          expectRedirTarget = false;
          i = j;
          continue;
        }
        if (command[i] === '"') {
          let j = i + 1;
          while (j < n) {
            if (command[j] === "\\") {
              j += 2;
            } else if (command[j] === '"') {
              j++;
              break;
            } else {
              j++;
            }
          }
          tokens.push({ type: "str", start: i, end: j, text: command.slice(i, j) });
          expectFlagValue = false;
          expectRedirTarget = false;
          i = j;
          continue;
        }
        if (command[i] === "'") {
          let j = i + 1;
          while (j < n && command[j] !== "'") {
            j++;
          }
          if (j < n && command[j] === "'") j++;
          tokens.push({ type: "str", start: i, end: j, text: command.slice(i, j) });
          expectFlagValue = false;
          expectRedirTarget = false;
          i = j;
          continue;
        }

        // 6. Variables and expansions: `cmd`, $(cmd), ${var}, $VAR -> type "var"
        if (command[i] === "`") {
          let j = i + 1;
          while (j < n) {
            if (command[j] === "\\") {
              j += 2;
            } else if (command[j] === "`") {
              j++;
              break;
            } else {
              j++;
            }
          }
          tokens.push({ type: "var", start: i, end: j, text: command.slice(i, j) });
          expectFlagValue = false;
          expectRedirTarget = false;
          i = j;
          continue;
        }
        if (command[i] === "$" && command[i + 1] === "(") {
          let j = i + 2;
          let depth = 1;
          while (j < n && depth > 0) {
            const ch = command[j];
            if (ch === "\\") {
              j += 2;
              continue;
            }
            if (ch === '"' || ch === "'") {
              const q = ch;
              j++;
              while (j < n) {
                if (q === '"' && command[j] === "\\") j += 2;
                else if (command[j] === q) { j++; break; }
                else j++;
              }
              continue;
            }
            if (ch === "(") { depth++; j++; }
            else if (ch === ")") { depth--; j++; }
            else j++;
          }
          tokens.push({ type: "var", start: i, end: j, text: command.slice(i, j) });
          expectFlagValue = false;
          expectRedirTarget = false;
          i = j;
          continue;
        }
        if (command[i] === "$" && command[i + 1] === "{") {
          let j = i + 2;
          let depth = 1;
          while (j < n && depth > 0) {
            const ch = command[j];
            if (ch === "\\") {
              j += 2;
              continue;
            }
            if (ch === '"' || ch === "'") {
              const q = ch;
              j++;
              while (j < n) {
                if (q === '"' && command[j] === "\\") j += 2;
                else if (command[j] === q) { j++; break; }
                else j++;
              }
              continue;
            }
            if (ch === "{") { depth++; j++; }
            else if (ch === "}") { depth--; j++; }
            else j++;
          }
          tokens.push({ type: "var", start: i, end: j, text: command.slice(i, j) });
          expectFlagValue = false;
          expectRedirTarget = false;
          i = j;
          continue;
        }
        if (command[i] === "$" && i + 1 < n) {
          const next = command[i + 1];
          let j = -1;
          if (/^[0-9?!*@#$]/.test(next)) {
            j = i + 2;
          } else if (/^[a-zA-Z_]/.test(next)) {
            j = i + 2;
            while (j < n && /[a-zA-Z0-9_]/.test(command[j])) j++;
          }
          if (j > 0) {
            tokens.push({ type: "var", start: i, end: j, text: command.slice(i, j) });
            expectFlagValue = false;
            expectRedirTarget = false;
            i = j;
            continue;
          }
        }

        // 7. Option flags: --long, --long=, -f=, -f, -la, -- -> type "flag"
        if (command[i] === "-") {
          // Standalone option delimiter --
          if (command.slice(i, i + 2) === "--" && (i + 2 === n || command[i + 2] === " " || command[i + 2] === "\t")) {
            tokens.push({ type: "flag", start: i, end: i + 2, text: "--" });
            expectFlagValue = false;
            expectRedirTarget = false;
            i += 2;
            continue;
          }
          // Long option with '=': --header=
          const longEqMatch = command.slice(i).match(LONG_FLAG_WITH_EQ);
          if (longEqMatch) {
            const flagText = longEqMatch[0];
            tokens.push({ type: "flag", start: i, end: i + flagText.length, text: flagText });
            expectFlagValue = true;
            expectRedirTarget = false;
            i += flagText.length;
            continue;
          }
          // Long option without '=': --profile, --dry-run
          const longMatch = command.slice(i).match(LONG_FLAG);
          if (longMatch) {
            const flagText = longMatch[0];
            tokens.push({ type: "flag", start: i, end: i + flagText.length, text: flagText });
            expectFlagValue = true;
            expectRedirTarget = false;
            i += flagText.length;
            continue;
          }
          // Short option with '=': -f=
          const shortEqMatch = command.slice(i).match(SHORT_FLAG_WITH_EQ);
          if (shortEqMatch) {
            const flagText = shortEqMatch[0];
            tokens.push({ type: "flag", start: i, end: i + flagText.length, text: flagText });
            expectFlagValue = true;
            expectRedirTarget = false;
            i += flagText.length;
            continue;
          }
          // Short option without '=': -f, -la, -xzf
          const shortMatch = command.slice(i).match(SHORT_FLAG);
          if (shortMatch) {
            const flagText = shortMatch[0];
            tokens.push({ type: "flag", start: i, end: i + flagText.length, text: flagText });
            // Merged short option (-la, -xzf, -abc) does not take following flagValue;
            // single short option (-f, -n, -s, -5) expects next non-whitespace token as flagValue.
            const isMerged = flagText.length > 2;
            expectFlagValue = !isMerged;
            expectRedirTarget = false;
            i += flagText.length;
            continue;
          }
        }

        // 8. Bare word: cmd, sub, flagValue, path, arg
        let j = i;
        while (j < n) {
          const ch = command[j];
          if (ch === " " || ch === "\t") break;
          if (ch === "|" || ch === "&" || ch === ";" || ch === "(" || ch === ")") break;
          if (ch === "<" || ch === ">") break;
          if (ch === '"' || ch === "'") break;
          if (ch === "\\") {
            j += 2; // escaped char
            continue;
          }
          j++;
        }
        const text = command.slice(i, j);
        let type = "arg";

        if (expectFlagValue) {
          type = "flagValue";
          expectFlagValue = false;
        } else if (expectRedirTarget) {
          type = isPath(text) ? "path" : "arg";
          expectRedirTarget = false;
        } else if (!seenCmd) {
          // Variable assignment preceding command (e.g. FOO=bar node app.js)
          if (/^[a-zA-Z_][a-zA-Z0-9_]*=/.test(text)) {
            type = "arg";
          } else {
            type = "cmd";
            seenCmd = true;
            if (PREFIX_COMMANDS.has(text)) {
              inPrefix = true;
            } else {
              currentCmd = text;
              inPrefix = false;
            }
          }
        } else if (inPrefix) {
          if (/^[a-zA-Z_][a-zA-Z0-9_]*=/.test(text)) {
            type = "arg";
          } else {
            type = "cmd";
            inPrefix = false;
            currentCmd = text;
          }
        } else if (isPath(text)) {
          type = "path";
        } else if (!seenSub && !NO_SUB_COMMANDS.has(currentCmd)) {
          type = "sub";
          seenSub = true;
        } else {
          type = "arg";
        }

        tokens.push({ type, start: i, end: j, text });
        i = j;
      }

      return tokens;
    }

    /**
     * Render a command line string into DOM nodes.
     * Non-space tokens are wrapped in <span> with semantic classes; space tokens
     * are plain text nodes to minimize DOM node count and preserve clean copy.
     * textContent / createTextNode are strictly used; innerHTML is never touched.
     */
    function renderCommand(command, doc = (typeof document !== "undefined" ? document : null)) {
      if (typeof command !== "string" || command.length === 0) return [];
      const tokens = tokenize(command);
      const nodes = [];
      const createText = (text) => {
        if (doc && typeof doc.createTextNode === "function") {
          return doc.createTextNode(text);
        }
        return { nodeType: 3, nodeValue: text, textContent: text };
      };
      const createElement = (tag) => {
        if (doc && typeof doc.createElement === "function") {
          return doc.createElement(tag);
        }
        return { nodeType: 1, tagName: tag.toUpperCase(), dataset: {}, textContent: "", className: "" };
      };

      for (const token of tokens) {
        if (token.type === "space") {
          nodes.push(createText(token.text));
        } else {
          const span = createElement("span");
          span.className = token.type === "flagValue" ? "rs-sh-flag-value rs-sh-flagValue" : "rs-sh-" + token.type;
          span.textContent = token.text;
          nodes.push(span);
        }
      }
      return nodes;
    }

    /**
     * Highlight a single [data-command-text] element idempotently.
     *
     * Anti-self-excitation mechanism (防自激原理):
     * When this function replaces children with token spans, the element's textContent
     * remains identical to the original command string (since span contents sum to the
     * exact original text). Immediately before/after mutation, we record
     * el.dataset.rsShSource = text.
     * On subsequent MutationObserver invocations triggered by our own DOM write,
     * el.dataset.rsShSource === el.textContent evaluates to TRUE immediately.
     * This stops re-processing at the guard, preventing infinite mutation cycles.
     */
    function highlightElement(el) {
      if (!el) return;
      const text = el.textContent;
      if (typeof text !== "string") return;
      const source = el.dataset ? el.dataset.rsShSource : (typeof el.getAttribute === "function" ? el.getAttribute("data-rs-sh-source") : undefined);
      if (source === text) {
        return;
      }
      // Defensive length limit: commands > 2000 chars are skipped to avoid excessive DOM nodes
      if (text.length > 2000) {
        return;
      }
      const doc = el.ownerDocument || (typeof document !== "undefined" ? document : null);
      const nodes = renderCommand(text, doc);
      if (nodes.length === 0) return;

      if (el.dataset) {
        el.dataset.rsShSource = text;
      }
      if (typeof el.setAttribute === "function") {
        el.setAttribute("data-rs-sh-source", text);
      }

      if (typeof el.replaceChildren === "function") {
        el.replaceChildren(...nodes);
      } else {
        el.textContent = "";
        for (const node of nodes) {
          if (typeof el.appendChild === "function") el.appendChild(node);
        }
      }

      if (el.dataset) {
        el.dataset.rsShSource = text;
      }
      if (typeof el.setAttribute === "function") {
        el.setAttribute("data-rs-sh-source", text);
      }
    }

    /**
     * Install MutationObserver to observe terminal command lines and apply syntax highlighting.
     * Returns a disposer function for cleanup.
     */
    function installShellHighlighting() {
      if (
        typeof document === "undefined" ||
        typeof MutationObserver === "undefined" ||
        !document.body ||
        typeof document.querySelectorAll !== "function"
      ) {
        return () => {};
      }

      // Initial pass on existing command text nodes
      try {
        const initial = document.querySelectorAll("[data-command-text]");
        for (const el of initial) {
          highlightElement(el);
        }
      } catch (err) {
        console.error("dsh-reading-surface: initial command highlighting error", err);
      }

      const observer = new MutationObserver((mutations) => {
        for (const record of mutations) {
          if (record.target && record.target.nodeType === 1) {
            if (record.target.hasAttribute("data-command-text")) {
              highlightElement(record.target);
            }
          }
          if (record.addedNodes && record.addedNodes.length > 0) {
            for (const node of record.addedNodes) {
              if (node.nodeType === 1) {
                if (node.hasAttribute("data-command-text")) {
                  highlightElement(node);
                } else if (typeof node.querySelectorAll === "function") {
                  const matches = node.querySelectorAll("[data-command-text]");
                  for (const match of matches) {
                    highlightElement(match);
                  }
                }
              }
            }
          }
        }
      });

      observer.observe(document.body, { childList: true, subtree: true });

      return function teardownShellHighlighting() {
        observer.disconnect();
        try {
          const highlighted = document.querySelectorAll("[data-command-text][data-rs-sh-source]");
          for (const el of highlighted) {
            const source = (el.dataset && el.dataset.rsShSource) || (typeof el.getAttribute === "function" ? el.getAttribute("data-rs-sh-source") : null) || el.textContent;
            if (el.dataset) {
              delete el.dataset.rsShSource;
            }
            if (typeof el.removeAttribute === "function") {
              el.removeAttribute("data-rs-sh-source");
            }
            el.textContent = source;
          }
        } catch (err) {
          console.error("dsh-reading-surface: command highlighting teardown error", err);
        }
      };
    }

    // -------------------------------------------------- terminal session blocks
    /**
     * Allowed language tags for terminal session detection.
     */
    const TERM_VALID_LANGS = new Set([
      "bash",
      "sh",
      "shell",
      "zsh",
      "fish",
      "shellscript",
      "console",
      "shell-session",
      "sh-session",
      "terminal",
      "term",
      "bash-session",
    ]);

    const TERM_STRONG_PROMPT_REGEX = /^([ \t]*([$❯➜%]))([ \t]+|(?=\r?$))([\s\S]*)$/;
    const TERM_ROOT_PROMPT_REGEX = /^([ \t]*#)([ \t]+|(?=\r?$))([\s\S]*)$/;
    const TERM_CONT_PROMPT_REGEX = /^([ \t]*(>|\.\.\.|\.\.))([ \t]+|(?=\r?$))([\s\S]*)$/;

    /**
     * Parse fenced code block text to check if it represents a terminal session.
     * Inlined from /tmp/dsh/work/term-detect/detect.mjs (passes 47 test cases).
     *
     * @param {string} code - Full text of code block
     * @param {string} lang - Language identifier from code-block banner
     * @returns {null | Array<{kind: 'command'|'output', prompt: string|null, text: string}>}
     */
    function parseTerminalSession(code, lang) {
      if (!lang || typeof lang !== "string") {
        return null;
      }
      const normLang = lang.trim().toLowerCase();
      if (!TERM_VALID_LANGS.has(normLang)) {
        return null;
      }

      if (typeof code !== "string" || code === "") {
        return null;
      }

      const lines = code.split("\n");

      let hasStrongPromptWithContent = false;
      for (const line of lines) {
        const sm = line.match(TERM_STRONG_PROMPT_REGEX);
        if (sm) {
          const rest = sm[4];
          if (rest.trim() !== "") {
            hasStrongPromptWithContent = true;
            break;
          }
        }
      }

      const isConsole = normLang === "console";
      const allowRoot = hasStrongPromptWithContent || isConsole;

      if (!hasStrongPromptWithContent && !allowRoot) {
        return null;
      }

      const rows = [];
      let lastWasCommand = false;
      let hasValidCommandWithContent = false;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        const strongMatch = line.match(TERM_STRONG_PROMPT_REGEX);
        if (strongMatch) {
          const prompt = strongMatch[1] + strongMatch[3];
          const text = strongMatch[4];
          if (text.trim() !== "") {
            hasValidCommandWithContent = true;
          }
          rows.push({ kind: "command", prompt, text });
          lastWasCommand = true;
          continue;
        }

        if (allowRoot) {
          const rootMatch = line.match(TERM_ROOT_PROMPT_REGEX);
          if (rootMatch) {
            const prompt = rootMatch[1] + rootMatch[2];
            const text = rootMatch[3];
            if (text.trim() !== "") {
              hasValidCommandWithContent = true;
            }
            rows.push({ kind: "command", prompt, text });
            lastWasCommand = true;
            continue;
          }
        }

        if (lastWasCommand) {
          const contMatch = line.match(TERM_CONT_PROMPT_REGEX);
          if (contMatch) {
            const prompt = contMatch[1] + contMatch[3];
            const text = contMatch[4];
            rows.push({ kind: "command", prompt, text });
            lastWasCommand = true;
            continue;
          }
        }

        rows.push({ kind: "output", prompt: null, text: line });
        lastWasCommand = false;
      }

      if (!hasValidCommandWithContent) {
        return null;
      }

      const total = lines.filter((l) => l.trim() !== "").length;
      if (total === 0) {
        return null;
      }

      const cmdLines = rows.filter((r) => r.kind === "command").length;

      if (isConsole && cmdLines === total && total >= 2) {
        return rows;
      }

      if (cmdLines >= 1 && total - cmdLines >= 1 && cmdLines / total <= 0.8) {
        return rows;
      }

      return null;
    }

    function addTermClass(el, name) {
      if (!el) return;
      if (el.classList && typeof el.classList.add === "function") {
        el.classList.add(name);
      } else {
        const cur = el.className || "";
        const parts = cur.split(/\s+/).filter(Boolean);
        if (!parts.includes(name)) {
          parts.push(name);
          el.className = parts.join(" ");
        }
      }
    }

    function removeTermClass(el, name) {
      if (!el) return;
      if (el.classList && typeof el.classList.remove === "function") {
        el.classList.remove(name);
      } else {
        const cur = el.className || "";
        const parts = cur.split(/\s+/).filter(Boolean);
        const filtered = parts.filter((p) => p !== name);
        el.className = filtered.join(" ");
      }
    }

    function buildLineNodes(row, doc) {
      const createText = (text) => {
        if (doc && typeof doc.createTextNode === "function") {
          return doc.createTextNode(text);
        }
        return { nodeType: 3, nodeValue: text, textContent: text };
      };
      const createElement = (tag) => {
        if (doc && typeof doc.createElement === "function") {
          return doc.createElement(tag);
        }
        return { nodeType: 1, tagName: tag.toUpperCase(), dataset: {}, textContent: "", className: "" };
      };

      if (row.kind === "command") {
        const nodes = [];
        if (row.prompt) {
          const promptSpan = createElement("span");
          promptSpan.className = "rs-term-prompt";
          promptSpan.textContent = row.prompt;
          nodes.push(promptSpan);
        }
        if (typeof row.text === "string" && row.text.length > 0) {
          const cmdNodes = renderCommand(row.text, doc);
          for (const node of cmdNodes) {
            nodes.push(node);
          }
        }
        return nodes;
      }

      return [createText(row.text ?? "")];
    }

    function processBlock(block) {
      if (!block || typeof block.querySelector !== "function") return;
      const banner = block.querySelector("[data-code-block-banner]");
      if (!banner) return;
      const infostring = [...(banner.children || [])].find(
        (el) => el.tagName !== "BUTTON" && (!el.querySelector || !el.querySelector("button"))
      );
      const lang = (infostring?.textContent ?? "").trim();
      if (!lang) return;

      const pre = block.querySelector("pre");
      const code = pre?.querySelector("code");
      if (!code) return;

      const source = code.textContent;
      if (typeof source !== "string" || source.length === 0) return;

      const prevSource =
        (block.dataset && block.dataset.rsTermSource) ||
        (typeof block.getAttribute === "function" ? block.getAttribute("data-rs-term-source") : undefined);
      if (prevSource === source) return;

      const rows = parseTerminalSession(source, lang);
      if (rows === null) return;

      let lines;
      try {
        lines = [...code.querySelectorAll(":scope > span.line")];
      } catch {
        lines = [];
      }
      if (!lines || lines.length === 0) {
        lines = [...(code.children || [])].filter(
          (el) => el.tagName === "SPAN" && (el.className || "").split(/\s+/).includes("line")
        );
      }
      if (lines.length !== rows.length) return;

      const doc = block.ownerDocument || (typeof document !== "undefined" ? document : null);

      for (let i = 0; i < lines.length; i++) {
        const row = rows[i];
        if (row.kind === "command") {
          removeTermClass(lines[i], "rs-term-output");
        } else {
          addTermClass(lines[i], "rs-term-output");
        }
        const nodes = buildLineNodes(row, doc);
        if (typeof lines[i].replaceChildren === "function") {
          lines[i].replaceChildren(...nodes);
        } else {
          lines[i].textContent = "";
          for (const node of nodes) {
            if (typeof lines[i].appendChild === "function") lines[i].appendChild(node);
          }
        }
      }

      if (block.dataset) {
        block.dataset.rsTermSource = source;
      }
      if (typeof block.setAttribute === "function") {
        block.setAttribute("data-rs-term-source", source);
      }
    }

    function findClosestBlock(node) {
      let cur = node;
      while (cur && cur.nodeType === 1) {
        if (cur.classList && cur.classList.contains("md-code-block")) {
          return cur;
        }
        if (typeof cur.className === "string" && cur.className.split(/\s+/).includes("md-code-block")) {
          return cur;
        }
        cur = cur.parentElement || cur.parentNode;
      }
      return null;
    }

    function installSessionBlocks() {
      if (
        typeof document === "undefined" ||
        typeof MutationObserver === "undefined" ||
        !document.body ||
        typeof document.querySelectorAll !== "function"
      ) {
        return () => {};
      }

      let timer = null;
      const pending = new Set();
      const DEBOUNCE_MS = 300;

      function scheduleBlock(block) {
        if (!block) return;
        pending.add(block);
        if (timer !== null) {
          clearTimeout(timer);
        }
        timer = setTimeout(() => {
          timer = null;
          const blocks = [...pending];
          pending.clear();
          for (const b of blocks) {
            if (b && (typeof b.isConnected === "boolean" ? b.isConnected : true)) {
              processBlock(b);
            }
          }
        }, DEBOUNCE_MS);
      }

      try {
        const initial = document.querySelectorAll(".md-code-block");
        for (const b of initial) {
          processBlock(b);
        }
      } catch (err) {
        console.error("dsh-reading-surface: initial session blocks error", err);
      }

      const observer = new MutationObserver((mutations) => {
        for (const record of mutations) {
          if (record.target && record.target.nodeType === 1) {
            const b = findClosestBlock(record.target);
            if (b) {
              scheduleBlock(b);
            }
          }
          if (record.addedNodes && record.addedNodes.length > 0) {
            for (const node of record.addedNodes) {
              if (node.nodeType === 1) {
                const b = findClosestBlock(node);
                if (b) {
                  scheduleBlock(b);
                } else if (typeof node.querySelectorAll === "function") {
                  const blocks = node.querySelectorAll(".md-code-block");
                  for (const block of blocks) {
                    scheduleBlock(block);
                  }
                }
              }
            }
          }
        }
      });

      observer.observe(document.body, { childList: true, subtree: true, characterData: true });

      return function teardownSessionBlocks() {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        pending.clear();
        observer.disconnect();
      };
    }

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
        root.toggleAttribute("data-rs-chrome", current.chrome === true);
        root.toggleAttribute("data-rs-shell", current.shellColors === true);
        root.toggleAttribute("data-rs-term", current.sessionBlocks === true);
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
      ctx.effect(() => installShellHighlighting(), "dsh-reading-surface: shell command highlighting");
      ctx.effect(() => installSessionBlocks(), "dsh-reading-surface: terminal session blocks");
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
          root.removeAttribute("data-rs-chrome");
          root.removeAttribute("data-rs-shell");
          root.removeAttribute("data-rs-term");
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

    // The host only consumes `inject` and `apply`; everything after them is exported
    // for the contract tests, which need to exercise the tokenizer and the DOM
    // rewriting directly instead of only through a rendered surface. They are
    // implementation details and nothing outside this file calls them at runtime.
    return { inject, apply, tokenize, renderCommand, parseTerminalSession, processBlock, installSessionBlocks };
  },
});
