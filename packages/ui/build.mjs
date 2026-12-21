import { execFileSync } from "node:child_process";
import { cp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import tailwind from "@tailwindcss/postcss";
import { build } from "esbuild";
import postcss from "postcss";

const root = import.meta.dirname;
const dist = path.join(root, "dist");
const require = createRequire(import.meta.url);
const manifest = require("./package.json");
const componentEntries = Object.keys(manifest.exports)
  .filter((entry) => entry.startsWith("./components/"))
  .map((entry) => "src/" + entry.slice(2) + ".tsx");

const options = {
  absWorkingDir: root,
  entryPoints: ["src/index.ts", "src/lib/utils.ts", ...componentEntries],
  outbase: "src",
  jsx: "automatic",
  target: "es2022",
};

await rm(dist, { recursive: true, force: true });
execFileSync(
  process.execPath,
  [require.resolve("typescript/bin/tsc"), "-p", "tsconfig.build.json"],
  {
    cwd: root,
    stdio: "inherit",
  },
);

const esModuleDir = path.join(dist, "esm");
const commonJsDir = path.join(dist, "cjs");
await cp(esModuleDir, commonJsDir, { recursive: true });

const styles = path.join(root, "src/styles/globals.css");
const result = await postcss([
  tailwind({ base: root, optimize: true }),
]).process(await readFile(styles, "utf8"), { from: styles });

await Promise.all([
  build({ ...options, format: "esm", outdir: esModuleDir }),
  build({ ...options, format: "cjs", outdir: commonJsDir }),
  writeFile(path.join(commonJsDir, "package.json"), '{"type":"commonjs"}\n'),
  writeFile(path.join(dist, "styles.css"), result.css),
]);
