import api from './api';

export const qaService = {
  async getQuestions(params = {}) {
    const response = await api.get('/qa/questions', { params });
    return response.data;
  },

  async getQuestion(id) {
    const response = await api.get(`/qa/questions/${id}`);
    return response.data;
  },

  async createQuestion(data) {
    const response = await api.post('/qa/questions', data);
    return response.data;
  },

  async updateQuestion(id, data) {
    const response = await api.put(`/qa/questions/${id}`, data);
    return response.data;
  },

  async deleteQuestion(id) {
    const response = await api.delete(`/qa/questions/${id}`);
    return response.data;
  },

  async searchQuestions(query) {
    const response = await api.get('/qa/questions/search', {
      params: { q: query },
    });
    return response.data;
  },

  async voteQuestion(id, vote) {
    const response = await api.post(`/qa/questions/${id}/vote`, { vote });
    return response.data;
  },

  async submitAnswer(questionId, data) {
    const response = await api.post(`/qa/questions/${questionId}/answers`, data);
    return response.data;
  },

  async getAnswers(questionId) {
    const response = await api.get(`/qa/questions/${questionId}/answers`);
    return response.data;
  },

  async acceptAnswer(answerId) {
    const response = await api.post(`/qa/answers/${answerId}/accept`);
    return response.data;
  },

  async voteAnswer(answerId, vote) {
    const response = await api.post(`/qa/answers/${answerId}/vote`, { vote });
    return response.data;
  },

  async deleteAnswer(answerId) {
    const response = await api.delete(`/qa/answers/${answerId}`);
    return response.data;
  },

  async getMyQuestions() {
    const response = await api.get('/qa/my-questions');
    return response.data;
  },

  async getPendingAnswers() {
    const response = await api.get('/qa/my-pending-answers');
    return response.data;
  },
};

export default qaService;
