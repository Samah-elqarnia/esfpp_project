import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

api.interceptors.request.use(
  (config) => {

    const token = localStorage.getItem("authToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export async function getFilieres() {
  const { data } = await api.get("/filieres");
  return data;
}

export async function getClasses() {
  const { data } = await api.get("/classes");
  return data;
}

export async function getAnneesAcademiques() {
  const { data } = await api.get("/AnneeAcadimique");
  return data;
}

export async function getProfesseurs(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== null && value !== undefined && value !== "",
    ),
  );
  const { data } = await api.get("/professeurs", {
    params: cleanParams,
  });
  return data;
}

export async function getDashboardMatieresData(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== null && value !== undefined && value !== "",
    ),
  );
  const { data } = await api.get("/dashboard/matieres-data", {
    params: cleanParams,
  });
  return data;
}

export async function getDashboardAlertesExamens(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== ""),
  );
  const { data } = await api.get("/dashboard/alertes/examens", { params: cleanParams });
  return data;
}

export async function getDashboardAlertesControles(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== ""),
  );
  const { data } = await api.get("/dashboard/alertes/controles", { params: cleanParams });
  return data;
}

/**
 * Toggle the seanceRealise status of a planification.
 * Uses PATCH /api/planification/{id}/realise — only sends the boolean value.
 * @param {number} planifId - planification ID
 * @param {boolean} seanceRealise - new value to set
 */
export async function updatePlanificationRealise(planifId, seanceRealise) {
  const { data } = await api.patch(`/planification/${planifId}/realise`, {
    seanceRealise,
  });
  return data;
}

export async function assignOrUpdateProfessor(matiereId, profId, anneeAffectation) {
  const { data } = await api.put("/affectation/assign", {
    matiereId,
    profId: profId ? Number(profId) : null,
    anneeAffectation,
  });
  return data;
}
// 

export async function getTeacherLogigrams(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== null && value !== undefined && value !== "",
    ),
  );
  const { data } = await api.get("/dashboard/teacher-logigrams", {
    params: cleanParams,
  });
  return data;
}

export async function getFilieresStatus(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== null && value !== undefined && value !== "",
    ),
  );
  const { data } = await api.get("/dashboard/filieres-status", {
    params: cleanParams,
  });
  return data;
}

export default api;
