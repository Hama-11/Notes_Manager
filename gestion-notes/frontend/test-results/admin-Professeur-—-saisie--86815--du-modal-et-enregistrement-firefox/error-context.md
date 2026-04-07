# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: admin.spec.js >> Professeur — saisie des notes >> ouverture du modal et enregistrement
- Location: tests\e2e\admin.spec.js:72:3

# Error details

```
TimeoutError: locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Ajouter une note' })
    - locator resolved to <button type="button">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action

```

```
Tearing down "context" exceeded the test timeout of 30000ms.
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
      - link "Modules" [ref=e26] [cursor=pointer]:
        - /url: /modules
        - img [ref=e27]
        - generic [ref=e30]: Modules
      - link "Notes" [ref=e31] [cursor=pointer]:
        - /url: /notes
        - img [ref=e32]
        - generic [ref=e39]: Notes
      - link "Moyennes" [ref=e40] [cursor=pointer]:
        - /url: /average
        - img [ref=e41]
        - generic [ref=e52]: Moyennes
      - link "Reclamations" [ref=e53] [cursor=pointer]:
        - /url: /claims
        - img [ref=e54]
        - generic [ref=e60]: Reclamations
    - generic [ref=e61]:
      - generic [ref=e62]:
        - img [ref=e64]
        - generic [ref=e67]:
          - generic [ref=e68]: Prof User
          - generic [ref=e69]: professor
        - button "Modifier profil" [ref=e70] [cursor=pointer]:
          - img [ref=e71]
      - button "Déconnexion" [ref=e74] [cursor=pointer]:
        - img [ref=e75]
        - text: Déconnexion
  - main [ref=e79]:
    - generic [ref=e80]:
      - generic [ref=e81]:
        - button [ref=e82] [cursor=pointer]:
          - img [ref=e83]
        - heading "Notes" [level=1] [ref=e86]
      - generic [ref=e87]:
        - button "Notifications" [ref=e89] [cursor=pointer]:
          - img [ref=e90]
        - generic [ref=e93]: Professeur
    - generic [ref=e95]:
      - generic [ref=e96]:
        - paragraph [ref=e98]: Gérez les notes des étudiants
        - button "Ajouter une note" [active] [ref=e99] [cursor=pointer]:
          - img [ref=e100]
          - text: Ajouter une note
      - generic [ref=e103]:
        - generic [ref=e104]:
          - img [ref=e106]
          - generic [ref=e112]:
            - generic [ref=e113]: "1"
            - generic [ref=e114]: Total Notes
        - generic [ref=e115]:
          - img [ref=e117]
          - generic [ref=e120]:
            - generic [ref=e121]: "14.50"
            - generic [ref=e122]: Moyenne
        - generic [ref=e123]:
          - img [ref=e125]
          - generic [ref=e128]:
            - generic [ref=e129]: "14.5"
            - generic [ref=e130]: Meilleure Note
      - generic [ref=e132]:
        - generic [ref=e136]:
          - generic:
            - img
          - textbox "Rechercher une note..." [ref=e137]
        - table [ref=e139]:
          - rowgroup [ref=e140]:
            - row "Étudiant Module Note Date Workflow Retour direction Actions" [ref=e141]:
              - columnheader "Étudiant" [ref=e142]
              - columnheader "Module" [ref=e143]
              - columnheader "Note" [ref=e144]
              - columnheader "Date" [ref=e145]
              - columnheader "Workflow" [ref=e146]
              - columnheader "Retour direction" [ref=e147]
              - columnheader "Actions" [ref=e148]
          - rowgroup [ref=e149]:
            - 'row "Student User ID: 3 Algorithmique 14.5 Bien 31/03/2026 Publie —" [ref=e150]':
              - 'cell "Student User ID: 3" [ref=e151]':
                - generic [ref=e152]:
                  - img [ref=e154]
                  - generic [ref=e157]:
                    - generic [ref=e158]: Student User
                    - generic [ref=e159]: "ID: 3"
              - cell "Algorithmique" [ref=e160]:
                - generic [ref=e161]:
                  - img [ref=e162]
                  - generic [ref=e165]: Algorithmique
              - cell "14.5 Bien" [ref=e166]:
                - generic [ref=e167]:
                  - generic [ref=e168]: "14.5"
                  - generic [ref=e169]: Bien
              - cell "31/03/2026" [ref=e170]
              - cell "Publie" [ref=e171]:
                - generic [ref=e172]: Publie
              - cell "—" [ref=e173]:
                - generic [ref=e174]: —
              - cell [ref=e175]:
                - button [ref=e177] [cursor=pointer]:
                  - img [ref=e178]
```