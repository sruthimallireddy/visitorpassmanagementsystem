import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verify: () => api.post('/auth/verify')
};

export const userAPI = {
  getAll: (filters = {}) => api.get('/users', { params: filters }),
  getAllUsers: (filters = {}) => api.get('/users', { params: filters }),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  deactivate: (id) => api.put(`/users/${id}/deactivate`),
  activate: (id) => api.put(`/users/${id}/activate`),
  getByRole: (role) => api.get(`/users/role/${role}`),
  getUsersByRole: (role) => api.get(`/users/role/${role}`)
};

export const visitorAPI = {
  create: (data) => api.post('/visitors', data),
  getAll: (filters = {}) => api.get('/visitors', { params: filters }),
  getAllVisitors: (filters = {}) => api.get('/visitors', { params: filters }),
  getById: (id) => api.get(`/visitors/${id}`),
  update: (id, data) => api.put(`/visitors/${id}`, data),
  updateStatus: (id, status, reason) => api.put(`/visitors/${id}/status`, { status, rejectionReason: reason }),
  search: (query) => api.get('/visitors/search/query', { params: { query } }),
  searchVisitors: (query) => api.get('/visitors/search/query', { params: { query } }),
  getByStatus: (status) => api.get(`/visitors/status/${status}`),
  getVisitorsByStatus: (status) => api.get(`/visitors/status/${status}`)
};

export const appointmentAPI = {
  create: (data) => api.post('/appointments', data),
  getAll: (filters = {}) => api.get('/appointments', { params: filters }),
  getAllAppointments: (filters = {}) => api.get('/appointments', { params: filters }),
  getById: (id) => api.get(`/appointments/${id}`),
  approve: (id, remark) => api.put(`/appointments/${id}/approve`, { approvalRemark: remark }),
  reject: (id, remark) => api.put(`/appointments/${id}/reject`, { approvalRemark: remark }),
  cancel: (id) => api.put(`/appointments/${id}/cancel`),
  getByHost: (hostId) => api.get(`/appointments/host/${hostId}`),
  getPending: () => api.get('/appointments/pending'),
  getPendingAppointments: () => api.get('/appointments/pending')
};

export const passAPI = {
  issue: (data) => api.post('/passes/issue', data),
  getById: (id) => api.get(`/passes/${id}`),
  getByNumber: (passNumber) => api.get(`/passes/number/${passNumber}`),
  getAll: (filters = {}) => api.get('/passes', { params: filters }),
  getAllPasses: (filters = {}) => api.get('/passes', { params: filters }),
  verify: (passNumber) => api.post('/passes/verify', { passNumber }),
  cancel: (id) => api.put(`/passes/${id}/cancel`),
  getByVisitor: (visitorId) => api.get(`/passes/visitor/${visitorId}`)
};

export const checkLogAPI = {
  checkIn: (data) => api.post('/check-logs/check-in', data),
  checkOut: (data) => api.post('/check-logs/check-out', data),
  getAll: (filters = {}) => api.get('/check-logs', { params: filters }),
  getById: (id) => api.get(`/check-logs/${id}`),
  getActive: () => api.get('/check-logs/active'),
  getActiveVisitors: () => api.get('/check-logs/active'),
  getVisitorHistory: (visitorId) => api.get(`/check-logs/visitor/${visitorId}`),
  getTodayStats: () => api.get('/check-logs/stats/today')
};

export const reportAPI = {
  getDashboardStats: () => api.get('/reports/dashboard/stats'),
  getVisitorReport: (filters = {}) => api.get('/reports/visitors', { params: filters }),
  getCheckLogReport: (filters = {}) => api.get('/reports/check-logs', { params: filters }),
  getDailyStats: (days) => api.get('/reports/daily-stats', { params: { days } }),
  getTopVisitors: (limit) => api.get('/reports/top-visitors', { params: { limit } }),
  getEmployeeStats: () => api.get('/reports/employee-stats'),
  exportVisitors: (filters = {}) => api.get('/reports/export/visitors', { params: filters, responseType: 'blob' }),
  exportCheckLogs: (filters = {}) => api.get('/reports/export/check-logs', { params: filters, responseType: 'blob' })
};

export default api;
