import api from './api';

export const prayerService = {
  async getPrayerTimes(lat, lng, date, method = 2) {
    const response = await api.get('/prayer/times', {
      params: { lat, lng, date, method },
    });
    return response.data;
  },

  async getQiblaDirection(lat, lng) {
    const response = await api.get('/prayer/qibla', {
      params: { lat, lng },
    });
    return response.data;
  },

  async getNearbyMasjids(lat, lng, radius = 5000) {
    const response = await api.get('/prayer/masjids', {
      params: { lat, lng, radius },
    });
    return response.data;
  },

  async setLocationPreference(data) {
    const response = await api.post('/prayer/location', data);
    return response.data;
  },

  async getAzanSchedule() {
    const response = await api.get('/prayer/azan-schedule');
    return response.data;
  },
};

export default prayerService;
