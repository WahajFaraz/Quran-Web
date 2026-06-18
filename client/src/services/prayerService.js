import api from './api';

export const prayerService = {
  async getPrayerTimes(lat, lng, date, method = 2) {
    const response = await api.get('/prayer/times', {
      params: { latitude: lat, longitude: lng, date, method },
    });
    return response.data;
  },

  async getQiblaDirection(lat, lng) {
    const response = await api.get('/prayer/qibla', {
      params: { latitude: lat, longitude: lng },
    });
    return response.data;
  },

  async getNearbyMasjids(lat, lng, radius = 5000) {
    const response = await api.get('/prayer/masjids', {
      params: { latitude: lat, longitude: lng, radius },
    });
    return response.data;
  },

  async setLocationPreference(data) {
    const response = await api.post('/prayer/location', data);
    return response.data;
  },

  async getAzanSchedule(lat, lng, method = 2) {
    const response = await api.get('/prayer/azan', {
      params: { latitude: lat, longitude: lng, method },
    });
    return response.data;
  },
};

export default prayerService;
