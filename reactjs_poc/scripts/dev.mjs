import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { context } from "esbuild";
import {
  browserOptions,
  compileStyles,
  outputDirectory,
  remoteCompiler,
  reportWebpackStats,
  serverOptions,
  styleInputs,
  stylesEntry,
} from "./build-options.mjs";

const apps = ["remote", "host"];
const directories = Object.fromEntries(
  apps.map((name) => [name, outputDirectory(name, true)]),
);
const environment = {
  ...process.env,
  NODE_ENV: "development",
  CATALOG_REMOTE_ORIGIN:
    process.env.CATALOG_REMOTE_ORIGIN ||
    "http://127.0.0.1:" + (process.env.REMOTE_PORT || "3421"),
};
const servers = new Map();
const contexts = [];
const initialBuilds = new Set([
  "host server",
  "host browser",
  "remote server",
  "shared Tailwind styles",
  "remote federation",
]);
const pending = new Set();
let watcher;
let closing = false;
let restartTimer;
let restartQueue = Promise.resolve();

async function stopServer(name) {
  const child = servers.get(name);
  if (!child) return;
  servers.delete(name);
  const exited = once(child, "exit");
  if (child.kill()) await exited;
}

function startServer(name) {
  const child = spawn(
    process.execPath,
    ["--enable-source-maps", path.join(directories[name], "server.cjs")],
    {
      env: environment,
      stdio: "inherit",
    },
  );
  servers.set(name, child);

  child.once("error", fail);
  child.once("exit", (code, signal) => {
    if (servers.get(name) !== child) return;
    servers.delete(name);
    if (!closing)
      fail(
        new Error(
          name +
            " server exited (" +
            (signal || code) +
            "). Check the port and server log.",
        ),
      );
  });
}

function scheduleRestart(names) {
  if (closing || names.length === 0) return;
  names.forEach((name) => pending.add(name));
  clearTimeout(restartTimer);

  restartTimer = setTimeout(() => {
    const batch = apps.filter((name) => pending.delete(name));
    restartQueue = restartQueue
      .then(async () => {
        for (const name of batch) {
          await stopServer(name);
          if (!closing) startServer(name);
        }
      })
      .catch(fail);
  }, 100);
}

function built(name, restart = []) {
  if (closing) return;
  const firstBuild = initialBuilds.delete(name);
  console.log((firstBuild ? "Built " : "Rebuilt ") + name);

  if (initialBuilds.size === 0) {
    scheduleRestart(firstBuild ? apps : restart);
  }
}

async function watchBuild(name, options, onOutput, restart) {
  const buildContext = await context({
    ...options,
    plugins: [
      ...(options.plugins || []),
      {
        name: "report-dev-build",
        setup(build) {
          build.onEnd(async (result) => {
            if (result.errors.length || closing) return;
            await onOutput?.(result);
            built(name, restart);
          });
        },
      },
    ],
  });
  if (closing) return buildContext.dispose();
  contexts.push(buildContext);
  await buildContext.watch();
}

function watchStyles() {
  return watchBuild(
    "shared Tailwind styles",
    {
      entryPoints: [stylesEntry],
      outfile: path.join(directories.host, "public", "styles.css"),
      write: false,
      plugins: [
        {
          name: "styles-watch",
          setup(build) {
            build.onLoad({ filter: /\.css$/ }, async () => {
              const css = await compileStyles();
              return {
                contents: css,
                loader: "css",
                watchFiles: styleInputs,
              };
            });
          },
        },
      ],
    },
    ({ outputFiles }) =>
      Promise.all(
        apps.map((name) =>
          writeFile(
            path.join(directories[name], "public", "styles.css"),
            outputFiles[0].contents,
          ),
        ),
      ),
  );
}

async function close() {
  if (closing) return;
  closing = true;
  clearTimeout(restartTimer);
  await Promise.all([
    ...apps.map(stopServer),
    ...contexts.map((buildContext) => buildContext.dispose()),
    watcher && new Promise((resolve) => watcher.close(resolve)),
  ]);
}

function fail(error) {
  if (closing) return;
  console.error(error);
  process.exitCode = 1;
  // Do not await here: this can run from a compiler or restart callback.
  void close();
}

process.once("SIGINT", () => void close());
process.once("SIGTERM", () => void close());

try {
  await Promise.all(
    apps.map((name) =>
      mkdir(path.join(directories[name], "public"), { recursive: true }),
    ),
  );
  await watchBuild("host server", serverOptions("host", true), undefined, [
    "host",
  ]);
  await watchBuild("host browser", browserOptions(true));
  await watchBuild("remote server", serverOptions("remote", true), undefined, [
    "remote",
  ]);
  await watchStyles();

  if (!closing) {
    let nodeEntryHash;
    const compiler = remoteCompiler(true);
    watcher = compiler.watch({ aggregateTimeout: 100 }, (error, stats) => {
      if (error) return fail(error);
      reportWebpackStats(stats);
      if (stats.hasErrors()) return;
      const hash = stats.stats[1].hash;
      built("remote federation", hash === nodeEntryHash ? [] : ["host"]);
      nodeEntryHash = hash;
    });
  }
} catch (error) {
  fail(error);
}
