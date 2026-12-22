import api from './api';
import { demoAdminApi, isDemoMode } from './demoService';

export const adminService = {
  getDashboardStats: async () => {
    if (isDemoMode) return demoAdminApi.dashboard();
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  getUsers: async () => {
    if (isDemoMode) return demoAdminApi.users();
    const response = await api.get('/admin/users');
    return response.data;
  },

  createUser: async (userData) => {
    if (isDemoMode) return demoAdminApi.createUser(userData);
    const response = await api.post('/admin/users', userData);
    return response.data;
  },

  updateUser: async (id, userData) => {
    if (isDemoMode) return demoAdminApi.updateUser(id, userData);
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data;
  },

  deleteUser: async (id) => {
    if (isDemoMode) return demoAdminApi.deleteUser(id);
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  getTeams: async () => {
    if (isDemoMode) return demoAdminApi.teams();
    const response = await api.get('/admin/teams');
    return response.data;
  },

  createTeam: async (teamData) => {
    if (isDemoMode) return demoAdminApi.createTeam(teamData);
    const response = await api.post('/admin/teams', teamData);
    return response.data;
  },

  updateTeam: async (id, teamData) => {
    if (isDemoMode) return demoAdminApi.updateTeam(id, teamData);
    const response = await api.put(`/admin/teams/${id}`, teamData);
    return response.data;
  },

  optimizeRoutes: async (params = {}) => {
    if (isDemoMode) return demoAdminApi.optimizeRoutes(params);
    const response = await api.get('/admin/optimize-routes', { params });
    return response.data;
  },

  getPasswordResetRequests: async () => {
    if (isDemoMode) return demoAdminApi.passwordResetRequests();
    const response = await api.get('/admin/password-reset-requests');
    return response.data;
  },

  resetUserPassword: async (userId, newPassword) => {
    if (isDemoMode) return demoAdminApi.resetUserPassword(userId, newPassword);
    const response = await api.post(`/admin/reset-password/${userId}`, { newPassword });
    return response.data;
  },
};
