import { useMemo, useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, ShieldCheck, ShieldOff, CheckCircle2, XCircle } from 'lucide-react';
import { Modal } from '../ui/Modal';
import './Users.css';
import * as usersService from '../../services/usersService';
import { Skeleton } from '../ui/Skeleton';
import showToast from '../../utils/toast';

const rolePermissions = {
  ADMIN_PEDAGOGIQUE: [
    'Accès total',
    'Gérer les filières',
    'Gérer les utilisateurs',
    'Voir le dashboard'
  ],
  SUPER_ADMIN: [
    'Accès total',
    'Gérer les filières',
    'Gérer les utilisateurs',
    'Voir le dashboard'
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
  prenom: '',
  email: '',
  motDePasse: '',
  role: 'ADMIN_PEDAGOGIQUE',
  status: 'Active',
  permissions: ['Accès total']
};

const roleLabels = {
  ADMIN_PEDAGOGIQUE: 'Admin pédagogique',
  SUPER_ADMIN: 'Super admin',
};

const getDisplayRole = (role) => roleLabels[role] || role;

const normalizeUser = (user) => ({
  ...user,
  role: user.role || 'ADMIN_PEDAGOGIQUE',
  status: user.actif === true ? 'Active' : 'Inactive',
  permissions: user.permissions || [],
});

export default function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeUser, setActiveUser] = useState(null);
  const [formState, setFormState] = useState(emptyUser);
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [roles, setRoles] = useState([]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) =>
      `${user.nom} ${user.email} ${user.role}`.toLowerCase().includes(query)
    );
  }, [search, users]);

  const openCreateModal = () => {
    setIsEditMode(false);
    setFormState((prev) => ({
      ...emptyUser,
      role: roles.length > 0 ? roles[0] : emptyUser.role,
    }));
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setIsEditMode(true);
    setFormState({
      ...normalizeUser(user),
      prenom: user.prenom || '',
      motDePasse: user.motDePasse || '',
    });
    setFormError('');
    setActiveUser(user);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormError('');
  };

  const handleSubmit = async () => {
    if (!formState.nom.trim() || !formState.email.trim()) {
      setFormError('Le nom et l’e-mail sont requis.');
      return;
    }

    if (!isEditMode && !formState.motDePasse.trim()) {
      setFormError('Le mot de passe est requis pour créer un nouvel utilisateur.');
      return;
    }

    if (formState.role === 'ADMIN_PEDAGOGIQUE' && formState.permissions.length === 0) {
      setFormError('Un administrateur pédagogique doit recevoir au moins une permission pour accéder à la plateforme.');
      return;
    }

    const payload = {
      nom: formState.nom,
      prenom: formState.prenom || '',
      email: formState.email,
      actif: formState.status === 'Active',
      role: formState.role || (roles[0] ?? 'ADMIN_PEDAGOGIQUE'),
    };

    if (!isEditMode || formState.motDePasse.trim()) {
      payload.motDePasse = formState.motDePasse.trim() || 'changeme';
    }

    try {
      if (isEditMode && activeUser) {
        const updated = await usersService.updateUser(activeUser.id, payload);
        setUsers((prev) => prev.map((u) => (u.id === activeUser.id ? normalizeUser(updated) : u)));
        showToast('Utilisateur mis à jour', 2500);
      } else {
        const created = await usersService.createUser(payload);
        setUsers((prev) => [...prev, normalizeUser(created)]);
        showToast('Utilisateur créé', 2500);
      }
      closeModal();
    } catch (err) {
      const msg = err?.data?.message || err.message || "Erreur lors de l'enregistrement";
      if (err?.data?.errors) {
        setFormError(Object.values(err.data.errors).join('\n'));
      } else {
        setFormError(msg);
      }
    }
  };

  const handleDelete = (userId) => {
    usersService.deleteUser(userId)
      .then(() => {
        setUsers((prev) => prev.filter((user) => user.id !== userId));
        showToast('Utilisateur supprimé', 2000);
      })
      .catch((err) => showToast(err?.data?.message || err.message || 'Erreur suppression'));
  };

  const toggleStatus = (userId) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return;
    const newActif = !(user.actif === true || user.status === 'Active');
    usersService.patchUser(userId, { actif: newActif })
      .then((updated) => {
        setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
        showToast(`Statut mis à jour`, 2000);
      })
      .catch((err) => showToast(err?.data?.message || err.message || 'Erreur mise à jour statut'));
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

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await usersService.getUsers();
        if (!mounted) return;
        setUsers(Array.isArray(data) ? data.map(normalizeUser) : []);
      } catch (err) {
        setError(err?.data?.message || err.message || 'Erreur lors du chargement des utilisateurs');
        showToast('Impossible de charger les utilisateurs', 3000);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    async function loadRoles() {
      try {
        const r = await usersService.getRoles();
        if (mounted && Array.isArray(r) && r.length > 0) {
          setRoles(r);
          setFormState((prev) => ({
            ...prev,
            role: prev.role || r[0],
          }));
        }
      } catch (e) {
        // ignore
      }
    }

    load();
    loadRoles();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="users-container">
      <div className="users-header">
        <div>
          <h3>Gestion des utilisateurs</h3>
        </div>
        <div className="users-actions">
          <button className="btn-primary" onClick={openCreateModal}>
            <Plus size={18} /> Créer un compte
          </button>
        </div>
      </div>

      <div className="users-table-wrapper">
        {error && <div className="users-error">{error}</div>}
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
            {loading ? (
              <tr>
                <td colSpan="6">
                  <Skeleton className="w-full" style={{height: 120}} />
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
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
                  {(() => {
                    const isActive = (user.actif === true) || (user.status === 'Active');
                    return (
                      <span className={`badge ${isActive ? 'badge-success' : 'badge-danger'}`}>
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    );
                  })()}
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-outline btn-sm" onClick={() => openEditModal(user)}>
                      <Edit3 size={14} /> Modifier
                    </button>
                    <button className="btn-success btn-sm" onClick={() => toggleStatus(user.id)}>
                      {((user.actif === true) || (user.status === 'Active')) ? <ShieldOff size={14} /> : <ShieldCheck size={14} />} {((user.actif === true) || (user.status === 'Active')) ? 'Désactiver' : 'Réactiver'}
                    </button>
                    <button className="btn-danger btn-sm" onClick={() => handleDelete(user.id)}>
                      <Trash2 size={14} /> Supprimer
                    </button>
                  </div>
                </td>
              </tr>
              ))
            )}
            { !loading && filteredUsers.length === 0 && (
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
            Prénom
            <input
              type="text"
              value={formState.prenom}
              onChange={(e) => handleChange('prenom', e.target.value)}
              placeholder="Prénom"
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
            Mot de passe
            <input
              type="password"
              value={formState.motDePasse}
              onChange={(e) => handleChange('motDePasse', e.target.value)}
              placeholder={isEditMode ? "Laissez vide pour conserver" : "Mot de passe"}
            />
          </label>
          <label>
            Rôle
            <select
              value={formState.role}
              onChange={(e) => handleChange('role', e.target.value)}
            >
              {roles.length > 0 ? (
                roles.map((role) => (
                  <option key={role} value={role}>
                    {getDisplayRole(role)}
                  </option>
                ))
              ) : (
                <>
                  <option value="ADMIN_PEDAGOGIQUE">Admin pédagogique</option>
                  <option value="SUPER_ADMIN">Super admin</option>
                </>
              )}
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
