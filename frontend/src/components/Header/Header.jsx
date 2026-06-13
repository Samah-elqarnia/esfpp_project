import { Bell, Search } from 'lucide-react';
import './Header.css';

export default function Header({ title }) {
  return (
    <header className="header">
      <div className="header-title">
        <h2>{title}</h2>
      </div>
      <div className="header-actions">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input type="text" placeholder="Rechercher..." />
        </div>
        <div className="academic-year-badge">
          Année 2025-2026
        </div>
        <button className="icon-button">
          <Bell size={20} />
          <span className="notification-badge"></span>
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
