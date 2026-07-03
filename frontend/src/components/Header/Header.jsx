import { Bell } from 'lucide-react';
import { useAlerts } from '../../context/AlertsContext';
import './Header.css';

export default function Header({ title }) {
  const { alertCount, alertsOpen, setAlertsOpen } = useAlerts();

  return (
    <header className="header">
      <div className="header-title">
        <h2>{title}</h2>
      </div>
      <div className="header-actions">
        <div className="academic-year-badge">
          Année 2025-2026
        </div>
        <button
          className={`icon-button ${alertsOpen ? 'icon-button--active' : ''}`}
          title={alertCount > 0 ? `${alertCount} notification(s) — cliquer pour ${alertsOpen ? 'fermer' : 'ouvrir'}` : 'Aucune notification'}
          onClick={() => setAlertsOpen(!alertsOpen)}
        >
          <Bell size={20} />
          {alertCount > 0 && (
            <span className="notification-badge notification-badge--count">
              {alertCount > 99 ? '99+' : alertCount}
            </span>
          )}
        </button>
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
