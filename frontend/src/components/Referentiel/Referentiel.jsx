import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from 'xlsx';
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
  const [showDeletePopup, setShowDeletePopup] = useState(false);

  const [deleteId, setDeleteId] = useState(null);

  const [deleteTitle, setDeleteTitle] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleteElementName, setDeleteElementName] = useState("");
  const [deleteType, setDeleteType] = useState("");

  const [showAddProfPopup, setShowAddProfPopup] = useState(false);

  const [nomProf, setNomProf] = useState("");
  const [showUpdateElement, setShowUpdateElement]=useState(false)
  const [valueElementUpdate, setValueElementUpdate] = useState({
    id:null,
    nom:"",
    type:""
  });
  const api = axios.create({
    baseURL: "/api",
  });

  api.interceptors.request.use(
    (config) => {

      const token = localStorage.getItem("authToken");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  const handleFileClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };
  // API annee acadimique 
  function getAcademicYearId() {
    const now = new Date();
    const isAfterSecondWeekOfSeptember =
      now.getMonth() > 8 || (now.getMonth() === 8 && now.getDate() >= 1);
    const year = isAfterSecondWeekOfSeptember ? now.getFullYear() : now.getFullYear() - 1;
    return `${year}-${year + 1}`;
  };
  const getAnneAcadimique = async () => {
    try {

      const response = await api.get("AnneeAcadimique");
      setAnneeAcadimiques(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des filières :", error);
    }
  };
  const deleteAnneeAcadimique = async (id) => {

    try {

      await api.delete(`AnneeAcadimique/${id}`);
      
      await getFilieres();
      await getProfessur();
      await getAnneAcadimique();
      
    } catch (error) {
      alert("Erreur lors de la suppression.");
    } finally {
      setShowDeletePopup(false)
    }
  };
  const creerNouvelleAnnee = async () => {

    try {
      setLoadingTitle("Création d'une nouvelle année");
      setLoadingMessage("Duplication des données de l'année précédente. Cette opération peut prendre quelques instants.");
      setIsUploading(true);

      const response = await api.post("AnneeAcadimique");

      // Recharger la liste
      await getAnneAcadimique();
      await getFilieres();

    } catch (error) {

      alert("Erreur lors de la création." + error);

    } finally {

      setIsUploading(false);

    }

  };
  useEffect(() => { getAnneAcadimique() }, []);
  // API filiere
  const getFilieres = async () => {
    try {
      const response = await api.get("filieres", {
        params: {
          annee: getAcademicYearId()
        }
      }
      );
      setFilieres(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des filières :", error);
    }
  };
  const deleteFiliere = async (id) => {


    try {

      await api.delete(`filieres/${id}`);
      await getProfessur();

      closeDeleteModal();

      getFilieres();

    } catch (error) {
      alert("Erreur lors de la suppression.");
    } finally {
      setShowDeletePopup(false)
    }
  };
  const updateFiliere = async () => {

    if (valueElementUpdate.nom === "") {

      return;
    }

    try {

      await api.put(`filieres/${valueElementUpdate.id}`, {

        nom: valueElementUpdate.nom,

      });

      await getFilieres();

      setValueElementUpdate(prev => ({
        ...prev,
        nom: "",
        id: null,
        type: ""
      }));

    } catch (error) {

      alert("Erreur lors de l'ajout.");

    } finally {
      setShowUpdateElement(false);
    }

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


      const response = await api.post("excel/excel",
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
  useEffect(() => { getFilieres() }, []);
  // API professeur
  const deleteProfesseur = async (id) => {
    try {
      await api.delete(`professeurs/${id}`);

      closeDeleteModal();

      getProfessur();

    } catch (error) {
      alert("Erreur lors de la suppression.");
    } finally {
      setShowDeletePopup(false)
    }
  };
  const ajouterProfesseur = async () => {

    if (nomProf.trim() === "") {

      alert("Veuillez saisir le nom complet.");

      return;
    }

    try {

      await api.post("professeurs", {

        nom: nomProf,

      });

      await getProfessur();

      setNomProf("");



    } catch (error) {

      alert("Erreur lors de l'ajout.");

    } finally {
      setShowAddProfPopup(false);
    }

  };
  const getProfessur = async () => {
    try {

      const response = await api.get("dashboard/professeurs/charges-horaires");
      setProfessur(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des filières :", error);
    }
  };
  const updateProfessure = async () => {

    if (valueElementUpdate.nom === "") {

      return;
    }

    try {
      await api.put(`professeurs/${valueElementUpdate.id}`, {

        nom: valueElementUpdate.nom,

      });

      await getProfessur();

      setValueElementUpdate(prev => ({
        ...prev,
        nom: "",
        id: null,
        type: ""
      }));

    } catch (error) {

      alert("Erreur lors de l'ajout." + error);

    } finally {
      setShowUpdateElement(false);
    }

  };
  useEffect(() => { getProfessur() }, []);


 




  const openDeleteModal = (filiere) => {
    setSelectedFiliere(filiere);
    setShowDeleteModal(true);
  };
  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedFiliere(null);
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

  const openDeletePopup = (type, id, name) => {

    setDeleteType(type);
    setDeleteId(id);

    if (type === "annee") {

      setDeleteTitle("Supprimer cette année académique ?");
      setDeleteMessage(
        "Toutes les données associées à cette année académique seront définitivement supprimées."
      );
      setDeleteElementName(name);

    }

    if (type === "filiere") {

      setDeleteTitle("Supprimer cette filière ?");
      setDeleteMessage(
        "Toutes les promotions et matières associées à cette filière seront supprimées."
      );
      setDeleteElementName(name);

    }

    if (type === "professeur") {

      setDeleteTitle("Supprimer ce professeur ?");
      setDeleteMessage(
        "Les affectations de ce professeur seront supprimées."
      );
      setDeleteElementName(name);

    }

    setShowDeletePopup(true);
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
                  <th>Promotions/Classes</th>
                  <th>Nb matières</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filieres.map((f) => (
                  
                  <tr key={f.id}>
                    <td>{f.nom}</td>
                    <td>{f.promotionList.join(" / ")}</td>
                    <td>{f.numbreMatier}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-outline btn-sm" onClick={() => {
                          setValueElementUpdate(prev => ({
                            ...prev,
                            id: f.id,
                            nom:f.nom,
                            type:"filiere"
                          })); setShowUpdateElement(true)}}>Modifier</button>
                        <button className="btn-danger btn-sm" onClick={() => { openDeletePopup ("filiere",f.id,f.nom)}}>Supprimer</button>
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
              <button className="btn-primary" onClick={() => { setShowAddProfPopup(true); }}>Ajouter formateur</button>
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
                          className={`workload-bar ${f.heuresAssignees > 200 ? 'workload-red' : f.heuresAssignees > 100 ? 'workload-amber' : 'workload-green'}`}
                          style={{ width: `${Math.min(100, (f.heuresAssignees / f.chargeMax) * 100)}%` }}
                        ></div>
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-outline btn-sm" onClick={() => {
                          setValueElementUpdate(prev => ({
                            ...prev,
                            id: f.professeurId,
                            nom: f.nomProfesseur,
                            type:"professeur"
                          })); setShowUpdateElement(true)
                        }}>Modifier</button>
                        <button className="btn-danger btn-sm" onClick={() => { openDeletePopup("professeur", f.professeurId, f.nomProfesseur) }} >Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {showAddProfPopup && (
              <div className="popup-overlay">

                <div className="popup-dialog">

                  <div className="popup-header">
                    <h2>Ajouter un professeur</h2>
                    <p>Renseignez les informations du nouveau professeur.</p>
                  </div>

                  <div className="popup-body">

                    <div className="form-group">

                      <label>Nom complet</label>

                      <input
                        type="text"
                        placeholder="Ex : Mohamed El Amrani"
                        value={nomProf}
                        onChange={(e) => setNomProf(e.target.value)}
                      />

                    </div>

                  </div>

                  <div className="popup-footer">

                    <button
                      className="btn-cancel"
                      onClick={() => {
                        setShowAddProfPopup(false);
                        setNomProf("");
                      }}
                    >
                      Annuler
                    </button>

                    <button
                      className="btn-save"
                      onClick={ajouterProfesseur}
                    >
                      Ajouter
                    </button>

                  </div>

                </div>

              </div>
            )}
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
                      <span className={a.active === true ? "badge-success" : "badge-danger"}>
                        {a.active === true ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-danger btn-sm" onClick={() => { openDeletePopup("annee", a.id, a.libelle) }}>Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {showDeletePopup && (
          <div className="delete-overlay">

            <div className="delete-dialog">

              <div className="delete-header">
                <h2>Confirmation de suppression</h2>
              </div>

              <div className="delete-body">

                <p className="delete-message">
                  Vous êtes sur le point de supprimer l'élément suivant :
                </p>

                <div className="delete-info">

                  <div className="info-row">
                    <strong><span>Type : </span> {deleteType}</strong>
                  </div>

                  <div className="info-row">

                    <strong><span>Nom : </span>{deleteElementName}</strong>
                  </div>

                </div>

                <div className="delete-warning">

                  ⚠ Cette action est définitive.
                  Les données supprimées ne pourront pas être restaurées.

                </div>

              </div>

              <div className="delete-footer">

                <button
                  className="cancel-btn"
                  onClick={() => { setShowDeletePopup(false) }}
                >
                  Annuler
                </button>

                <button
                  className="delete-btn"
                  onClick={() => {
                    if (deleteType === "annee") {
                      deleteAnneeAcadimique(deleteId)

                    }
                    if (deleteType === "filiere") {
                      deleteFiliere(deleteId)
                    }
                    if(deleteType==="professeur"){
                      deleteProfesseur(deleteId)
                    }

                  }}
                >
                  Supprimer
                </button>

              </div>

            </div>

          </div>
        )}
      </div>
      {showUpdateElement && (
        <div className="popup-overlay">

          <div className="popup-dialog">

            <div className="popup-header">
              <h2>Modifier Filiere</h2>
            </div>

            <div className="popup-body">

              <div className="form-group">

                <label>Nom complet</label>

                <input
                  type="text"
                  value={valueElementUpdate.nom}
                  onChange={(e) => setValueElementUpdate(prev => ({
                    ...prev,
                    nom: e.target.value
                  }))}
                />

              </div>

            </div>

            <div className="popup-footer">

              <button
                className="btn-cancel"
                onClick={() => {
                  setShowUpdateElement(false);
                  setValueElementUpdate(prev=({...prev,nom:"",id:null}));
                }}
              >
                Annuler
              </button>

              <button
                className="btn-save"
                onClick={() => { if(valueElementUpdate.type==="filiere") updateFiliere(); 
                                if (valueElementUpdate.type ==="professeur") updateProfessure();
                 }}
              >
                Enregistrer
              </button>

            </div>

          </div>

        </div>
      )}
      
    </div>
  );
}
