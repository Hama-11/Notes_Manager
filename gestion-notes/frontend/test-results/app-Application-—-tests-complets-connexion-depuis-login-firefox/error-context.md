# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.js >> Application — tests complets >> connexion depuis /login
- Location: tests\e2e\app.spec.js:9:3

# Error details

```
TimeoutError: locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Se connecter' })
    - locator resolved to <button type="submit">Se connecter</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action

```

# Page snapshot

```yaml
- generic [ref=e4]:
  - generic [ref=e5]:
    - img [ref=e7]
    - generic [ref=e11]: Gestion des notes (test)
  - heading "Connexion" [level=1] [ref=e12]
  - paragraph [ref=e13]: Année universitaire 2025-2026
  - generic [ref=e14]:
    - generic [ref=e15]:
      - generic [ref=e16]: Username (optionnel)
      - generic [ref=e17]:
        - generic:
          - img
        - textbox "votre.username" [ref=e18]
    - generic [ref=e19]:
      - generic [ref=e20]: Adresse email *
      - generic [ref=e21]:
        - generic:
          - img
        - textbox "vous@university.tn" [ref=e22]: admin@test.com
    - generic [ref=e23]:
      - generic [ref=e24]: Mot de passe *
      - generic [ref=e25]:
        - generic:
          - img
        - textbox "••••••••" [ref=e26]: secret12345
        - button [ref=e27] [cursor=pointer]:
          - img [ref=e28]
    - button "Se connecter" [active] [ref=e31] [cursor=pointer]
  - generic [ref=e32]:
    - text: Pas encore de compte ?
    - link "Créer un compte" [ref=e33] [cursor=pointer]:
      - /url: /register
```

# Test source

```ts
  1  | import { expect, test } from "@playwright/test";
  2  | import { mockCoreApi, setAuthenticatedState } from "./utils/mockApi";
  3  | 
  4  | /**
  5  |  * Parcours transverses : authentification, chaque role, pages cles.
  6  |  * Les API sont simulees (voir utils/mockApi.js).
  7  |  */
  8  | test.describe("Application — tests complets", () => {
  9  |   test("connexion depuis /login", async ({ page }) => {
  10 |     await mockCoreApi(page, "admin");
  11 |     await page.goto("/login");
  12 |     await page.locator('input[name="email"]').fill("admin@test.com");
  13 |     await page.locator('input[name="password"]').fill("secret12345");
> 14 |     await page.getByRole("button", { name: "Se connecter" }).click();
     |                                                              ^ TimeoutError: locator.click: Timeout 15000ms exceeded.
  15 |     await expect(page).toHaveURL("/");
  16 |     await expect(page.getByText("Bienvenue, Admin User")).toBeVisible();
  17 |   });
  18 | 
  19 |   test("admin : navigation menu vers reclamations et retour accueil", async ({ page }) => {
  20 |     await mockCoreApi(page, "admin");
  21 |     await setAuthenticatedState(page, "admin");
  22 |     await page.goto("/");
  23 |     await page.getByRole("link", { name: "Reclamations" }).click();
  24 |     await expect(page).toHaveURL(/\/claims$/);
  25 |     await expect(page.locator("header").getByRole("heading", { name: "Reclamations" })).toBeVisible();
  26 |     await page.getByRole("link", { name: "Tableau de bord" }).click();
  27 |     await expect(page).toHaveURL(/\/?$/);
  28 |   });
  29 | 
  30 |   test("etudiant : moyennes, releve et reclamation", async ({ page }) => {
  31 |     await mockCoreApi(page, "student");
  32 |     await setAuthenticatedState(page, "student");
  33 |     await page.goto("/");
  34 | 
  35 |     await page.getByRole("link", { name: "Moyennes" }).click();
  36 |     await expect(page).toHaveURL(/\/average$/);
  37 |     await expect(page.locator("header").getByRole("heading", { name: "Calcul des Moyennes" })).toBeVisible();
  38 | 
  39 |     await page.getByRole("link", { name: /Releve de notes|Relevé de notes/ }).click();
  40 |     await expect(page).toHaveURL(/\/transcript$/);
  41 |     await expect(page.locator("header").getByRole("heading", { name: "Releve de notes" })).toBeVisible();
  42 | 
  43 |     await page.goto("/claims");
  44 |     await expect(page.locator("header").getByRole("heading", { name: "Reclamations" })).toBeVisible();
  45 |     await page.locator("form input[type='number']").fill("20");
  46 |     await page.locator("form").getByRole("textbox").fill("Verifier la coherence de la note DS.");
  47 |     await page.getByRole("button", { name: "Envoyer reclamation" }).click();
  48 |     await expect(page.getByText(/Verifier ma note DS|coherence/i).first()).toBeVisible();
  49 |   });
  50 | 
  51 |   test("directeur : pilotage, validation, dossiers, rapports", async ({ page }) => {
  52 |     await mockCoreApi(page, "director");
  53 |     await setAuthenticatedState(page, "director");
  54 |     await page.goto("/study-director");
  55 |     await expect(page.locator("header").getByRole("heading", { name: "Pilotage académique" })).toBeVisible();
  56 |     await expect(page.getByText("120").first()).toBeVisible();
  57 | 
  58 |     await page.goto("/study-director/validate");
  59 |     await expect(page.locator("header").getByRole("heading", { name: "Validation des résultats finaux" })).toBeVisible();
  60 | 
  61 |     await page.goto("/study-director/dossiers");
  62 |     await expect(page.getByText("Student User").first()).toBeVisible();
  63 | 
  64 |     await page.goto("/study-director/reports");
  65 |     await expect(page.locator("header").getByRole("heading", { name: "Rapports analytiques" })).toBeVisible();
  66 |     await expect(page.getByText("Algorithmique")).toBeVisible();
  67 |   });
  68 | 
  69 |   test("professeur : modules et moyennes", async ({ page }) => {
  70 |     await mockCoreApi(page, "professor");
  71 |     await setAuthenticatedState(page, "professor");
  72 |     await page.goto("/modules");
  73 |     await expect(page.locator("header").getByRole("heading", { name: "Modules" })).toBeVisible();
  74 |     await expect(page.getByText("Algorithmique")).toBeVisible();
  75 | 
  76 |     await page.goto("/average");
  77 |     await expect(page.locator("header").getByRole("heading", { name: "Calcul des Moyennes" })).toBeVisible();
  78 |   });
  79 | 
  80 |   test("acces refuse : sans auth vers login", async ({ page }) => {
  81 |     await page.goto("/admin");
  82 |     await expect(page).toHaveURL(/\/login$/);
  83 |   });
  84 | });
  85 | 
```