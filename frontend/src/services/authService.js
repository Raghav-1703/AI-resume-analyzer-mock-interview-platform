import api from './api.js';

export async function register(userData) {
  const { data } = await api.post('/auth/register', userData);
  return data;
}

export async function login(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

export async function getMe() {
  const { data } = await api.get('/auth/me');
  return data;
}

export async function updateProfile(profileData) {
  const { data } = await api.put('/auth/profile', profileData);
  return data;
}

export async function changePassword(passwordData) {
  const { data } = await api.put('/auth/password', passwordData);
  return data;
}

export async function deleteAccount(password) {
  const { data } = await api.delete('/auth/account', { data: { password } });
  return data;
}

export async function getStats() {
  const { data } = await api.get('/auth/stats');
  return data;
}
