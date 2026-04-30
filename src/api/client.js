// Mock API client — no backend required for prototype
// All data served from localStorage via mockData helpers

import {
  getStoredUser, setStoredUser, clearStoredUser,
  getStoredProjects, getProjectById, saveProject, deleteStoredProject,
  createMockProject, DEMO_USER, DEMO_CREDENTIALS, MOCK_ROOMS, PROJECT_TOTALS,
} from "../data/mockData";

function delay(ms = 300) {
  return new Promise(r => setTimeout(r, ms));
}

function ok(data) { return { data }; }
function err(msg, status = 400) {
  const e = new Error(msg);
  e.response = { data: { detail: msg }, status };
  throw e;
}

const api = {
  // ─── Auth ──────────────────────────────────────────────────────────────────
  get: async (url) => {
    await delay(200);

    if (url === "/auth/me") {
      const u = getStoredUser();
      if (!u) err("Not authenticated", 401);
      return ok(u);
    }

    if (url === "/projects/") {
      return ok(getStoredProjects());
    }

    const projMatch = url.match(/^\/projects\/([\w-]+)$/);
    if (projMatch) {
      const p = getProjectById(projMatch[1]);
      if (!p) err("Project not found", 404);
      return ok(p);
    }

    const roomsMatch = url.match(/^\/projects\/([\w-]+)\/rooms$/);
    if (roomsMatch) {
      const p = getProjectById(roomsMatch[1]);
      if (!p) err("Project not found", 404);
      return ok(p.rooms || MOCK_ROOMS.map(r => ({ ...r })));
    }

    const summaryMatch = url.match(/^\/projects\/([\w-]+)\/summary$/);
    if (summaryMatch) {
      const p = getProjectById(summaryMatch[1]);
      if (!p) err("Project not found", 404);
      return ok(p.summary || PROJECT_TOTALS);
    }

    return ok(null);
  },

  post: async (url, data) => {
    await delay(300);

    if (url === "/auth/login") {
      const { work_email, password } = data || {};
      // Accept demo credentials OR any email/password for prototype
      if (!work_email || !password) err("Email and password required");
      const user = {
        ...DEMO_USER,
        email: work_email,
        name: work_email === DEMO_CREDENTIALS.email
          ? DEMO_USER.name
          : work_email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
      };
      setStoredUser(user);
      return ok({ user });
    }

    if (url === "/auth/logout") {
      clearStoredUser();
      return ok({});
    }

    if (url === "/auth/register") {
      const user = {
        ...DEMO_USER,
        email: data?.work_email || "",
        name: data?.name || "New User",
      };
      setStoredUser(user);
      return ok({ user });
    }

    if (url === "/projects/") {
      const project = createMockProject({
        project_name: data?.get?.("project_name") || data?.project_name || "New Project",
        project_description: data?.get?.("project_description") || data?.project_description || "",
        location: data?.get?.("location") || data?.location || "",
        climate_info: (() => {
          try {
            const raw = data?.get?.("climate_info") || data?.climate_info || "{}";
            return typeof raw === "string" ? JSON.parse(raw) : raw;
          } catch { return {}; }
        })(),
      });
      saveProject(project);
      return ok(project);
    }

    // Step transitions — already "done" so just return project
    const nextMatch = url.match(/^\/projects\/([\w-]+)\/next\/(\d+)$/);
    if (nextMatch) {
      const p = getProjectById(nextMatch[1]);
      if (!p) err("Project not found", 404);
      return ok(p);
    }

    return ok({});
  },

  patch: async (url, data) => {
    await delay(150);

    const roomMatch = url.match(/^\/projects\/([\w-]+)\/rooms\/([\w-]+)$/);
    if (roomMatch) {
      const [, projId, roomId] = roomMatch;
      const p = getProjectById(projId);
      if (!p) err("Project not found", 404);
      p.rooms = (p.rooms || []).map(r =>
        r.id === roomId ? { ...r, ...data } : r
      );
      saveProject(p);
      return ok(p.rooms.find(r => r.id === roomId));
    }

    return ok({});
  },

  delete: async (url) => {
    await delay(200);

    const projMatch = url.match(/^\/projects\/([\w-]+)$/);
    if (projMatch) {
      deleteStoredProject(projMatch[1]);
      return ok({});
    }
    return ok({});
  },

  // Intercept-compatible — for blob downloads, return null gracefully
  interceptors: {
    response: { use: () => {} },
  },
};

export default api;
