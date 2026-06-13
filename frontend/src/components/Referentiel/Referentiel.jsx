import { useState } from 'react';
import { filieres, formateurs, anneesAcademiques } from '../../data/mockData';
import './Referentiel.css';

export default function Referentiel() {
  const [activeTab, setActiveTab] = useState('filieres');

  return (
    <div className="referentiel-container">
      <div className="tabs-header">
        <button 
          className={`tab-btn ${activeTab === 'filieres' ? 'active' : ''}`}
          onClick={() => setActiveTab('filieres')}
        >
          Filières
        </button>
        <button 
          className={`tab-btn ${activeTab === 'formateurs' ? 'active' : ''}`}
          onClick={() => setActiveTab('formateurs')}
        >
          Formateurs
        </button>
        <button 
          className={`tab-btn ${activeTab === 'annees' ? 'active' : ''}`}
          onClick={() => setActiveTab('annees')}
        >
          Années académiques
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'filieres' && <FilieresTab />}
        {activeTab === 'formateurs' && <FormateursTab />}
        {activeTab === 'annees' && <AnneesTab />}
      </div>
    </div>
  );
}

function FilieresTab() {
  return (
    <div className="tab-pane">
      <div className="tab-actions">
        <button className="btn-primary">Ajouter filière</button>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Niveau</th>
            <th>Promotions/Classes</th>
            <th>Nb matières</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filieres.map(f => (
            <tr key={f.id}>
              <td>{f.nom}</td>
              <td>{f.niveau}</td>
              <td>{f.promotions.join(', ')}</td>
              <td>-</td>
              <td>
                <div className="action-buttons">
                  <button className="btn-outline btn-sm">Modifier</button>
                  <button className="btn-danger btn-sm">Supprimer</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FormateursTab() {
  const getWorkloadColor = (heures) => {
    if (heures > 350) return 'workload-red';
    if (heures > 200) return 'workload-amber';
    return 'workload-green';
  };

  return (
    <div className="tab-pane">
      <div className="tab-actions">
        <button className="btn-primary">Ajouter formateur</button>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Nom complet</th>
            <th>Statut</th>
            <th>Heures affectées</th>
            <th>Filières enseignées</th>
            <th>Charge (Workload)</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {formateurs.map(f => (
            <tr key={f.id}>
              <td>{f.nom}</td>
              <td>{f.statut}</td>
              <td>{f.heuresAffectees}h</td>
              <td>{f.filieres.join(', ')}</td>
              <td>
                <div className="workload-bar-container">
                  <div 
                    className={`workload-bar ${getWorkloadColor(f.heuresAffectees)}`}
                    style={{ width: `${Math.min(100, (f.heuresAffectees / f.chargeMax) * 100)}%` }}
                  ></div>
                </div>
              </td>
              <td>
                <div className="action-buttons">
                  <button className="btn-outline btn-sm">Modifier</button>
                  <button className="btn-danger btn-sm">Supprimer</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AnneesTab() {
  return (
    <div className="tab-pane">
      <div className="tab-actions">
        <button className="btn-primary">Ajouter année</button>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Libellé</th>
            <th>Date début</th>
            <th>Date fin</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {anneesAcademiques.map(a => (
            <tr key={a.id}>
              <td>{a.libelle}</td>
              <td>{a.dateDebut}</td>
              <td>{a.dateFin}</td>
              <td>
                <span className={`badge ${a.statut === 'Active' ? 'badge-success' : 'badge-warning'}`}>
                  {a.statut}
                </span>
              </td>
              <td>
                <div className="action-buttons">
                  <button className="btn-outline btn-sm">Modifier</button>
                  {a.statut !== 'Active' && (
                    <button className="btn-success btn-sm">Définir comme active</button>
                  )}
                  <button className="btn-danger btn-sm">Supprimer</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
