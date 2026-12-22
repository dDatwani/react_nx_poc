import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import webpack from "webpack";

const root = fileURLToPath(new URL("../", import.meta.url));
const require = createRequire(import.meta.url);

export const stylesEntry = path.join(root, "shared", "catalog.css");
const uiStyles = require.resolve("@react-nx-poc/ui/styles.css");
export const styleInputs = [
  uiStyles,
  stylesEntry,
  path.resolve(root, "../examples/component-lab.css"),
];

export function outputDirectory(name, development = false) {
  return path.join(root, "apps", name, development ? ".dev" : "dist");
}

export function serverOptions(name, development = false) {
  return {
    entryPoints: [path.join(root, "apps", name, "src", "server.tsx")],
    outfile: path.join(outputDirectory(name, development), "server.cjs"),
    bundle: true,
    format: "cjs",
    jsx: "automatic",
    platform: "node",
    target: "node24",
    packages: "external",
    sourcemap: development,
  };
}

export function browserOptions(development = false) {
  return {
    entryPoints: [path.join(root, "apps", "host", "src", "client.tsx")],
    outfile: path.join(
      outputDirectory("host", development),
      "public",
      "client.js",
    ),
    bundle: true,
    jsx: "automatic",
    minify: !development,
    sourcemap: development,
    platform: "browser",
    target: "es2022",
    define: {
      ENV_TARGET: '"web"',
      "process.env.NODE_ENV": JSON.stringify(
        development ? "development" : "production",
      ),
    },
  };
}

export async function compileStyles() {
  const styles = await Promise.all(
    styleInputs.map((file) => readFile(file, "utf8")),
  );
  return styles.join("\n");
}

export function remoteCompiler(development = false) {
  const remoteConfig = require(
    path.join(root, "apps", "remote", "webpack.config.cjs"),
  );
  return webpack(
    remoteConfig(outputDirectory("remote", development), development),
  );
}

export function reportWebpackStats(stats) {
  if (stats.hasErrors() || stats.hasWarnings()) {
    console.log(
      stats.toString({
        preset: "errors-warnings",
        colors: false,
        errorDetails: true,
      }),
    );
  }
}
