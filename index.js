/**
 * Host half of `dsh-reading-surface`.
 *
 * The Host owns exactly one thing here: the persisted settings schema. Every
 * field is `.volatile()`, which is what lets a value changed in the Settings
 * page take effect without remounting the entry — the Settings form writes the
 * new value and the Client half's `configForms` subscription re-publishes the
 * theme layer on the spot.
 *
 * The entry id in `cordis.patch.yml` (`reading-surface`) is the settings
 * namespace both halves share; renaming one without the other silently loses
 * the persisted values.
 */
import z from "@deepseek-ai/schemastery";

/** Light surfaces: warm paper, neutral mist, or the shipped white. */
const LIGHT = ["paper", "mist", "stock"];
/** Dark surfaces: the softened graphite base, or the shipped near-black. */
const DARK = ["soft", "stock"];
/** Body ink levels. `soft` is the reading default; `deep` is the shipped ink. */
const INK = ["soft", "medium", "deep"];
/** Heading ink: full strength, or follow the body ink. */
const HEADING = ["full", "body"];
/** Markdown emphasis treatment. */
const EMPHASIS = ["deep", "weight", "stock"];
/** Markdown line height. */
const LEADING = ["compact", "normal", "loose"];

const oneOf = (values) => z.union(values.map((value) => z.const(value)));

export const Config = z.object({
  /** Light-mode page surface. */
  light: oneOf(LIGHT).default("paper").volatile(),
  /** Dark-mode page surface. */
  dark: oneOf(DARK).default("soft").volatile(),
  /** Body text ink, independent of the surface. */
  ink: oneOf(INK).default("soft").volatile(),
  /**
   * Heading ink.
   *
   * Defaults to `full`: a palette that softens body text must not soften the
   * headings with it, or the document loses its skeleton. `body` exists for
   * people who want one uniform ink and is never the default.
   */
  heading: oneOf(HEADING).default("full").volatile(),
  /** `strong` treatment inside Markdown. */
  emphasis: oneOf(EMPHASIS).default("deep").volatile(),
  /** Markdown line height. */
  leading: oneOf(LEADING).default("normal").volatile(),
  /**
   * Coloured chrome for everything that is neither body text nor a heading:
   * inline code, blockquote rule, list markers, rules, table borders, the code
   * block's banner. On by default — the point of the plugin is that the page has
   * some colour — but a reader who wants a strictly monochrome page can turn it
   * off without losing the surface or the emphasis fixes.
   */
  chrome: z.boolean().default(true).volatile(),
  /** Bash command line syntax highlighting in terminal blocks. */
  shellColors: z.boolean().default(true).volatile(),
  /** Terminal session code block formatting (prompt low contrast, commands highlighted, output muted). */
  sessionBlocks: z.boolean().default(true).volatile(),
  /** Alternating table row tint. */
  zebra: z.boolean().default(true).volatile(),
  /** Hairline around fenced code blocks. */
  codeBorder: z.boolean().default(true).volatile(),
});

/** No host-side services are needed; the schema is the whole Host half. */
export function apply() {}
