import { expect, test } from "@playwright/test";
import { mockCoreApi } from "./utils/mockApi";

test.describe("Authentification", () => {
  test("redirection vers /login si non authentifie", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("button", { name: "Se connecter" })).toBeVisible();
  });

  test("connexion reussie et acces dashboard", async ({ page }) => {
    await mockCoreApi(page, "admin");
    await page.goto("/login");

    await page.locator('input[name="email"]').fill("admin@test.com");
    await page.locator('input[name="password"]').fill("secret");
    await page.getByRole("button", { name: "Se connecter" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByText("Bienvenue, Admin User")).toBeVisible();
    await expect(page.getByText("Total Modules")).toBeVisible();
  });
});
