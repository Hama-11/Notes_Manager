# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.js >> Application — tests complets >> admin : navigation menu vers reclamations et retour accueil
- Location: tests\e2e\app.spec.js:19:3

# Error details

```
TimeoutError: locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('link', { name: 'Reclamations' })
    - locator resolved to <a class="" href="/claims" data-discover="true">…</a>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - complementary [ref=e4]:
    - generic [ref=e5]:
      - img [ref=e7]
      - generic [ref=e11]: Gestion des notes (test)
    - navigation [ref=e12]:
      - generic [ref=e13]: Principal
      - link "Tableau de bord" [ref=e14] [cursor=pointer]:
        - /url: /
        - img [ref=e15]
        - generic [ref=e20]: Tableau de bord
      - link "Mon Profil" [ref=e21] [cursor=pointer]:
        - /url: /profile
        - img [ref=e22]
        - generic [ref=e25]: Mon Profil
      - link "Reclamations" [ref=e26] [cursor=pointer]:
        - /url: /claims
        - img [ref=e27]
        - generic [ref=e33]: Reclamations
      - generic [ref=e34]: Administration
      - link "Utilisateurs (liste)" [ref=e35] [cursor=pointer]:
        - /url: /admin
        - img [ref=e36]
        - generic [ref=e38]: Utilisateurs (liste)
      - link "Etudiants" [ref=e39] [cursor=pointer]:
        - /url: /students
        - img [ref=e40]
        - generic [ref=e45]: Etudiants
      - link "Professeurs" [ref=e46] [cursor=pointer]:
        - /url: /professors
        - img [ref=e47]
        - generic [ref=e52]: Professeurs
      - link "Admins" [ref=e53] [cursor=pointer]:
        - /url: /admins
        - img [ref=e54]
        - generic [ref=e56]: Admins
      - link "Directeurs etudes" [ref=e57] [cursor=pointer]:
        - /url: /directors
        - img [ref=e58]
        - generic [ref=e63]: Directeurs etudes
      - link "Configuration systeme" [ref=e64] [cursor=pointer]:
        - /url: /admin/settings
        - img [ref=e65]
        - generic [ref=e68]: Configuration systeme
      - link "Journal d activite" [ref=e69] [cursor=pointer]:
        - /url: /admin/logs
        - img [ref=e70]
        - generic [ref=e75]: Journal d activite
    - generic [ref=e76]:
      - generic [ref=e77]:
        - img [ref=e79]
        - generic [ref=e82]:
          - generic [ref=e83]: Admin User
          - generic [ref=e84]: admin
        - button "Modifier profil" [ref=e85] [cursor=pointer]:
          - img [ref=e86]
      - button "Déconnexion" [ref=e89] [cursor=pointer]:
        - img [ref=e90]
        - text: Déconnexion
  - main [ref=e94]:
    - generic [ref=e95]:
      - generic [ref=e96]:
        - button [ref=e97] [cursor=pointer]:
          - img [ref=e98]
        - heading "Tableau de Bord" [level=1] [ref=e101]
      - generic [ref=e102]:
        - button "Notifications" [ref=e104] [cursor=pointer]:
          - img [ref=e105]
        - generic [ref=e108]: Administrateur
    - generic [ref=e110]:
      - generic [ref=e111]:
        - heading "Bienvenue, Admin User 👋" [level=2] [ref=e112]
        - paragraph [ref=e113]: Voici un aperçu de votre activité récente
      - generic [ref=e114]:
        - generic [ref=e117]:
          - generic [ref=e118]:
            - generic [ref=e119]: "12"
            - generic [ref=e120]: Total Modules
          - img [ref=e122]
        - generic [ref=e127]:
          - generic [ref=e128]:
            - generic [ref=e129]: "220"
            - generic [ref=e130]: Étudiants
          - img [ref=e132]
        - generic [ref=e139]:
          - generic [ref=e140]:
            - generic [ref=e141]: "840"
            - generic [ref=e142]: Notes enregistrées
          - img [ref=e144]
        - generic [ref=e153]:
          - generic [ref=e154]:
            - generic [ref=e155]: "12.9"
            - generic [ref=e156]: Moyenne générale
          - img [ref=e158]
      - generic [ref=e161]:
        - generic [ref=e162]:
          - heading "Actions rapides" [level=3] [ref=e165]
          - generic [ref=e167]:
            - button "Gérer les utilisateurs Administrer les comptes" [ref=e168] [cursor=pointer]:
              - img [ref=e170]
              - generic [ref=e175]:
                - generic [ref=e176]: Gérer les utilisateurs
                - generic [ref=e177]: Administrer les comptes
            - button "Gerer les etudiants CRUD complet des etudiants" [ref=e178] [cursor=pointer]:
              - img [ref=e180]
              - generic [ref=e185]:
                - generic [ref=e186]: Gerer les etudiants
                - generic [ref=e187]: CRUD complet des etudiants
            - button "Mes reclamations Suivre les demandes de revision" [ref=e188] [cursor=pointer]:
              - img [ref=e190]
              - generic [ref=e196]:
                - generic [ref=e197]: Mes reclamations
                - generic [ref=e198]: Suivre les demandes de revision
            - button "Configuration systeme Annee, semestres, visibilite des resultats" [ref=e199] [cursor=pointer]:
              - img [ref=e201]
              - generic [ref=e206]:
                - generic [ref=e207]: Configuration systeme
                - generic [ref=e208]: Annee, semestres, visibilite des resultats
        - generic [ref=e209]:
          - heading "Activité récente" [level=3] [ref=e212]
          - generic [ref=e215]: Aucune activité récente.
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
  14 |     await page.getByRole("button", { name: "Se connecter" }).click();
  15 |     await expect(page).toHaveURL("/");
  16 |     await expect(page.getByText("Bienvenue, Admin User")).toBeVisible();
  17 |   });
  18 | 
  19 |   test("admin : navigation menu vers reclamations et retour accueil", async ({ page }) => {
  20 |     await mockCoreApi(page, "admin");
  21 |     await setAuthenticatedState(page, "admin");
  22 |     await page.goto("/");
> 23 |     await page.getByRole("link", { name: "Reclamations" }).click();
     |                                                            ^ TimeoutError: locator.click: Timeout 15000ms exceeded.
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