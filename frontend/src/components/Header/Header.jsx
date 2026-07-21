import './Header.css';
import { useAcademicYear } from '../../context/AcademicYearContext';

export default function Header({ title }) {
  const { listesAnneesAcademiques, selectedAcademicYear, setSelectedAcademicYear, anneesLoaded } = useAcademicYear();

  return (
    <header className="header">
      <div className="header-title">
        <h2>{title}</h2>
      </div>
      <div className="header-actions">
        {anneesLoaded && (
          <div className="academic-year-selector">
            <select
              value={selectedAcademicYear}
              onChange={(e) => setSelectedAcademicYear(e.target.value)}
              className="academic-year-select"
            >
              {listesAnneesAcademiques.map((annee) => (
                <option key={annee.id} value={annee.id}>
                  {annee.libelle}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="user-profile">
          <div className="avatar">
            <img src="https://ui-avatars.com/api/?name=Directeur&background=1a6fb4&color=fff" alt="Avatar" />
          </div>
          <div className="user-info">
            <span className="user-name">Directeur</span>
            <span className="user-role">Direction</span>
          </div>
        </div>
      </div>
    </header>
  );
}
