import { expect, test } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";
import { mockCoreApi, setAuthenticatedState } from "./utils/mockApi";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe("Authentification — OTP / Reset / Notifications / Import CSV", () => {
  test("redirection vers /login si non authentifie", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("button", { name: "Se connecter" })).toBeVisible();
  });

  test("connexion reussie et acces dashboard", async ({ page }) => {
    await mockCoreApi(page, "admin");
    await page.goto("/login", { waitUntil: "domcontentloaded" });

    await page.locator('input[name="email"]').fill("admin@test.com");
    await page.locator('input[name="password"]').fill("secret");
    await page.getByRole("button", { name: "Se connecter" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByText("Bienvenue, Admin User")).toBeVisible();
  });

  test("inscription -> OTP -> connexion", async ({ page }) => {
    await mockCoreApi(page, "student");
    await page.goto("/register", { waitUntil: "domcontentloaded" });

    // step 1
    await page.locator('input[name="name"]').fill("New User");
    await page.locator('input[name="email"]').fill("new.user@test.com");
    await page.getByRole("button", { name: "Suivant" }).click();

    // step 2
    await page.locator('input[name="cin"]').fill("AA123456");
    await page.locator('input[name="department"]').fill("INFO");
    await page.locator('input[name="phone"]').fill("+21611111111");
    await page.locator('input[name="birth_date"]').fill("2000-01-01");
    await page.locator('select[name="gender"]').selectOption("male");
    await page.locator('input[name="address"]').fill("Tunis");
    await page.getByRole("button", { name: "Suivant" }).click();

    // step 3
    await page.locator('input[name="student_id"]').fill("S123");
    await page.locator('input[name="level"]').fill("L1");
    await page.locator('input[name="field_of_study"]').fill("INFO");
    await page.locator('input[name="group_class"]').fill("INFO1");
    await page.locator('input[name="enrollment_date"]').fill("2026-04-07");
    await page.locator('input[name="password"]').fill("password12");
    await page.locator('input[name="password_confirmation"]').fill("password12");
    // Photo obligatoire (front) pour étudiant/professeur
    const imgPath = path.join(__dirname, "fixtures", "profile.svg");
    await page.locator('input[type="file"][accept="image/*"]').setInputFiles(imgPath);
    await page.getByRole("button", { name: "S'inscrire" }).click();

    await expect(page).toHaveURL(/\/verify-email-otp/);
  });

  test("mot de passe oublié + reset", async ({ page }) => {
    await mockCoreApi(page, "student");
    await page.goto("/forgot-password", { waitUntil: "domcontentloaded" });
    await page.getByPlaceholder("vous@university.tn").fill("student@test.com");
    await page.getByRole("button", { name: /Envoyer|Réinitialiser|Reinitialiser/i }).click();
    await expect(page.getByText("Lien de reinitialisation envoye.", { exact: true })).toBeVisible();

    await page.goto("/reset-password?token=fake&email=student%40test.com", { waitUntil: "domcontentloaded" });
    // Reset page: 2 champs password (nouveau + confirmation)
    const pwInputs = page.locator('input[type="password"]');
    await pwInputs.nth(0).fill("password12");
    await pwInputs.nth(1).fill("password12");
    await page.getByRole("button", { name: /Reinitialiser/i }).click();
    await expect(page.getByText("Mot de passe reinitialise.", { exact: true })).toBeVisible();
  });

  test("notifications: filtre non lues + marquer lu", async ({ page }) => {
    await mockCoreApi(page, "student");
    await setAuthenticatedState(page, "student");
    await page.goto("/", { waitUntil: "domcontentloaded" });

    // ouvrir dropdown notifications (bouton dans header, sans nom accessible -> on clique 2e bouton icône en général)
    const headerButtons = page.locator("header button");
    await headerButtons.nth(2).click();
    await expect(page.getByText(/Notifications/)).toBeVisible();
    await page.getByRole("button", { name: "Non lues" }).click();
    await expect(page.getByText("Nouvelle annonce publiée")).toBeVisible();
    await page.getByRole("button", { name: /Marquer comme lu/i }).click();
  });

  test("import CSV notes (professeur)", async ({ page }) => {
    await mockCoreApi(page, "professor");
    await setAuthenticatedState(page, "professor");
    await page.goto("/notes", { waitUntil: "domcontentloaded" });

    await page.getByRole("button", { name: "Import CSV" }).click();
    const filePath = path.join(__dirname, "fixtures", "notes.csv");
    await page.locator('input[type="file"]').setInputFiles(filePath);
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Importer" }).click();
  });
});
