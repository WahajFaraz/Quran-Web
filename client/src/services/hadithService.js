import api from './api';

export const hadithService = {
  async getBooks() {
    const response = await api.get('/hadith/books');
    return response.data;
  },

  async getChapters(bookSlug) {
    const response = await api.get(`/hadith/books/${bookSlug}/chapters`);
    return response.data;
  },

  async getHadithByChapter(bookSlug, chapterNum) {
    const response = await api.get(`/hadith/books/${bookSlug}/chapters/${chapterNum}`);
    return response.data;
  },

  async getHadith(id) {
    const response = await api.get(`/hadith/${id}`);
    return response.data;
  },

  async searchHadith(query) {
    const response = await api.get('/hadith/search', { params: { q: query } });
    return response.data;
  },

  async getRandomHadith() {
    const response = await api.get('/hadith/random');
    return response.data;
  },

  async getHadithByGrade(grade) {
    const response = await api.get(`/hadith/grade/${grade}`);
    return response.data;
  },
};

export default hadithService;
