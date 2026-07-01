import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  anneesAcademiques as fallbackAnneesAcademiques,
  semestres,
} from "../../data/mockData";
import exportToPDF from "../../utils/exportToPDF";
import { getWeekMondays } from "../../utils/weekUtils";
import DashboardFilters from "./DashboardFilters";
import "./Dashboard.css";
import {
  getClasses,
  getDashboardAlertesControles,
  getDashboardAlertesExamens,
  getDashboardMatieresData,
  getFilieres,
  getProfesseurs,
} from "../../api/dashboardApi";

function getAcademicYearId() {
  const now = new Date();
  const isAfterSecondWeekOfSeptember =
    now.getMonth() > 8 || (now.getMonth() === 8 && now.getDate() >= 8);
  const year = isAfterSecondWeekOfSeptember
    ? now.getFullYear()
    : now.getFullYear() - 1;
  return `${year}-${year + 1}`;
}

function getAcademicYearLabel(id) {
  return (
    fallbackAnneesAcademiques.find(
      (year, index) => String(index + 1) === String(id) || year.id === id,
    )?.libelle || id
  );
}

function getSemestreLabel(id) {
  if (!id) return "Aucune période sélectionnée";
  if (id === "A") return "Année universitaire complète";
  return semestres.find((item) => item.id === id)?.nom || id;
}

function getBackendSemestreId(selectedSemestre) {
  if (selectedSemestre === "S1") return 1;
  if (selectedSemestre === "S2") return 2;
  return null;
}

function getBackendAcademicYearId(selectedAcademicYear) {
  if (
    selectedAcademicYear === null ||
    selectedAcademicYear === undefined ||
    selectedAcademicYear === ""
  )
    return null;
  const numericValue = Number(selectedAcademicYear);
  return Number.isNaN(numericValue) ? null : numericValue;
}

function getWeekIndex(dateString, academicYearStart) {
  if (!dateString || !academicYearStart) return null;
  const date = new Date(dateString);
  const start = new Date(academicYearStart);
  const diffDays = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const weekIndex = Math.floor(diffDays / 7) + 1;
  return weekIndex > 0 ? weekIndex : null;
}

function getValueLabel(value, fallback = "") {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
}

function buildPlanningRow(matiere, selectedAcademicYear, academicYears) {
  const yearItem =
    academicYears.find(
      (year) => String(year.id) === String(selectedAcademicYear),
    ) || academicYears[0];
  const yearStart = yearItem?.dateDebut;
  const cours = {};
  const controles = [];
  const examens = [];
  const vacances = [];

  (matiere.planifications || []).forEach((planification) => {
    const semaine = getWeekIndex(planification.date, yearStart);
    if (!semaine || semaine > 17) return;

    const type = String(planification.typeSemaine || "").toUpperCase();
    if (type === "COURS") {
      cours[semaine] = planification.nbHeures || 0;
    } else if (type === "CONTROLE") {
      controles.push({ semaine, realise: false });
    } else if (type === "EXAMEN") {
      examens.push({ semaine, realise: false });
    } else if (type === "VACANCE") {
      vacances.push(semaine);
    }
  });

  return {
    id: matiere.id,
    nom: matiere.nomMatiere,
    formateur: matiere.professeur,
    vhg: matiere.vhg,
    progress: matiere.pourcentageRealise ?? 0,
    statutExamen: matiere.statutExamen,
    nombreControlesFaits: matiere.nombreControlesFaits,
    nomClasse: matiere.nomClasse,
    planificationsBrutes: Array.isArray(matiere.planifications) ? matiere.planifications : [],
    planification: {
      cours,
      controles,
      examens,
    },
    vacances,
  };
}

function mapAlertes(alertes, type) {
  return (alertes || []).map((alerte, index) => ({
    id: `${type}-${alerte.matiere || index}`,
    type,
    title: type === "danger" ? "Examen en retard" : "Contrôle manquant",
    message: `${alerte.matiere}: ${alerte.message}`,
  }));
}

