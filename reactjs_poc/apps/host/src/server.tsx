import { existsSync } from "node:fs";
import path from "node:path";
import express from "express";
import { createSso } from "../../../../sso/server";
import { loadCatalog, products } from "../../../shared/catalog";
import { renderPage } from "../../../shared/render-page";
import { HostDocument, type PageData } from "./App";
import { createCatalogFederation } from "./federation";

const localEnv = path.join(__dirname, "../.env.local");
if (existsSync(localEnv)) process.loadEnvFile(localEnv);

const app = express();
const sso = createSso("react");
const port = Number(process.env.HOST_PORT || 3420);
const bindAddress = process.env.BIND_ADDRESS || "127.0.0.1";
const remoteOrigin = new URL(
  process.env.CATALOG_REMOTE_ORIGIN || "http://127.0.0.1:3421",
).origin;
const loadComponent = createCatalogFederation(remoteOrigin, true);

app.use(
  "/assets",
  express.static(path.join(__dirname, "public"), { index: false }),
);
app.get("/", (_request, response) => response.redirect("/catalog"));

app.get("/catalog", async (_request, response) => {
  const module = await loadComponent("ProductList").catch((error) => {
    console.error("Catalog remote could not be loaded for SSR", error);
    return undefined;
  });
  const data: PageData = {
    ...loadCatalog(),
    page: "catalog",
    remoteOrigin,
    catalogReady: Boolean(module),
  };

  response.setHeader("Cache-Control", "no-store");
  renderPage(
    response,
    <HostDocument data={data} ProductList={module?.default} />,
    "/assets/client.js",
    module ? 200 : 503,
  );
});

app.get("/reports", (_request, response) => {
  const data: PageData = { page: "reports", products, remoteOrigin };
  renderPage(response, <HostDocument data={data} />, "/assets/client.js");
});

app.get("/component-lab", (_request, response) => {
  renderPage(
    response,
    <HostDocument data={{ page: "component-lab" }} />,
    "/assets/client.js",
  );
});

app.all("/api/auth/:action", (req, res) =>
  sso.auth(req, res, req.params.action),
);

app.get("/account", async (req, res) => {
  const account = await sso.account(req, res);
  renderPage(
    res,
    <HostDocument
      data={{
        page: "account",
        account,
        signInFailed: req.query.signin === "failed",
      }}
    />,
    "/assets/client.js",
  );
});

app.listen(port, bindAddress, () => {
  console.log("React host listening on http://" + bindAddress + ":" + port);
});
