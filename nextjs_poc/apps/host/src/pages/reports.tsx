import dynamic from "next/dynamic";
import { products, type CatalogProps } from "../../../../shared/catalog";

function ReportUnavailable() {
  return (
    <p className="status" role="status">
      Reports remote is unavailable.
    </p>
  );
}

const ReportPanel = dynamic<CatalogProps>(
  () =>
    import("catalogRemote/ReportPanel")
      .then((module) => module.default)
      .catch(() => ReportUnavailable),
  {
    ssr: false,
    loading: () => (
      <p className="status" role="status">
        Loading inventory report…
      </p>
    ),
  },
);

export default function Reports() {
  return (
    <>
      <h1>Inventory report</h1>
      <p className="page-description">
        The browser loads the federated report after the page opens.
      </p>
      <ReportPanel products={products} />
    </>
  );
}
