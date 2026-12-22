import { expect, test } from "@playwright/test";

const next = "http://127.0.0.1:3400";
const react = "http://127.0.0.1:3420";
const keycloak = "http://127.0.0.1:8480";

test("one Keycloak login gives both hosts independent SSR sessions", async ({
  page,
  request,
}) => {
  const metadata = await request.get(
    keycloak + "/realms/react-nx-poc/.well-known/openid-configuration",
  );
  expect(metadata.ok()).toBeTruthy();

  await page.goto(next + "/account");
  await page.getByRole("link", { name: "Sign in with SSO" }).click();
  await expect(page).toHaveURL(new RegExp("^" + keycloak));
  await page.locator('input[name="username"]').fill("sso-demo");
  await page.locator('input[name="password"]').fill("sso-demo-local");
  await page.getByRole("button", { name: "Sign In", exact: true }).click();
  await expect(page).toHaveURL(next + "/account");
  await expect(page.getByText("SSO Tester", { exact: true })).toBeVisible();

  await page.goto(react + "/account");
  await page.getByRole("link", { name: "Sign in with SSO" }).click();
  await expect(page).toHaveURL(react + "/account");
  await expect(page.getByText("SSO Tester", { exact: true })).toBeVisible();

  for (const host of [next, react]) {
    const response = await page.request.get(host + "/account");
    expect(response.headers()["cache-control"]).toContain("no-store");
    const html = await response.text();
    expect(html).toContain("<strong>SSO Tester</strong>");
    expect(html).not.toMatch(
      /access_token|refresh_token|id_token|demo-session-password-only/,
    );
  }

  const cookies = await page.context().cookies([next, react]);
  for (const name of ["react-nx-next-session", "react-nx-react-session"]) {
    expect(cookies.find((cookie) => cookie.name === name)).toMatchObject({
      httpOnly: true,
      sameSite: "Lax",
    });
  }

  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(new RegExp("^" + keycloak));
  await page.getByRole("button", { name: /logout|sign out/i }).click();
  await expect(page).toHaveURL(react + "/account");
  await expect(
    page.getByRole("link", { name: "Sign in with SSO" }),
  ).toBeVisible();

  const nextSession = await page.request.get(next + "/account");
  expect(await nextSession.text()).toContain("<strong>SSO Tester</strong>");
  await page.getByRole("link", { name: "Sign in with SSO" }).click();
  await expect(page.locator('input[name="username"]')).toBeVisible();
});

test("host auth endpoints require the right method and a same-origin logout", async ({
  request,
}) => {
  for (const host of [next, react]) {
    const method = await request.get(host + "/api/auth/logout", {
      maxRedirects: 0,
    });
    expect(method.status()).toBe(405);
    expect(method.headers().allow).toBe("POST");

    const otherOrigin = await request.post(host + "/api/auth/logout", {
      headers: { Origin: "http://127.0.0.1:4999" },
      maxRedirects: 0,
    });
    expect(otherOrigin.status()).toBe(403);

    const callback = await request.get(host + "/api/auth/callback", {
      maxRedirects: 0,
    });
    expect(callback.status()).toBe(303);
    expect(callback.headers().location).toBe(host + "/account?signin=failed");
  }
});
