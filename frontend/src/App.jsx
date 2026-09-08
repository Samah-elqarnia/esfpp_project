import { useEffect, useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import Dashboard from './components/Dashboard/Dashboard';
import Referentiel from './components/Referentiel/Referentiel';
import Users from './components/Users/Users';
import Login from './components/Login/Login';
import PrivateRoute from './components/PrivateRoute';
import { useAuth } from './context/AuthContext';
import { AlertsProvider } from './context/AlertsContext';
import { AcademicYearProvider } from './context/AcademicYearContext';
import NotificationCenter from './components/ui/NotificationCenter';
import ChatWidget from './components/Chat/ChatWidget';

const viewTitles = {
  dashboard: 'Tableau de bord',
  users: 'Gestion des utilisateurs',
  referentiel: 'Référentiel',
  login: 'Connexion',
};

const validViews = ['dashboard', 'users', 'referentiel', 'login'];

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

    const initialView = resolveView(window.location.pathname);
    setCurrentView(initialView);

    const handlePopState = () => {
      setCurrentView(resolveView(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const { user, allowedViews, logout } = useAuth();

  const navigate = (view) => {
    const resolvedView = validViews.includes(view) ? view : user ? 'dashboard' : 'login';
    let nextView = resolvedView;

    if (!user && nextView !== 'login') {
      nextView = 'login';
    }

    setCurrentView(nextView);
    const path = nextView === 'dashboard' ? '/' : `/${nextView}`;
    window.history.pushState(null, '', path);
  };

  const renderView = () => {
    if (!user) {
      return <Login onNavigate={navigate} />;
    }

    const viewContent = (() => {
      switch (currentView) {
        case 'dashboard':
          return <Dashboard />;
        case 'users':
          return <Users />;
        case 'referentiel':
          return <Referentiel />;
        default:
          return <Dashboard />;
      }
    })();

    return <PrivateRoute>{viewContent}</PrivateRoute>;
  };

  useEffect(() => {
    if (!user && currentView !== 'login') {
      navigate('login');
    }
    if (user && currentView === 'login') {
      navigate('dashboard');
    }
  }, [user, currentView]);

  return (
    <AlertsProvider>
      <AcademicYearProvider>
        <div className="app-container">
          <NotificationCenter />
          {user && (
            <Sidebar
              currentView={currentView}
              setCurrentView={navigate}
              allowedViews={allowedViews}
              onLogout={logout}
              user={user}
            />
          )}

          <div className="main-wrapper">
            {user && <Header title={viewTitles[currentView]} />}
            <main className="main-content">
              {renderView()}
            </main>
          </div>

          {user && <ChatWidget />}
        </div>
      </AcademicYearProvider>
    </AlertsProvider>
  );
}

export default App;
