import React from 'react';
import './Dashboard.css';

export default function PlanningView({ planningData, filteredMatieres, isRealise, toggleRealise, alerts, closeAlert }) {
  if (!planningData) return null;

  return (
    <div className="planning-section" id="planning-section">
      <div className="planning-legend">
        <span className="legend-item"><span className="box box-cours"></span> Cours</span>
        <span className="legend-item"><span className="box box-cc"></span> Contrôle continu</span>
        <span className="legend-item"><span className="box box-exa-red"></span> Examen non réalisé</span>
        <span className="legend-item"><span className="box box-realise"></span> Réalisé</span>
        <span className="legend-item"><span className="box box-vac"></span> Vacance</span>
      </div>

      {alerts && alerts.length > 0 && (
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
  );
}
