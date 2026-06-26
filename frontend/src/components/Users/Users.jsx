import { useMemo, useState } from 'react';
import { Plus, Edit3, Trash2, ShieldCheck, ShieldOff, CheckCircle2, XCircle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import './Users.css';
import { users as initialUsers } from '../../data/mockData';

const rolePermissions = {
  Admin: [
    'Accès total',
    'Gérer les filières',
    'Gérer les utilisateurs',
    'Voir le dashboard'
  ],
  Enseignant: [
    'Voir le dashboard',
    'Voir le référentiel',
    'Suivi pédagogique'
  ],
  'Assistant Pédagogique': [
    'Voir le référentiel',
    'Suivi pédagogique',
    'Gérer le suivi des étudiants'
  ]
};

const permissionOptions = [
  'Voir le dashboard',
  'Voir le référentiel',
  'Gérer les filières',
  'Suivi pédagogique',
  'Gérer les utilisateurs',
  'Gérer le suivi des étudiants'
];

const emptyUser = {
  nom: '',
  email: '',
  role: 'Admin',
  status: 'Active',
  permissions: ['Accès total']
};

export default function Users() {
  const [users, setUsers] = useState([...initialUsers]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeUser, setActiveUser] = useState(null);
  const [formState, setFormState] = useState(emptyUser);
  const [formError, setFormError] = useState('');

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) =>
      `${user.nom} ${user.email} ${user.role}`.toLowerCase().includes(query)
    );
  }, [search, users]);

  const openCreateModal = () => {
    setIsEditMode(false);
    setFormState(emptyUser);
    setFormError('');
    setActiveUser(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setIsEditMode(true);
    setFormState({ ...user });
    setFormError('');
    setActiveUser(user);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormError('');
  };

  const handleSubmit = () => {
    if (!formState.nom.trim() || !formState.email.trim()) {
      setFormError('Le nom et l’e-mail sont requis.');
      return;
    }

    if (formState.role === 'Assistant Pédagogique' && formState.permissions.length === 0) {
      setFormError('Un assistant pédagogique doit recevoir au moins une permission pour accéder à la plateforme.');
      return;
    }

    const nextUsers = [...users];
    if (isEditMode && activeUser) {
      const updateIndex = nextUsers.findIndex((user) => user.id === activeUser.id);
      if (updateIndex !== -1) {
        nextUsers[updateIndex] = { ...activeUser, ...formState };
      }
    } else {
      nextUsers.push({
        id: `U${Date.now()}`,
        ...formState
      });
    }

    setUsers(nextUsers);
    closeModal();
  };

  const handleDelete = (userId) => {
    setUsers((prev) => prev.filter((user) => user.id !== userId));
  };

  const toggleStatus = (userId) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId
          ? { ...user, status: user.status === 'Active' ? 'Inactive' : 'Active' }
          : user
      )
    );
  };

  const handleChange = (field, value) => {
    setFormState((prev) => {
      if (field === 'role') {
        return {
          ...prev,
          role: value,
          permissions: value === 'Assistant Pédagogique' ? [] : rolePermissions[value]
        };
      }

      if (field === 'permissions') {
        return { ...prev, permissions: value };
      }

      return { ...prev, [field]: value };
    });
  };

  const togglePermission = (permission) => {
    const hasPermission = formState.permissions.includes(permission);
    const nextPermissions = hasPermission
      ? formState.permissions.filter((item) => item !== permission)
      : [...formState.permissions, permission];
    handleChange('permissions', nextPermissions);
  };

  return (
    <div className="users-container">
      <div className="users-header">
        <div>
          <h3>Gestion des utilisateurs</h3>
          <p>Vue centralisée des comptes avec rôle, accès et statut.</p>
        </div>
        <div className="users-actions">
          <button className="btn-primary" onClick={openCreateModal}>
            <Plus size={18} /> Créer un compte
          </button>
        </div>
      </div>

      <div className="users-toolbar">
        <input
          type="search"
          placeholder="Rechercher par nom, email ou rôle..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="users-table-wrapper">
        <table className="data-table users-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>E-mail</th>
              <th>Rôle</th>
              <th>Permissions</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>{user.nom}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td className="permissions-cell">
                  {user.permissions && user.permissions.length > 0 ? (
                    user.permissions.slice(0, 3).join(', ')
                  ) : (
                    <span className="badge badge-warning">Aucune permission</span>
                  )}
                </td>
                <td>
                  <span className={`badge ${user.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>
                    {user.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-outline btn-sm" onClick={() => openEditModal(user)}>
                      <Edit3 size={14} /> Modifier
                    </button>
                    <button className="btn-success btn-sm" onClick={() => toggleStatus(user.id)}>
                      {user.status === 'Active' ? <ShieldOff size={14} /> : <ShieldCheck size={14} />} {user.status === 'Active' ? 'Désactiver' : 'Réactiver'}
                    </button>
                    <button className="btn-danger btn-sm" onClick={() => handleDelete(user.id)}>
                      <Trash2 size={14} /> Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="6" className="empty-row">
                  Aucun utilisateur trouvé pour cette recherche.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={isEditMode ? 'Modifier un utilisateur' : 'Créer un utilisateur'}
      >
        <div className="user-form">
          <label>
            Nom complet
            <input
              type="text"
              value={formState.nom}
              onChange={(e) => handleChange('nom', e.target.value)}
              placeholder="Nom et prénom"
            />
          </label>
          <label>
            E-mail
            <input
              type="email"
              value={formState.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="adresse@exemple.com"
            />
          </label>
          <label>
            Rôle
            <select
              value={formState.role}
              onChange={(e) => handleChange('role', e.target.value)}
            >
              {Object.keys(rolePermissions).map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </label>
          <label>
            Statut
            <select
              value={formState.status}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>

          <div className="permission-section">
            <div className="permission-section-header">
              <h4>Permissions</h4>
              <span className="permission-hint">
                {formState.role === 'Assistant Pédagogique'
                  ? 'Obligatoire pour donner accès à la plateforme.'
                  : 'Permissions appliquées automatiquement selon le rôle.'}
              </span>
            </div>
            <div className="permissions-grid">
              {permissionOptions.map((permission) => {
                const isActive = formState.permissions.includes(permission);
                return (
                  <button
                    key={permission}
                    type="button"
                    className={`permission-chip ${isActive ? 'active' : ''}`}
                    onClick={() => togglePermission(permission)}
                  >
                    {isActive ? <CheckCircle2 size={14} /> : <XCircle size={14} />} {permission}
                  </button>
                );
              })}
            </div>
          </div>

          {formError && <div className="form-error">{formError}</div>}
          <div className="form-actions">
            <button className="btn-outline" onClick={closeModal}>Annuler</button>
            <button className="btn-primary" onClick={handleSubmit}>
              {isEditMode ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
