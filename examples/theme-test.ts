import { expect, type Page } from "@playwright/test";

export async function verifyHostTheme({ page }: { page: Page }) {
  const hydrationErrors: string[] = [];
  page.on("pageerror", (error) => hydrationErrors.push(error.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      /hydrat|server rendered/i.test(message.text())
    ) {
      hydrationErrors.push(message.text());
    }
  });

  await page.emulateMedia({ colorScheme: "dark" });
  await expect
    .poll(async () => {
      const response = await page.request.get("/catalog");
      return (await response.text()).includes(
        'data-federated-component="product-list"',
      );
    })
    .toBe(true);
  await page.goto("/catalog");

  const html = page.locator("html");
  const theme = page.getByRole("combobox", { name: "Color theme" });
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(html).toHaveCSS("color-scheme", "dark");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(16, 24, 20)",
  );
  await expect(theme).toHaveText("System");

  await theme.click();
  await page.getByRole("option", { name: "Light", exact: true }).click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(246, 248, 244)",
  );

  // Block app bundles on reload. The inline head script should still restore
  // Light before any application code can hydrate the document.
  await page.route("**/*", (route) =>
    route.request().resourceType() === "script"
      ? route.abort()
      : route.continue(),
  );
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(246, 248, 244)",
  );
  await page.unroute("**/*");
  await page.reload();
  await expect(theme).toHaveText("Light");

  await theme.click();
  await page.getByRole("option", { name: "System", exact: true }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).toHaveAttribute("data-theme", "light");

  await theme.click();
  await page.getByRole("option", { name: "Dark", exact: true }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");

  const product = page.getByRole("button", { name: "View Desk lamp" });
  await expect(product).toHaveCSS("background-color", "rgb(125, 211, 174)");
  await product.click();
  const dialog = page
    .locator("#modal-root")
    .getByRole("dialog", { name: "Desk lamp" });
  await expect(dialog).toHaveCSS("background-color", "rgb(16, 24, 20)");
  await page.keyboard.press("Escape");
  await expect(product).toBeFocused();
  expect(hydrationErrors).toEqual([]);
}
