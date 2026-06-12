import api from './api';

export const attendanceService = {
  getAll: (params) => api.get('/attendance', { params }),
  markAttendance: (data) => api.post('/attendance', data),
  updateAttendance: (id, data) => api.put(`/attendance/${id}`, data),
  getStudentAttendance: (studentId, params) => api.get(`/attendance/student/${studentId}`, { params }),
  getFacultyAttendance: (params) => api.get('/attendance/faculty', { params }),
  exportAttendance: (params) => api.get('/attendance/export', { params, responseType: 'blob' }),
};
