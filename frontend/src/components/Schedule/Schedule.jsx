import { formateurs } from '../../data/mockData';
import './Schedule.css';

export default function Schedule() {
  const unassigned = [
    { id: 'u1', nom: 'Soins palliatifs', vhg: 20, filiere: 'Infirmier Polyvalent' }
  ];

  const sortedFormateurs = [...formateurs].sort((a, b) => 
    (a.chargeMax - a.heuresAffectees) - (b.chargeMax - b.heuresAffectees)
  ).reverse();

  return (
    <div className="schedule-container">
      <div className="unassigned-section">
        <h3>Matières non affectées</h3>
        <div className="unassigned-list">
          {unassigned.map(m => (
            <div key={m.id} className="unassigned-card">
              <h4>{m.nom}</h4>
              <p>{m.filiere} • {m.vhg}h</p>
              <button className="btn-outline btn-sm mt-2">Affecter</button>
            </div>
          ))}
        </div>
      </div>

      <div className="formateurs-section">
        <h3>Disponibilité des formateurs</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Formateur</th>
              <th>Statut</th>
              <th>Heures affectées</th>
              <th>Heures restantes</th>
              <th>Suggéré pour affectation</th>
            </tr>
          </thead>
          <tbody>
            {sortedFormateurs.map((f, i) => {
              const remaining = f.chargeMax - f.heuresAffectees;
              const isSuggested = i === 0;
              return (
                <tr key={f.id}>
                  <td>{f.nom}</td>
                  <td>{f.statut}</td>
                  <td>{f.heuresAffectees}h / {f.chargeMax}h</td>
                  <td className={remaining > 100 ? 'text-success' : 'text-warning'}>
                    {remaining}h
                  </td>
                  <td>
                    {isSuggested && <span className="badge badge-success">Suggéré</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
