import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getFilieresStatus } from "../../api/dashboardApi";

export default function FiliereStatusPanel({
  selectedAcademicYear,
  onFiliereClick,
}) {
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const loadStatus = useCallback(async () => {
    if (!selectedAcademicYear) return;
    try {
      setLoading(true);
      const data = await getFilieresStatus({
        anneeId: selectedAcademicYear,
      });
      setStatuses(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Impossible de charger le statut des filières");
    } finally {
      setLoading(false);
    }
  }, [selectedAcademicYear]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  if (statuses.length === 0 && !loading) return null;

  const getStatusClass = (s) => {
    if (s.pendingExams > 0) return "status-danger";
    if (s.pendingControles > 0) return "status-warning";
    if (s.evaluationsThisWeek > 0) return "status-success";
    return "status-ok";
  };

  const getStatusIcon = (s) => {
    if (s.pendingExams > 0) return "🔴";
    if (s.pendingControles > 0) return "🟠";
    if (s.evaluationsThisWeek > 0) return "🟢";
    return "✅";
  };

  const totalPendingExams = statuses.reduce((acc, s) => acc + s.pendingExams, 0);
  const totalPendingControles = statuses.reduce((acc, s) => acc + s.pendingControles, 0);
  const totalEvalsThisWeek = statuses.reduce((acc, s) => acc + s.evaluationsThisWeek, 0);
  const filieresWithIssues = statuses.filter((s) => s.hasIssues).length;

  return (
    <div className="filiere-status-panel">
      <div
        className="filiere-status-header"
        onClick={() => setCollapsed(!collapsed)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && setCollapsed(!collapsed)}
      >
        <div className="filiere-status-title">
          <span className="filiere-status-icon">📊</span>
          <span>Vue d&apos;ensemble des filières</span>
          {filieresWithIssues > 0 && (
            <span className="filiere-status-badge-count">{filieresWithIssues} en retard</span>
          )}
        </div>
        <div className="filiere-status-summary-mini">
          {totalPendingExams > 0 && (
            <span className="mini-badge mini-badge--danger">🔴 {totalPendingExams} examens</span>
          )}
          {totalPendingControles > 0 && (
            <span className="mini-badge mini-badge--warning">🟠 {totalPendingControles} contrôles</span>
          )}
          {totalEvalsThisWeek > 0 && (
            <span className="mini-badge mini-badge--success">🟢 {totalEvalsThisWeek} cette semaine</span>
          )}
        </div>
        <span className="filiere-status-chevron">{collapsed ? "▼" : "▲"}</span>
      </div>

      {!collapsed && (
        <div className="filiere-status-body">
          {loading ? (
            <div className="filiere-status-loading">Chargement...</div>
          ) : (
            <div className="filiere-status-grid">
              {statuses.map((s) => (
                <div
                  key={s.filiereId}
                  className={`filiere-status-card ${getStatusClass(s)}`}
                  onClick={() => onFiliereClick && onFiliereClick(s.filiereId)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) =>
                    e.key === "Enter" && onFiliereClick && onFiliereClick(s.filiereId)
                  }
                  title={`Cliquer pour filtrer par ${s.nomFiliere}`}
                >
                  <div className="filiere-card-header">
                    <span className="filiere-card-icon">{getStatusIcon(s)}</span>
                    <span className="filiere-card-name">
                      {s.nomFiliere} {s.niveaux && s.niveaux.length > 0 && <span className="filiere-card-niveaux">({s.niveaux.join(", ")})</span>}
                    </span>
                  </div>
                  <div className="filiere-card-stats">
                    {s.pendingExams > 0 && (
                      <div className="filiere-stat filiere-stat--danger">
                        <span className="filiere-stat-value">{s.pendingExams}</span>
                        <span className="filiere-stat-label">Examen{s.pendingExams > 1 ? "s" : ""} en retard</span>
                      </div>
                    )}
                    {s.pendingControles > 0 && (
                      <div className="filiere-stat filiere-stat--warning">
                        <span className="filiere-stat-value">{s.pendingControles}</span>
                        <span className="filiere-stat-label">Contrôle{s.pendingControles > 1 ? "s" : ""} en retard</span>
                      </div>
                    )}
                    {s.evaluationsThisWeek > 0 && (
                      <div className="filiere-stat filiere-stat--success">
                        <span className="filiere-stat-value">{s.evaluationsThisWeek}</span>
                        <span className="filiere-stat-label">Cette semaine</span>
                      </div>
                    )}
                    {!s.hasIssues && s.evaluationsThisWeek === 0 && (
                      <div className="filiere-stat filiere-stat--ok">
                        <span className="filiere-stat-label">Tout est à jour</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
