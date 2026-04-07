import { expect, test } from "@playwright/test";
import { mockCoreApi, setAuthenticatedState } from "./utils/mockApi";

test.describe("Espace administrateur", () => {
  test.beforeEach(async ({ page }) => {
    await mockCoreApi(page, "admin");
    await setAuthenticatedState(page, "admin");
  });

  test("liste utilisateurs, filtre et creation", async ({ page }) => {
    await page.goto("/admin", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header").getByRole("heading", { name: "Administration" })).toBeVisible();

    await expect(page.getByRole("table").getByText("Admin User")).toBeVisible();

    await page.getByTestId("admin-users-search").fill("Student");
    await expect(page.getByRole("table").getByText("Student User")).toBeVisible();

    await page.getByTestId("admin-users-search").fill("zzznope");
    await expect(page.getByText("Aucun utilisateur trouvé")).toBeVisible();

    await page.getByTestId("admin-users-search").fill("");
    await page.getByRole("button", { name: "Ajouter un utilisateur" }).click();
    await expect(page.getByTestId("admin-add-user-modal")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Ajouter un Utilisateur" })).toBeVisible();

    await page.getByTestId("admin-add-user-name").fill("Professeur E2E");
    await page.getByTestId("admin-add-user-email").fill("prof.e2e@test.com");
    await page.getByTestId("admin-add-user-password").fill("password12");
    await page.getByTestId("admin-add-user-role").selectOption("professor");
    await page.getByRole("button", { name: "Créer l'utilisateur" }).click();

    await expect(page.getByRole("table").getByText("Professeur E2E")).toBeVisible();
  });

  test("configuration systeme et matrice des roles", async ({ page }) => {
    page.once("dialog", (d) => d.accept());
    await page.goto("/admin/settings", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header").getByRole("heading", { name: "Configuration systeme" })).toBeVisible();
    await expect(page.getByText("admin").first()).toBeVisible();

    await page.locator("form").filter({ has: page.getByRole("button", { name: "Enregistrer" }) }).locator("input").first().fill("Plateforme E2E");
    await page.getByPlaceholder("ex. 2025-2026").fill("2026-2027");
    await page.getByRole("button", { name: "Enregistrer" }).click();
  });

  test("journal d activite", async ({ page }) => {
    await page.goto("/admin/logs", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header").getByRole("heading", { name: "Journal d'activite" })).toBeVisible();
    await expect(page.getByText("login_success")).toBeVisible();
  });

  test("gestion des etudiants (CRUD liste)", async ({ page }) => {
    await page.goto("/students", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header").getByRole("heading", { name: "Etudiants" })).toBeVisible();
    await expect(page.getByRole("table").getByText("Student User")).toBeVisible();
  });

  test("gestion des directeurs", async ({ page }) => {
    await page.goto("/directors", { waitUntil: "domcontentloaded" });
    await expect(page.locator("header").getByRole("heading", { name: "Directeurs des études" })).toBeVisible();
    await expect(page.getByRole("table").getByText("Director User")).toBeVisible();
  });
});

test.describe("Professeur — saisie des notes", () => {
  test.beforeEach(async ({ page }) => {
    await mockCoreApi(page, "professor");
    await setAuthenticatedState(page, "professor");
  });

  test("ouverture du modal et enregistrement", async ({ page }) => {
    await page.goto("/notes", { waitUntil: "domcontentloaded" });

    await expect(page.locator("header").getByRole("heading", { name: "Notes" })).toBeVisible();
    await page.getByRole("button", { name: "Ajouter une note" }).click();
    await expect(page.getByTestId("notes-add-note-modal")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Saisie des notes par matiere" })).toBeVisible();

    const modal = page.getByTestId("notes-add-note-modal");
    await modal.locator("tbody tr").first().locator('input[type="number"]').nth(2).fill("15");
    await modal.getByRole("button", { name: "Enregistrer les notes" }).click();

    await expect(page.locator("header").getByRole("heading", { name: "Notes" })).toBeVisible();
    await expect(page.getByText("Algorithmique").first()).toBeVisible();
  });
});
