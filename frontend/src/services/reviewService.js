import api from './api.js';

export async function generateReview(resumeId, options = {}) {
  const { data } = await api.post(`/resumes/${resumeId}/review`, {
    regenerate: Boolean(options.regenerate),
  });
  return data;
}

export async function getReview(resumeId) {
  const { data } = await api.get(`/resumes/${resumeId}/review`);
  return data;
}
