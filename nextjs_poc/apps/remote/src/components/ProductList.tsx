import { useState } from "react";
import { Badge } from "@react-nx-poc/ui/components/badge";
import { Button } from "@react-nx-poc/ui/components/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@react-nx-poc/ui/components/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@react-nx-poc/ui/components/dialog";
import {
  formatPrice,
  type ProductListProps,
  type Product,
} from "../../../../shared/catalog";

function ProductDetails({ product }: { product: Product }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);

  function choosePortalTarget(open: boolean) {
    if (open) setTarget(document.getElementById("modal-root"));
  }

  return (
    <Dialog onOpenChange={choosePortalTarget}>
      <DialogTrigger asChild>
        <Button type="button">View {product.name}</Button>
      </DialogTrigger>
      <DialogContent portalContainer={target} showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>{product.description}</DialogDescription>
        </DialogHeader>
        <p>{formatPrice(product.price)}</p>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function ProductList({
  products,
  savedProductIds = [],
  onToggleSaved,
}: ProductListProps) {
  return (
    <ul className="product-grid" data-federated-component="product-list">
      {products.map((product) => {
        const saved = savedProductIds.includes(product.id);
        return (
          <li key={product.id}>
            <Card className="product-card">
              <CardHeader>
                <p className="product-meta">{product.category}</p>
                <h2>{product.name}</h2>
              </CardHeader>
              <CardContent className="product-details">
                <p>{formatPrice(product.price)}</p>
                <Badge variant={product.inStock ? "secondary" : "outline"}>
                  {product.inStock ? "In stock" : "Out of stock"}
                </Badge>
              </CardContent>
              <CardFooter className="product-actions">
                <ProductDetails product={product} />
                {onToggleSaved && (
                  <Button
                    type="button"
                    variant={saved ? "secondary" : "outline"}
                    aria-label={["Save", product.name].join(" ")}
                    aria-pressed={saved}
                    onClick={() => onToggleSaved(product.id)}
                  >
                    {saved ? "Saved" : "Save"}
                  </Button>
                )}
              </CardFooter>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
