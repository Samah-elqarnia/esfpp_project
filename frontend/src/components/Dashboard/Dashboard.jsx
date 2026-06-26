import { useEffect, useMemo, useRef, useState } from 'react';
import { filieres, semestres, anneesAcademiques, planningMatières, vacances } from '../../data/mockData';
import exportToPDF from '../../utils/exportToPDF';
import { getWeekMondays } from '../../utils/weekUtils';
import DashboardFilters from './DashboardFilters';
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

function getSemestreLabel(id) {
  if (id === 'A') return 'Année universitaire complète';
  return semestres.find((item) => item.id === id)?.nom || id;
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

export default function Dashboard() {
  const [selectedFiliere, setSelectedFiliere] = useState('');
  const [selectedPromotion, setSelectedPromotion] = useState('');
  const [selectedSemestre, setSelectedSemestre] = useState('');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [planningData, setPlanningData] = useState(null);
  const [localPlanningOverrides, setLocalPlanningOverrides] = useState({});
  const [dismissedAlerts, setDismissedAlerts] = useState([]);
  const [weekLabels, setWeekLabels] = useState([]);

  const weekCount = selectedSemestre === 'A' ? 34 : 17;
  const columnCount = 4 + weekCount;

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
      const yearItem = anneesAcademiques.find((item) => item.libelle === defaultYear) || anneesAcademiques[0];
      setSelectedAcademicYear(yearItem?.id ?? '');
    }
  }, [selectedAcademicYear]);

  useEffect(() => {
    if (!selectedAcademicYear) return;
    const year = anneesAcademiques.find((item) => item.id === selectedAcademicYear);
    if (!year) return;
    const mondays = getWeekMondays(year.dateDebut, weekCount);
    setWeekLabels(mondays);
  }, [selectedAcademicYear, weekCount]);

  const buildPlanningData = () => {
    const keys = Object.keys(planningMatières).filter((key) => {
      const [filiere, promotion, periode] = key.split('_');
      if (selectedFiliere && filiere !== selectedFiliere) return false;
      if (selectedPromotion && promotion !== selectedPromotion) return false;
      if (selectedSemestre && selectedSemestre !== 'A' && periode !== selectedSemestre) return false;
      return true;
    });

    const vacancesSet = new Set();
    const matiereMap = new Map();

    keys.forEach((key) => {
      const periodeVacances = vacances[key] || [];
      periodeVacances.forEach((week) => vacancesSet.add(week));

      planningMatières[key].forEach((matiere) => {
        if (selectedTeacher && matiere.formateur !== selectedTeacher) return;

        const existing = matiereMap.get(matiere.id);
        if (!existing) {
          matiereMap.set(matiere.id, {
            ...matiere,
            filiere: key.split('_')[0],
            planification: {
              cours: { ...matiere.planification.cours },
              controles: [...matiere.planification.controles],
              examens: [...matiere.planification.examens]
            }
          });
        } else {
          existing.planification.cours = {
            ...existing.planification.cours,
            ...matiere.planification.cours
          };
          existing.planification.controles = [...existing.planification.controles, ...matiere.planification.controles];
          existing.planification.examens = [...existing.planification.examens, ...matiere.planification.examens];
        }
      });
    });

    return {
      key: `${selectedFiliere || 'ALL'}_${selectedPromotion || 'ALL'}_${selectedSemestre || 'ALL'}`,
      matieres: Array.from(matiereMap.values()),
      vacances: Array.from(vacancesSet).sort((a, b) => a - b)
    };
  };

  const handleShowPlanning = () => {
    if (!selectedTeacher && (!selectedFiliere || !selectedPromotion || !selectedSemestre)) {
      return;
    }

    const data = buildPlanningData();
    setPlanningData(data);
    setLocalPlanningOverrides({});
    setDismissedAlerts([]);
  };

  const renderMatiereRow = (m, index) => (
    <tr key={m.id}>
      <td>{index + 1}</td>
      <td>{m.nom}</td>
      <td>{m.formateur}</td>
      <td>{m.vhg}h</td>
      {Array.from({ length: weekCount }).map((_, i) => {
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
    </tr>
  );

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
    return planningData.matieres;
  }, [planningData]);

  const groupedMatieres = useMemo(() => {
    if (!filteredMatieres.length || !selectedTeacher) return null;
    const groups = {};
    filteredMatieres.forEach((matiere) => {
      const group = matiere.filiere || 'Autres';
      if (!groups[group]) groups[group] = [];
      groups[group].push(matiere);
    });
    return groups;
  }, [filteredMatieres, selectedTeacher]);

  const alerts = useMemo(() => {
    if (!planningData) return [];

    const derivedAlerts = [];
    filteredMatieres.forEach((matiere) => {
      const controleAlert = getControleAlert(matiere);
      if (controleAlert) derivedAlerts.push(controleAlert);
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
      periode: selectedSemestre,
      annee: selectedAcademicYear,
      enseignant: selectedTeacher
    });
  };

  return (
    <div className="dashboard-container">
      <DashboardFilters
        selectedFiliere={selectedFiliere}
        setSelectedFiliere={(value) => {
          setSelectedFiliere(value);
          setSelectedPromotion('');
        }}
        selectedPromotion={selectedPromotion}
        setSelectedPromotion={setSelectedPromotion}
        availablePromotions={availablePromotions}
        selectedSemestre={selectedSemestre}
        setSelectedSemestre={setSelectedSemestre}
        selectedAcademicYear={selectedAcademicYear}
        setSelectedAcademicYear={setSelectedAcademicYear}
        selectedTeacher={selectedTeacher}
        setSelectedTeacher={setSelectedTeacher}
        availableTeachers={availableTeachers}
        onShow={handleShowPlanning}
      />

      <div className="filter-actions">
        <button className="btn-danger" onClick={handleExportPlanning} disabled={!planningData}>
          Exporter PDF
        </button>
      </div>

      <div className="dashboard-note">
        <span>Affichage par semaine, semaine de référence : lundi.</span>
        <span>Année académique sélectionnée : {currentAcademicYear || 'Auto-détectée selon la 2ᵉ semaine de septembre'}.</span>
        <span>Vue : {selectedSemestre ? getSemestreLabel(selectedSemestre) : 'Aucune période sélectionnée'}.</span>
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
                  <th colSpan={weekCount}>Semaines</th>
                </tr>
                <tr className="week-row">
                  <th>#</th>
                  <th>Nom de la matière</th>
                  <th>Formateur</th>
                  <th>VHG</th>
                  {weekLabels.length > 0
                    ? weekLabels.map((label, index) => <th key={index}>{label}</th>)
                    : Array.from({ length: weekCount }).map((_, i) => <th key={i}>S{i + 1}</th>)}
                </tr>
              </thead>
              <tbody>
                {selectedTeacher && groupedMatieres
                  ? Object.entries(groupedMatieres).flatMap(([filiere, matieres]) => [
                      <tr key={`group-${filiere}`} className="group-row">
                        <td colSpan={21} className="group-header">Filière: {filiere}</td>
                      </tr>,
                      ...matieres.map((m, index) => renderMatiereRow(m, index))
                    ])
                  : filteredMatieres.map((m, index) => renderMatiereRow(m, index))}
                {filteredMatieres.length === 0 && (
                  <tr>
                    <td colSpan={21} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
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





