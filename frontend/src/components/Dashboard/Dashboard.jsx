import { useEffect, useMemo, useRef, useState } from 'react';
import { filieres, semestres, anneesAcademiques, planningMatières, vacances } from '../../data/mockData';
import exportToPDF from '../../utils/exportToPDF';
import './Dashboard.css';

function getAcademicYearId() {
  const now = new Date();
  const isAfterSecondWeekOfSeptember = now.getMonth() > 8 || (now.getMonth() === 8 && now.getDate() >= 8);
  const year = isAfterSecondWeekOfSeptember ? now.getFullYear() : now.getFullYear() - 1;
  return `${year}-${year + 1}`;
}

function getAcademicYearLabel(id) {
  return anneesAcademiques.find((year) => year.id === id)?.libelle || id;
}

function getModuleTotalHours(matiere) {
  return Object.values(matiere.planification.cours).reduce((sum, value) => sum + value, 0);
}

function getControleAlert(matiere) {
  const totalHours = getModuleTotalHours(matiere);
  const controleCount = matiere.planification.controles.length;
  const requiredControls = Math.max(1, Math.ceil(totalHours / 30));
  const ruleViolated = totalHours > 0 && controleCount < requiredControls;

  if (!ruleViolated) return null;

  return {
    id: `controle-${matiere.id}`,
    type: 'warning',
    title: 'Contrôle manquant',
    message: `Le module "${matiere.nom}" affiche ${totalHours} heures de cours pour ${controleCount} contrôle(s). Un contrôle est attendu toutes les 30 heures.`
  };
}

function getProgressAlert(matiere) {
  const progress = matiere.progress ?? 0;
  const hasExam = matiere.planification.examens.length > 0;
  const examRealised = matiere.planification.examens.every((examen) => examen.realise);

  if (progress >= 75 && hasExam && !examRealised) {
    return {
      id: `exam-${matiere.id}`,
      type: 'danger',
      title: 'Examen attendu',
      message: `Le module "${matiere.nom}" a atteint ${progress}% de complétion. Un examen doit être programmé ou validé.`
    };
  }

  if (progress < 40) {
    return {
      id: `delay-${matiere.id}`,
      type: 'warning',
      title: 'Retard de progression',
      message: `Le module "${matiere.nom}" est en retard avec seulement ${progress}% de progression.`
    };
  }

  return null;
}

