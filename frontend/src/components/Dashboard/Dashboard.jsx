import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { semestres } from "../../utils/constants";
import exportToPDF from "../../utils/exportToPDF";
import { getWeekMondays } from "../../utils/weekUtils";
import DashboardFilters from "./DashboardFilters";
import FiliereStatusPanel from "./FiliereStatusPanel";
import TeacherLogigrams from "./TeacherLogigrams";
import { useAlerts } from "../../context/AlertsContext";
import "./Dashboard.css";
import {
  getClasses,
  getDashboardAlertesControles,
  getDashboardAlertesExamens,
  getDashboardMatieresData,
  getFilieres,
  getProfesseurs,
  getAnneesAcademiques,
  updatePlanificationRealise,
  assignOrUpdateProfessor,
} from "../../api/dashboardApi";

// ─── Helpers ───────────────────────────────────────────────────────────────

const TODAY = new Date();
TODAY.setHours(0, 0, 0, 0);

function isPastDate(dateString) {
  if (!dateString) return false;
  const d = new Date(dateString);
  d.setHours(0, 0, 0, 0);
  return d < TODAY;
}

function getAcademicYearId() {
  const now = new Date();
  const isAfterSecondWeekOfSeptember =
    now.getMonth() > 8 || (now.getMonth() === 8 && now.getDate() >= 1);
  const year = isAfterSecondWeekOfSeptember ? now.getFullYear() : now.getFullYear() - 1;
  return `${year}-${year + 1}`;
}

function getAcademicYearLabel(id, availableAnneesAcademiques) {
  return (
    availableAnneesAcademiques.find(
      (year) => String(year.id) === String(id)
    )?.libelle || id
  );
}

function getSemestreLabel(id) {
  if (!id) return "Aucune période sélectionnée";
  if (id === "A") return "Année universitaire complète";
  return semestres.find((item) => item.id === id)?.nom || id;
}

function getBackendSemestreId(selectedSemestre) {
  if (selectedSemestre === "S1") return 1;
  if (selectedSemestre === "S2") return 2;
  return null;
}

function getBackendAcademicYearId(selectedAcademicYear) {
  if (!selectedAcademicYear) return null;
  const numericValue = Number(selectedAcademicYear);
  return Number.isNaN(numericValue) ? null : numericValue;
}

/** 1-based week index from academicYearStart */
function getWeekIndex(dateString, academicYearStart) {
  if (!dateString || !academicYearStart) return null;
  const date = new Date(dateString);
  const start = new Date(academicYearStart);
  const diffDays = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const weekIndex = Math.floor(diffDays / 7) + 1;
  return weekIndex >= 1 ? weekIndex : null;
}

/**
 * Semester week ranges (1-based).
 * The API returns 48 planification entries per matière (full year).
 * S1 ≈ Sep → Jan (weeks 1-24), S2 ≈ Feb → Jul (weeks 25-48).
 * totalWeeks comes from actual label count (52 generated labels).
 */
function getSemestreWeekRange(selectedSemestre, totalWeeks = 52) {
  const half = Math.ceil(totalWeeks / 2);
  if (selectedSemestre === "S1") return [1, half];
  if (selectedSemestre === "S2") return [half + 1, totalWeeks];
  return [1, totalWeeks]; // Année complète
}

function getValueLabel(value, fallback = "") {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
}

/**
 * Build a row for a matière.
 * weekData[weekIndex] = { type, nbHeures, date, planifId, seanceRealise, matiereId }
 */
function buildPlanningRow(matiere, selectedAcademicYear, academicYears) {
  const yearItem =
    academicYears.find((year) => String(year.id) === String(selectedAcademicYear)) ||
    academicYears[0];
  const yearStart = yearItem?.dateDebut;
  const weekData = {};

  (matiere.planifications || []).forEach((planif) => {
    const semaine = getWeekIndex(planif.date, yearStart);
    if (!semaine) return;
    const type = String(planif.typeSemaine || "").toUpperCase();
    weekData[semaine] = {
      type,
      nbHeures: planif.nbHeures,
      date: planif.date,
      planifId: planif.id,
      seanceRealise: planif.seanceRealise ?? false,
      matiereId: matiere.id,
    };
  });

  // Compute VH stats — backend sends vHGRealise (uppercase H per entity field name)
  const vhg = matiere.vhg ?? 0;
  const pct = matiere.pourcentageRealise ?? 0;
  const vhRealise = matiere.vHGRealise ?? Math.round((vhg * pct) / 100);
  const vhRestant = Math.max(0, vhg - vhRealise);

  return {
    id: matiere.id,
    nom: matiere.nomMatiere,
    formateur: matiere.professeur,
    professeurIds: matiere.professeurIds ?? [],
    vhg,
    vhRealise,
    vhRestant,
    progress: pct,
    statutExamen: matiere.statutExamen,
    nombreControlesFaits: matiere.nombreControlesFaits ?? 0,
    nomClasse: matiere.nomClasse,
    weekData,
  };
}

