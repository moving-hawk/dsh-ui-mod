/**
 * Compile `src/*.ts` into the two runtime artifacts:
 *   - `index.js`  (Host): schema + host entry, self-contained except Schemastery;
 *   - `client.js` (Client): all Client modules in one `__ModuleLoader__` factory.
 *
 * TypeScript does the type erasure; this script only concatenates modules and
 * strips their ESM `import`/`export` syntax, because both artifacts are single
 * module scopes. No bundler and no runtime dependency beyond Schemastery.
 *
 *   node tools/build.mjs           write both files
 *   node tools/build.mjs --check   fail when either artifact is stale
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const ENTRY = fileURLToPath(import.meta.url);

/** Concatenation order for the Client factory. `types.ts` and `host.ts` are compile-only. */
const CLIENT_MODULES = [
  "schema.ts",
  "palettes.ts",
  "styles.ts",
  "workspace-hide.ts",
  "hover-models.ts",
  "step-accordion.ts",
  "workspace-groups.ts",
  "sidebar-cleanup.ts",
  "ui.ts",
  "sidebar-panels.ts",
  "system-prompt.ts",
  "client-main.ts",
];

/** Prefix each non-empty line, so the generated file reads as nested code. */
function indent(text, pad = "    ") {
  return text
    .split("\n")
    .map((line) => (line.length > 0 ? pad + line : line))
    .join("\n");
}

/** Transpile one TypeScript source to ESM JavaScript, without type checking. */
function transpile(source, fileName) {
  const result = ts.transpileModule(source, {
    fileName,
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ES2023,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      verbatimModuleSyntax: true,
    },
  });
  const diagnostics = result.diagnostics ?? [];
  if (diagnostics.length > 0) {
    const message = diagnostics
      .map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"))
      .join("\n");
    throw new Error(`${fileName}: ${message}`);
  }
  return result.outputText;
}

/** Remove top-level `import` lines; the concatenated scope already has every binding. */
function stripImports(source) {
  return source
    .split("\n")
    .filter((line) => !/^\s*import\b/.test(line))
    .join("\n");
}

/** Remove the `export` keyword from declarations; the bundle returns an explicit API. */
function stripExports(source) {
  const text = source
    .split("\n")
    .map((line) => (line.startsWith("export ") ? line.slice("export ".length) : line))
    .join("\n");
  if (/^\s*(import|export)\b/m.test(text)) {
    throw new Error("unsupported module syntax left after stripping (keep imports top-level and single-line)");
  }
  return text;
}

function assertParses(source, file) {
  try {
    // Both artifacts are checked without executing them. Strip module syntax
    // first so a plain Function can compile the Host's `export` declarations.
    const script = source.replace(/^import\b.*$/gm, "").replace(/^export\s+/gm, "");
    new Function("window", script);
  } catch (error) {
    throw new Error(`${file}: generated JavaScript does not parse: ${error.message}`, { cause: error });
  }
}

/** Read and validate the locale dictionaries; both must expose `settings`. */
function readLocales() {
  const locales = {};
  for (const language of ["zh", "en"]) {
    const file = path.join(ROOT, "locale", `${language}.json`);
    const json = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!json || typeof json.settings !== "object") throw new Error(`${file}: missing "settings" dictionary`);
    locales[language] = json;
  }
  return locales;
}

/** Build the complete `client.js` source in memory. */
export function buildClient() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const locales = readLocales();
  const blocks = CLIENT_MODULES.map((name) => {
    const source = fs.readFileSync(path.join(ROOT, "src", name), "utf8").replace(/\s+$/, "");
    const compiled = stripExports(stripImports(transpile(source, name))).replace(/\s+$/, "");
    const banner = `// ── src/${name} ${"─".repeat(Math.max(4, 62 - name.length))}`;
    return `${indent(banner)}\n\n${indent(compiled)}`;
  });

  const body = [
    `    // Locale dictionaries, generated verbatim from locale/*.json.`,
    `    const LOCALE = ${indent(JSON.stringify(locales, null, 2), "    ").trimStart()};`,
    "",
    blocks.join("\n\n"),
    "",
    "    return api;",
  ].join("\n");

  const moduleList = CLIENT_MODULES.map((name) => name.replace(/\.ts$/, "")).join(",");

  return `/**
 * Client half of \`dsh-ui-mod\` — GENERATED FILE, do not edit.
 *
 * Source: src/{${moduleList}}.ts
 *         locale/{zh,en}.json
 * Build:  npm run build      Check: node tools/build.mjs --check
 *
 * Version: ${pkg.version}
 *
 * Two mechanisms, each used for what it is good at:
 *
 * 1. Palette → \`ctx.theme.overrideTokens()\`. Colours are theme tokens, so they
 *    compose with every other layer and unloading the plugin removes them.
 * 2. Markdown emphasis, heading ink, structural colour and the optional
 *    decorations → one plugin-owned stylesheet keyed by <html data-ui-mod-*>.
 *
 * The factory returns an explicit API (\`inject\`, \`apply\`, \`dictionaries\`)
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

${body}
  },
});
`;
}

/** Build the self-contained Host `index.js` source in memory. */
export function buildIndex() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const schema = stripExports(
    stripImports(transpile(fs.readFileSync(path.join(ROOT, "src/schema.ts"), "utf8"), "schema.ts")),
  ).replace(/\s+$/, "");
  const host = transpile(fs.readFileSync(path.join(ROOT, "src/host.ts"), "utf8"), "host.ts")
    .split("\n")
    .filter((line) => !/^import\b/.test(line))
    .join("\n")
    .replace(/\s+$/, "");

  return `/**
 * Host half of \`dsh-ui-mod\` — GENERATED FILE, do not edit.
 *
 * Source: src/schema.ts + src/host.ts
 * Build:  npm run build      Check: node tools/build.mjs --check
 *
 * Version: ${pkg.version}
 *
 * The generated file is self-contained: only the Schemastery import remains at
 * runtime, so installing the plugin never requires TypeScript.
 */
import z from "@deepseek-ai/schemastery";

// ── src/schema.ts ${"─".repeat(44)}

${schema}

// ── src/host.ts ${"─".repeat(46)}

${host}
`;
}

/** Compare one generated artifact with the file on disk. */
function checkOne(file, source) {
  const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  if (current === source) return true;
  console.error(
    `${path.relative(ROOT, file)} is stale: run "npm run build" (expected ${source.length} bytes, found ${current.length})`,
  );
  return false;
}

/** CLI: write both artifacts, or verify they are up to date. */
function main(argv) {
  const check = argv.includes("--check");
  const clientFile = path.join(ROOT, "client.js");
  const indexFile = path.join(ROOT, "index.js");

  const clientSource = buildClient();
  const indexSource = buildIndex();
  assertParses(clientSource, "client.js");
  assertParses(indexSource, "index.js");

  if (check) {
    const clientOk = checkOne(clientFile, clientSource);
    const indexOk = checkOne(indexFile, indexSource);
    if (!clientOk || !indexOk) process.exitCode = 1;
    else console.log("client.js and index.js are up to date");
    return;
  }

  fs.writeFileSync(clientFile, clientSource);
  fs.writeFileSync(indexFile, indexSource);
  console.log(`wrote client.js (${clientSource.length} chars) and index.js (${indexSource.length} chars)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === ENTRY) main(process.argv.slice(2));
