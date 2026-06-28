import {
  LayoutDashboard,
  Users,
  Settings as SettingsIcon,
  LogOut
} from 'lucide-react';
import './Sidebar.css';

export default function Sidebar({ currentView, setCurrentView, allowedViews, onLogout, user }) {
  const navItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'users', label: 'Utilisateurs', icon: Users },
    { id: 'referentiel', label: 'Référentiel', icon: SettingsIcon },
  ].filter((item) => allowedViews.includes(item.id));

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo-container">
          <div className="logo-icon">E</div>
          <div>
            <h1 className="logo-text">ESFPP Board</h1>
            <span className="sidebar-role">{user?.role}</span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setCurrentView(item.id)}
            >
              <div className="nav-item-content">
                <Icon className="nav-icon" size={20} />
                <span>{item.label}</span>
              </div>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="nav-item logout" onClick={onLogout}>
          <div className="nav-item-content">
            <LogOut className="nav-icon" size={20} />
            <span>Déconnexion</span>
          </div>
        </button>
      </div>
    </aside>
  );
}