// Extract first DD/MM/YYYY date from a string
function extractDateFromMessage(message) {
  if (!message) return null;
  const match = message.match(/(\d{2}\/\d{2}\/\d{4})/);
  return match ? match[1] : null;
}

function mapAlertes(alertes, type) {
  return (alertes || []).map((alerte, index) => ({
    id: `${type}-${alerte.matiere || index}`,
    type,
    title: type === "danger" ? "Examen final" : "Contrôle continu",
    matiereName: alerte.matiere || "",
    date: extractDateFromMessage(alerte.message),
    message: alerte.message || "",
  }));
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [listesFilieres, setListesFilieres] = useState([]);
  const [listesPromotions, setListesPromotions] = useState([]);
  const [listesProfesseurs, setListesProfesseurs] = useState([]);
  const [listesAnneesAcademiques, setListesAnneesAcademiques] = useState([]);
  const [selectedFiliere, setSelectedFiliere] = useState("");
  const [selectedPromotion, setSelectedPromotion] = useState("");
  const [selectedSemestre, setSelectedSemestre] = useState("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [donneesTableau, setDonneesTableau] = useState([]);
  const [alertesMetier, setAlertesMetier] = useState([]);
  const [selectedNotifCategory, setSelectedNotifCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [weekLabels, setWeekLabels] = useState([]);
  const [totalWeeks, setTotalWeeks] = useState(52);
  const [filtersInitialized, setFiltersInitialized] = useState(false);
  const [referenceDataLoaded, setReferenceDataLoaded] = useState(false);
  const [realiseOverrides, setRealiseOverrides] = useState({});
  const [editingMatiereId, setEditingMatiereId] = useState(null);
  const [allProfesseurs, setAllProfesseurs] = useState([]);
  const planningRef = useRef(null);
  const [showTeacherLogigrams, setShowTeacherLogigrams] = useState(false);
  const { setAlertCount, alertsOpen, setAlertsOpen } = useAlerts();

  // ── Derived lists ──────────────────────────────────────────────────────────

  const availablePromotions = useMemo(() => {
    if (!selectedFiliere) return listesPromotions;
    return listesPromotions.filter(
      (classe) => String(classe.filiere?.id) === String(selectedFiliere),
    );
  }, [listesPromotions, selectedFiliere]);

  const filteredFilieres = useMemo(() => {
    if (!listesFilieres) return [];
    if (!selectedAcademicYear) return listesFilieres;
    return listesFilieres.filter(
      (filiere) =>
        String(filiere.anneeAcademiqueId) === String(selectedAcademicYear) ||
        (filiere.anneeAcademique && String(filiere.anneeAcademique.id) === String(selectedAcademicYear))
    );
  }, [listesFilieres, selectedAcademicYear]);

  const availableAnneesAcademiques = useMemo(() => {
    return listesAnneesAcademiques;
  }, [listesAnneesAcademiques]);

  const currentAcademicYear = getAcademicYearLabel(selectedAcademicYear, availableAnneesAcademiques);

  const isAnneeView = selectedSemestre === "A";

  // ── Week range ────────────────────────────────────────────────────────────

  // Nominal half used as fallback before data is loaded
  const nominalHalf = Math.ceil(totalWeeks / 2);

  // Semester boundary derived from actual EXAMEN weeks in the first half.
  // Kept here (before weekStart/weekEnd) so S2 semester view also starts correctly.
  // Uses donneesTableau (state) directly since filteredMatieres is declared later.
  const s1BoundaryWeek = useMemo(() => {
    let lastExamWeek = 0;
    donneesTableau.forEach((m) => {
      Object.entries(m.weekData || {}).forEach(([week, data]) => {
        const wIdx = Number(week);
        if (data.type === "EXAMEN" && wIdx <= nominalHalf) {
          lastExamWeek = Math.max(lastExamWeek, wIdx);
        }
      });
    });
    return lastExamWeek > 0 ? lastExamWeek : nominalHalf;
  }, [donneesTableau, nominalHalf]);

  const weekStart = useMemo(() => {
    if (selectedSemestre === "S2") return s1BoundaryWeek + 1;
    return 1; // S1 or full year starts at 1
  }, [selectedSemestre, s1BoundaryWeek]);

  const weekEnd = useMemo(() => {
    if (selectedSemestre === "S1") return s1BoundaryWeek;
    return totalWeeks; // S2 or full year ends at totalWeeks
  }, [selectedSemestre, s1BoundaryWeek, totalWeeks]);

  const displayedWeekLabels = useMemo(
    () => weekLabels.slice(weekStart - 1, weekEnd),
    [weekLabels, weekStart, weekEnd],
  );

  const displayedWeekCount = weekEnd - weekStart + 1;

  // ── Effects ───────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!selectedAcademicYear) {
      const defaultYear = getAcademicYearId();
      const yearItem =
        availableAnneesAcademiques.find((item) => item.libelle === defaultYear) ||
        availableAnneesAcademiques[0];
      setSelectedAcademicYear(yearItem?.id ?? "");
      return;
    }
    const year = availableAnneesAcademiques.find(
      (item) => String(item.id) === String(selectedAcademicYear),
    );
    if (!year) return;
    const labels = getWeekMondays(year.dateDebut, 52);
    setWeekLabels(labels);
    setTotalWeeks(labels.length);
  }, [selectedAcademicYear, availableAnneesAcademiques]);

  useEffect(() => {
    let cancelled = false;
    async function loadReferenceData() {
      try {
        const [filieresData, classesData, professorsData, anneesData] = await Promise.all([
          getFilieres(),
          getClasses(),
          getProfesseurs(),
          getAnneesAcademiques(),
        ]);
        if (cancelled) return;
        setListesFilieres(Array.isArray(filieresData) ? filieresData : []);
        setListesPromotions(Array.isArray(classesData) ? classesData : []);
        setAllProfesseurs(Array.isArray(professorsData) ? professorsData : []);

        const validAnnees = Array.isArray(anneesData) ? anneesData : [];
        if (validAnnees.length > 0) {
          setListesAnneesAcademiques(validAnnees);
          const defaultYear =
            validAnnees.find((item) => item.libelle === getAcademicYearId()) ||
            validAnnees[0];
          if (defaultYear) setSelectedAcademicYear(String(defaultYear.id));
        }
      } catch {
        if (!cancelled) toast.error("Impossible de charger les filtres");
      } finally {
        if (!cancelled) setReferenceDataLoaded(true);
      }
    }
    loadReferenceData();
    return () => { cancelled = true; };
  }, []);


  // Load professors dynamically when the required filter conditions are met
  useEffect(() => {
    let cancelled = false;
    async function loadFilteredProfesseurs() {
      if (!selectedFiliere || !selectedPromotion || !selectedAcademicYear) {
        setListesProfesseurs([]);
        setSelectedTeacher("");
        return;
      }
      try {
        const data = await getProfesseurs({
          filiereId: selectedFiliere,
          promotionId: selectedPromotion,
          anneeId: getBackendAcademicYearId(selectedAcademicYear),
        });
        if (cancelled) return;
        setListesProfesseurs(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load filtered professors", err);
      }
    }
    loadFilteredProfesseurs();
    return () => { cancelled = true; };
  }, [selectedFiliere, selectedPromotion, selectedAcademicYear]);

  // ── Data loading ──────────────────────────────────────────────────────────

  const loadDashboardData = useCallback(async (nextFilters = {}, options = {}) => {
    const filters = {
      filiereId: nextFilters.filiereId ?? selectedFiliere,
      promotionId: nextFilters.promotionId ?? selectedPromotion,
      semestreId: nextFilters.semestreId ?? selectedSemestre,
      anneeId: nextFilters.anneeId ?? selectedAcademicYear,
      professeurId: nextFilters.professeurId ?? selectedTeacher,
    };
    try {
      setLoading(true);
      const alertFilterParams = {
        filiereId: filters.filiereId || null,
        promotionId: filters.promotionId || null,
        anneeId: getBackendAcademicYearId(filters.anneeId),
      };
      const [matieresData, alertesExamens, alertesControles] = await Promise.all([
        getDashboardMatieresData({
          filiereId: filters.filiereId || null,
          promotionId: filters.promotionId || null,
          semestreId: getBackendSemestreId(filters.semestreId),
          anneeId: getBackendAcademicYearId(filters.anneeId),
        }),
        getDashboardAlertesExamens(alertFilterParams),
        getDashboardAlertesControles(alertFilterParams),
      ]);

      const transformed = Array.isArray(matieresData)
        ? matieresData.map((m) =>
          buildPlanningRow(m, filters.anneeId || selectedAcademicYear, availableAnneesAcademiques),
        )
        : [];

      setDonneesTableau(transformed);
      setAlertesMetier([
        ...mapAlertes(alertesExamens, "danger"),
        ...mapAlertes(alertesControles, "warning"),
      ]);
      setRealiseOverrides({});
      setFiltersInitialized(true);
      if (!options.silent) toast.success("Tableau mis à jour");
    } catch {
      toast.error("Impossible de charger les données");
    } finally {
      setLoading(false);
    }
  }, [
    selectedFiliere,
    selectedPromotion,
    selectedSemestre,
    selectedAcademicYear,
    selectedTeacher,
    availableAnneesAcademiques,
  ]);

  // Auto-load data when reference data is ready
  useEffect(() => {
    if (referenceDataLoaded && !filtersInitialized && listesFilieres.length > 0 && selectedAcademicYear) {
      const defaultFiliere = listesFilieres[0];
      const defaultPromotions = listesPromotions.filter(
        (classe) => String(classe.filiere?.id) === String(defaultFiliere.id)
      );
      const defaultPromotion = defaultPromotions[0];

      if (defaultPromotion) {
        setSelectedFiliere(defaultFiliere.id);
        setSelectedPromotion(defaultPromotion.id);
        setSelectedSemestre("A");

        loadDashboardData(
          {
            filiereId: defaultFiliere.id,
            promotionId: defaultPromotion.id,
            semestreId: "A",
            anneeId: selectedAcademicYear,
            professeurId: "",
          },
          { silent: true }
        );
      }
    }
  }, [
    referenceDataLoaded,
    filtersInitialized,
    listesFilieres,
    listesPromotions,
    selectedAcademicYear,
    loadDashboardData,
  ]);

  // ── Toggle réalisé ────────────────────────────────────────────────────────

  const handleToggleRealise = useCallback(async (planifId, currentRealise) => {
    const newValue = !currentRealise;
    // Optimistic update
    setRealiseOverrides((prev) => ({ ...prev, [planifId]: newValue }));
    try {
      await updatePlanificationRealise(planifId, newValue);
      // Reload dashboard data silently to re-fetch dynamic alerts & grid hours
      await loadDashboardData({}, { silent: true });
    } catch {
      // Revert on error
      setRealiseOverrides((prev) => ({ ...prev, [planifId]: currentRealise }));
      toast.error("Impossible de mettre à jour le statut");
    }
  }, [loadDashboardData]);

  const handleProfessorChange = useCallback(async (matiereId, profId) => {
    const currentYearItem = availableAnneesAcademiques.find(
      (year) => String(year.id) === String(selectedAcademicYear)
    );
    const academicYearLabel = currentYearItem ? currentYearItem.libelle : "2025-2026";

    try {
      await assignOrUpdateProfessor(matiereId, profId || null, academicYearLabel);
      toast.success("Affectation du formateur mise à jour");
      await loadDashboardData({}, { silent: true });
    } catch {
      toast.error("Impossible de mettre à jour l'affectation");
    } finally {
      setEditingMatiereId(null);
    }
  }, [selectedAcademicYear, availableAnneesAcademiques, loadDashboardData]);

  // ── Derived data ──────────────────────────────────────────────────────────

  const filteredMatieres = useMemo(() => {
    if (!selectedTeacher) return donneesTableau;
    return donneesTableau.filter((m) =>
      m.professeurIds?.some((id) => String(id) === String(selectedTeacher))
    );
  }, [donneesTableau, selectedTeacher]);

  /**
   * globalWeekTypes: per week index → 'VACANCE' | 'EXAMEN' (first match across all matieres).
   * Vacances are global (same for all matieres in a class), so we scan all.
   */
  const globalWeekTypes = useMemo(() => {
    const types = {};
    donneesTableau.forEach((matiere) => {
      Object.entries(matiere.weekData || {}).forEach(([week, data]) => {
        const wIndex = Number(week);
        if (data.type === "VACANCE" && !types[wIndex]) {
          types[wIndex] = "VACANCE";
        } else if (data.type === "EXAMEN" && !types[wIndex]) {
          types[wIndex] = "EXAMEN";
        }
      });
    });
    return types;
  }, [donneesTableau]);

  const vacationWeeksCount = useMemo(() => {
    const vacSet = new Set();
    Object.entries(globalWeekTypes).forEach(([week, type]) => {
      const wIndex = Number(week);
      if (type === "VACANCE" && wIndex >= weekStart && wIndex <= weekEnd) {
        vacSet.add(wIndex);
      }
    });
    return vacSet.size;
  }, [globalWeekTypes, weekStart, weekEnd]);

  // alerts = all alertesMetier (no dismiss — they clear only when status changes in backend)
  const alerts = alertesMetier;

  const examAlerts = useMemo(() => alerts.filter((a) => a.type === "danger"), [alerts]);
  const controleAlerts = useMemo(() => alerts.filter((a) => a.type === "warning"), [alerts]);

  // Compute virtual alerts for evaluations (controls/exams) this week
  const evaluationsThisWeekAlerts = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1; // Mon=0
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - dayOfWeek);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const list = [];
    filteredMatieres.forEach((m) => {
      Object.entries(m.weekData || {}).forEach(([weekKey, data]) => {
        if ((data.type === "CONTROLE" || data.type === "EXAMEN") && data.date) {
          const d = new Date(data.date);
          if (d >= weekStart && d <= weekEnd) {
            const formattedDate = d.toLocaleDateString('fr-FR');
            const isExam = data.type === "EXAMEN";
            list.push({
              id: `eval-${m.id || m.nomMatiere || Math.random()}-${weekKey}`,
              type: "success",
              title: isExam ? "Examen cette semaine" : "Contrôle cette semaine",
              matiereName: m.nomMatiere || m.nom || "",
              date: formattedDate,
              message: `${isExam ? 'Examen' : 'Contrôle'} prévu le ${formattedDate}`,
            });
          }
        }
      });
    });
    return list;
  }, [filteredMatieres]);

  const evalsThisWeek = evaluationsThisWeekAlerts.length;

  const totalNotifsCount = useMemo(() => {
    return examAlerts.length + controleAlerts.length + evalsThisWeek;
  }, [examAlerts.length, controleAlerts.length, evalsThisWeek]);

  const displayedAlerts = useMemo(() => {
    if (selectedNotifCategory === "danger") return examAlerts;
    if (selectedNotifCategory === "warning") return controleAlerts;
    if (selectedNotifCategory === "success") return evaluationsThisWeekAlerts;
    return [...examAlerts, ...controleAlerts];
  }, [selectedNotifCategory, examAlerts, controleAlerts, evaluationsThisWeekAlerts]);

  // Sync alert count to the header bell badge via context
  useEffect(() => {
    setAlertCount(totalNotifsCount);
  }, [totalNotifsCount, setAlertCount]);

  // ── Render helpers ────────────────────────────────────────────────────────

  /**
   * Determine effective réalisé state for a cell.
   * For COURS: auto (past date) > seanceRealise from API
   * For CONTROLE / EXAMEN: purely manual (override > seanceRealise from API)
   */
  function isRealise(data) {
    if (!data) return false;
    const { planifId, seanceRealise, type, date } = data;
    if (planifId !== undefined && realiseOverrides[planifId] !== undefined) {
      return realiseOverrides[planifId];
    }
    if (type === "COURS" && isPastDate(date)) return true;
    return seanceRealise;
  }

  const renderMatiereRow = (m, index) => {
    // ── Dynamic VH Réalisé and Progress ─────────────────────────────────
    let dynamicVhRealise = 0;
    Array.from({ length: totalWeeks }).forEach((_, i) => {
      const data = m.weekData[i + 1];
      if (data && data.type !== "VACANCE" && data.type !== "NON_DEFINI") {
        if (isRealise(data)) {
          dynamicVhRealise += (data.nbHeures || 0);
        }
      }
    });

    const dynamicVhRestant = Math.max(0, m.vhg - dynamicVhRealise);
    const dynamicProgress = m.vhg > 0 ? (dynamicVhRealise * 100) / m.vhg : 0;
    const roundedProgress = Math.round(dynamicProgress);

    return (
      <tr key={m.id}>
        <td className="td-index">{index + 1}</td>
        <td className="td-nom">{m.nom}</td>
        {editingMatiereId === m.id ? (
          <td className="td-formateur">
            <select
              value={m.professeurIds?.[0] || ""}
              onChange={(e) => handleProfessorChange(m.id, e.target.value)}
              onBlur={() => setEditingMatiereId(null)}
              autoFocus
              className="select-formateur-inline"
            >
              <option value="">Sans Formateur</option>
              {allProfesseurs.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nom || "Sans nom"}
                </option>
              ))}
            </select>
          </td>
        ) : (
          <td
            className="td-formateur cell-editable-formateur"
            onClick={() => setEditingMatiereId(m.id)}
            title="Cliquer pour changer le formateur"
          >
            {m.formateur}
          </td>
        )}
        <td className="td-vhg">{m.vhg}h</td>

        {Array.from({ length: displayedWeekCount }).map((_, i) => {
          const semaine = weekStart + i;
          const data = m.weekData[semaine];
          const globalType = globalWeekTypes[semaine];

          // ── Insert semester separator BEFORE first S2 week (annual view) ─
          const isSeparatorBefore = isAnneeView && semaine === s1BoundaryWeek + 1;

          let cell;

          // ── Vacation column (global) ──────────────────────────────────────
          if (globalType === "VACANCE") {
            cell = (
              <td key={semaine} className="cell cell-vac-col" title="Vacances">
                VAC
              </td>
            );
          } else if (!data || data.type === "NON_DEFINI" || !data.type) {
            // ── Empty / NON_DEFINI ──────────────────────────────────────────
            cell = (
              <td
                key={semaine}
                className={`cell ${globalType === "EXAMEN" ? "cell-examen-col" : "cell-empty"}`}
              />
            );
          } else {
            const { type, nbHeures, planifId } = data;

            if (type === "VACANCE") {
              cell = (
                <td key={semaine} className="cell cell-vac-col" title="Vacances">
                  VAC
                </td>
              );
            } else if (type === "CONTROLE") {
              const realise = isRealise(data);
              cell = (
                <td
                  key={semaine}
                  className={`cell cell-clickable ${realise ? "cell-cc-realise" : "cell-cc"}`}
                  title="Cliquer pour basculer le statut du contrôle"
                  onClick={() => handleToggleRealise(planifId, realise)}
                  style={{ cursor: "pointer" }}
                >
                  {realise ? "CC ✓" : "CC"}
                </td>
              );
            } else if (type === "EXAMEN") {
              const realise = isRealise(data);
              cell = (
                <td
                  key={semaine}
                  className={`cell cell-clickable ${realise ? "cell-exa-realise" : "cell-exa-non-realise"}`}
                  title="Cliquer pour basculer le statut de l'examen"
                  onClick={() => handleToggleRealise(planifId, realise)}
                  style={{ cursor: "pointer" }}
                >
                  {realise ? "EXA ✓" : "EXA"}
                </td>
              );
            } else if (type === "COURS") {
              cell = (
                <td key={semaine} className="cell cell-cours">
                  {nbHeures ? `${nbHeures}h` : ""}
                </td>
              );
            } else {
              cell = <td key={semaine} className="cell cell-empty" />;
            }
          }

          return (
            <>
              {isSeparatorBefore && (
                <td key={`sep-body-${semaine}`} className="td-semester-sep" />
              )}
              {cell}
            </>
          );
        })}

        {/* Annual view extra summary columns (separator is injected mid-row in the week loop) */}
        {isAnneeView && (
          <>
            <td className="td-annual td-vh-realise">{dynamicVhRealise}h</td>
            <td className="td-annual td-vh-restant">{dynamicVhRestant}h</td>
            <td className="td-annual td-taux">
              <div className="taux-wrapper">
                <span className="taux-pct">{roundedProgress}%</span>
                <div className="taux-bar">
                  <div className="taux-fill" style={{ width: `${Math.min(100, roundedProgress)}%` }} />
                </div>
              </div>
            </td>
          </>
        )}
      </tr>
    );
  };

  // ── Filter change ─────────────────────────────────────────────────────────

  const handleFilterChange = (nextState) => {
    if (Object.prototype.hasOwnProperty.call(nextState, "filiereId")) setSelectedFiliere(nextState.filiereId);
    if (Object.prototype.hasOwnProperty.call(nextState, "promotionId")) setSelectedPromotion(nextState.promotionId);
    if (Object.prototype.hasOwnProperty.call(nextState, "semestreId")) setSelectedSemestre(nextState.semestreId);
    if (Object.prototype.hasOwnProperty.call(nextState, "anneeId")) setSelectedAcademicYear(nextState.anneeId);
    if (Object.prototype.hasOwnProperty.call(nextState, "professeurId")) setSelectedTeacher(nextState.professeurId);
  };

  const canShowPlanning = Boolean(
    selectedFiliere && selectedPromotion && selectedSemestre && selectedAcademicYear,
  );

  const handleShowPlanning = () => {
    if (!canShowPlanning) {
      toast.info("Personnalisez les filtres avant d'afficher le planning");
      return;
    }
    loadDashboardData(
      {
        filiereId: selectedFiliere,
        promotionId: selectedPromotion,
        semestreId: selectedSemestre,
        anneeId: selectedAcademicYear,
        professeurId: selectedTeacher,
      },
      { silent: false },
    );
  };

  const handleExportPlanning = async () => {
    if (!planningRef.current || !filteredMatieres.length) return;
    const filiereName =
      listesFilieres.find((f) => String(f.id) === String(selectedFiliere))?.nom || "general";
    const filename = `rapport_dashboard_${filiereName}_${new Date().toISOString().slice(0, 10)}.pdf`;
    await exportToPDF(planningRef.current, filename, {
      filiere: filiereName,
      periode: getSemestreLabel(selectedSemestre),
      annee: currentAcademicYear,
    });
  };

  const renderSummaryValue = (value) => getValueLabel(value, "0");

  const s1WeekCount = isAnneeView ? s1BoundaryWeek : displayedWeekCount;
  const s2WeekCount = isAnneeView ? (totalWeeks - s1BoundaryWeek) : 0;

  // ── Total colspan for empty-state row ─────────────────────────────
  // annual = 4 info cols + week cols + 1 separator + 3 VH cols
  const totalColspan = 4 + displayedWeekCount + (isAnneeView ? 4 : 0);

  // ── JSX ───────────────────────────────────────────────────────────────────

  return (
    <div className="dashboard-container">
      <FiliereStatusPanel
        selectedAcademicYear={getBackendAcademicYearId(selectedAcademicYear)}
        onFiliereClick={(filiereId) => {
          setSelectedFiliere(String(filiereId));
          setSelectedPromotion("");
        }}
      />

      <DashboardFilters
        selectedFiliere={selectedFiliere}
        setSelectedFiliere={(value) => handleFilterChange({ filiereId: value, promotionId: "" })}
        selectedPromotion={selectedPromotion}
        setSelectedPromotion={(value) => handleFilterChange({ promotionId: value })}
        availablePromotions={availablePromotions}
        selectedSemestre={selectedSemestre}
        setSelectedSemestre={(value) => handleFilterChange({ semestreId: value })}
        selectedAcademicYear={selectedAcademicYear}
        setSelectedAcademicYear={(value) => handleFilterChange({ anneeId: value })}
        selectedTeacher={selectedTeacher}
        setSelectedTeacher={(value) => handleFilterChange({ professeurId: value })}
        availableTeachers={listesProfesseurs}
        availableFilieres={filteredFilieres}
        availableAnneesAcademiques={availableAnneesAcademiques}
        onShow={handleShowPlanning}
        canShow={canShowPlanning}
      />

      <div className="filter-actions">
        <button
          className="btn-teacher-logigrams"
          onClick={() => setShowTeacherLogigrams(true)}
        >
          📋 Logigrams Enseignant
        </button>
        <button
          className="btn-danger"
          onClick={handleExportPlanning}
          disabled={!filteredMatieres.length || loading}
        >
          Exporter PDF
        </button>
      </div>

      {showTeacherLogigrams && (
        <TeacherLogigrams
          selectedAcademicYear={selectedAcademicYear}
          availableAnneesAcademiques={availableAnneesAcademiques}
          onClose={() => setShowTeacherLogigrams(false)}
        />
      )}

      {/* ── Notification Panel ───────────────────────────────────────── */}
      {totalNotifsCount > 0 && (
        <div className="notif-panel">
          {/* Header — clickable to toggle */}
          <div
            className="notif-panel-header"
            onClick={() => setAlertsOpen(!alertsOpen)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setAlertsOpen(!alertsOpen)}
          >
            <span className="notif-panel-title">
              Notifications ({totalNotifsCount})
            </span>
            <span className="notif-panel-chevron">{alertsOpen ? '▲' : '▼'}</span>
          </div>

          {alertsOpen && (
            <>
              {/* Summary cards */}
              <div className="notif-summary">
                <div
                  className={`notif-stat-card notif-stat-card--danger ${selectedNotifCategory === 'danger' ? 'active' : ''}`}
                  onClick={() => setSelectedNotifCategory(selectedNotifCategory === 'danger' ? null : 'danger')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedNotifCategory(selectedNotifCategory === 'danger' ? null : 'danger')}
                >
                  <div className="notif-stat-icon">📅</div>
                  <div className="notif-stat-body">
                    <span className="notif-stat-count">{examAlerts.length}</span>
                    <span className="notif-stat-label">Examens en retard</span>
                  </div>
                  <span className="notif-stat-arrow">›</span>
                </div>
                <div
                  className={`notif-stat-card notif-stat-card--warning ${selectedNotifCategory === 'warning' ? 'active' : ''}`}
                  onClick={() => setSelectedNotifCategory(selectedNotifCategory === 'warning' ? null : 'warning')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedNotifCategory(selectedNotifCategory === 'warning' ? null : 'warning')}
                >
                  {/* <div className="notif-stat-icon">📋</div> */}
                  <div className="notif-stat-body">
                    <span className="notif-stat-count">{controleAlerts.length}</span>
                    <span className="notif-stat-label">Contrôles en retard</span>
                  </div>
                  <span className="notif-stat-arrow">›</span>
                </div>
                <div
                  className={`notif-stat-card notif-stat-card--success ${selectedNotifCategory === 'success' ? 'active' : ''}`}
                  onClick={() => setSelectedNotifCategory(selectedNotifCategory === 'success' ? null : 'success')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedNotifCategory(selectedNotifCategory === 'success' ? null : 'success')}
                >
                  <div className="notif-stat-icon">📝</div>
                  <div className="notif-stat-body">
                    <span className="notif-stat-count">{evalsThisWeek}</span>
                    <span className="notif-stat-label">Contrôles et examens cette semaine</span>
                  </div>
                  <span className="notif-stat-arrow">›</span>
                </div>
              </div>

              {/* Detailed list */}
              <div className="notif-list-section">
                <div className="notif-list-title">
                  {selectedNotifCategory === 'danger' && "Examens en retard"}
                  {selectedNotifCategory === 'warning' && "Contrôles en retard"}
                  {selectedNotifCategory === 'success' && "Contrôles et examens cette semaine"}
                  {!selectedNotifCategory && "Dernières notifications"}
                </div>
                <div className="notif-list">
                  {displayedAlerts.length === 0 ? (
                    <div className="notif-item" style={{ color: '#64748b', fontSize: '0.88rem', justifyContent: 'center', padding: '1.5rem' }}>
                      Aucune notification dans cette catégorie
                    </div>
                  ) : (
                    displayedAlerts.map((alert) => (
                      <div key={alert.id} className="notif-item">
                        <div className={`notif-item-icon notif-item-icon--${alert.type}`}>
                          {alert.type === 'danger' ? '📅' : alert.type === 'warning' ? '📋' : 'ℹ️'}
                        </div>
                        <div className="notif-item-body">
                          <div className="notif-item-title">
                            {alert.title}
                            {alert.matiereName && (
                              <>
                                <span className="notif-item-dot"> • </span>
                                {alert.matiereName}
                              </>
                            )}
                          </div>
                          <div className="notif-item-sub">
                            {alert.date ? `Prévu le ${alert.date}` : alert.message}
                          </div>
                        </div>
                        <span className={`notif-badge notif-badge--${alert.type}`}>
                          {alert.type === 'danger' ? 'En retard' : alert.type === 'warning' ? 'Cette semaine' : 'Planifié'}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {loading && (
        <div className="dashboard-loading">Chargement des données du tableau de bord...</div>
      )}

      {!loading && referenceDataLoaded && listesFilieres.length === 0 && (
        <div className="dashboard-empty-state">
          Aucune donnée n&apos;est disponible. Veuillez importer des données.
        </div>
      )}

      {!loading && (!referenceDataLoaded || (referenceDataLoaded && listesFilieres.length > 0 && !filtersInitialized)) && (
        <div className="dashboard-empty-state">
          Personnalisez vos filtres pour afficher le planning.
        </div>
      )}

      {!loading && filteredMatieres.length > 0 && (
        <div className="planning-section" ref={planningRef}>
          {/* Legend */}
          <div className="planning-legend">
            <span className="legend-item">
              <span className="box box-cours" /> Cours
            </span>
            <span className="legend-item">
              <span className="box box-cc" /> Contrôle continu
            </span>
            <span className="legend-item">
              <span className="box box-exa-red" /> Examen non réalisé
            </span>
            <span className="legend-item">
              <span className="box box-realise" /> Réalisé
            </span>
            <span className="legend-item">
              <span className="box box-vac" /> Vacance
            </span>
            {isAnneeView && (
              <span className="legend-hint">
                ℹ️ Vue annuelle : colonnes VH Réalisé / Restant / Taux visibles
              </span>
            )}
          </div>

          {/* Planning table */}
          <div className="grid-container">
            <table className="planning-grid">
              <thead>
                <tr className="month-row">
                  <th colSpan={4} className="th-matiere">Matière</th>
                  {isAnneeView ? (
                    <>
                      {/* Two-tier S1 | separator | S2 header */}
                      <th colSpan={s1WeekCount} className="th-semaines th-s1-header">Semestre 1</th>
                      <th className="th-separator" />
                      <th colSpan={s2WeekCount} className="th-semaines th-s2-header">Semestre 2</th>
                      <th className="th-annual th-vh-realise">VH Réalisé</th>
                      <th className="th-annual th-vh-restant">VH Restant</th>
                      <th className="th-annual th-taux">Taux de réalisation</th>
                    </>
                  ) : (
                    <>
                      <th colSpan={displayedWeekCount} className="th-semaines">
                        {getSemestreLabel(selectedSemestre)}
                      </th>
                    </>
                  )}
                </tr>
                <tr className="week-row">
                  <th>#</th>
                  <th>Nom de la matière</th>
                  <th>Formateur</th>
                  <th>VHG</th>
                  {displayedWeekLabels.map((label, index) => {
                    const semaine = weekStart + index;
                    const globalType = globalWeekTypes[semaine];
                    // Insert visual separator before first S2 week in annual view
                    const isSeparatorBefore = isAnneeView && semaine === s1BoundaryWeek + 1;
                    return (
                      <>
                        {isSeparatorBefore && (
                          <th key={`sep-${semaine}`} className="th-semester-sep" />
                        )}
                        <th
                          key={index}
                          className={
                            globalType === "VACANCE"
                              ? "th-week th-vac-col"
                              : globalType === "EXAMEN"
                                ? "th-week th-examen-col"
                                : "th-week"
                          }
                          title={
                            globalType === "VACANCE"
                              ? "Semaine de vacances"
                              : globalType === "EXAMEN"
                                ? "Semaine d'examen"
                                : undefined
                          }
                        >
                          {label}
                        </th>
                      </>
                    );
                  })}
                  {isAnneeView && (
                    <>
                      <th className="th-annual" />
                      <th className="th-annual" />
                      <th className="th-annual" />
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredMatieres.map((m, index) => renderMatiereRow(m, index))}
                {filteredMatieres.length === 0 && (
                  <tr>
                    <td
                      colSpan={totalColspan}
                      style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}
                    >
                      Aucune matière ne correspond à cette sélection.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="planning-summary">
            <span>Vacances: {vacationWeeksCount} semaine(s)</span>
            <span>{renderSummaryValue(filteredMatieres.length)} matière(s) affichée(s)</span>
          </div>
        </div>
      )}

      {!loading && filtersInitialized && filteredMatieres.length === 0 && (
        <div className="dashboard-empty-state">
          Aucune donnée n&apos;est disponible pour cette sélection.
        </div>
      )}
    </div>
  );
}
