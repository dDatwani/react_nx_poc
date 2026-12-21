import { useState } from "react";
import { Button } from "@react-nx-poc/ui/components/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@react-nx-poc/ui/components/card";
import type { CatalogProps } from "../../../../shared/catalog";

export default function ReportPanel({ products }: CatalogProps) {
  const [inStockOnly, setInStockOnly] = useState(false);
  const visibleProducts = inStockOnly
    ? products.filter((product) => product.inStock)
    : products;

  return (
    <section
      className="report-card"
      aria-labelledby="inventory-title"
      data-federated-component="report-panel"
    >
      <Card>
        <CardHeader>
          <h2 id="inventory-title">Inventory</h2>
          <p aria-live="polite">{visibleProducts.length} products shown</p>
        </CardHeader>
        <CardContent>
          <ul className="report-products">
            {visibleProducts.map((product) => (
              <li key={product.id}>{product.name}</li>
            ))}
          </ul>
        </CardContent>
        <CardFooter>
          <Button
            type="button"
            variant={inStockOnly ? "secondary" : "outline"}
            aria-pressed={inStockOnly}
            onClick={() => setInStockOnly(!inStockOnly)}
          >
            In stock only
          </Button>
        </CardFooter>
      </Card>
    </section>
  );
}
