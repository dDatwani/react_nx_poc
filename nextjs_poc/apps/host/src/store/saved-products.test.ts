import { savedProductsReducer, toggleSavedProduct } from "./saved-products";
import { createStore } from "./store";

test("adding and removing a saved product leaves other selections in place", () => {
  const first = savedProductsReducer(undefined, toggleSavedProduct("lamp"));
  const second = savedProductsReducer(first, toggleSavedProduct("tray"));
  const third = savedProductsReducer(second, toggleSavedProduct("lamp"));

  expect(first.ids).toEqual(["lamp"]);
  expect(third.ids).toEqual(["tray"]);
});

test("two store instances have independent saved products", () => {
  const first = createStore();
  const second = createStore();

  first.dispatch(toggleSavedProduct("lamp"));

  expect(first.getState().savedProducts.ids).toEqual(["lamp"]);
  expect(second.getState().savedProducts.ids).toEqual([]);
});
