import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import FiliereStatusPanel from "./FiliereStatusPanel";
import TeacherLogigrams from "./TeacherLogigrams";
import {
  getProfesseurs,
  getAnneesAcademiques,
} from "../../api/dashboardApi";
import "./Dashboard.css";

// ─── Helpers ───────────────────────────────────────────────────────────────

function getAcademicYearId() {
  const now = new Date();
  const isAfterSecondWeekOfSeptember =
    now.getMonth() > 8 || (now.getMonth() === 8 && now.getDate() >= 1);
  const year = isAfterSecondWeekOfSeptember ? now.getFullYear() : now.getFullYear() - 1;
  return `${year}-${year + 1}`;
}

function getBackendAcademicYearId(selectedAcademicYear) {
  if (!selectedAcademicYear) return null;
  const numericValue = Number(selectedAcademicYear);
  return Number.isNaN(numericValue) ? null : numericValue;
}

// ─── Component ──────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [listesAnneesAcademiques, setListesAnneesAcademiques] = useState([]);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [allProfesseurs, setAllProfesseurs] = useState([]);
  const [referenceDataLoaded, setReferenceDataLoaded] = useState(false);
  const [scrollToFiliereId, setScrollToFiliereId] = useState(null);

  // ── Load reference data ───────────────────────────────────────────────────

  useEffect(() => {
    let cancelled = false;
    async function loadReferenceData() {
      try {
        const [professorsData, anneesData] = await Promise.all([
          getProfesseurs(),
          getAnneesAcademiques(),
        ]);
        if (cancelled) return;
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

  const availableAnneesAcademiques = useMemo(() => {
    return listesAnneesAcademiques;
  }, [listesAnneesAcademiques]);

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
      {referenceDataLoaded && selectedAcademicYear && (
        <TeacherLogigrams
          inline={true}
          selectedAcademicYear={selectedAcademicYear}
          availableAnneesAcademiques={availableAnneesAcademiques}
          selectedProfId={selectedTeacher}
          onProfChange={setSelectedTeacher}
          scrollToFiliereId={scrollToFiliereId}
        />
      )}

      {!referenceDataLoaded && (
        <div className="dashboard-loading">Chargement des données du tableau de bord...</div>
      )}
    </div>
  );
}
