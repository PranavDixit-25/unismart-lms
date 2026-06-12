import api from './api';

export const scheduleService = {
  create: (data) => api.post('/schedule', data),
  getSchedules: (params) => api.get('/schedule', { params }),
  delete: (id) => api.delete(`/schedule/${id}`),
};
