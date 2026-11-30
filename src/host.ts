/**
 * Host half of `dsh-ui-mod`.
 *
 * The Host owns exactly one thing here: the persisted settings schema. Every
 * field is `.volatile()`, which lets a Settings change take effect without
 * remounting the entry. The schema itself lives in `src/schema.ts`, shared
 * verbatim with the Client build, so the Host, the bundle patch and the
 * Settings page cannot drift.
 *
 * `tools/build.mjs` transpiles this file and `schema.ts` into a self-contained
 * root `index.js`; only the Schemastery import remains at runtime.
 */
import z from "@deepseek-ai/schemastery";
import { createConfig } from "./schema.ts";
import type { SchemasteryLike } from "./types.ts";

export const Config = createConfig(z as unknown as SchemasteryLike);

/** No host-side services are needed; the schema is the whole Host half. */
export function apply(): void {}
