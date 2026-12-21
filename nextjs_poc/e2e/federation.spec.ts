import { expect, test } from "@playwright/test";

test("catalog includes federated HTML and hydrates its portal and saved products", async ({
  baseURL,
  browser,
  page,
  request,
}) => {
  const response = await request.get("/catalog");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  expect(html).toMatch(/<ul[^>]*data-federated-component="product-list"/);
  expect(html).toMatch(/<h2[^>]*>Desk lamp<\/h2>/);

  const withoutJavaScript = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
  });
  try {
    await withoutJavaScript.goto("/catalog");
    await expect(
      withoutJavaScript.getByRole("heading", { name: "Desk lamp" }),
    ).toBeVisible();
    await expect(
      withoutJavaScript.getByRole("button", { name: "View Desk lamp" }),
    ).toHaveCSS("background-color", "rgb(23, 96, 74)");
  } finally {
    await withoutJavaScript.close();
  }

  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto("/catalog");

  const trigger = page.getByRole("button", { name: "View Desk lamp" });
  await trigger.click();
  const dialog = page
    .locator("#modal-root")
    .getByRole("dialog", { name: "Desk lamp" });
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Close", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  const saved = page.getByRole("status", { name: "Saved products" });
  const save = page.getByRole("button", { name: "Save Desk lamp" });
  await save.click();
  await expect(saved).toHaveText("1 saved");
  await expect(save).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("link", { name: "Reports" }).click();
  await expect(
    page.getByRole("heading", { name: "Inventory report" }),
  ).toBeVisible();
  await expect(saved).toHaveText("1 saved");
  expect(pageErrors).toEqual([]);
});

test("the browser loads the report from the remote and filters its products", async ({
  page,
  request,
}) => {
  const response = await request.get("/reports");
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  expect(html).toContain("Loading inventory report");
  expect(html).not.toMatch(
    /<section[^>]*data-federated-component="report-panel"/,
  );

  const remoteOrigin =
    process.env.NEXT_PUBLIC_CATALOG_REMOTE_ORIGIN ||
    "http://127.0.0.1:" + (process.env.NEXT_POC_REMOTE_PORT || "3401");
  const remoteEntry = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return (
      url.origin === new URL(remoteOrigin).origin &&
      url.pathname === "/_next/static/chunks/remoteEntry.js" &&
      response.ok()
    );
  });

  await page.goto("/reports");
  await remoteEntry;
  await expect(page.getByText("3 products shown")).toBeVisible();
  await page.getByRole("button", { name: "In stock only" }).click();
  await expect(page.getByText("2 products shown")).toBeVisible();
  await expect(page.getByText("Cable tray")).toHaveCount(0);
});
