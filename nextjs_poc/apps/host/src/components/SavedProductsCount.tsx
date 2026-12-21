import { Badge } from "@react-nx-poc/ui/components/badge";
import { useAppSelector } from "../store/store";

export function SavedProductsCount() {
  const count = useAppSelector((state) => state.savedProducts.ids.length);

  return (
    <Badge variant="secondary" role="status" aria-label="Saved products">
      {count} saved
    </Badge>
  );
}
