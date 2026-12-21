import ProductList from "../components/ProductList";
import { products } from "../../../../shared/catalog";

export default function RemotePreview() {
  return (
    <>
      <h1>Catalog remote</h1>
      <p className="page-description">
        Standalone preview of the product list exported to the host.
      </p>
      <ProductList products={products} />
    </>
  );
}
