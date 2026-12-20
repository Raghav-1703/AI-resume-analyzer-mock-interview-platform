import api from './api.js';

export async function generateRoadmap(payload) {
  const { data } = await api.post('/roadmaps', payload);
  return data;
}

export async function getLatestRoadmap() {
  const { data } = await api.get('/roadmaps/latest');
  return data;
}

export async function getRoadmap(id) {
  const { data } = await api.get(`/roadmaps/${id}`);
  return data;
}

export async function deleteRoadmap(id) {
  const { data } = await api.delete(`/roadmaps/${id}`);
  return data;
}
