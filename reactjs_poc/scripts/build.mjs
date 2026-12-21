import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";
import {
  browserOptions,
  compileStyles,
  outputDirectory,
  remoteCompiler,
  reportWebpackStats,
  serverOptions,
} from "./build-options.mjs";

const name = process.argv[2];
if (name !== "host" && name !== "remote")
  throw new Error("Choose host or remote.");

const dist = outputDirectory(name);
const publicAssets = path.join(dist, "public");

await rm(dist, { recursive: true, force: true });
await mkdir(publicAssets, { recursive: true });

const builds = [
  build(serverOptions(name)),
  compileStyles().then((css) =>
    writeFile(path.join(publicAssets, "styles.css"), css),
  ),
];

if (name === "host") {
  builds.push(build(browserOptions()));
} else {
  const compiler = remoteCompiler();
  builds.push(
    new Promise((resolve, reject) => {
      compiler.run((error, stats) => {
        compiler.close((closeError) => {
          if (error || closeError) return reject(error || closeError);
          reportWebpackStats(stats);
          if (stats.hasErrors())
            return reject(new Error("Catalog federation build failed."));
          resolve();
        });
      });
    }),
  );
}

await Promise.all(builds);
console.log("Built the React " + name + " in apps/" + name + "/dist");
