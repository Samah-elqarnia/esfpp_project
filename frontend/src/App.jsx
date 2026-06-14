import { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import Dashboard from './components/Dashboard/Dashboard';
import Courses from './components/Courses/Courses';
import Schedule from './components/Schedule/Schedule';
import Referentiel from './components/Referentiel/Referentiel';
import Rapports from './components/Rapports/Rapports';

const viewTitles = {
  dashboard: 'Tableau de bord',
  courses: 'Cours',
  schedule: 'Emploi du temps',
  referentiel: 'Référentiel',
  rapports: 'Rapports'
};

function App() {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'courses':
        return <Courses />;
      case 'schedule':
        return <Schedule />;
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
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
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
