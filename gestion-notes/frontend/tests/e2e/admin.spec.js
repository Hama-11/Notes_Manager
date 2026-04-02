import { expect, test } from "@playwright/test";
import { mockCoreApi, setAuthenticatedState } from "./utils/mockApi";

test.describe("Parcours admin/professeur", () => {
  test("admin peut gerer modules et etudiants", async ({ page }) => {
    await mockCoreApi(page, "admin");
    await setAuthenticatedState(page, "admin");
    await page.goto("/");

    await page.getByRole("link", { name: "Modules" }).click();
    await expect(page).toHaveURL(/\/modules$/);
    await expect(page.getByText("Algorithmique")).toBeVisible();

    await page.getByRole("button", { name: "Ajouter un module" }).click();
    await page.getByPlaceholder("Ex: Mathématiques").fill("Reseaux");
    await page.getByRole("button", { name: "Créer le module" }).click();
    await expect(page.getByRole("heading", { name: "Modules", exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Etudiants" }).click();
    await expect(page).toHaveURL(/\/students$/);
    await page.getByRole("button", { name: /Ajouter/ }).click();
    await page.locator('input[type="text"]').first().fill("New Student");
    await page.locator('input[type="email"]').first().fill("new.student@test.com");
    await page.locator('input[type="password"]').first().fill("secret123");
    await page.locator("form").last().evaluate((form) => form.requestSubmit());
    await expect(page).toHaveURL(/\/students$/);
    await expect(page.getByRole("heading", { name: "Etudiants", exact: true })).toBeVisible();
  });

  test("professeur peut ajouter une note", async ({ page }) => {
    await mockCoreApi(page, "professor");
    await setAuthenticatedState(page, "professor");
    await page.goto("/notes");

    await expect(page.getByText("Gestion des Notes")).toBeVisible();
    await page.getByRole("button", { name: "Ajouter une note" }).click();

    await page.locator("select").nth(1).selectOption("3");
    await page.locator("select").nth(3).selectOption("10");
    await page.locator('input[placeholder="Ex: 12"]').fill("15");
    await page.locator("form").last().evaluate((form) => form.requestSubmit());

    await expect(page.getByRole("heading", { name: "Notes", exact: true })).toBeVisible();
    await expect(page.getByText("Algorithmique").first()).toBeVisible();
  });
});
