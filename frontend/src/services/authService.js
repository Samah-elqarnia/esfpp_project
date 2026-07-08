import api from './api';

const base = '/auth';

export async function login(email, password) {
  return api.request(`${base}/login`, { method: 'POST', body: { email, password } });
}

export default { login };
