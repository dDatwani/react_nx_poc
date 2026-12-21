import dynamic from "next/dynamic";
import type { GetServerSideProps } from "next";
import {
  loadCatalog,
  type CatalogData,
  type ProductListProps,
} from "../../../../shared/catalog";

import { toggleSavedProduct } from "../store/saved-products";
import { useAppDispatch, useAppSelector } from "../store/store";

function CatalogUnavailable() {
  return (
    <p className="status" role="status">
      Catalog remote is unavailable.
    </p>
  );
}

const ProductList = dynamic<ProductListProps>(
  () =>
    import("catalogRemote/ProductList")
      .then((module) => module.default)
      .catch(() => CatalogUnavailable),
  { loading: () => <p className="status">Loading catalog…</p> },
);

export const getServerSideProps: GetServerSideProps<
  CatalogData
> = async () => ({
  props: loadCatalog(),
});

export default function Catalog({ products, renderedAt }: CatalogData) {
  const dispatch = useAppDispatch();
  const savedProductIds = useAppSelector((state) => state.savedProducts.ids);

  return (
    <>
      <h1>Product catalog</h1>
      <p className="page-description">
        The host passes request-time data to the federated product list. Open an
        item to test the portal.
      </p>
      <p className="render-time">
        Rendered on the server <time dateTime={renderedAt}>{renderedAt}</time>
      </p>
      <ProductList
        products={products}
        savedProductIds={savedProductIds}
        onToggleSaved={(id) => dispatch(toggleSavedProduct(id))}
      />
    </>
  );
}
