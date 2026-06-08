import {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarDays,
  Settings as SettingsIcon,
  LogOut
} from 'lucide-react';
import './Sidebar.css';

const navItems = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'students', label: 'Étudiants', icon: Users },
  { id: 'courses', label: 'Cours', icon: BookOpen },
  { id: 'schedule', label: 'Emploi du temps', icon: CalendarDays },
];

export default function Sidebar({ currentView, setCurrentView }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo-container">
          <div className="logo-icon">E</div>
          <h1 className="logo-text">ESFPP Board</h1>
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
              <Icon className="nav-icon" size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button
          className={`nav-item ${currentView === 'settings' ? 'active' : ''}`}
          onClick={() => setCurrentView('settings')}
        >
          <SettingsIcon className="nav-icon" size={20} />
          <span>Paramètres</span>
        </button>
        <button className="nav-item logout">
          <LogOut className="nav-icon" size={20} />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
