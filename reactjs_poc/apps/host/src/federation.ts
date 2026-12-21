import { createInstance } from "@module-federation/runtime";
import * as React from "react";
import * as ReactDOM from "react-dom";
import type { CatalogProps } from "../../../shared/catalog";

export function createCatalogFederation(origin: string, server = false) {
  const target = server ? "server" : "browser";
  const instance = createInstance({
    name: "reactCatalogHost_" + target,
    remotes: [
      {
        name: "catalogRemote",
        entry: new URL("/federation/" + target + "/remoteEntry.js", origin)
          .href,
        entryGlobalName: "catalogRemote",
        type: server ? "commonjs-module" : "global",
      },
    ],
    // The single-file Node container consumes shared module factories synchronously.
    shared: {
      react: {
        version: React.version,
        get: () => () => React,
        loaded: true,
        shareConfig: { singleton: true, requiredVersion: React.version },
      },
      "react-dom": {
        version: ReactDOM.version,
        get: () => () => ReactDOM,
        loaded: true,
        shareConfig: { singleton: true, requiredVersion: ReactDOM.version },
      },
    },
  });

  return async function loadComponent(expose: "ProductList" | "ReportPanel") {
    const module = await instance.loadRemote<{
      default: React.ComponentType<CatalogProps>;
    }>("catalogRemote/" + expose);
    if (!module?.default)
      throw new Error("The Catalog remote has no " + expose + " export.");
    return module;
  };
}
