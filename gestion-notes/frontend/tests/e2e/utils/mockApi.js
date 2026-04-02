export const users = {
  admin: { id: 1, name: "Admin User", email: "admin@test.com", role: "admin" },
  professor: { id: 2, name: "Prof User", email: "prof@test.com", role: "professor" },
  student: { id: 3, name: "Student User", email: "student@test.com", role: "student" },
};

const dashboardByRole = {
  admin: { stats: { total_modules: 12, total_students: 220, total_notes: 840, average: 12.9 }, activities: [] },
  professor: { stats: { total_modules: 4, total_students: 120, total_notes: 390, average: 13.4 }, activities: [] },
  student: { stats: { total_modules: 6, total_students: 0, total_notes: 24, average: 14.2 }, activities: [] },
};

export async function mockCoreApi(page, role = "admin") {
  const user = users[role];

  await page.route("**/api/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ token: "fake-token", user }),
    });
  });

  await page.route("**/api/dashboard/stats", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(dashboardByRole[role]),
    });
  });

  await page.route("**/api/modules*", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ id: 99 }) });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        { id: 10, name: "Algorithmique", semester: "S1", teacher: { id: 2, name: "Prof User" } },
        { id: 11, name: "Base de donnees", semester: "S2", teacher: { id: 2, name: "Prof User" } },
      ]),
    });
  });

  await page.route("**/api/notes/students*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        { id: 3, name: "Student User", department: "INFO" },
        { id: 4, name: "Student Two", department: "INFO" },
      ]),
    });
  });

  await page.route("**/api/notes*", async (route) => {
    const method = route.request().method();
    if (method === "POST") {
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ id: 20, note: 14 }) });
      return;
    }
    if (method === "DELETE") {
      await route.fulfill({ status: 204, contentType: "application/json", body: "" });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          id: 20,
          student_id: 3,
          module_id: 10,
          note: 14.5,
          status: "saisi",
          student: { name: "Student User" },
          module: { name: "Algorithmique" },
          created_at: "2026-03-31T10:00:00.000Z",
        },
      ]),
    });
  });

  await page.route("**/api/claims*", async (route) => {
    if (route.request().url().includes("/resolve")) {
      await route.fallback();
      return;
    }
    const method = route.request().method();
    if (method === "POST") {
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ id: 1 }) });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        { id: 1, message: "Verifier ma note DS", status: "open", note: { module: { name: "Algorithmique" } }, student: { name: "Student User" } },
      ]),
    });
  });

  await page.route("**/api/claims/*/resolve", async (route) => {
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  });

  await page.route("**/api/students*", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ id: 300 }) });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{ id: 3, name: "Student User", email: "student@test.com", department: "INFO" }]),
    });
  });

  await page.route("**/api/professors*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{ id: 2, name: "Prof User", email: "prof@test.com", department: "INFO", role: "professor" }]),
    });
  });

  await page.route("**/api/admins*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{ id: 1, name: "Admin User", email: "admin@test.com", department: "ADMIN", role: "admin" }]),
    });
  });
}

export async function setAuthenticatedState(page, role = "admin") {
  const user = users[role];
  await page.addInitScript((payload) => {
    localStorage.setItem("token", "fake-token");
    localStorage.setItem("user", JSON.stringify(payload));
  }, user);
}
