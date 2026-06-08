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
        <button className="icon-button">
          <Bell size={20} />
          <span className="notification-badge"></span>
        </button>
        <div className="user-profile">
          <div className="avatar">A</div>
          <div className="user-info">
            <span className="user-name">Admin</span>
            <span className="user-role">Direction</span>
          </div>
        </div>
      </div>
    </header>
  );
}
