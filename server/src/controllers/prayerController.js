const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../middleware/errorHandler');

const PRAYER_METHODS = {
  0: 'Shia Ithna-Ansari',
  1: 'University of Islamic Sciences, Karachi',
  2: 'Islamic Society of North America',
  3: 'Muslim World League',
  4: 'Umm Al-Qura, Makkah',
  5: 'Egyptian General Authority of Survey',
  7: 'Institute of Geophysics, University of Tehran',
  8: 'Gulf Region',
  9: 'Kuwait',
  10: 'Qatar',
  11: 'Majlis Ugama Islam Singapura, Singapore',
  12: 'Union Organization islamic de France',
  13: 'Diyanet İşleri Başkanlığı, Turkey',
  14: 'Spiritual Administration of Muslims of Russia',
  15: 'Moonsighting Committee',
  16: 'Dubai (experimental)',
};

exports.getPrayerTimes = asyncHandler(async (req, res, next) => {
  const { latitude, longitude, date, method } = req.query;

  if (!latitude || !longitude) {
    return next(new AppError('Latitude and longitude are required', 400));
  }

  const methodId = method || 2;
  const queryDate = date || new Date().toISOString().split('T')[0];

  const apiUrl = `https://api.aladhan.com/v1/timings/${queryDate}?latitude=${latitude}&longitude=${longitude}&method=${methodId}`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (data.code !== 200) {
      return next(new AppError('Failed to fetch prayer times', 502));
    }

    res.status(200).json({
      success: true,
      date: data.data.date,
      timings: data.data.timings,
      method: PRAYER_METHODS[methodId] || `Method ${methodId}`,
      meta: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        timezone: data.data.meta.timezone,
      },
    });
  } catch (error) {
    return next(new AppError('Prayer times service unavailable', 503));
  }
});

exports.getQiblaDirection = asyncHandler(async (req, res, next) => {
  const { latitude, longitude } = req.query;

  if (!latitude || !longitude) {
    return next(new AppError('Latitude and longitude are required', 400));
  }

  try {
    const apiUrl = `https://api.aladhan.com/v1/qibla/${latitude}/${longitude}`;
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (data.code !== 200) {
      return next(new AppError('Failed to fetch qibla direction', 502));
    }

    res.status(200).json({
      success: true,
      direction: data.data.direction,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
    });
  } catch (error) {
    return next(new AppError('Qibla direction service unavailable', 503));
  }
});

exports.getNearbyMasjids = asyncHandler(async (req, res, next) => {
  const { latitude, longitude, radius } = req.query;

  if (!latitude || !longitude) {
    return next(new AppError('Latitude and longitude are required', 400));
  }

  const searchRadius = radius || 5000;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=mosque&limit=20&bounded=1&viewbox=${parseFloat(longitude) - 0.1},${parseFloat(latitude) + 0.1},${parseFloat(longitude) + 0.1},${parseFloat(latitude) - 0.1}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'NurAlQuran/1.0' },
    });
    const data = await response.json();

    const masjids = data.map((place) => ({
      name: place.display_name.split(',')[0],
      address: place.display_name,
      latitude: parseFloat(place.lat),
      longitude: parseFloat(place.lon),
      distance: null,
    }));

    res.status(200).json({
      success: true,
      count: masjids.length,
      masjids,
    });
  } catch (error) {
    return next(new AppError('Masjid search service unavailable', 503));
  }
});

exports.setLocationPreference = asyncHandler(async (req, res) => {
  const { latitude, longitude, city, country, calculationMethod } = req.body;

  const preference = {
    userId: req.user._id,
    latitude,
    longitude,
    city: city || '',
    country: country || '',
    calculationMethod: calculationMethod || 2,
    updatedAt: new Date(),
  };

  res.status(200).json({
    success: true,
    message: 'Location preference saved',
    preference,
  });
});

exports.getAzanSchedule = asyncHandler(async (req, res) => {
  const { latitude, longitude, method } = req.query;

  if (!latitude || !longitude) {
    return next(new AppError('Latitude and longitude are required', 400));
  }

  const methodId = method || 2;
  const today = new Date().toISOString().split('T')[0];

  try {
    const apiUrl = `https://api.aladhan.com/v1/timings/${today}?latitude=${latitude}&longitude=${longitude}&method=${methodId}`;
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (data.code !== 200) {
      return next(new AppError('Failed to fetch azan schedule', 502));
    }

    const timings = data.data.timings;
    let nextPrayer = null;
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const currentMin = currentTime.getMinutes();

    const prayerOrder = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    for (const prayer of prayerOrder) {
      if (timings[prayer]) {
        const [h, m] = timings[prayer].split(':').map(Number);
        if (h > currentHour || (h === currentHour && m > currentMin)) {
          nextPrayer = { name: prayer, time: timings[prayer] };
          break;
        }
      }
    }

    res.status(200).json({
      success: true,
      date: today,
      timings,
      nextPrayer,
      calculationMethod: PRAYER_METHODS[methodId] || `Method ${methodId}`,
    });
  } catch (error) {
    return next(new AppError('Azan schedule service unavailable', 503));
  }
});
