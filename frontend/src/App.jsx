import { useEffect, useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import Dashboard from './components/Dashboard/Dashboard';
import Referentiel from './components/Referentiel/Referentiel';
import Users from './components/Users/Users';
import Rapports from './components/Rapports/Rapports';

const viewTitles = {
  dashboard: 'Tableau de bord',
  users: 'Gestion des utilisateurs',
  referentiel: 'Référentiel',
  rapports: 'Rapports',
};

const validViews = ['dashboard', 'users', 'referentiel', 'rapports'];

function App() {
  const [currentView, setCurrentView] = useState('dashboard');

  useEffect(() => {
    const normalizeView = (pathname) => {
      const trimmed = pathname.replace(/^\//, '');
      return trimmed === '' ? 'dashboard' : trimmed;
    };

    const resolveView = (pathname) => {
      const view = normalizeView(pathname);
      return validViews.includes(view) ? view : 'dashboard';
    };

    setCurrentView(resolveView(window.location.pathname));

    const handlePopState = () => {
      setCurrentView(resolveView(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (view) => {
    if (!validViews.includes(view)) {
      view = 'dashboard';
    }
    setCurrentView(view);
    const path = view === 'dashboard' ? '/' : `/${view}`;
    window.history.pushState(null, '', path);
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'users':
        return <Users />;
      case 'referentiel':
        return <Referentiel />;
      case 'rapports':
        return <Rapports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar currentView={currentView} setCurrentView={navigate} />
      <div className="main-wrapper">
        <Header title={viewTitles[currentView]} />
        <main className="main-content">
          {renderView()}
        </main>
      </div>
    </div>
  );
}

export default App;
