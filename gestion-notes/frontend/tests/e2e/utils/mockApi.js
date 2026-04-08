export const users = {
  admin: { id: 1, name: "Admin User", email: "admin@test.com", role: "admin", status: "active" },
  professor: { id: 2, name: "Prof User", email: "prof@test.com", role: "professor", status: "active" },
  student: { id: 3, name: "Student User", email: "student@test.com", role: "student", status: "active", semester: "S1" },
  director: { id: 4, name: "Director User", email: "director@test.com", role: "director", status: "active" },
};

const dashboardByRole = {
  admin: { stats: { total_modules: 12, total_students: 220, total_notes: 840, average: 12.9 }, activities: [] },
  professor: { stats: { total_modules: 4, total_students: 120, total_notes: 390, average: 13.4 }, activities: [] },
  student: { stats: { total_modules: 6, total_students: 0, total_notes: 24, average: 14.2 }, activities: [] },
  director: { stats: { total_modules: 8, total_students: 180, total_notes: 500, average: 12.5 }, activities: [] },
};

const studentSemesterSummary = {
  student_id: 3,
  semester: "S1",
  general_average: 13.5,
  basket_results: [
    { basket_id: 1, basket_name: "Tronc commun", average: 14, status: "V" },
  ],
  non_validated_baskets: 0,
  year_validated: true,
  rachat: "none",
  ects: 30,
};

function fulfillJson(route, status, body) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

function pathnameOf(url) {
  const href = typeof url === "string" ? url : url.href;
  return new URL(href).pathname.replace(/\/$/, "");
}

function parsePathUsers(url) {
  const p = pathnameOf(url);
  const m = p.match(/\/users\/(\d+)$/);
  if (m) return { type: "item", id: parseInt(m[1], 10) };
  if (/\/users$/.test(p)) return { type: "collection" };
  return { type: "none" };
}

/**
 * Intercepte les appels API pour les tests E2E (sans backend Laravel).
 * Chaque page obtient sa propre copie mutable de la liste utilisateurs (closure).
 */
