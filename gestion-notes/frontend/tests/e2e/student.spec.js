import { expect, test } from "@playwright/test";
import { mockCoreApi, setAuthenticatedState } from "./utils/mockApi";

test.describe("Parcours etudiant", () => {
  test.beforeEach(async ({ page }) => {
    await mockCoreApi(page, "student");
    await setAuthenticatedState(page, "student");
  });

  test("navigation vers moyenne et releve", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Bienvenue, Student User")).toBeVisible();

    await page.getByRole("link", { name: "Moyennes" }).click();
    await expect(page).toHaveURL(/\/average$/);
    await expect(page.getByRole("heading", { name: "Calcul des Moyennes", exact: true }).first()).toBeVisible();

    await page.getByRole("link", { name: "Relevé de notes" }).click();
    await expect(page).toHaveURL(/\/transcript$/);
  });

  test("soumettre une reclamation", async ({ page }) => {
    await page.goto("/claims");
    await expect(page.getByText("Gestion des Reclamations")).toBeVisible();

    await page.locator("form input").nth(0).fill("20");
    await page.locator("form input").nth(1).fill("Verifier la coherence de la note DS.");
    await page.getByRole("button", { name: "Envoyer reclamation" }).click();
    await expect(page.getByText(/Verifier ma note DS|coherence/i)).toBeVisible();
  });
});
