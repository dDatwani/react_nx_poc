import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SavedProductsCount } from "./components/SavedProductsCount";
import Catalog from "./pages/catalog";
import { StoreProvider } from "./store/store";
import { loadCatalog } from "../../../shared/catalog";

jest.mock(
  "catalogRemote/ProductList",
  () => jest.requireActual("../../remote/src/components/ProductList"),
  { virtual: true },
);

test("saving a catalog item updates the shell count and the remote button", async () => {
  const user = userEvent.setup();
  render(
    <StoreProvider>
      <SavedProductsCount />
      <Catalog {...loadCatalog()} />
    </StoreProvider>,
  );

  const count = screen.getByRole("status", { name: "Saved products" });
  const save = await screen.findByRole("button", { name: "Save Desk lamp" });

  expect(count).toHaveTextContent("0 saved");
  expect(save).toHaveAttribute("aria-pressed", "false");

  await user.click(save);
  expect(count).toHaveTextContent("1 saved");
  expect(save).toHaveAttribute("aria-pressed", "true");

  await user.click(save);
  expect(count).toHaveTextContent("0 saved");
  expect(save).toHaveAttribute("aria-pressed", "false");
});
