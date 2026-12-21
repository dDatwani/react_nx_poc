import { createRoot } from "react-dom/client";
import ProductList from "./components/ProductList";
import { products } from "../../../shared/catalog";

const preview = document.getElementById("remote-preview");
if (preview) createRoot(preview).render(<ProductList products={products} />);
