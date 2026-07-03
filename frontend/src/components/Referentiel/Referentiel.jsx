import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from 'xlsx';
import { filieres as initialFilieres, formateurs, anneesAcademiques } from '../../data/mockData.js';
import './Referentiel.css';
import axios from "axios";


export default function Referentiel() {
  const [activeTab, setActiveTab] = useState('filieres');
  const [filieres, setFilieres] = useState([]);
  const [anneeAcadimiques, setAnneeAcadimiques] = useState([]);
  const [professur, setProfessur] = useState([]);
  const [importPreview, setImportPreview] = useState(null);
  const [importMessage, setImportMessage] = useState('');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedFiliere, setSelectedFiliere] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [loadingTitle, setLoadingTitle] = useState("");
  const [loadingMessage, setLoadingMessage] = useState("");

  const handleFileClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };
  const getFilieres = async () => {
    try {
      const response = await axios.get("http://localhost:8080/api/filieres");
      setFilieres(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des filières :", error);
    }
  };
  const getAnneAcadimique = async () => {
    try {

      const response = await axios.get("http://localhost:8080/api/AnneeAcadimique");
      setAnneeAcadimiques(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des filières :", error);
    }
  };
  const getProfessur = async () => {
    try {

      const response = await axios.get("http://localhost:8080/api/dashboard/professeurs/charges-horaires");
      setProfessur(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des filières :", error);
    }
  };
  const creerNouvelleAnnee = async () => {

    setLoadingTitle("Création d'une nouvelle année");
    setLoadingMessage("Duplication des données de l'année précédente. Cette opération peut prendre quelques instants.");
    setIsUploading(true);

    try {


      const response = await axios.post("http://localhost:8080/api/AnneeAcadimique");

      // Recharger la liste
      await getAnneesAcademiques();
      await getFilieres();

    } catch (error) {

      alert("Erreur lors de la création.");

    } finally {

      setIsUploading(false);

    }

  };
  useEffect(() => {
    getFilieres();
  }, []);
  useEffect(() => {
    getAnneAcadimique();
  }, []);
  useEffect(() => {
    getProfessur();
  }, []);
  const openDeleteModal = (filiere) => {
    setSelectedFiliere(filiere);
    setShowDeleteModal(true);
  };
  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedFiliere(null);
  };
  const deleteAnneeAcadimique = async (id) => {
    console.log(id)
    

    try {
      console.log("affiche")

      await axios.delete(`http://localhost:8080/api/AnneeAcadimique/${id}` );

      closeDeleteModal();

      getFilieres();

    } catch (error) {
      console.error(error);
      alert("Erreur lors de la suppression.");
    }
  };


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
    const files = event.target.files;

    if (!files || files.length === 0) {
      return;
    }

    await uploadFiles(files);

    event.target.value = "";
  };
  const uploadFiles = async (files) => {

    const formData = new FormData();

    for (let i = 0; i < files.length; i++) {
      formData.append("files", files[i]);
    }
    setLoadingTitle("Importation des données");
    setLoadingMessage("Les fichiers Excel sont en cours d'analyse et d'enregistrement.");
    setIsUploading(true);


    try {

      const response = await axios.post(
        "http://localhost:8080/api/excel/excel",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      await getFilieres();
      await getAnneAcadimique();
      await getProfessur();

    } catch (error) {

      console.error(error);
      alert("Erreur lors de l'import.");

    } finally {

      setIsUploading(false);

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
            {isUploading && (
              <div className="upload-overlay">
                <div className="upload-dialog">

                  <div className="upload-spinner"></div>

                  <h2>{loadingTitle}</h2>

                  <p>{loadingMessage}</p>

                  <div className="upload-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>

                </div>
              </div>
            )}
            <div className="tab-actions">
              <button className="btn-primary" onClick={handleFileClick}>Importer via Excel</button>
              <button className="btn-outline">Ajouter filière</button>
            </div>
            

            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              multiple
              className="hidden-file-input"
              onChange={handleFileChange}
            />

            {importMessage && <div className="import-message success">{importMessage}</div>}
            {importError && <div className="import-message error">{importError}</div>}

            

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
                    <td>{f.promotionList.join(" / ")}</td>
                    <td>{f.numbreMatier}</td>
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
                  <th>Id</th>
                  <th>Nom complet</th>
                  <th>Heures affectées</th>
                  <th>Charge (Workload)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {professur.map((f) => (
                  <tr key={f.professeurId}>
                    <td>{f.professeurId}</td>
                    <td>{f.nomProfesseur}</td>
                    <td>{f.heuresAssignees}h</td>
                    <td>
                      <div className="workload-bar-container">
                        <div
                          className={`workload-bar ${f.heuresAssignees > 100 ? 'workload-red' : f.heuresAssignees > 50 ? 'workload-amber' : 'workload-green'}`}
                          style={{ width: `${Math.min(100, (f.heuresAssignees / f.chargeMax) * 100)}%` }}
                        ></div>
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-outline btn-sm">Modifier</button>
                        <button className="btn-danger btn-sm" >Supprimer</button>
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
            {isUploading && (
              <div className="upload-overlay">
                <div className="upload-dialog">

                  <div className="upload-spinner"></div>

                  <h2>{loadingTitle}</h2>

                  <p>{loadingMessage}</p>

                  <div className="upload-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>

                </div>
              </div>
            )}
            <div className="tab-actions">
              <button className="btn-primary" onClick={creerNouvelleAnnee}>Ajouter année</button>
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
                {anneeAcadimiques.map((a) => (
                  <tr key={a.id}>
                    <td>{a.libelle}</td>
                    <td>{a.dateDebut}</td>
                    <td>{a.dateFin}</td>
                    <td>
                      <span className="badge-success">
                        Active
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-outline btn-sm">Modifier</button>
                        <button className="btn-danger btn-sm" onClick={() => deleteAnneeAcadimique(a.id)}>Supprimer</button>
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
