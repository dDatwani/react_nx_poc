import { Suspense, useEffect, useState, type ComponentType } from "react";
import type { AccountState } from "../../../../sso/server";
import { HostThemeControl } from "../../../../shared/theme/HostThemeControl";
import { ComponentLab } from "../../../../examples/component-lab";
import type { CatalogData, CatalogProps } from "../../../shared/catalog";
import { Document } from "../../../shared/Document";
import { AccountPage } from "./AccountPage";

export type PageData =
  | ({
      page: "catalog";
      remoteOrigin: string;
      catalogReady: boolean;
    } & CatalogData)
  | ({ page: "reports"; remoteOrigin: string } & CatalogProps)
  | { page: "component-lab" }
  | { page: "account"; account: AccountState; signInFailed: boolean };

type Props = {
  data: PageData;
  ProductList?: ComponentType<CatalogProps>;
  ReportPanel?: ComponentType<CatalogProps>;
};

export function RemoteUnavailable({ name }: { name: string }) {
  return (
    <p className="status" role="status">
      {name} remote is unavailable.
    </p>
  );
}

function Reports({
  products,
  ReportPanel,
}: CatalogProps & Pick<Props, "ReportPanel">) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const loading = (
    <p className="status" role="status">
      Loading inventory report…
    </p>
  );

  if (!mounted || !ReportPanel) return loading;
  return (
    <Suspense fallback={loading}>
      <ReportPanel products={products} />
    </Suspense>
  );
}

export function App({ data, ProductList, ReportPanel }: Props) {
  return (
    <>
      <header className="site-header">
        <div className="frame header-inner">
          <strong>Core React POC</strong>
          <nav aria-label="Demo pages">
            <a
              href="/catalog"
              aria-current={data.page === "catalog" ? "page" : undefined}
            >
              Catalog
            </a>
            <a
              href="/reports"
              aria-current={data.page === "reports" ? "page" : undefined}
            >
              Reports
            </a>
            <a
              href="/component-lab"
              aria-current={data.page === "component-lab" ? "page" : undefined}
            >
              Component lab
            </a>
            <a
              href="/account"
              aria-current={data.page === "account" ? "page" : undefined}
            >
              Account
            </a>
          </nav>
          <HostThemeControl />
        </div>
      </header>

      <main className="frame content">
        {data.page === "component-lab" ? (
          <ComponentLab />
        ) : data.page === "account" ? (
          <AccountPage
            account={data.account}
            signInFailed={data.signInFailed}
          />
        ) : data.page === "catalog" ? (
          <>
            <h1>Product catalog</h1>
            <p className="page-description">
              The host renders this federated product list on the server. View a
              product to open its details.
            </p>
            <p className="render-time">
              Rendered on the server{" "}
              <time dateTime={data.renderedAt}>{data.renderedAt}</time>
            </p>
            {ProductList ? (
              <ProductList products={data.products} />
            ) : (
              <RemoteUnavailable name="Catalog" />
            )}
          </>
        ) : (
          <>
            <h1>Inventory report</h1>
            <p className="page-description">
              The browser loads the inventory report from the Catalog remote.
            </p>
            <Reports products={data.products} ReportPanel={ReportPanel} />
          </>
        )}
      </main>
    </>
  );
}

export function HostDocument(props: Props) {
  const titles = {
    catalog: "Product catalog",
    reports: "Inventory report",
    "component-lab": "Component lab",
    account: "Account",
  };
  const title = titles[props.data.page];
  return (
    <Document title={title + " | Core React POC"} data={props.data}>
      <App {...props} />
    </Document>
  );
}
