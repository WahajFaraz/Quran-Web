import api from './api';

export const quranService = {
  async getSurahs() {
    const response = await api.get('/quran/surahs');
    return response.data;
  },

  async getSurah(id) {
    const response = await api.get(`/quran/surahs/${id}`);
    return response.data;
  },

  async getJuz(id) {
    const response = await api.get(`/quran/juz/${id}`);
    return response.data;
  },

  async getAyah(surahNum, ayahNum) {
    const response = await api.get(`/quran/ayah/${surahNum}/${ayahNum}`);
    return response.data;
  },

  async searchQuran(query) {
    const response = await api.get('/quran/search', { params: { q: query } });
    return response.data;
  },

  async getBookmarks() {
    const response = await api.get('/quran/bookmarks');
    return response.data;
  },

  async addBookmark(data) {
    const response = await api.post('/quran/bookmarks', data);
    return response.data;
  },

  async removeBookmark(id) {
    const response = await api.delete(`/quran/bookmarks/${id}`);
    return response.data;
  },

  async getReadingHistory() {
    const response = await api.get('/quran/reading-history');
    return response.data;
  },

  async saveReadingPosition(data) {
    const response = await api.post('/quran/reading-position', data);
    return response.data;
  },

  async getLastRead() {
    const response = await api.get('/quran/last-read');
    return response.data;
  },

  async getTafseer(surahNum, ayahNum) {
    const response = await api.get(`/quran/tafseer/${surahNum}/${ayahNum}`);
    return response.data;
  },

  async getAudio(surahNum, qariId) {
    const response = await api.get(`/quran/audio/${surahNum}/${qariId}`);
    return response.data;
  },

  async getAllAyahs() {
    const response = await api.get('/quran/all');
    return response.data;
  },
};

export default quranService;
