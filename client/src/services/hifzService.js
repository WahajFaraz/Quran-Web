import api from './api';

export const hifzService = {
  async getProgress() {
    const response = await api.get('/hifz/progress');
    return response.data;
  },

  async addRecord(data) {
    const response = await api.post('/hifz/records', data);
    return response.data;
  },

  async updateRecord(id, data) {
    const response = await api.put(`/hifz/records/${id}`, data);
    return response.data;
  },

  async deleteRecord(id) {
    const response = await api.delete(`/hifz/records/${id}`);
    return response.data;
  },

  async getRecordsBySurah(surahNum) {
    const response = await api.get(`/hifz/records/surah/${surahNum}`);
    return response.data;
  },

  async getGoals() {
    const response = await api.get('/hifz/goals');
    return response.data;
  },

  async updateGoals(data) {
    const response = await api.put('/hifz/goals', data);
    return response.data;
  },

  async getRevisionSchedule() {
    const response = await api.get('/hifz/revision');
    return response.data;
  },

  async getStreaks() {
    const response = await api.get('/hifz/streaks');
    return response.data;
  },
};

export default hifzService;
