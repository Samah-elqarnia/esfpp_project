import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { getTeacherLogigrams, getProfesseurs, getDashboardMatieresData, getFilieres, getClasses, updatePlanificationRealise } from "../../api/dashboardApi";
import { getWeekMondays } from "../../utils/weekUtils";
import exportToPDF, { exportToPDFBlob, exportMultiPagePDF, exportMultiPagePDFBlob } from "../../utils/exportToPDF";
import JSZip from "jszip";
import { saveAs } from "file-saver";

// ── Helpers (reused from Dashboard) ──────────────────────────────────────────

const TODAY = new Date();
TODAY.setHours(0, 0, 0, 0);

function isPastDate(dateString) {
  if (!dateString) return false;
  const d = new Date(dateString);
  d.setHours(0, 0, 0, 0);
  return d < TODAY;
}

function getWeekIndex(dateString, academicYearStart) {
  if (!dateString || !academicYearStart) return null;
  const date = new Date(dateString);
  const start = new Date(academicYearStart);
  const diffDays = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const weekIndex = Math.floor(diffDays / 7) + 1;
  return weekIndex >= 1 ? weekIndex : null;
}

function buildWeekData(matiere, yearStart) {
  const weekData = {};
  (matiere.planifications || []).forEach((planif) => {
    const semaine = getWeekIndex(planif.date, yearStart);
    if (!semaine) return;
    const type = String(planif.typeSemaine || "").toUpperCase();
    weekData[semaine] = {
      type,
      nbHeures: planif.nbHeures,
      date: planif.date,
      planifId: planif.id,
      seanceRealise: planif.seanceRealise ?? false,
    };
  });
  return weekData;
}

function isRealise(data, realiseOverrides) {
  if (!data) return false;
  const { planifId, seanceRealise, type, date } = data;
  if (planifId !== undefined && realiseOverrides[planifId] !== undefined) {
    return realiseOverrides[planifId];
  }
  if (type === "COURS" && isPastDate(date)) return true;
  return seanceRealise;
}

// Cell rendering helper
function getCellContent(data, globalType, realiseOverrides) {
  if (globalType === "VACANCE" || (data && data.type === "VACANCE")) {
    return { className: "cell cell-vac-col", text: "VAC" };
  }
  if (!data || data.type === "NON_DEFINI" || !data.type) {
    return {
      className: `cell ${globalType === "EXAMEN" ? "cell-examen-col" : "cell-empty"}`,
      text: "",
    };
  }

  const realise = isRealise(data, realiseOverrides);

  if (data.type === "CONTROLE") {
    return {
      className: `cell cell-clickable ${realise ? "cell-cc-realise" : "cell-cc"}`,
      text: realise ? "CC ✓" : "CC",
      planifId: data.planifId,
      realise,
      clickable: true,
    };
  }
  if (data.type === "EXAMEN") {
    return {
      className: `cell cell-clickable ${realise ? "cell-exa-realise" : "cell-exa-non-realise"}`,
      text: realise ? "EXA ✓" : "EXA",
      planifId: data.planifId,
      realise,
      clickable: true,
    };
  }
  if (data.type === "COURS") {
    return { className: "cell cell-cours", text: data.nbHeures ? `${data.nbHeures}h` : "" };
  }
  return { className: "cell cell-empty", text: "" };
}

/**
 * Group flat matières array (from getDashboardMatieresData) into filière sections.
 * Uses a classToFiliere lookup (className → { filiereId, filiereName }) built from
 * the classes API to map each matière to its filière via its nomClasse field.
 */
function groupMatieresByFiliere(matieres, classToFiliere = {}) {
  const map = new Map();
  matieres.forEach((m) => {
    // Try direct filière fields first, then fall back to class lookup
    const classInfo = classToFiliere[m.nomClasse] || null;
    const fId = m.filiereId || m.filiere?.id || classInfo?.filiereId || "unknown";
    const fName = m.nomFiliere || m.filiereName || m.filiere?.nom || classInfo?.filiereName || "Filière inconnue";
    if (!map.has(fId)) {
      map.set(fId, { filiereId: fId, nomFiliere: fName, matieres: [] });
    }
    map.get(fId).matieres.push(m);
  });
  return Array.from(map.values());
}

