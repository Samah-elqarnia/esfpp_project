import React, { useMemo, useRef, useState } from 'react';
import DashboardFilters from '../Dashboard/DashboardFilters';
import PlanningView from '../Dashboard/PlanningView';
import { planningMatières, vacances, filieres } from '../../data/mockData';
import exportToPDF from '../../utils/exportToPDF';
import './Rapports.css';

export default function Rapports() {
  const [tab, setTab] = useState('logigramme');

  const [selectedFiliere, setSelectedFiliere] = useState('');
  const [selectedPromotion, setSelectedPromotion] = useState('');
  const [selectedSemestre, setSelectedSemestre] = useState('');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState('');

  const [planningData, setPlanningData] = useState(null);

  const availablePromotions = useMemo(() => {
    if (!selectedFiliere) return [];
    return filieres.find((f) => f.id === selectedFiliere)?.promotions || [];
  }, [selectedFiliere]);

  const availableTeachers = useMemo(() => {
    const set = new Set();
    Object.values(planningMatières).flat().forEach((m) => set.add(m.formateur));
    return Array.from(set).sort();
  }, []);

  const handleShow = () => {
    if (selectedFiliere && selectedPromotion && selectedSemestre) {
      const key = `${selectedFiliere}_${selectedPromotion}_${selectedSemestre}`;
      setPlanningData({ key, matieres: planningMatières[key] || [], vacances: vacances[key] || [] });
    }
  };

  const filteredMatieres = useMemo(() => {
    if (!planningData) return [];
    return planningData.matieres.filter((matiere) => !selectedTeacher || matiere.formateur === selectedTeacher);
  }, [planningData, selectedTeacher]);

  const planningRef = useRef();

  const handleExport = async () => {
    if (!planningRef.current) return;
    const filiereName = filieres.find((f) => f.id === selectedFiliere)?.nom || '';
    const filename = `rapport_${tab}_${filiereName}_${new Date().toISOString().slice(0,10)}.pdf`;
    await exportToPDF(planningRef.current, filename, {
      filiere: filiereName,
      semestre: selectedSemestre,
      annee: selectedAcademicYear,
      enseignant: selectedTeacher
    });
  };

  return (
    <div className="rapports-page">
      <div className="rapports-header">
        <div className="tabs">
          <button className={`tab ${tab === 'logigramme' ? 'active' : ''}`} onClick={() => setTab('logigramme')}>Logigramme</button>
          <button className={`tab ${tab === 'avancement' ? 'active' : ''}`} onClick={() => setTab('avancement')}>Avancement</button>
        </div>
        <div className="actions">
          <button className="btn-secondary" onClick={handleExport}>Exporter en PDF</button>
        </div>
      </div>

      <DashboardFilters
        selectedFiliere={selectedFiliere}
        setSelectedFiliere={setSelectedFiliere}
        selectedPromotion={selectedPromotion}
        setSelectedPromotion={setSelectedPromotion}
        availablePromotions={availablePromotions}
        selectedSemestre={selectedSemestre}
        setSelectedSemestre={setSelectedSemestre}
        selectedAcademicYear={selectedAcademicYear}
        setSelectedAcademicYear={setSelectedAcademicYear}
        selectedTeacher={selectedTeacher}
        setSelectedTeacher={setSelectedTeacher}
        availableTeachers={availableTeachers}
        onShow={handleShow}
      />

      <div ref={planningRef} className="report-preview">
        {tab === 'logigramme' && (
          // Reuse existing planning view for the visual logigramme preview
          <PlanningView planningData={planningData} filteredMatieres={filteredMatieres} isRealise={() => false} toggleRealise={() => {}} alerts={[]} closeAlert={() => {}} />
        )}

        {tab === 'avancement' && (
          // Reuse same planning view which includes progress bars
          <PlanningView planningData={planningData} filteredMatieres={filteredMatieres} isRealise={() => false} toggleRealise={() => {}} alerts={[]} closeAlert={() => {}} />
        )}
      </div>
    </div>
  );
}
