import React from "react";
import {
  filieres as fallbackFilieres,
  semestres,
  anneesAcademiques as fallbackAnneesAcademiques,
} from "../../data/mockData";

export default function DashboardFilters({
  selectedFiliere,
  setSelectedFiliere,
  selectedPromotion,
  setSelectedPromotion,
  availablePromotions,
  selectedSemestre,
  setSelectedSemestre,
  selectedAcademicYear,
  setSelectedAcademicYear,
  selectedTeacher,
  setSelectedTeacher,
  availableTeachers,
  availableFilieres,
  availableAnneesAcademiques,
  canShow = true,
  onShow,
}) {
  const filieres = availableFilieres?.length
    ? availableFilieres
    : fallbackFilieres;
  const anneesAcademiques = availableAnneesAcademiques?.length
    ? availableAnneesAcademiques
    : fallbackAnneesAcademiques;

  const getTeacherLabel = (teacher) => {
    if (typeof teacher === "string") return teacher;
    return (
      [teacher?.nom, teacher?.prenom].filter(Boolean).join(" ") || "Sans nom"
    );
  };

  return (
    <div className="filter-bar">
      <select
        value={selectedFiliere}
        onChange={(e) => {
          setSelectedFiliere(e.target.value);
          setSelectedPromotion("");
        }}
      >
        <option value="">Filière ▾</option>
        {filieres.map((f) => (
          <option key={f.id} value={f.id}>
            {f.nom}
          </option>
        ))}
      </select>

      <select
        value={selectedPromotion}
        onChange={(e) => setSelectedPromotion(e.target.value)}
        disabled={!selectedFiliere}
      >
        <option value="">Promotion / Classe ▾</option>
        {availablePromotions.map((p) => (
          <option key={p.id ?? p.nom ?? p} value={p.id ?? p.nom ?? p}>
            {p.nom ?? p}
          </option>
        ))}
      </select>

      <select
        value={selectedSemestre}
        onChange={(e) => setSelectedSemestre(e.target.value)}
        disabled={!selectedPromotion}
      >
        <option value="">Période ▾</option>
        {semestres.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nom}
          </option>
        ))}
      </select>

      <select
        value={selectedAcademicYear}
        onChange={(e) => setSelectedAcademicYear(e.target.value)}
      >
        <option value="">Année universitaire ▾</option>
        {anneesAcademiques.map((year) => (
          <option key={year.id} value={year.id}>
            {year.libelle}
          </option>
        ))}
      </select>

      <select
        value={selectedTeacher}
        onChange={(e) => setSelectedTeacher(e.target.value)}
        disabled={!selectedFiliere || !selectedPromotion || !selectedAcademicYear}
      >
        <option value="">Par Professeur ▾</option>
        {availableTeachers.map((teacher) => (
          <option
            key={teacher.id ?? teacher.nom ?? teacher}
            value={teacher.id ?? getTeacherLabel(teacher)}
          >
            {getTeacherLabel(teacher)}
          </option>
        ))}
      </select>

      <button className="btn-primary" onClick={onShow} disabled={!canShow}>
        Afficher le planning
      </button>
    </div>
  );
}
