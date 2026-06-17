import api from './api';

export const adminService = {
  async getDashboardStats() {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  async getUsers(params = {}) {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  async getUser(id) {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  async updateUser(id, data) {
    const response = await api.put(`/admin/users/${id}`, data);
    return response.data;
  },

  async deleteUser(id) {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  async getPendingAalims(params = {}) {
    const response = await api.get('/admin/aalims/pending', { params });
    return response.data;
  },

  async verifyAalim(id, data) {
    const response = await api.post(`/admin/aalims/${id}/verify`, data);
    return response.data;
  },

  async getReports(params = {}) {
    const response = await api.get('/admin/reports', { params });
    return response.data;
  },

  async getLogs(params = {}) {
    const response = await api.get('/admin/logs', { params });
    return response.data;
  },

  async deleteContent(id) {
    const response = await api.delete(`/admin/content/${id}`);
    return response.data;
  },
};

export const { getDashboardStats, getUsers, getUser, updateUser, deleteUser, getPendingAalims, verifyAalim, getReports, getLogs, deleteContent } = adminService;

export default adminService;