export default function Dashboard() {
  const [listesFilieres, setListesFilieres] = useState([]);
  const [listesPromotions, setListesPromotions] = useState([]);
  const [listesProfesseurs, setListesProfesseurs] = useState([]);
  const [listesAnneesAcademiques, setListesAnneesAcademiques] = useState([]);
  const [selectedFiliere, setSelectedFiliere] = useState("");
  const [selectedPromotion, setSelectedPromotion] = useState("");
  const [selectedSemestre, setSelectedSemestre] = useState("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [donneesTableau, setDonneesTableau] = useState([]);
  const [alertesMetier, setAlertesMetier] = useState([]);
  const [dismissedAlerts, setDismissedAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [weekLabels, setWeekLabels] = useState([]);
  const [filtersInitialized, setFiltersInitialized] = useState(false);
  const planningRef = useRef(null);

  const availablePromotions = useMemo(() => {
    if (!selectedFiliere) return listesPromotions;
    return listesPromotions.filter(
      (classe) => String(classe.filiere?.id) === String(selectedFiliere),
    );
  }, [listesPromotions, selectedFiliere]);

  const availableAnneesAcademiques = useMemo(() => {
    if (listesAnneesAcademiques.length > 0) return listesAnneesAcademiques;

    return fallbackAnneesAcademiques.map((year, index) => ({
      id: index + 1,
      libelle: year.libelle,
      dateDebut: year.dateDebut,
      dateFin: year.dateFin,
    }));
  }, [listesAnneesAcademiques]);

  const currentAcademicYear = getAcademicYearLabel(selectedAcademicYear);

  useEffect(() => {
    if (!selectedAcademicYear) {
      const defaultYear = getAcademicYearId();
      const yearItem =
        availableAnneesAcademiques.find(
          (item) => item.libelle === defaultYear,
        ) || availableAnneesAcademiques[0];
      setSelectedAcademicYear(yearItem?.id ?? "");
      return;
    }

    const year = availableAnneesAcademiques.find(
      (item) => String(item.id) === String(selectedAcademicYear),
    );
    if (!year) return;
    setWeekLabels(getWeekMondays(year.dateDebut, 17));
  }, [selectedAcademicYear, availableAnneesAcademiques]);

  useEffect(() => {
    let cancelled = false;

    async function loadReferenceData() {
      try {
        const [filieresData, classesData, professeursData] = await Promise.all([
          getFilieres(),
          getClasses(),
          getProfesseurs(),
        ]);

        if (cancelled) return;

        setListesFilieres(Array.isArray(filieresData) ? filieresData : []);
        setListesPromotions(Array.isArray(classesData) ? classesData : []);
        setListesProfesseurs(
          Array.isArray(professeursData) ? professeursData : [],
        );

        const yearsFromFilieres = Array.isArray(filieresData)
          ? filieresData
              .map((filiere) => filiere?.anneeAcademique)
              .filter(Boolean)
              .filter(
                (annee, index, array) =>
                  array.findIndex(
                    (item) => String(item.id) === String(annee.id),
                  ) === index,
              )
          : [];

        if (yearsFromFilieres.length > 0) {
          setListesAnneesAcademiques(yearsFromFilieres);
          const defaultYear =
            yearsFromFilieres.find(
              (item) => item.libelle === getAcademicYearId(),
            ) || yearsFromFilieres[0];
          if (defaultYear) {
            setSelectedAcademicYear(String(defaultYear.id));
          }
        }

        try {
          const [alertesExamens, alertesControles] = await Promise.all([
            getDashboardAlertesExamens(),
            getDashboardAlertesControles(),
          ]);

          if (!cancelled) {
            setAlertesMetier([
              ...mapAlertes(alertesExamens, "danger"),
              ...mapAlertes(alertesControles, "warning"),
            ]);
          }
        } catch (alertError) {
          if (!cancelled) {
            toast.error("Impossible de charger les notifications");
          }
        }
      } catch (error) {
        if (!cancelled) {
          toast.error("Impossible de charger les filtres");
        }
      }
    }

    loadReferenceData();

    return () => {
      cancelled = true;
    };
  }, []);

  const loadDashboardData = async (nextFilters = {}, options = {}) => {
    const filters = {
      filiereId: nextFilters.filiereId ?? selectedFiliere,
      promotionId: nextFilters.promotionId ?? selectedPromotion,
      semestreId: nextFilters.semestreId ?? selectedSemestre,
      anneeId: nextFilters.anneeId ?? selectedAcademicYear,
      professeurId: nextFilters.professeurId ?? selectedTeacher,
    };

    try {
      setLoading(true);

      const [matieresData, alertesExamens, alertesControles] =
        await Promise.all([
          getDashboardMatieresData({
            filiereId: filters.filiereId || null,
            promotionId: filters.promotionId || null,
            semestreId: getBackendSemestreId(filters.semestreId),
            anneeId: getBackendAcademicYearId(filters.anneeId),
            professeurId: filters.professeurId || null,
          }),
          getDashboardAlertesExamens(),
          getDashboardAlertesControles(),
        ]);

      const transformedMatieres = Array.isArray(matieresData)
        ? matieresData.map((matiere) =>
            buildPlanningRow(
              matiere,
              filters.anneeId || selectedAcademicYear,
              availableAnneesAcademiques,
            ),
          )
        : [];

      setDonneesTableau(transformedMatieres);
      setAlertesMetier([
        ...mapAlertes(alertesExamens, "danger"),
        ...mapAlertes(alertesControles, "warning"),
      ]);
      setDismissedAlerts([]);
      setFiltersInitialized(true);

      if (!options.silent) {
        toast.success("Tableau mis à jour");
      }
    } catch (error) {
      toast.error("Impossible de charger les données");
    } finally {
      setLoading(false);
    }
  };

  const filteredMatieres = useMemo(() => donneesTableau, [donneesTableau]);

  const alerts = useMemo(
    () => alertesMetier.filter((alert) => !dismissedAlerts.includes(alert.id)),
    [alertesMetier, dismissedAlerts],
  );

  const closeAlert = (alertId) => {
    setDismissedAlerts((prev) => [...prev, alertId]);
  };

  const renderMatiereRow = (m, index) => (
    <tr key={m.id}>
      <td>{index + 1}</td>
      <td>{m.nom}</td>
      <td>{m.formateur}</td>
      <td>{m.vhg}h</td>
      <td className="planning-summary-cell">
        {m.planificationsBrutes.length > 0 ? (
          <div className="planning-tags">
            {m.planificationsBrutes.map((planification) => (
              <span
                key={planification.id}
                className={`planning-tag planning-tag-${String(
                  planification.typeSemaine || '',
                ).toLowerCase()}`}
              >
                {planification.typeSemaine}
                {planification.date ? ` • ${planification.date}` : ''}
                {planification.nbHeures ? ` • ${planification.nbHeures}h` : ''}
              </span>
            ))}
          </div>
        ) : (
          <span className="planning-tag planning-tag-empty">Aucune</span>
        )}
      </td>
      {Array.from({ length: 17 }).map((_, i) => {
        const semaine = i + 1;
        const isVacance = m.vacances.includes(semaine);
        if (isVacance) {
          return (
            <td key={semaine} className="cell cell-vac">
              VAC
            </td>
          );
        }

        const coursHours = m.planification.cours[semaine];
        const controle = m.planification.controles.find(
          (c) => c.semaine === semaine,
        );
        const examen = m.planification.examens.find(
          (e) => e.semaine === semaine,
        );

        if (examen) {
          return (
            <td
              key={semaine}
              className={`cell ${m.statutExamen === "Réalisé" ? "cell-exa-realise" : "cell-exa-non-realise"}`}
              title="Examen planifié"
            >
              {m.statutExamen === "Réalisé" ? "EXA ✓" : "EXA"}
            </td>
          );
        }

        if (controle) {
          return (
            <td
              key={semaine}
              className="cell cell-cc"
              title="Contrôle planifié"
            >
              CC
            </td>
          );
        }

        if (coursHours) {
          return (
            <td key={semaine} className="cell cell-cours">
              {coursHours}h
            </td>
          );
        }

        return <td key={semaine} className="cell cell-empty"></td>;
      })}
    </tr>
  );

  const handleFilterChange = (nextState) => {
    if (Object.prototype.hasOwnProperty.call(nextState, "filiereId")) {
      setSelectedFiliere(nextState.filiereId);
    }
    if (Object.prototype.hasOwnProperty.call(nextState, "promotionId")) {
      setSelectedPromotion(nextState.promotionId);
    }
    if (Object.prototype.hasOwnProperty.call(nextState, "semestreId")) {
      setSelectedSemestre(nextState.semestreId);
    }
    if (Object.prototype.hasOwnProperty.call(nextState, "anneeId")) {
      setSelectedAcademicYear(nextState.anneeId);
    }
    if (Object.prototype.hasOwnProperty.call(nextState, "professeurId")) {
      setSelectedTeacher(nextState.professeurId);
    }
  };

  const canShowPlanning = Boolean(
    selectedFiliere &&
    selectedPromotion &&
    selectedSemestre &&
    selectedAcademicYear,
  );

  const handleShowPlanning = () => {
    if (!canShowPlanning) {
      toast.info("Personnalisez les filtres avant d’afficher le planning");
      return;
    }

    loadDashboardData(
      {
        filiereId: selectedFiliere,
        promotionId: selectedPromotion,
        semestreId: selectedSemestre,
        anneeId: selectedAcademicYear,
        professeurId: selectedTeacher,
      },
      { silent: false },
    );
  };

  const handleExportPlanning = async () => {
    if (!planningRef.current || !filteredMatieres.length) return;
    const filiereName =
      listesFilieres.find((f) => String(f.id) === String(selectedFiliere))
        ?.nom || "general";
    const filename = `rapport_dashboard_${filiereName}_${new Date().toISOString().slice(0, 10)}.pdf`;
    await exportToPDF(planningRef.current, filename, {
      filiere: filiereName,
      periode: getSemestreLabel(selectedSemestre),
      annee: currentAcademicYear,
      enseignant: listesProfesseurs.find(
        (prof) => String(prof.id) === String(selectedTeacher),
      )
        ? `${listesProfesseurs.find((prof) => String(prof.id) === String(selectedTeacher))?.nom || ""} ${listesProfesseurs.find((prof) => String(prof.id) === String(selectedTeacher))?.prenom || ""}`.trim()
        : selectedTeacher,
    });
  };

  const renderSummaryValue = (value) => getValueLabel(value, "0");

  return (
    <div className="dashboard-container">
      <DashboardFilters
        selectedFiliere={selectedFiliere}
        setSelectedFiliere={(value) =>
          handleFilterChange({ filiereId: value, promotionId: "" })
        }
        selectedPromotion={selectedPromotion}
        setSelectedPromotion={(value) =>
          handleFilterChange({ promotionId: value })
        }
        availablePromotions={availablePromotions}
        selectedSemestre={selectedSemestre}
        setSelectedSemestre={(value) =>
          handleFilterChange({ semestreId: value })
        }
        selectedAcademicYear={selectedAcademicYear}
        setSelectedAcademicYear={(value) =>
          handleFilterChange({ anneeId: value })
        }
        selectedTeacher={selectedTeacher}
        setSelectedTeacher={(value) =>
          handleFilterChange({ professeurId: value })
        }
        availableTeachers={listesProfesseurs}
        availableFilieres={listesFilieres}
        availableAnneesAcademiques={availableAnneesAcademiques}
        onShow={handleShowPlanning}
        canShow={canShowPlanning}
      />

      <div className="filter-actions">
        <button
          className="btn-danger"
          onClick={handleExportPlanning}
          disabled={!filteredMatieres.length || loading}
        >
          Exporter PDF
        </button>
      </div>

      <div className="dashboard-note">
        <span>Affichage par semaine, semaine de référence : lundi.</span>
        <span>
          Année académique sélectionnée :{" "}
          {currentAcademicYear ||
            "Auto-détectée selon la 2e semaine de septembre"}
          .
        </span>
        <span>Vue : {getSemestreLabel(selectedSemestre)}.</span>
      </div>

      {alerts.length > 0 && (
        <div className="dashboard-alerts">
          {alerts.map((alert) => (
            <div key={alert.id} className={`alert-card alert-${alert.type}`}>
              <div>
                <strong>{alert.title}</strong>
                <p>{alert.message}</p>
              </div>
              <button
                className="alert-close"
                onClick={() => closeAlert(alert.id)}
              >
                Fermer
              </button>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <div className="dashboard-loading">
          Chargement des données du tableau de bord...
        </div>
      )}

      {!loading && !filtersInitialized && (
        <div className="dashboard-empty-state">
          Personnalisez vos filtres pour afficher le planning. Pour l’instant,
          seules les notifications métier sont visibles.
        </div>
      )}

      {!loading && filteredMatieres.length > 0 && (
        <div className="planning-section" ref={planningRef}>
          <div className="planning-legend">
            <span className="legend-item">
              <span className="box box-cours"></span> Cours
            </span>
            <span className="legend-item">
              <span className="box box-cc"></span> Contrôle continu
            </span>
            <span className="legend-item">
              <span className="box box-exa-red"></span> Examen non réalisé
            </span>
            <span className="legend-item">
              <span className="box box-realise"></span> Réalisé
            </span>
            <span className="legend-item">
              <span className="box box-vac"></span> Vacance
            </span>
          </div>

          <div className="grid-container">
            <table className="planning-grid">
              <thead>
                <tr className="month-row">
                  <th colSpan="5">Matière</th>
                  <th colSpan="17">Semaines</th>
                </tr>
                <tr className="week-row">
                  <th>#</th>
                  <th>Nom de la matière</th>
                  <th>Formateur</th>
                  <th>VHG</th>
                  <th>Planification</th>
                  {weekLabels.length > 0
                    ? weekLabels.map((label, index) => (
                        <th key={index}>{label}</th>
                      ))
                    : Array.from({ length: 17 }).map((_, i) => (
                        <th key={i}>S{i + 1}</th>
                      ))}
                </tr>
              </thead>
              <tbody>
                {filteredMatieres.map((m, index) => renderMatiereRow(m, index))}
                {filteredMatieres.length === 0 && (
                  <tr>
                    <td
                      colSpan={22}
                      style={{
                        textAlign: "center",
                        padding: "2rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      Aucune matière ne correspond à cette sélection.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="planning-summary">
            <span>Vacances: 0 semaine</span>
            <span>
              {renderSummaryValue(filteredMatieres.length)} matière(s)
              affichée(s)
            </span>
          </div>
        </div>
      )}

      {!loading && filtersInitialized && filteredMatieres.length === 0 && (
        <div className="dashboard-empty-state">
          Aucune donnée n&apos;est disponible pour cette sélection.
        </div>
      )}
    </div>
  );
}