export default function Dashboard() {
  const [selectedFiliere, setSelectedFiliere] = useState('');
  const [selectedPromotion, setSelectedPromotion] = useState('');
  const [selectedSemestre, setSelectedSemestre] = useState('');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [planningData, setPlanningData] = useState(null);
  const [localPlanningOverrides, setLocalPlanningOverrides] = useState({});
  const [dismissedAlerts, setDismissedAlerts] = useState([]);

  const availablePromotions = useMemo(() => {
    if (!selectedFiliere) return [];
    return filieres.find((f) => f.id === selectedFiliere)?.promotions || [];
  }, [selectedFiliere]);

  const availableTeachers = useMemo(() => {
    const set = new Set();
    Object.values(planningMatières).flat().forEach((m) => set.add(m.formateur));
    return Array.from(set).sort();
  }, []);

  useEffect(() => {
    if (!selectedAcademicYear) {
      const defaultYear = getAcademicYearId();
      const year = anneesAcademiques.find((item) => item.libelle === defaultYear) || anneesAcademiques[0];
      setSelectedAcademicYear(year?.id ?? '');
    }
  }, [selectedAcademicYear]);

  const handleShowPlanning = () => {
    if (selectedFiliere && selectedPromotion && selectedSemestre) {
      const key = `${selectedFiliere}_${selectedPromotion}_${selectedSemestre}`;
      setPlanningData({
        key,
        matieres: planningMatières[key] || [],
        vacances: vacances[key] || []
      });
      setLocalPlanningOverrides({});
      setDismissedAlerts([]);
    }
  };

  const toggleRealise = (matiereId, type, semaineIndex) => {
    setLocalPlanningOverrides((prev) => {
      const key = `${matiereId}_${type}_${semaineIndex}`;
      const currentState = prev[key] !== undefined ? prev[key] : false;
      return { ...prev, [key]: !currentState };
    });
  };

  const isRealise = (matiere, type, element, semaineIndex) => {
    const key = `${matiere.id}_${type}_${semaineIndex}`;
    if (localPlanningOverrides[key] !== undefined) {
      return element.realise !== localPlanningOverrides[key];
    }
    return element.realise;
  };

  const filteredMatieres = useMemo(() => {
    if (!planningData) return [];
    return planningData.matieres.filter((matiere) =>
      !selectedTeacher || matiere.formateur === selectedTeacher
    );
  }, [planningData, selectedTeacher]);

  const alerts = useMemo(() => {
    if (!planningData) return [];

    const derivedAlerts = [];
    filteredMatieres.forEach((matiere) => {
      const controleAlert = getControleAlert(matiere);
      const progressAlert = getProgressAlert(matiere);
      if (controleAlert) derivedAlerts.push(controleAlert);
      if (progressAlert) derivedAlerts.push(progressAlert);
    });

    return derivedAlerts.filter((alert) => !dismissedAlerts.includes(alert.id));
  }, [filteredMatieres, planningData, dismissedAlerts]);

  const closeAlert = (alertId) => {
    setDismissedAlerts((prev) => [...prev, alertId]);
  };

  const currentAcademicYear = getAcademicYearLabel(selectedAcademicYear);
  const planningRef = useRef(null);

  const handleExportPlanning = async () => {
    if (!planningData || !planningRef.current) return;
    const filiereName = filieres.find((f) => f.id === selectedFiliere)?.nom || 'general';
    const filename = `rapport_dashboard_${filiereName}_${new Date().toISOString().slice(0,10)}.pdf`;
    await exportToPDF(planningRef.current, filename, {
      filiere: filiereName,
      semestre: selectedSemestre,
      annee: selectedAcademicYear,
      enseignant: selectedTeacher
    });
  };

  return (
    <div className="dashboard-container">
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

        <button className="btn-primary" onClick={handleShowPlanning}>
          Afficher le planning
        </button>
      </div>

      <div className="filter-actions">
        <button className="btn-danger" onClick={handleExportPlanning} disabled={!planningData}>
          Exporter PDF
        </button>
      </div>

      <div className="dashboard-note">
        <span>Affichage par semaine, semaine de référence : lundi.</span>
        <span>Année académique sélectionnée : {currentAcademicYear || 'Auto-détectée selon la 2ᵉ semaine de septembre'}.</span>
      </div>

      {planningData && alerts.length > 0 && (
        <div className="dashboard-alerts">
          {alerts.map((alert) => (
            <div key={alert.id} className={`alert-card alert-${alert.type}`}>
              <div>
                <strong>{alert.title}</strong>
                <p>{alert.message}</p>
              </div>
              <button className="alert-close" onClick={() => closeAlert(alert.id)}>Fermer</button>
            </div>
          ))}
        </div>
      )}

      {planningData && (
        <div className="planning-section" ref={planningRef}>
          <div className="planning-legend">
            <span className="legend-item"><span className="box box-cours"></span> Cours</span>
            <span className="legend-item"><span className="box box-cc"></span> Contrôle continu</span>
            <span className="legend-item"><span className="box box-exa-red"></span> Examen non réalisé</span>
            <span className="legend-item"><span className="box box-realise"></span> Réalisé</span>
            <span className="legend-item"><span className="box box-vac"></span> Vacance</span>
          </div>

          <div className="grid-container">
            <table className="planning-grid">
              <thead>
                <tr className="month-row">
                  <th colSpan="4">Matière</th>
                  <th colSpan="17">Semaines</th>
                  <th rowSpan="2">Progression</th>
                </tr>
                <tr className="week-row">
                  <th>#</th>
                  <th>Nom de la matière</th>
                  <th>Formateur</th>
                  <th>VHG</th>
                  {Array.from({ length: 17 }).map((_, i) => (
                    <th key={i}>S{i + 1}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredMatieres.map((m, index) => {
                  return (
                    <tr key={m.id}>
                      <td>{index + 1}</td>
                      <td>{m.nom}</td>
                      <td>{m.formateur}</td>
                      <td>{m.vhg}h</td>
                      {Array.from({ length: 17 }).map((_, i) => {
                        const semaine = i + 1;
                        const isVacance = planningData.vacances.includes(semaine);
                        if (isVacance) {
                          return <td key={semaine} className="cell cell-vac">VAC</td>;
                        }

                        const coursHours = m.planification.cours[semaine];
                        const controle = m.planification.controles.find((c) => c.semaine === semaine);
                        const examen = m.planification.examens.find((e) => e.semaine === semaine);

                        if (examen) {
                          const realise = isRealise(m, 'examens', examen, semaine);
                          return (
                            <td
                              key={semaine}
                              className={`cell cell-clickable ${realise ? 'cell-exa-realise' : 'cell-exa-non-realise'}`}
                              onClick={() => toggleRealise(m.id, 'examens', semaine)}
                              title="Cliquer pour marquer comme réalisé / annuler"
                            >
                              {realise ? 'EXA ✓' : 'EXA'}
                            </td>
                          );
                        }

                        if (controle) {
                          const realise = isRealise(m, 'controles', controle, semaine);
                          return (
                            <td
                              key={semaine}
                              className={`cell cell-clickable ${realise ? 'cell-cc-realise' : 'cell-cc'}`}
                              onClick={() => toggleRealise(m.id, 'controles', semaine)}
                              title="Cliquer pour marquer comme réalisé / annuler"
                            >
                              {realise ? 'CC ✓' : 'CC'}
                            </td>
                          );
                        }

                        if (coursHours) {
                          return <td key={semaine} className="cell cell-cours">{coursHours}h</td>;
                        }

                        return <td key={semaine} className="cell cell-empty"></td>;
                      })}
                      <td className="progress-cell">
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${m.progress ?? 0}%` }}></div>
                        </div>
                        <span>{m.progress ?? 0}%</span>
                      </td>
                    </tr>
                  );
                })}
                {filteredMatieres.length === 0 && (
                  <tr>
                    <td colSpan={22} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      Aucune matière ne correspond à cette sélection.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="planning-summary">
            {planningData.matieres.length > 0 && (
              <>
                <span>Vacances: {planningData.vacances.length} semaines</span>
                <span>{filteredMatieres.length} matière(s) affichée(s)</span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
