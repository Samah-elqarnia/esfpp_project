import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import FiliereStatusPanel from "./FiliereStatusPanel";
import TeacherLogigrams from "./TeacherLogigrams";
import { getProfesseurs } from "../../api/dashboardApi";
import { useAcademicYear } from "../../context/AcademicYearContext";
import "./Dashboard.css";

// ─── Helpers ───────────────────────────────────────────────────────────────

function getBackendAcademicYearId(selectedAcademicYear) {
  if (!selectedAcademicYear) return null;
  const numericValue = Number(selectedAcademicYear);
  return Number.isNaN(numericValue) ? null : numericValue;
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { listesAnneesAcademiques, selectedAcademicYear, anneesLoaded } = useAcademicYear();
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [allProfesseurs, setAllProfesseurs] = useState([]);
  const [professeursLoaded, setProfesseursLoaded] = useState(false);
  const [scrollToFiliereId, setScrollToFiliereId] = useState(null);

  // ── Load reference data ───────────────────────────────────────────────────

  useEffect(() => {
    let cancelled = false;
    async function loadReferenceData() {
      try {
        const professorsData = await getProfesseurs();
        if (cancelled) return;
        setAllProfesseurs(Array.isArray(professorsData) ? professorsData : []);
      } catch {
        if (!cancelled) toast.error("Impossible de charger les professeurs");
      } finally {
        if (!cancelled) setProfesseursLoaded(true);
      }
    }
    loadReferenceData();
    return () => { cancelled = true; };
  }, []);

  const getTeacherLabel = (teacher) => {
    if (typeof teacher === "string") return teacher;
    return (
      [teacher?.nom, teacher?.prenom].filter(Boolean).join(" ") || "Sans nom"
    );
  };

  // ── Handle filière click from status panel → scroll to that section ──────
  const handleFiliereClick = (filiereId) => {
    setScrollToFiliereId(String(filiereId));
    // Reset after a tick so it can be re-triggered
    setTimeout(() => setScrollToFiliereId(null), 500);
  };

  // ── JSX ───────────────────────────────────────────────────────────────────

  return (
    <div className="dashboard-container">
      {/* Vue d'ensemble des filières */}
      <FiliereStatusPanel
        selectedAcademicYear={getBackendAcademicYearId(selectedAcademicYear)}
        onFiliereClick={handleFiliereClick}
      />

      {/* Single filter: Par Professeur */}
      <div className="filter-bar">
        <select
          className="dashboard-teacher-select"
          value={selectedTeacher}
          onChange={(e) => setSelectedTeacher(e.target.value)}
        >
          <option value="">Par Professeur ▾</option>
          {allProfesseurs.map((teacher) => (
            <option
              key={teacher.id ?? teacher.nom ?? teacher}
              value={teacher.id ?? getTeacherLabel(teacher)}
            >
              {getTeacherLabel(teacher)}
            </option>
          ))}
        </select>
      </div>

      {/* Inline logigrams — all filières or filtered by teacher */}
      {anneesLoaded && professeursLoaded && selectedAcademicYear && (
        <TeacherLogigrams
          inline={true}
          selectedAcademicYear={selectedAcademicYear}
          availableAnneesAcademiques={listesAnneesAcademiques}
          selectedProfId={selectedTeacher}
          onProfChange={setSelectedTeacher}
          scrollToFiliereId={scrollToFiliereId}
        />
      )}

      {(!anneesLoaded || !professeursLoaded) && (
        <div className="dashboard-loading">Chargement des données du tableau de bord...</div>
      )}
    </div>
  );
}
