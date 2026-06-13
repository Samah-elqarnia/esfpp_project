import { FileText, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import './Rapports.css';

export default function Rapports() {
  const handleExport = (type) => {
    alert(`Export ${type} en cours...`);
  };

  return (
    <div className="rapports-container">
      <div className="module-header">
        <h2>Rapports et Statistiques</h2>
      </div>

      <div className="rapports-grid">
        <Card>
          <CardHeader>
            <CardTitle className="flex-title">
              <FileText size={20} className="icon-blue" />
              Bilan Semestriel (S1)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="rapport-desc">Export global des heures réalisées, examens et contrôles continus pour toutes les filières.</p>
            <div className="export-actions">
              <button className="btn-primary" onClick={() => handleExport('PDF')}>
                <Download size={16} /> Exporter PDF
              </button>
              <button className="btn-success" onClick={() => handleExport('Excel')}>
                <Download size={16} /> Exporter Excel
              </button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex-title">
              <FileText size={20} className="icon-blue" />
              État d'avancement des formateurs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="rapport-desc">Liste détaillée des heures affectées, réalisées et restantes par enseignant.</p>
            <div className="export-actions">
              <button className="btn-primary" onClick={() => handleExport('PDF')}>
                <Download size={16} /> Exporter PDF
              </button>
              <button className="btn-success" onClick={() => handleExport('Excel')}>
                <Download size={16} /> Exporter Excel
              </button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex-title">
              <FileText size={20} className="icon-blue" />
              Synthèse d'évaluations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="rapport-desc">Suivi de la réalisation des contrôles continus et examens finaux par filière.</p>
            <div className="export-actions">
              <button className="btn-primary" onClick={() => handleExport('PDF')}>
                <Download size={16} /> Exporter PDF
              </button>
              <button className="btn-success" onClick={() => handleExport('Excel')}>
                <Download size={16} /> Exporter Excel
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
