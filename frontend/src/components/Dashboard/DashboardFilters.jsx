import React from 'react';
import { filieres, semestres, anneesAcademiques } from '../../data/mockData';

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
  onShow
}) {
  return (
    <div className="filter-bar">
      <select
        value={selectedFiliere}
        onChange={(e) => {
          setSelectedFiliere(e.target.value);
          setSelectedPromotion('');
        }}
      >
        <option value="">Filière ▾</option>
        {filieres.map((f) => (
          <option key={f.id} value={f.id}>{f.nom}</option>
        ))}
      </select>

      <select
        value={selectedPromotion}
        onChange={(e) => setSelectedPromotion(e.target.value)}
        disabled={!selectedFiliere}
      >
        <option value="">Promotion / Classe ▾</option>
        {availablePromotions.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>

      <select
        value={selectedSemestre}
        onChange={(e) => setSelectedSemestre(e.target.value)}
        disabled={!selectedPromotion}
      >
        <option value="">Semestre ▾</option>
        {semestres.map((s) => (
          <option key={s.id} value={s.id}>{s.nom}</option>
        ))}
      </select>

      <select
        value={selectedAcademicYear}
        onChange={(e) => setSelectedAcademicYear(e.target.value)}
      >
        <option value="">Année universitaire ▾</option>
        {anneesAcademiques.map((year) => (
          <option key={year.id} value={year.id}>{year.libelle}</option>
        ))}
      </select>

      <select
        value={selectedTeacher}
        onChange={(e) => setSelectedTeacher(e.target.value)}
      >
        <option value="">Filtrer par enseignant ▾</option>
        {availableTeachers.map((teacher) => (
          <option key={teacher} value={teacher}>{teacher}</option>
        ))}
      </select>

      <button className="btn-primary" onClick={onShow}>
        Afficher le planning
      </button>
    </div>
  );
}
