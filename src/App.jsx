import { useState } from 'react';
import './App.css';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import Dashboard from './components/Dashboard/Dashboard';
import Students from './components/Students/Students';
import Courses from './components/Courses/Courses';
import Schedule from './components/Schedule/Schedule';
import Settings from './components/Settings/Settings';

const viewTitles = {
  dashboard: 'Tableau de bord',
  students: 'Étudiants',
  courses: 'Cours',
  schedule: 'Emploi du temps',
  settings: 'Paramètres'
};

function App() {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'students':
        return <Students />;
      case 'courses':
        return <Courses />;
      case 'schedule':
        return <Schedule />;
      case 'settings':
        return <Settings />;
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
