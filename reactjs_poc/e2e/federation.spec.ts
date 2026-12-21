import { expect, test } from "@playwright/test";

test("the federated catalog is in the initial HTML and its product portal hydrates", async ({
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

  const noJavaScript = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
  });
  try {
    await noJavaScript.goto("/catalog");
    await expect(
      noJavaScript.getByRole("heading", { name: "Desk lamp" }),
    ).toBeVisible();
    await expect(
      noJavaScript.getByRole("button", { name: "View Desk lamp" }),
    ).toHaveCSS("background-color", "rgb(23, 96, 74)");
  } finally {
    await noJavaScript.close();
  }

  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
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
  expect(errors).toEqual([]);
});

test("the inventory report loads from the remote in the browser", async ({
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
    process.env.CATALOG_REMOTE_ORIGIN ||
    "http://127.0.0.1:" + (process.env.REMOTE_PORT || "3421");
  const remoteEntry = page.waitForResponse((result) => {
    const url = new URL(result.url());
    return (
      url.origin === new URL(remoteOrigin).origin &&
      url.pathname === "/federation/browser/remoteEntry.js" &&
      result.ok()
    );
  });

  await page.goto("/reports");
  await remoteEntry;
  await expect(page.getByText("3 products shown")).toBeVisible();
  await page.getByRole("button", { name: "In stock only" }).click();
  await expect(page.getByText("2 products shown")).toBeVisible();
});
