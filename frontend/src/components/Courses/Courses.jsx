import { useState } from 'react';
import { filieres, planningMatières } from '../../data/mockData';
import './Courses.css';

export default function Courses() {
  const [selectedFiliere, setSelectedFiliere] = useState('');
  const [selectedPromo, setSelectedPromo] = useState('');

  const promotions = selectedFiliere 
    ? filieres.find(f => f.id === selectedFiliere)?.promotions || []
    : [];

  const handleMarquerRealise = (matiere, evalType, semaine) => {
    alert(`${evalType} de ${matiere.nom} (S${semaine}) marqué comme réalisé.`);
  };

  const currentDataKey = `${selectedFiliere}_${selectedPromo}_S1`;
  const data = selectedFiliere && selectedPromo ? (planningMatières[currentDataKey] || []) : [];

  return (
    <div className="courses-container">
      <div className="filter-bar">
        <select value={selectedFiliere} onChange={e => { setSelectedFiliere(e.target.value); setSelectedPromo(''); }}>
          <option value="">Sélectionner une filière...</option>
          {filieres.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
        </select>
        <select value={selectedPromo} onChange={e => setSelectedPromo(e.target.value)} disabled={!selectedFiliere}>
          <option value="">Sélectionner une promotion...</option>
          {promotions.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Matière</th>
              <th>Type d'évaluation</th>
              <th>Semaine prévue</th>
              <th>Statut</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.flatMap(m => {
              const evals = [];
              m.planification.controles.forEach(c => evals.push({ ...c, type: 'Contrôle Continu', matiere: m }));
              m.planification.examens.forEach(e => evals.push({ ...e, type: 'Examen Final', matiere: m }));
              return evals;
            }).map((ev, idx) => (
              <tr key={idx}>
                <td>{ev.matiere.nom}</td>
                <td>{ev.type}</td>
                <td>Semaine {ev.semaine}</td>
                <td>
                  {ev.realise ? (
                    <span className="badge badge-success">Réalisé</span>
                  ) : (
                    <span className="badge badge-danger">Non réalisé</span>
                  )}
                </td>
                <td>
                  {!ev.realise && (
                    <button 
                      className="btn-success btn-sm"
                      onClick={() => handleMarquerRealise(ev.matiere, ev.type, ev.semaine)}
                    >
                      Marquer réalisé
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan="5" className="empty-msg">Veuillez sélectionner une filière et une promotion pour voir les évaluations.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
