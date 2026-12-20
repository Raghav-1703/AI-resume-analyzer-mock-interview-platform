import api from './api.js';

export async function createInterview(payload) {
  const { data } = await api.post('/interviews', payload);
  return data;
}

export async function getInterviews() {
  const { data } = await api.get('/interviews');
  return data;
}

export async function getInterview(id) {
  const { data } = await api.get(`/interviews/${id}`);
  return data;
}

export async function submitInterview(id, answers) {
  const { data } = await api.post(`/interviews/${id}/submit`, { answers });
  return data;
}

export async function deleteInterview(id) {
  const { data } = await api.delete(`/interviews/${id}`);
  return data;
}
