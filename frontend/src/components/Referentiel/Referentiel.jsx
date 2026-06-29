import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from 'xlsx';
import { filieres as initialFilieres, formateurs, anneesAcademiques } from '../../data/mockData.js';
import './Referentiel.css';
import axios from "axios";


export default function Referentiel() {
  const [activeTab, setActiveTab] = useState('filieres');
  const [filieres, setFilieres] = useState([]);
  const [importPreview, setImportPreview] = useState(null);
  const [importMessage, setImportMessage] = useState('');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };
  const getFilieres = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/filieres");
      setFilieres(response.data);
      console.log("very goode")
      console.log(response.data)
    } catch (error) {
      console.error("Erreur lors du chargement des filières :", error);
    }
  };
  useEffect(() => {
    getFilieres();
  }, []);

  const parseExcelRow = (row) => {
    const normalize = (value) => String(value ?? '').trim();
    return {
      filiere: normalize(row['Filière'] ?? row['Filiere'] ?? row['Filiere / Nom'] ?? row['Niveau'] ?? ''),
      niveau: normalize(row['Niveau'] ?? row['Level'] ?? ''),
      promotion: normalize(row['Promotion'] ?? row['Classe'] ?? ''),
      matiere: normalize(row['Matière'] ?? row['Matiere'] ?? row['Subject'] ?? ''),
      volume: normalize(row['Volume horaire'] ?? row['Volume_horaire'] ?? row['VH'] ?? '0')
    };
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      if (rows.length === 0) {
        throw new Error('Le fichier est vide.');
      }

      const grouped = {};
      rows.forEach((rawRow) => {
        const row = parseExcelRow(rawRow);
        if (!row.filiere || !row.matiere) return;

        const key = `${row.filiere}|${row.niveau}`;
        grouped[key] = grouped[key] || {
          id: `IMPORT_${row.filiere}_${row.niveau}`,
          nom: row.filiere,
          niveau: row.niveau || 'Niveau non précisé',
          promotions: new Set(),
          programme: []
        };

        if (row.promotion) {
          grouped[key].promotions.add(row.promotion);
        }

        grouped[key].programme.push({
          matiere: row.matiere,
          volume: row.volume || '0'
        });
      });

      const preview = Object.values(grouped).map((item) => ({
        ...item,
        promotions: Array.from(item.promotions)
      }));

      if (preview.length === 0) {
        throw new Error('Aucune filière valide trouvée dans le fichier.');
      }

      setImportPreview(preview);
      setImportMessage('Aperçu prêt. Vérifiez les filières avant la confirmation.');
      setImportError('');
    } catch (error) {
      setImportPreview(null);
      setImportMessage('');
      setImportError(error.message || 'Impossible de lire le fichier Excel.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const confirmImport = () => {
    if (!importPreview) return;
    const newFilieres = importPreview.map((item, index) => ({
      id: `${item.id}_${index}`,
      nom: item.nom,
      niveau: item.niveau,
      promotions: item.promotions.length ? item.promotions : ['N/A'],
      description: 'Importé depuis Excel'
    }));

    setFilieres((prev) => [...prev, ...newFilieres]);
    setImportMessage(`Import réussi : ${newFilieres.length} filière(s) ajoutée(s).`);
    setImportError('');
    setImportPreview(null);
  };

  const cancelImport = () => {
    setImportPreview(null);
    setImportMessage('Import annulé.');
    setImportError('');
  };

  const tabs = useMemo(() => [
    { id: 'filieres', label: 'Filières' },
    { id: 'formateurs', label: 'Formateurs' },
    { id: 'annees', label: 'Années académiques' }
  ], []);

  return (
    <div className="referentiel-container">
      <div className="tabs-header">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'filieres' && (
          <div className="tab-pane">
            <div className="tab-actions">
              <button className="btn-primary" onClick={handleFileClick}>Importer via Excel</button>
              <button className="btn-outline">Ajouter filière</button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              className="hidden-file-input"
              onChange={handleFileChange}
            />

            {importMessage && <div className="import-message success">{importMessage}</div>}
            {importError && <div className="import-message error">{importError}</div>}

            {importPreview && (
              <div className="import-preview">
                <div className="preview-header">
                  <div>
                    <h4>Aperçu de l'import</h4>
                    <p>Contrôlez les filières et les programmes avant confirmation.</p>
                  </div>
                  <div className="preview-actions">
                    <button className="btn-outline" onClick={cancelImport}>Annuler</button>
                    <button className="btn-primary" onClick={confirmImport}>Confirmer l'import</button>
                  </div>
                </div>
                {importPreview.map((row) => (
                  <div key={row.id} className="preview-card">
                    <div className="preview-card-header">
                      <strong>{row.nom}</strong>
                      <span>{row.niveau}</span>
                    </div>
                    <div className="preview-row">
                      <span className="label">Promotions:</span>
                      <span>{row.promotions.join(', ')}</span>
                    </div>
                    <div className="preview-programme">
                      <table>
                        <thead>
                          <tr>
                            <th>Matière</th>
                            <th>Volume horaire</th>
                          </tr>
                        </thead>
                        <tbody>
                          {row.programme.map((item, index) => (
                            <tr key={index}>
                              <td>{item.matiere}</td>
                              <td>{item.volume}h</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <table className="data-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Niveau</th>
                  <th>Promotions/Classes</th>
                  <th>Nb matières</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filieres.map((f) => (
                  <tr key={f.id}>
                    <td>{f.nom}</td>
                    <td>{f.description}</td>
                    <td></td>
                    <td></td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-outline btn-sm">Modifier</button>
                        <button className="btn-danger btn-sm">Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'formateurs' && (
          <div className="tab-pane">
            <div className="tab-actions">
              <button className="btn-primary">Ajouter formateur</button>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nom complet</th>
                  <th>Statut</th>
                  <th>Heures affectées</th>
                  <th>Filières enseignées</th>
                  <th>Charge (Workload)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {formateurs.map((f) => (
                  <tr key={f.id}>
                    <td>{f.nom}</td>
                    <td>{f.statut}</td>
                    <td>{f.heuresAffectees}h</td>
                    <td>{f.filieres.join(', ')}</td>
                    <td>
                      <div className="workload-bar-container">
                        <div
                          className={`workload-bar ${f.heuresAffectees > 350 ? 'workload-red' : f.heuresAffectees > 200 ? 'workload-amber' : 'workload-green'}`}
                          style={{ width: `${Math.min(100, (f.heuresAffectees / f.chargeMax) * 100)}%` }}
                        ></div>
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-outline btn-sm">Modifier</button>
                        <button className="btn-danger btn-sm">Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'annees' && (
          <div className="tab-pane">
            <div className="tab-actions">
              <button className="btn-primary">Ajouter année</button>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Libellé</th>
                  <th>Date début</th>
                  <th>Date fin</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {anneesAcademiques.map((a) => (
                  <tr key={a.id}>
                    <td>{a.libelle}</td>
                    <td>{a.dateDebut}</td>
                    <td>{a.dateFin}</td>
                    <td>
                      <span className={`badge ${a.statut === 'Active' ? 'badge-success' : 'badge-warning'}`}>
                        {a.statut}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-outline btn-sm">Modifier</button>
                        {a.statut !== 'Active' && (
                          <button className="btn-success btn-sm">Définir comme active</button>
                        )}
                        <button className="btn-danger btn-sm">Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
