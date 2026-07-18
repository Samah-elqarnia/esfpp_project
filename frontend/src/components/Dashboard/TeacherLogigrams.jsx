import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { getTeacherLogigrams, getProfesseurs } from "../../api/dashboardApi";
import { getWeekMondays } from "../../utils/weekUtils";
import exportToPDF, { exportToPDFBlob } from "../../utils/exportToPDF";
import JSZip from "jszip";
import { saveAs } from "file-saver";

// ── Helpers (reused from Dashboard) ──────────────────────────────────────────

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
      seanceRealise: planif.seanceRealise ?? false,
    };
  });
  return weekData;
}

// Cell rendering helper
function getCellContent(data, globalType) {
  if (globalType === "VACANCE" || (data && data.type === "VACANCE")) {
    return { className: "cell cell-vac-col", text: "VAC" };
  }
  if (!data || data.type === "NON_DEFINI" || !data.type) {
    return {
      className: `cell ${globalType === "EXAMEN" ? "cell-examen-col" : "cell-empty"}`,
      text: "",
    };
  }
  if (data.type === "CONTROLE") {
    return {
      className: `cell ${data.seanceRealise ? "cell-cc-realise" : "cell-cc"}`,
      text: data.seanceRealise ? "CC ✓" : "CC",
    };
  }
  if (data.type === "EXAMEN") {
    return {
      className: `cell ${data.seanceRealise ? "cell-exa-realise" : "cell-exa-non-realise"}`,
      text: data.seanceRealise ? "EXA ✓" : "EXA",
    };
  }
  if (data.type === "COURS") {
    return { className: "cell cell-cours", text: data.nbHeures ? `${data.nbHeures}h` : "" };
  }
  return { className: "cell cell-empty", text: "" };
}

// ── Component ────────────────────────────────────────────────────────────────

export default function TeacherLogigrams({
  selectedAcademicYear,
  availableAnneesAcademiques,
  onClose,
}) {
  const [professeurs, setProfesseurs] = useState([]);
  const [selectedProfId, setSelectedProfId] = useState("");
  const [logigramData, setLogigramData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState({ current: 0, total: 0 });
  const allTablesRef = useRef(null);
  const tableRefs = useRef({});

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

  // Load teacher logigrams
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

  useEffect(() => {
    loadLogigrams();
  }, [loadLogigrams]);

  // ── Export handlers ──────────────────────────────────────────────────────

  const handleExportSingle = async (filiereId, filiereName) => {
    const el = tableRefs.current[filiereId];
    if (!el) return;
    const filename = `logigram_${logigramData?.nomProfesseur || "enseignant"}_${filiereName}_${new Date().toISOString().slice(0, 10)}.pdf`;
    await exportToPDF(el, filename, {
      enseignant: logigramData?.nomProfesseur,
      filiere: filiereName,
    });
  };

  const handleExportAll = async () => {
    if (!logigramData?.filieres?.length) return;
    setExporting(true);
    setExportProgress({ current: 0, total: logigramData.filieres.length });
    try {
      const zip = new JSZip();
      const teacherName = logigramData?.nomProfesseur || "enseignant";
      const dateStr = new Date().toISOString().slice(0, 10);

      for (let i = 0; i < logigramData.filieres.length; i++) {
        const filiere = logigramData.filieres[i];
        const el = tableRefs.current[filiere.filiereId];
        if (!el) continue;

        setExportProgress({ current: i + 1, total: logigramData.filieres.length });

        const pdfBlob = await exportToPDFBlob(el, {
          enseignant: teacherName,
          filiere: filiere.nomFiliere,
        });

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

  // ── Render ───────────────────────────────────────────────────────────────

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

            {logigramData && logigramData.filieres?.length > 0 && (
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
          {loading && (
            <div className="teacher-logigrams-loading">Chargement des logigrammes...</div>
          )}

          {!loading && !selectedProfId && (
            <div className="teacher-logigrams-empty">
              Sélectionnez un enseignant pour afficher ses logigrammes dans toutes les filières.
            </div>
          )}

          {!loading && selectedProfId && logigramData && logigramData.filieres?.length === 0 && (
            <div className="teacher-logigrams-empty">
              Aucune matière assignée à cet enseignant pour l&apos;année sélectionnée.
            </div>
          )}

          {!loading && logigramData && logigramData.filieres?.length > 0 && (
            <div ref={allTablesRef} className="teacher-logigrams-tables">
              {logigramData.filieres.map((filiere) => {
                const globalWeekTypes = computeGlobalWeekTypes(filiere.matieres);

                return (
                  <div
                    key={filiere.filiereId}
                    className="teacher-filiere-section"
                    ref={(el) => { tableRefs.current[filiere.filiereId] = el; }}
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

                    <div className="grid-container">
                      <table className="planning-grid">
                        <thead>
                          <tr className="month-row">
                            <th colSpan={4} className="th-matiere">Matière</th>
                            <th colSpan={totalWeeks} className="th-semaines">Semaines</th>
                            <th className="th-annual th-vh-realise">VH Réalisé</th>
                            <th className="th-annual th-vh-restant">VH Restant</th>
                            <th className="th-annual th-taux">Taux</th>
                          </tr>
                          <tr className="week-row">
                            <th>#</th>
                            <th>Matière</th>
                            <th>Classe</th>
                            <th>VHG</th>
                            {weekLabels.map((label, index) => {
                              const globalType = globalWeekTypes[index + 1];
                              return (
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
                              );
                            })}
                            <th className="th-annual" />
                            <th className="th-annual" />
                            <th className="th-annual" />
                          </tr>
                        </thead>
                        <tbody>
                          {filiere.matieres.map((m, idx) => {
                            const weekData = buildWeekData(m, yearStart);
                            const vhg = m.vhg ?? 0;
                            const vhRealise = m.vHGRealise ?? 0;
                            const vhRestant = Math.max(0, vhg - vhRealise);
                            const progress = vhg > 0 ? Math.round((vhRealise * 100) / vhg) : 0;

                            return (
                              <tr key={m.id}>
                                <td className="td-index">{idx + 1}</td>
                                <td className="td-nom">{m.nomMatiere}</td>
                                <td className="td-classe">{m.nomClasse}</td>
                                <td className="td-vhg">{vhg}h</td>
                                {Array.from({ length: totalWeeks }).map((_, i) => {
                                  const semaine = i + 1;
                                  const data = weekData[semaine];
                                  const globalType = globalWeekTypes[semaine];
                                  const cell = getCellContent(data, globalType);

                                  return (
                                    <td
                                      key={semaine}
                                      className={cell.className}
                                    >
                                      {cell.text}
                                    </td>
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
              })}
            </div>
          )}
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
