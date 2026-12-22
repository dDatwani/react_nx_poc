import { expect, type APIRequestContext, type Page } from "@playwright/test";

export async function verifyComponentLab({
  page,
  request,
}: {
  page: Page;
  request: APIRequestContext;
}) {
  const response = await request.get("/component-lab");
  expect(response.ok()).toBeTruthy();
  expect(await response.text()).toMatch(/<h2[^>]*>Create a request<\/h2>/);

  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/component-lab");
  const title = page.getByRole("textbox", { name: "Request title" });
  await title.fill("   ");
  await page.getByRole("button", { name: "Submit request" }).click();
  await expect(title).toBeFocused();
  await expect(title).toHaveAccessibleDescription(
    "Enter at least three characters.",
  );
  await expect(page.getByText("Choose a due date.")).toBeVisible();
  await expect(page.getByText("Confirm before submitting.")).toBeVisible();

  await title.fill("Delivery request");
  await page
    .getByRole("textbox", { name: "Notes" })
    .fill("Use the side entrance.");
  await page.getByRole("combobox", { name: "Priority" }).click();
  await page.getByRole("option", { name: "High" }).click();
  await page.getByRole("radio", { name: "Phone" }).check();
  await page.getByRole("checkbox", { name: "I checked the details" }).check();

  const dateTrigger = page.getByRole("button", { name: "Due date (required)" });
  await dateTrigger.click();
  const calendar = page.getByRole("dialog", { name: "Choose a date" });
  await expect(calendar).toBeVisible();
  await calendar
    .getByRole("grid")
    .getByRole("button", { name: /\b15th\b/ })
    .first()
    .click();
  await expect(calendar).toBeHidden();
  await expect(dateTrigger).toBeFocused();

  await page.getByRole("button", { name: "Submit request" }).click();
  const result = page.getByLabel("Submitted values");
  await expect(result).toContainText('"title": "Delivery request"');
  await expect(result).toContainText('"notes": "Use the side entrance."');
  await expect(result).toContainText('"priority": "high"');
  await expect(result).toContainText('"contact": "phone"');
  await expect(result).toContainText(/"dueDate": "\d{4}-\d{2}-15"/);
  await expect(result).toContainText('"confirmed": true');

  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(result).toHaveCount(0);
  await expect(title).toHaveValue("");
  await expect(dateTrigger).toHaveText("Select a date");
  expect(errors).toEqual([]);
}
