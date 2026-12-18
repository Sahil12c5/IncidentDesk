import api from './api';

export const getComments = async (incidentId) => {
  const { data } = await api.get(`/incidents/${incidentId}/comments`);
  return data;
};

export const addComment = async (incidentId, body) => {
  const { data } = await api.post(`/incidents/${incidentId}/comments`, { body });
  return data;
};
