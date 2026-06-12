import api from './api';

export const aiService = {
  getInsights: (params) => api.get('/ai/insights', { params }),
  getStudentRisk: (studentId) => api.get(`/ai/insights/student/${studentId}`),
  getDashboardStats: () => api.get('/ai/dashboard-stats'),
};
