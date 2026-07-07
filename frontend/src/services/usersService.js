import api from './api';

// backend exposes endpoints under /api/users
const base = '/users';

export async function getUsers() {
  return api.request(`${base}`);
}

export async function getUser(id) {
  return api.request(`${base}/${id}`);
}

export async function createUser(payload) {
  return api.request(`${base}`, { method: 'POST', body: payload });
}

export async function updateUser(id, payload) {
  return api.request(`${base}/${id}`, { method: 'PUT', body: payload });
}

export async function patchUser(id, payload) {
  return api.request(`${base}/${id}`, { method: 'PATCH', body: payload });
}

export async function deleteUser(id) {
  return api.request(`${base}/${id}`, { method: 'DELETE' });
}

export async function getRoles() {
  return api.request('/roles');
}

export async function getPermissions() {
  return api.request('/permissions');
}

export async function assignRole(userId, rolePayload) {
  return api.request(`${base}/${userId}/role`, { method: 'PUT', body: rolePayload });
}

export default {
  getUsers,
  getUser,
  createUser,
  updateUser,
  patchUser,
  deleteUser,
  getRoles,
  assignRole,
};