// ── Component ────────────────────────────────────────────────────────────────

export default function TeacherLogigrams({
  selectedAcademicYear,
  availableAnneesAcademiques,
  onClose,
  // ── Inline mode props ──
  inline = false,
  selectedProfId: controlledProfId,
  onProfChange,
  // ── Scroll-to support ──
  scrollToFiliereId,
}) {
  const [professeurs, setProfesseurs] = useState([]);
  const [internalProfId, setInternalProfId] = useState("");
  const [logigramData, setLogigramData] = useState(null);
  const [allFilieresData, setAllFilieresData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState({ current: 0, total: 0 });
  const allTablesRef = useRef(null);
  const tableRefs = useRef({});
  const filiereSectionRefs = useRef({});
  const classTableRefs = useRef({});

  // Controlled vs uncontrolled teacher selection
  const isControlled = controlledProfId !== undefined;
  const selectedProfId = isControlled ? controlledProfId : internalProfId;
  const setSelectedProfId = isControlled
    ? (val) => onProfChange && onProfChange(val)
    : setInternalProfId;

  const [realiseOverrides, setRealiseOverrides] = useState({});

  useEffect(() => {
    setRealiseOverrides({});
  }, [selectedAcademicYear, selectedProfId]);


  // Load all professors
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getProfesseurs();
        if (!cancelled) setProfesseurs(Array.isArray(data) ? data : []);
      } catch {
        toast.error("Impossible de charger la liste des professeurs");
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // Compute week labels from academic year
  const weekLabels = useMemo(() => {
    const year = availableAnneesAcademiques.find(
      (item) => String(item.id) === String(selectedAcademicYear),
    );
    if (!year) return [];
    return getWeekMondays(year.dateDebut, 52);
  }, [selectedAcademicYear, availableAnneesAcademiques]);

  const yearStart = useMemo(() => {
    const year = availableAnneesAcademiques.find(
      (item) => String(item.id) === String(selectedAcademicYear),
    );
    return year?.dateDebut || null;
  }, [selectedAcademicYear, availableAnneesAcademiques]);

  const totalWeeks = weekLabels.length || 52;

  // ── Load data based on teacher selection ──────────────────────────────────

  // When a teacher IS selected → use getTeacherLogigrams
  const loadLogigrams = useCallback(async () => {
    if (!selectedProfId) {
      setLogigramData(null);
      return;
    }
    try {
      setLoading(true);
      const data = await getTeacherLogigrams({
        professeurId: selectedProfId,
        anneeId: selectedAcademicYear || null,
      });
      setLogigramData(data);
    } catch {
      toast.error("Impossible de charger les logigrammes");
    } finally {
      setLoading(false);
    }
  }, [selectedProfId, selectedAcademicYear]);

  // When NO teacher selected (inline mode) → load all filières data
  const loadAllFilieres = useCallback(async () => {
    if (selectedProfId || !inline) {
      setAllFilieresData(null);
      return;
    }
    if (!selectedAcademicYear) return;
    try {
      setLoading(true);
      const numericYear = Number(selectedAcademicYear);
      const anneeId = Number.isNaN(numericYear) ? null : numericYear;

      // Step 1: Load filières list
      const filieresData = await getFilieres();
      const filieres = Array.isArray(filieresData) ? filieresData : [];

      if (filieres.length === 0) {
        setAllFilieresData([]);
        return;
      }

      // Step 2: For each filière, load its matières (parallel requests)
      const filiereResults = await Promise.all(
        filieres.map(async (filiere) => {
          try {
            const matieresData = await getDashboardMatieresData({
              filiereId: filiere.id,
              anneeId,
            });
            return {
              filiereId: filiere.id,
              nomFiliere: filiere.nom,
              matieres: Array.isArray(matieresData) ? matieresData : [],
            };
          } catch {
            return {
              filiereId: filiere.id,
              nomFiliere: filiere.nom,
              matieres: [],
            };
          }
        })
      );

      // Filter out filières with no matières
      const grouped = filiereResults.filter((f) => f.matieres.length > 0);
      setAllFilieresData(grouped);
    } catch {
      toast.error("Impossible de charger les données des filières");
    } finally {
      setLoading(false);
    }
  }, [selectedProfId, selectedAcademicYear, inline]);

  const handleToggleRealise = useCallback(async (planifId, currentRealise) => {
    const newValue = !currentRealise;
    setRealiseOverrides((prev) => ({ ...prev, [planifId]: newValue }));
    try {
      await updatePlanificationRealise(planifId, newValue);
      if (selectedProfId) {
        await loadLogigrams();
      } else if (inline) {
        await loadAllFilieres();
      }
    } catch {
      setRealiseOverrides((prev) => ({ ...prev, [planifId]: currentRealise }));
      toast.error("Impossible de mettre à jour le statut");
    }
  }, [selectedProfId, inline, loadLogigrams, loadAllFilieres]);

  useEffect(() => {
    if (selectedProfId) {
      loadLogigrams();
    } else if (inline) {
      loadAllFilieres();
    }
  }, [selectedProfId, inline, loadLogigrams, loadAllFilieres]);

  // ── Scroll to filière when scrollToFiliereId changes ──────────────────────
  useEffect(() => {
    if (scrollToFiliereId && filiereSectionRefs.current[scrollToFiliereId]) {
      filiereSectionRefs.current[scrollToFiliereId].scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [scrollToFiliereId]);

  // ── Determine which filières data to display ──────────────────────────────

  const displayFilieres = useMemo(() => {
    if (selectedProfId && logigramData?.filieres?.length > 0) {
      return logigramData.filieres;
    }
    if (!selectedProfId && allFilieresData?.length > 0) {
      return allFilieresData;
    }
    return [];
  }, [selectedProfId, logigramData, allFilieresData]);

  // Collect class table sections for a given filière
  const getClassSections = (filiereId, filiereMatieres) => {
    const classeMap = new Map();
    const classeGroups = [];
    filiereMatieres.forEach((m) => {
      const cn = m.nomClasse || "Non définie";
      if (!classeMap.has(cn)) {
        classeMap.set(cn, true);
        classeGroups.push(cn);
      }
    });
    return classeGroups
      .map((cn) => ({
        element: classTableRefs.current[`${filiereId}__${cn}`],
        label: cn,
      }))
      .filter((s) => s.element);
  };

  // ── Export handlers ──────────────────────────────────────────────────────

  const getExportTeacherName = () => {
    if (selectedProfId && logigramData?.nomProfesseur) {
      return logigramData.nomProfesseur;
    }
    return "toutes_filieres";
  };

  const handleExportSingle = async (filiereId, filiereName) => {
    const filiere = displayFilieres.find((f) => f.filiereId === filiereId);
    if (!filiere) return;
    const sections = getClassSections(filiereId, filiere.matieres);
    if (!sections.length) return;
    const teacherName = getExportTeacherName();
    const filename = `logigram_${teacherName}_${filiereName}_${new Date().toISOString().slice(0, 10)}.pdf`;
    await exportMultiPagePDF(sections, filename, {
      enseignant: selectedProfId ? logigramData?.nomProfesseur : undefined,
      filiere: filiereName,
    });
  };

  const handleExportAll = async () => {
    if (!displayFilieres.length) return;
    setExporting(true);
    setExportProgress({ current: 0, total: displayFilieres.length });
    try {
      const zip = new JSZip();
      const teacherName = getExportTeacherName();
      const dateStr = new Date().toISOString().slice(0, 10);

      for (let i = 0; i < displayFilieres.length; i++) {
        const filiere = displayFilieres[i];
        setExportProgress({ current: i + 1, total: displayFilieres.length });

        const sections = getClassSections(filiere.filiereId, filiere.matieres);
        if (!sections.length) continue;

        const pdfBlob = await exportMultiPagePDFBlob(sections, {
          enseignant: selectedProfId ? logigramData?.nomProfesseur : undefined,
          filiere: filiere.nomFiliere,
        });
        if (!pdfBlob) continue;

        const safeName = filiere.nomFiliere.replace(/[^a-zA-Z0-9àâäéèêëïîôùûüÿçÀÂÄÉÈÊËÏÎÔÙÛÜŸÇ\s_-]/g, "").replace(/\s+/g, "_");
        zip.file(`logigram_${safeName}_${dateStr}.pdf`, pdfBlob);
      }

      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, `logigrams_${teacherName}_${dateStr}.zip`);
      toast.success("Export ZIP terminé !");
    } catch (err) {
      console.error("Export all failed:", err);
      toast.error("Erreur lors de l'export");
    } finally {
      setExporting(false);
      setExportProgress({ current: 0, total: 0 });
    }
  };

  // ── Compute global week types per filière ──
  const computeGlobalWeekTypes = (matieres) => {
    const types = {};
    matieres.forEach((matiere) => {
      const weekData = buildWeekData(matiere, yearStart);
      Object.entries(weekData).forEach(([week, data]) => {
        const wIndex = Number(week);
        if (data.type === "VACANCE" && !types[wIndex]) {
          types[wIndex] = "VACANCE";
        } else if (data.type === "EXAMEN" && !types[wIndex]) {
          types[wIndex] = "EXAMEN";
        }
      });
    });
    return types;
  };

  // ── Render filière tables ─────────────────────────────────────────────────

  const renderFiliereSection = (filiere) => {
    const globalWeekTypes = computeGlobalWeekTypes(filiere.matieres);

    // ── Compute S1/S2 boundary from EXAMEN weeks in first half ──
    const nominalHalf = Math.ceil(totalWeeks / 2);
    let lastExamWeek = 0;
    filiere.matieres.forEach((matiere) => {
      const wd = buildWeekData(matiere, yearStart);
      Object.entries(wd).forEach(([week, data]) => {
        const wIdx = Number(week);
        if (data.type === "EXAMEN" && wIdx <= nominalHalf) {
          lastExamWeek = Math.max(lastExamWeek, wIdx);
        }
      });
    });
    const s1BoundaryWeek = lastExamWeek > 0 ? lastExamWeek : nominalHalf;
    const s1WeekCount = s1BoundaryWeek;
    const s2WeekCount = totalWeeks - s1BoundaryWeek;

    return (
      <div
        key={filiere.filiereId}
        className="teacher-filiere-section"
        ref={(el) => {
          tableRefs.current[filiere.filiereId] = el;
          filiereSectionRefs.current[filiere.filiereId] = el;
        }}
      >
        <div className="teacher-filiere-header">
          <h3 className="teacher-filiere-name">
            📁 {filiere.nomFiliere}
            <span className="teacher-filiere-count">
              ({filiere.matieres.length} matière{filiere.matieres.length > 1 ? "s" : ""})
            </span>
          </h3>
          <button
            className="btn-export-single no-print"
            onClick={() => handleExportSingle(filiere.filiereId, filiere.nomFiliere)}
          >
            📄 Exporter PDF
          </button>
        </div>

        {/* Legend */}
        <div className="planning-legend" style={{ marginBottom: "0.5rem" }}>
          <span className="legend-item"><span className="box box-cours" /> Cours</span>
          <span className="legend-item"><span className="box box-cc" /> Contrôle</span>
          <span className="legend-item"><span className="box box-exa-red" /> Examen non réalisé</span>
          <span className="legend-item"><span className="box box-realise" /> Réalisé</span>
          <span className="legend-item"><span className="box box-vac" /> Vacance</span>
        </div>

        {/* One table per class — each independently capturable for PDF export */}
        {(() => {
          const classeGroups = [];
          const classeMap = new Map();
          filiere.matieres.forEach((m) => {
            const cn = m.nomClasse || "Non définie";
            if (!classeMap.has(cn)) {
              classeMap.set(cn, []);
              classeGroups.push(cn);
            }
            classeMap.get(cn).push(m);
          });

          let globalIndex = 0;

          return classeGroups.map((className) => {
            const classeMatieres = classeMap.get(className);
            const refKey = `${filiere.filiereId}__${className}`;

            return (
              <div
                key={className}
                className="class-table-section"
                ref={(el) => { classTableRefs.current[refKey] = el; }}
              >
                {/* Class header */}
                <div className="class-separator-header">
                  <span className="class-separator-label">📚 {className}</span>
                  <span className="class-separator-count">
                    ({classeMatieres.length} matière{classeMatieres.length > 1 ? "s" : ""})
                  </span>
                </div>

                <div className="grid-container">
                  <table className="planning-grid">
                    <thead>
                      <tr className="month-row">
                        <th colSpan={4} className="th-matiere">Matière</th>
                        <th colSpan={s1WeekCount} className="th-semaines th-s1-header">Semestre 1</th>
                        <th className="th-separator" />
                        <th colSpan={s2WeekCount} className="th-semaines th-s2-header">Semestre 2</th>
                        <th className="th-annual th-vh-realise">VH Réalisé</th>
                        <th className="th-annual th-vh-restant">VH Restant</th>
                        <th className="th-annual th-taux">Taux</th>
                      </tr>
                      <tr className="week-row">
                        <th>#</th>
                        <th>Matière</th>
                        <th>Formateur</th>
                        <th>VHG</th>
                        {weekLabels.map((label, index) => {
                          const semaine = index + 1;
                          const globalType = globalWeekTypes[semaine];
                          const isSeparatorBefore = semaine === s1BoundaryWeek + 1;
                          return (
                            <>
                              {isSeparatorBefore && (
                                <th key={`sep-${semaine}`} className="th-semester-sep" />
                              )}
                              <th
                                key={index}
                                className={
                                  globalType === "VACANCE"
                                    ? "th-week th-vac-col"
                                    : globalType === "EXAMEN"
                                      ? "th-week th-examen-col"
                                      : "th-week"
                                }
                              >
                                {label}
                              </th>
                            </>
                          );
                        })}
                        <th className="th-annual" />
                        <th className="th-annual" />
                        <th className="th-annual" />
                      </tr>
                    </thead>
                    <tbody>
                      {classeMatieres.map((m) => {
                        const weekData = buildWeekData(m, yearStart);
                        const vhg = m.vhg ?? 0;

                        let dynamicVhRealise = 0;
                        Array.from({ length: totalWeeks }).forEach((_, i) => {
                          const wIdx = i + 1;
                          const data = weekData[wIdx];
                          if (data && data.type !== "VACANCE" && data.type !== "NON_DEFINI") {
                            if (isRealise(data, realiseOverrides)) {
                              dynamicVhRealise += (data.nbHeures || 0);
                            }
                          }
                        });

                        const vhRealise = dynamicVhRealise;
                        const vhRestant = Math.max(0, vhg - vhRealise);
                        const progress = vhg > 0 ? Math.round((vhRealise * 100) / vhg) : 0;
                        globalIndex++;

                        return (
                          <tr key={m.id}>
                            <td className="td-index">{globalIndex}</td>
                            <td className="td-nom">{m.nomMatiere}</td>
                            <td className="td-formateur">{m.professeur}</td>
                            <td className="td-vhg">{vhg}h</td>
                            {Array.from({ length: totalWeeks }).map((_, i) => {
                              const semaine = i + 1;
                              const data = weekData[semaine];
                              const globalType = globalWeekTypes[semaine];
                              const cell = getCellContent(data, globalType, realiseOverrides);
                              const isSeparatorBefore = semaine === s1BoundaryWeek + 1;

                              return (
                                <>
                                  {isSeparatorBefore && (
                                    <td key={`sep-body-${semaine}`} className="td-semester-sep" />
                                  )}
                                  <td
                                    key={semaine}
                                    className={cell.className}
                                    onClick={cell.clickable ? () => handleToggleRealise(cell.planifId, cell.realise) : undefined}
                                    style={cell.clickable ? { cursor: "pointer" } : undefined}
                                    title={cell.clickable ? "Cliquer pour basculer le statut" : undefined}
                                  >
                                    {cell.text}
                                  </td>
                                </>
                              );
                            })}
                            <td className="td-annual td-vh-realise">{vhRealise}h</td>
                            <td className="td-annual td-vh-restant">{vhRestant}h</td>
                            <td className="td-annual td-taux">
                              <div className="taux-wrapper">
                                <span className="taux-pct">{progress}%</span>
                                <div className="taux-bar">
                                  <div
                                    className="taux-fill"
                                    style={{ width: `${Math.min(100, progress)}%` }}
                                  />
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          });
        })()}
      </div>
    );
  };

  // ── Build body content ────────────────────────────────────────────────────

  const bodyContent = (
    <>
      {loading && (
        <div className="teacher-logigrams-loading">Chargement des logigrammes...</div>
      )}

      {!loading && !selectedProfId && !inline && (
        <div className="teacher-logigrams-empty">
          Sélectionnez un enseignant pour afficher ses logigrammes dans toutes les filières.
        </div>
      )}

      {!loading && !selectedProfId && inline && displayFilieres.length === 0 && (
        <div className="teacher-logigrams-empty">
          Aucune donnée disponible pour l&apos;année sélectionnée.
        </div>
      )}

      {!loading && selectedProfId && logigramData && logigramData.filieres?.length === 0 && (
        <div className="teacher-logigrams-empty">
          Aucune matière assignée à cet enseignant pour l&apos;année sélectionnée.
        </div>
      )}

      {!loading && displayFilieres.length > 0 && (
        <div ref={allTablesRef} className="teacher-logigrams-tables">
          {displayFilieres.map((filiere) => renderFiliereSection(filiere))}
        </div>
      )}
    </>
  );

  // ── INLINE mode: no overlay, no modal ─────────────────────────────────────

  if (inline) {
    return (
      <div className="teacher-logigrams-inline">
        {selectedProfId && displayFilieres.length > 0 && (
          <div className="teacher-logigrams-inline-controls no-print" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.25rem' }}>
            <button
              className="btn-export-all"
              onClick={handleExportAll}
              disabled={loading || exporting}
            >
              📥 Exporter tous les PDF (ZIP)
            </button>
          </div>
        )}
        {bodyContent}

        {/* Export loading overlay */}
        {exporting && (
          <div className="export-loading-overlay">
            <div className="export-loading-card">
              <div className="export-spinner" />
              <p className="export-loading-title">Export en cours...</p>
              <p className="export-loading-progress">
                Génération PDF {exportProgress.current} / {exportProgress.total}
              </p>
              <div className="export-progress-bar">
                <div
                  className="export-progress-fill"
                  style={{ width: `${exportProgress.total > 0 ? (exportProgress.current / exportProgress.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── OVERLAY mode (legacy): modal panel ────────────────────────────────────

  return (
    <div className="teacher-logigrams-overlay">
      <div className="teacher-logigrams-panel">
        {/* Header */}
        <div className="teacher-logigrams-header">
          <div className="teacher-logigrams-title-row">
            <h2 className="teacher-logigrams-title">Logigrammes par Enseignant</h2>
            <button
              className="teacher-logigrams-close"
              onClick={onClose}
              title="Fermer"
            >
              ✕
            </button>
          </div>

          <div className="teacher-logigrams-controls">
            <select
              className="teacher-logigrams-select"
              value={selectedProfId}
              onChange={(e) => setSelectedProfId(e.target.value)}
            >
              <option value="">Sélectionner un enseignant ▾</option>
              {professeurs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom || "Sans nom"}
                </option>
              ))}
            </select>

            {displayFilieres.length > 0 && (
              <button
                className="btn-export-all"
                onClick={handleExportAll}
                disabled={loading || exporting}
              >
                📥 Exporter tous les PDF
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="teacher-logigrams-body">
          {bodyContent}
        </div>

        {/* Export loading overlay */}
        {exporting && (
          <div className="export-loading-overlay">
            <div className="export-loading-card">
              <div className="export-spinner" />
              <p className="export-loading-title">Export en cours...</p>
              <p className="export-loading-progress">
                Génération PDF {exportProgress.current} / {exportProgress.total}
              </p>
              <div className="export-progress-bar">
                <div
                  className="export-progress-fill"
                  style={{ width: `${exportProgress.total > 0 ? (exportProgress.current / exportProgress.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
