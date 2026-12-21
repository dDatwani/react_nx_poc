export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  inStock: boolean;
  description: string;
};

export type CatalogProps = { products: Product[] };
export type ProductListProps = CatalogProps & {
  savedProductIds?: readonly string[];
  onToggleSaved?: (productId: string) => void;
};
export type CatalogData = CatalogProps & { renderedAt: string };

export const products: Product[] = [
  {
    id: "lamp",
    name: "Desk lamp",
    category: "Lighting",
    price: 4900,
    inStock: true,
    description: "An adjustable task light for a small workspace.",
  },
  {
    id: "stand",
    name: "Monitor stand",
    category: "Accessories",
    price: 6500,
    inStock: true,
    description: "A raised platform with space for a keyboard underneath.",
  },
  {
    id: "tray",
    name: "Cable tray",
    category: "Accessories",
    price: 2400,
    inStock: false,
    description: "An under-desk tray that keeps cables within reach.",
  },
];

export function loadCatalog(): CatalogData {
  return { products, renderedAt: new Date().toISOString() };
}

export function formatPrice(price: number) {
  return "$" + (price / 100).toFixed(2);
}
