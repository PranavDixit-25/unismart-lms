import api from './api';

export const authService = {
  requestOTP: (email, role) => api.post('/auth/request-otp', { email, role }),
  verifyOTP: (email, otp, role) => api.post('/auth/verify-otp', { email, otp, role }),
  getMe: () => api.get('/auth/me'),
};
