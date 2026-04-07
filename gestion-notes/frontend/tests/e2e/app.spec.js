import { expect, test } from "@playwright/test";
import { mockCoreApi, setAuthenticatedState } from "./utils/mockApi";

/**
 * Parcours transverses : authentification, chaque role, pages cles.
 * Les API sont simulees (voir utils/mockApi.js).
 */
test.describe("Application — tests complets", () => {
  test("connexion depuis /login", async ({ page }) => {
    await mockCoreApi(page, "admin");
    await page.goto("/login");
    await page.locator('input[name="email"]').fill("admin@test.com");
    await page.locator('input[name="password"]').fill("secret12345");
    await page.getByRole("button", { name: "Se connecter" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByText("Bienvenue, Admin User")).toBeVisible();
  });

  test("admin : navigation menu vers reclamations et retour accueil", async ({ page }) => {
    await mockCoreApi(page, "admin");
    await setAuthenticatedState(page, "admin");
    await page.goto("/");
    await page.getByRole("link", { name: "Reclamations" }).click();
    await expect(page).toHaveURL(/\/claims$/);
    await expect(page.locator("header").getByRole("heading", { name: "Reclamations" })).toBeVisible();
    await page.getByRole("link", { name: "Tableau de bord" }).click();
    await expect(page).toHaveURL(/\/?$/);
  });

  test("etudiant : moyennes, releve et reclamation", async ({ page }) => {
    await mockCoreApi(page, "student");
    await setAuthenticatedState(page, "student");
    await page.goto("/");

    await page.getByRole("link", { name: "Moyennes" }).click();
    await expect(page).toHaveURL(/\/average$/);
    await expect(page.locator("header").getByRole("heading", { name: "Calcul des Moyennes" })).toBeVisible();

    await page.getByRole("link", { name: /Releve de notes|Relevé de notes/ }).click();
    await expect(page).toHaveURL(/\/transcript$/);
    await expect(page.locator("header").getByRole("heading", { name: "Releve de notes" })).toBeVisible();

    await page.goto("/claims");
    await expect(page.locator("header").getByRole("heading", { name: "Reclamations" })).toBeVisible();
    await page.locator("form input[type='number']").fill("20");
    await page.locator("form").getByRole("textbox").fill("Verifier la coherence de la note DS.");
    await page.getByRole("button", { name: "Envoyer reclamation" }).click();
    await expect(page.getByText(/Verifier ma note DS|coherence/i).first()).toBeVisible();
  });

  test("directeur : pilotage, validation, dossiers, rapports", async ({ page }) => {
    await mockCoreApi(page, "director");
    await setAuthenticatedState(page, "director");
    await page.goto("/study-director");
    await expect(page.locator("header").getByRole("heading", { name: "Pilotage académique" })).toBeVisible();
    await expect(page.getByText("120").first()).toBeVisible();

    await page.goto("/study-director/validate");
    await expect(page.locator("header").getByRole("heading", { name: "Validation des résultats finaux" })).toBeVisible();

    await page.goto("/study-director/dossiers");
    await expect(page.getByText("Student User").first()).toBeVisible();

    await page.goto("/study-director/reports");
    await expect(page.locator("header").getByRole("heading", { name: "Rapports analytiques" })).toBeVisible();
    await expect(page.getByText("Algorithmique")).toBeVisible();
  });

  test("professeur : modules et moyennes", async ({ page }) => {
    await mockCoreApi(page, "professor");
    await setAuthenticatedState(page, "professor");
    await page.goto("/modules");
    await expect(page.locator("header").getByRole("heading", { name: "Modules" })).toBeVisible();
    await expect(page.getByText("Algorithmique")).toBeVisible();

    await page.goto("/average");
    await expect(page.locator("header").getByRole("heading", { name: "Calcul des Moyennes" })).toBeVisible();
  });

  test("acces refuse : sans auth vers login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login$/);
  });
});
