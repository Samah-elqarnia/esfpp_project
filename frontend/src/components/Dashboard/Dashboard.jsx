import { useState, useMemo } from 'react';
import { filieres, semestres, planningMatières, vacances } from '../../data/mockData';
import './Dashboard.css';

export default function Dashboard() {
  const [selectedFiliere, setSelectedFiliere] = useState('');
  const [selectedPromotion, setSelectedPromotion] = useState('');
  const [selectedSemestre, setSelectedSemestre] = useState('');
  const [planningData, setPlanningData] = useState(null);
  const [localPlanningOverrides, setLocalPlanningOverrides] = useState({});

  const availablePromotions = useMemo(() => {
    if (!selectedFiliere) return [];
    return filieres.find(f => f.id === selectedFiliere)?.promotions || [];
  }, [selectedFiliere]);

  const handleShowPlanning = () => {
    if (selectedFiliere && selectedPromotion && selectedSemestre) {
      const key = `${selectedFiliere}_${selectedPromotion}_${selectedSemestre}`;
      setPlanningData({
        key,
        matieres: planningMatières[key] || [],
        vacances: vacances[key] || []
      });
      setLocalPlanningOverrides({});
    }
  };

  const toggleRealise = (matiereId, type, semaineIndex) => {
    setLocalPlanningOverrides(prev => {
      const key = `${matiereId}_${type}_${semaineIndex}`;
      const currentState = prev[key] !== undefined ? prev[key] : false; // false = not overridden yet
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
          {filieres.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
        </select>

        <select 
          value={selectedPromotion} 
          onChange={(e) => setSelectedPromotion(e.target.value)}
          disabled={!selectedFiliere}
        >
          <option value="">Promotion / Classe ▾</option>
          {availablePromotions.map(p => <option key={p} value={p}>{p}</option>)}
        </select>

        <select 
          value={selectedSemestre} 
          onChange={(e) => setSelectedSemestre(e.target.value)}
          disabled={!selectedPromotion}
        >
          <option value="">Semestre ▾</option>
          {semestres.map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}
        </select>

        <button className="btn-primary" onClick={handleShowPlanning}>
          Afficher le planning
        </button>
      </div>

      {planningData && (
        <div className="planning-section">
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
                  <th colSpan="5">Septembre</th>
                  <th colSpan="4">Octobre</th>
                  <th colSpan="4">Novembre</th>
                  <th colSpan="4">Décembre</th>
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
                {planningData.matieres.map((m, index) => {
                  let exaRealisesCount = 0;
                  let ccRealisesCount = 0;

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
                        const controle = m.planification.controles.find(c => c.semaine === semaine);
                        const examen = m.planification.examens.find(e => e.semaine === semaine);

                        if (examen) {
                          const realise = isRealise(m, 'examens', examen, semaine);
                          if (realise) exaRealisesCount++;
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
                          if (realise) ccRealisesCount++;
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
                })}
                {planningData.matieres.length === 0 && (
                  <tr>
                    <td colSpan={21} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      Aucune donnée de planification pour cette sélection.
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
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