export async function mockCoreApi(page, role = "admin") {
  const user = users[role];

  let usersList = [
    { id: 1, name: "Admin User", email: "admin@test.com", role: "admin", status: "active" },
    { id: 2, name: "Prof User", email: "prof@test.com", role: "professor", status: "active" },
    { id: 3, name: "Student User", email: "student@test.com", role: "student", status: "active", semester: "S1" },
    { id: 4, name: "Director User", email: "director@test.com", role: "director", status: "active", department: "Scolarite" },
  ];

  let directorsList = [
    { id: 4, name: "Director User", email: "director@test.com", role: "director", status: "active", department: "Scolarite" },
  ];

  let settingsPayload = {
    platform_name: "Plateforme test",
    academic_year: "2025-2026",
    active_semesters: ["S1", "S2"],
    student_results_visible: true,
    lock_grades_on_publish: false,
    locked_semesters: [],
  };

  await page.route("**/api/login", async (route) => {
    await fulfillJson(route, 200, { token: "fake-token", user });
  });

  await page.route("**/api/register", async (route) => {
    // Inscription publique -> renvoie OTP requis
    await fulfillJson(route, 201, {
      message: "Inscription reussie. Verifiez votre email avec le code OTP.",
      email: "new.user@test.com",
      requires_otp_verification: true,
    });
  });

  await page.route("**/api/verify-email-otp", async (route) => {
    await fulfillJson(route, 200, { message: "Email verifie avec succes.", token: "fake-token", user: users.student });
  });

  await page.route("**/api/resend-email-otp", async (route) => {
    await fulfillJson(route, 200, { message: "Nouveau code OTP envoye." });
  });

  await page.route("**/api/forgot-password", async (route) => {
    await fulfillJson(route, 200, { message: "Lien de reinitialisation envoye." });
  });

  await page.route("**/api/reset-password", async (route) => {
    await fulfillJson(route, 200, { message: "Mot de passe reinitialise." });
  });

  await page.route("**/api/platform-info", async (route) => {
    await fulfillJson(route, 200, {
      platform_name: "Gestion des notes (test)",
      academic_year: "2025-2026",
      active_semesters: ["S1", "S2"],
    });
  });

  await page.route("**/api/notifications", async (route) => {
    await fulfillJson(route, 200, {
      items: [
        { id: "n1", key: "n1", text: "Nouvelle annonce publiée", time: "il y a 1 min", is_read: false },
        { id: "n2", key: "n2", text: "Note validée", time: "il y a 10 min", is_read: true },
      ],
      unread_count: 1,
    });
  });

  await page.route("**/api/notifications/read", async (route) => {
    await fulfillJson(route, 200, { message: "Notifications marquees comme lues." });
  });

  await page.route("**/api/notifications/read-all", async (route) => {
    await fulfillJson(route, 200, { message: "Toutes les notifications ont ete marquees comme lues." });
  });

  await page.route("**/api/profile", async (route) => {
    const method = route.request().method();
    if (method === "POST") {
      await fulfillJson(route, 200, { ...user, name: user.name });
      return;
    }
    await route.fulfill({ status: 405, body: "Method Not Allowed" });
  });

  await page.route((url) => parsePathUsers(url).type !== "none", async (route) => {
    const parsed = parsePathUsers(new URL(route.request().url()));
    const method = route.request().method();

    if (parsed.type === "collection") {
      if (method === "GET") {
        await fulfillJson(route, 200, usersList);
        return;
      }
      if (method === "POST") {
        let body = {};
        try {
          body = route.request().postDataJSON() || {};
        } catch {
          body = {};
        }
        const nextId = Math.max(0, ...usersList.map((x) => x.id)) + 1;
        const u = {
          id: nextId,
          name: body.name || "Nouveau",
          email: body.email || `user${nextId}@test.com`,
          role: body.role || "student",
          status: "active",
          semester: body.role === "student" ? body.semester || "S1" : null,
        };
        usersList.push(u);
        await fulfillJson(route, 201, u);
        return;
      }
    }

    if (parsed.type === "item") {
      const idx = usersList.findIndex((u) => u.id === parsed.id);
      if (method === "PUT") {
        let body = {};
        try {
          body = route.request().postDataJSON() || {};
        } catch {
          body = {};
        }
        if (idx >= 0) {
          usersList[idx] = { ...usersList[idx], ...body };
          if (body.password !== undefined) delete usersList[idx].password;
        }
        await fulfillJson(route, 200, idx >= 0 ? usersList[idx] : {});
        return;
      }
      if (method === "DELETE") {
        usersList = usersList.filter((u) => u.id !== parsed.id);
        await route.fulfill({ status: 204, body: "" });
        return;
      }
    }

    await route.continue();
  });

  await page.route("**/api/directors/*", async (route) => {
    const method = route.request().method();
    const m = route.request().url().match(/\/directors\/(\d+)/);
    const id = m ? parseInt(m[1], 10) : 0;
    const idx = directorsList.findIndex((u) => u.id === id);

    if (method === "PUT") {
      let body = {};
      try {
        body = route.request().postDataJSON() || {};
      } catch {
        body = {};
      }
      if (idx >= 0) {
        directorsList[idx] = { ...directorsList[idx], ...body };
        if (body.password !== undefined) delete directorsList[idx].password;
      }
      await fulfillJson(route, 200, idx >= 0 ? directorsList[idx] : {});
      return;
    }
    if (method === "DELETE") {
      directorsList = directorsList.filter((u) => u.id !== id);
      await route.fulfill({ status: 204, body: "" });
      return;
    }
    await route.continue();
  });

  await page.route("**/api/directors", async (route) => {
    const method = route.request().method();
    if (method === "GET") {
      await fulfillJson(route, 200, directorsList);
      return;
    }
    if (method === "POST") {
      let body = {};
      try {
        body = route.request().postDataJSON() || {};
      } catch {
        body = {};
      }
      const nextId = Math.max(0, ...directorsList.map((x) => x.id), 100) + 1;
      const d = {
        id: nextId,
        name: body.name || "Directeur",
        email: body.email || `dir${nextId}@test.com`,
        role: "director",
        status: body.status || "active",
        department: body.department || null,
      };
      directorsList.push(d);
      await fulfillJson(route, 201, d);
      return;
    }
    await route.continue();
  });

  await page.route("**/api/admin/settings", async (route) => {
    const method = route.request().method();
    if (method === "GET") {
      await fulfillJson(route, 200, { ...settingsPayload });
      return;
    }
    if (method === "PUT") {
      let body = {};
      try {
        body = route.request().postDataJSON() || {};
      } catch {
        body = {};
      }
      settingsPayload = { ...settingsPayload, ...body };
      await fulfillJson(route, 200, { ...settingsPayload });
      return;
    }
    await route.continue();
  });

  await page.route("**/api/admin/roles-matrix", async (route) => {
    await fulfillJson(route, 200, {
      roles: ["admin", "director", "professor", "student"],
      description: {
        admin: "Systeme technique.",
        director: "Pilotage academique.",
        professor: "Saisie des notes.",
        student: "Consultation des resultats.",
      },
      authorization: "Policies Laravel.",
    });
  });

  await page.route("**/api/admin/maintenance-hint", async (route) => {
    await fulfillJson(route, 200, {
      backup: "Sauvegarder la base regulierement.",
      updates: "Tester en staging avant production.",
    });
  });

  await page.route("**/api/admin/activity-logs**", async (route) => {
    await fulfillJson(route, 200, {
      data: [
        {
          id: 1,
          action: "login_success",
          ip: "127.0.0.1",
          created_at: "2026-04-05T10:00:00.000000Z",
          user: { id: 1, name: "Admin User", email: "admin@test.com", role: "admin" },
        },
      ],
      current_page: 1,
      last_page: 1,
      per_page: 30,
      total: 1,
    });
  });

  await page.route("**/api/admin/search**", async (route) => {
    await fulfillJson(route, 200, {
      users: [{ id: 3, name: "Student User", email: "student@test.com", role: "student" }],
      modules: [{ id: 10, name: "Algorithmique", code: "ALG", semester: "S1" }],
      notes: [],
      claims: [],
    });
  });

  await page.route((url) => /\/study-director\/students\/\d+\/dossier$/.test(pathnameOf(url)), async (route) => {
    await fulfillJson(route, 200, {
      student: { id: 3, name: "Student User", email: "student@test.com" },
      notes: [],
      averages: {},
    });
  });

  await page.route((url) => /\/study-director\/students$/.test(pathnameOf(url)), async (route) => {
    await fulfillJson(route, 200, [
      { id: 3, name: "Student User", email: "student@test.com", group_class: "INFO1", field_of_study: "INFO" },
    ]);
  });

  await page.route("**/api/study-director/overview", async (route) => {
    await fulfillJson(route, 200, {
      kpis: {
        total_students: 120,
        published_notes: 400,
        global_average: 12.5,
        open_claims: 2,
        students_in_difficulty: 5,
        pending_validations: 3,
      },
    });
  });

  await page.route("**/api/study-director/validate-semester", async (route) => {
    await fulfillJson(route, 200, { ok: true });
  });

  await page.route("**/api/study-director/students/assign-class", async (route) => {
    await fulfillJson(route, 200, { ok: true, updated: 2 });
  });

  await page.route("**/api/study-director/professors**", async (route) => {
    await fulfillJson(route, 200, [{ id: 2, name: "Prof User", email: "prof@test.com" }]);
  });

  await page.route("**/api/study-director/reports/export.csv**", async (route) => {
    await route.fulfill({
      status: 200,
      headers: { "Content-Type": "text/csv; charset=utf-8" },
      body: "module,effectif\nAlgorithmique,10\n",
    });
  });

  await page.route("**/api/study-director/reports**", async (route) => {
    if (route.request().url().includes("export.csv")) {
      await route.fallback();
      return;
    }
    await fulfillJson(route, 200, {
      modules: [
        {
          module_id: 10,
          module_label: "Algorithmique",
          sample_size: 24,
          average: 13.2,
          std_dev: 2.1,
        },
      ],
      per_student_averages: null,
    });
  });

  await page.route("**/api/academic-exceptions**", async (route) => {
    const method = route.request().method();
    if (method === "POST") {
      await fulfillJson(route, 201, { id: 1 });
      return;
    }
    await fulfillJson(route, 200, []);
  });

  await page.route("**/api/announcements**", async (route) => {
    const method = route.request().method();
    if (route.request().url().includes("/templates")) {
      await fulfillJson(route, 200, {
        templates: [
          { key: "publication_resultats", label: "Publication résultats", title: "Publication des résultats", body: "Les résultats viennent d’être publiés." },
        ],
      });
      return;
    }
    if (method === "POST") {
      await fulfillJson(route, 201, { id: 1, title: "Annonce test", publish_at: null, channels: ["in_app"] });
      return;
    }
    await fulfillJson(route, 200, []);
  });

  await page.route("**/api/dashboard/stats", async (route) => {
    await fulfillJson(route, 200, dashboardByRole[role] || dashboardByRole.admin);
  });

  await page.route("**/api/modules*", async (route) => {
    if (route.request().method() === "POST") {
      await fulfillJson(route, 201, { id: 99, name: "Nouveau module", semester: "S1" });
      return;
    }
    await fulfillJson(route, 200, [
      { id: 10, name: "Algorithmique", semester: "S1", ects: 6, teacher_id: 2, teacher: { id: 2, name: "Prof User" } },
      { id: 11, name: "Base de donnees", semester: "S2", ects: 5, teacher_id: 2, teacher: { id: 2, name: "Prof User" } },
    ]);
  });

  await page.route("**/api/notes/students*", async (route) => {
    await fulfillJson(route, 200, [
      { id: 3, name: "Student User", group_class: "INFO1", department: "INFO" },
      { id: 4, name: "Student Two", group_class: "INFO1", department: "INFO" },
    ]);
  });

  await page.route("**/api/notes*", async (route) => {
    const method = route.request().method();
    if (route.request().url().includes("/import-csv")) {
      await fulfillJson(route, 200, { message: "Import termine.", created: 2, updated: 0, errors: [] });
      return;
    }
    if (route.request().url().match(/\/notes\/\d+\/history$/)) {
      await fulfillJson(route, 200, { note: { id: 20 }, items: [{ id: 1, action: "validated", comment: null }] });
      return;
    }
    if (method === "POST") {
      await fulfillJson(route, 201, { id: 20, note: 14, student_id: 3, module_id: 10, status: "saisi" });
      return;
    }
    if (method === "DELETE") {
      await route.fulfill({ status: 204, body: "" });
      return;
    }
    await fulfillJson(route, 200, [
      {
        id: 20,
        student_id: 3,
        module_id: 10,
        note: 14.5,
        status: "publie",
        student: { name: "Student User" },
        module: { name: "Algorithmique", semester: "S1" },
        created_at: "2026-03-31T10:00:00.000Z",
      },
    ]);
  });

  await page.route("**/api/results/**", async (route) => {
    await fulfillJson(route, 200, studentSemesterSummary);
  });

  await page.route("**/api/claims*", async (route) => {
    if (route.request().url().match(/\/claims\/\d+\/history$/)) {
      await fulfillJson(route, 200, { claim: { id: 1 }, items: [{ id: 1, action: "claim_resolved", comment: "OK" }] });
      return;
    }
    if (route.request().url().includes("/resolve")) {
      await fulfillJson(route, 200, { ok: true });
      return;
    }
    const method = route.request().method();
    if (method === "POST") {
      await fulfillJson(route, 201, { id: 99, status: "open" });
      return;
    }
    await fulfillJson(route, 200, [
      {
        id: 1,
        message: "Verifier ma note DS",
        status: "open",
        note: { id: 20, module: { name: "Algorithmique" } },
        student: { name: "Student User" },
      },
    ]);
  });

  await page.route("**/api/students*", async (route) => {
    if (route.request().method() === "POST") {
      await fulfillJson(route, 201, {
        id: 300,
        name: "New Student",
        email: "new.student@test.com",
        role: "student",
        status: "active",
      });
      return;
    }
    await fulfillJson(route, 200, [
      { id: 3, name: "Student User", email: "student@test.com", department: "INFO", role: "student", status: "active" },
    ]);
  });

  await page.route("**/api/professors*", async (route) => {
    await fulfillJson(route, 200, [
      { id: 2, name: "Prof User", email: "prof@test.com", department: "INFO", role: "professor", status: "active" },
    ]);
  });

  await page.route("**/api/admins*", async (route) => {
    await fulfillJson(route, 200, [
      { id: 1, name: "Admin User", email: "admin@test.com", department: "ADMIN", role: "admin", status: "active" },
    ]);
  });
}

export async function setAuthenticatedState(page, role = "admin") {
  const u = users[role];
  await page.addInitScript((payload) => {
    localStorage.setItem("token", "fake-token");
    localStorage.setItem("user", JSON.stringify(payload));
  }, u);
}
