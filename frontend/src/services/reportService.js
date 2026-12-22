import api from './api';
import { demoReportsApi, isDemoMode } from './demoService';

export const reportService = {
  createReport: async (reportData) => {
    if (isDemoMode) return demoReportsApi.create(reportData);
    const body = new FormData();
    Object.entries(reportData).forEach(([key, value]) => {
      if (key === 'images') value.forEach((file) => body.append('images', file));
      else body.append(key, value);
    });
    const response = await api.post('/reports', body, { headers: { 'Content-Type': 'multipart/form-data' } });
    return response.data;
  },

  getReports: async (params = {}) => {
    if (isDemoMode) return demoReportsApi.list(params);
    const response = await api.get('/reports', { params });
    return response.data;
  },

  getReportById: async (id) => {
    if (isDemoMode) return demoReportsApi.get(id);
    const response = await api.get(`/reports/${id}`);
    return response.data;
  },

  updateReportStatus: async (id, status, note, afterImage) => {
    if (isDemoMode) return demoReportsApi.updateStatus(id, status, note, afterImage);
    if (afterImage) {
      const body = new FormData();
      body.append('status', status);
      if (note) body.append('note', note);
      body.append('after', afterImage);
      const response = await api.put(`/reports/${id}/status`, body, { headers: { 'Content-Type': 'multipart/form-data' } });
      return response.data;
    }
    const response = await api.put(`/reports/${id}/status`, { status, note });
    return response.data;
  },

  assignReport: async (id, assignmentData) => {
    if (isDemoMode) return demoReportsApi.assign(id, assignmentData);
    const response = await api.put(`/reports/${id}/assign`, assignmentData);
    return response.data;
  },

  getNearbyReports: async (latitude, longitude, radius = 5000) => {
    if (isDemoMode) return demoReportsApi.nearby(latitude, longitude, radius);
    const response = await api.get('/reports/nearby', {
      params: { latitude, longitude, radius },
    });
    return response.data;
  },
};
