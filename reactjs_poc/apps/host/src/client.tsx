import { lazy } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App, HostDocument, RemoteUnavailable, type PageData } from "./App";
import { createCatalogFederation } from "./federation";

function ReportUnavailable() {
  return <RemoteUnavailable name="Reports" />;
}

async function hydratePage() {
  const bootstrap = document.getElementById("app-data");
  if (!bootstrap?.textContent)
    throw new Error("The server omitted the page data.");

  const data = JSON.parse(bootstrap.textContent) as PageData;
  if (data.page === "component-lab" || data.page === "account") {
    hydrateRoot(document, <HostDocument data={data} />);
    return;
  }

  const loadComponent = createCatalogFederation(data.remoteOrigin);
  const ReportPanel = lazy(() =>
    loadComponent("ReportPanel").catch(() => ({ default: ReportUnavailable })),
  );

  if (data.page === "catalog" && data.catalogReady) {
    try {
      const { default: ProductList } = await loadComponent("ProductList");
      hydrateRoot(
        document,
        <HostDocument data={data} ProductList={ProductList} />,
      );
    } catch (error) {
      console.error("Could not load the Catalog remote in the browser", error);
      const root = document.getElementById("app");
      if (root) createRoot(root).render(<App data={data} />);
    }
    return;
  }

  hydrateRoot(document, <HostDocument data={data} ReportPanel={ReportPanel} />);
}

void hydratePage().catch((error) =>
  console.error("React hydration could not start", error),
);
