import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  FiClock, FiMapPin, FiCalendar, FiSettings, FiRefreshCw,
  FiChevronLeft, FiChevronRight, FiVolume2, FiVolumeX,
  FiSunrise, FiSun, FiCloud, FiSunset, FiMoon,
} from 'react-icons/fi';
import prayerService from '../../services/prayerService';
import { useGeolocation } from '../../hooks/useGeolocation';
import { PRAYER_METHODS } from '../../utils/constants';
import { formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import PrayerTimeCard from '../../components/prayer/PrayerTimeCard';
import toast from 'react-hot-toast';

const prayerMeta = [
  { id: 'fajr', name: 'Fajr', nameArabic: 'الفجر', icon: FiMoon },
  { id: 'sunrise', name: 'Sunrise', nameArabic: 'الشروق', icon: FiSunrise },
  { id: 'dhuhr', name: 'Dhuhr', nameArabic: 'الظهر', icon: FiSun },
  { id: 'asr', name: 'Asr', nameArabic: 'العصر', icon: FiCloud },
  { id: 'maghrib', name: 'Maghrib', nameArabic: 'المغرب', icon: FiSunset },
  { id: 'isha', name: 'Isha', nameArabic: 'العشاء', icon: FiMoon },
];

function parseTime(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return null;
  const now = new Date();
  now.setHours(h, m, 0, 0);
  return now;
}

function getNextPrayer(prayers) {
  const now = new Date();
  for (const p of prayers) {
    if (!p.time) continue;
    const t = parseTime(p.time);
    if (t && t > now) return p;
  }
  return prayers.find((p) => p.time && p.id !== 'sunrise') || null;
}

function getCountdown(targetTime) {
  if (!targetTime) return null;
  const diff = targetTime.getTime() - Date.now();
  if (diff <= 0) return null;
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { hours, minutes, seconds, total: diff };
}

const citySuggestions = [
  'Makkah', 'Madinah', 'Riyadh', 'Jeddah', 'Dammam', 'Cairo', 'Alexandria',
  'Istanbul', 'Ankara', 'Tehran', 'Mashhad', 'Kuala Lumpur', 'Jakarta',
  'Karachi', 'Lahore', 'Islamabad', 'Dhaka', 'Chittagong', 'Kabul',
  'Dubai', 'Abu Dhabi', 'Kuwait City', 'Muscat', 'Doha', 'Manama',
  'Amman', 'Damascus', 'Baghdad', 'Beirut', 'Casablanca', 'Rabat',
  'Algiers', 'Tunis', 'Tripoli', 'Khartoum', 'Mogadishu', 'Nairobi',
  'London', 'Paris', 'Berlin', 'New York', 'Los Angeles', 'Toronto',
  'Sydney', 'Melbourne', 'Cape Town', 'Durban',
];

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { hidden: { opacity: 0, y: 25 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } } };

export default function PrayerTimes() {
  const geo = useGeolocation();
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [method, setMethod] = useState(2);
  const [azanSound, setAzanSound] = useState(false);
  const [monthlyData, setMonthlyData] = useState(null);
  const [showMonthly, setShowMonthly] = useState(false);
  const [cityInput, setCityInput] = useState('');
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const [city, setCity] = useState('');
  const [countdown, setCountdown] = useState(null);
  const [nextPrayerId, setNextPrayerId] = useState(null);

  useEffect(() => {
    if (geo.latitude && geo.longitude) {
      fetchPrayerTimes(geo.latitude, geo.longitude);
    }
  }, [geo.latitude, geo.longitude, selectedDate, method]);

  const fetchPrayerTimes = useCallback(async (lat, lng) => {
    setLoading(true);
    setError(null);
    try {
      const data = await prayerService.getPrayerTimes(lat, lng, selectedDate, method);
      setPrayerTimes(data);
    } catch (err) {
      setError(err.message || 'Failed to load prayer times');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, method]);

  const handleUseLocation = () => {
    geo.requestPosition();
  };

  const handleCitySelect = (c) => {
    setCity(c);
    setCityInput(c);
    setShowCitySuggestions(false);
    if (geo.latitude && geo.longitude) {
      fetchPrayerTimes(geo.latitude, geo.longitude);
    }
  };

  const handleSaveLocation = async () => {
    try {
      if (geo.latitude && geo.longitude) {
        await prayerService.setLocationPreference({
          latitude: geo.latitude,
          longitude: geo.longitude,
          city: cityInput || 'Unknown',
        });
        toast.success('Location saved');
      }
    } catch {
      toast.error('Failed to save location');
    }
  };

  const changeDate = (days) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const toggleAzan = () => {
    setAzanSound(!azanSound);
    toast.success(azanSound ? 'Azan sound off' : 'Azan sound on');
  };

  const prayers = prayerTimes?.timings
    ? prayerMeta.map((meta) => ({
        ...meta,
        time: prayerTimes.timings[meta.id === 'sunrise' ? 'Sunrise' : meta.name] || '',
      })).filter((p) => p.time)
    : [];

  const now = new Date();
  const prayersWithStatus = prayers.map((p) => {
    const t = parseTime(p.time);
    return { ...p, isPassed: t ? t <= now : false };
  });

  const nextPrayer = getNextPrayer(prayersWithStatus);
  const nextPrayerTime = nextPrayer ? parseTime(nextPrayer.time) : null;

  useEffect(() => {
    if (nextPrayerTime) {
      setNextPrayerId(nextPrayer.id);
      setCountdown(getCountdown(nextPrayerTime));
      const interval = setInterval(() => {
        setCountdown(getCountdown(nextPrayerTime));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [nextPrayer, nextPrayerTime]);

  useEffect(() => {
    if (showMonthly && geo.latitude && geo.longitude) {
      prayerService.getPrayerTimes(geo.latitude, geo.longitude, selectedDate, method)
        .then((d) => setMonthlyData(d))
        .catch(() => {});
    }
  }, [showMonthly, geo.latitude, geo.longitude, selectedDate, method]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-gray-900 to-gray-950 py-14 lg:py-20">
        <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 text-amber-300 text-xs font-semibold mb-5 border border-amber-500/20">
              <FiClock className="w-3.5 h-3.5" />
              Accurate Prayer Times
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              Prayer Times
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-emerald-200/80 max-w-2xl mx-auto">
              Accurate prayer times based on your location with multiple calculation methods.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <section className="relative -mt-6 pb-6">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-black/30 border border-gray-100 dark:border-gray-800 p-5 sm:p-6"
          >
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative">
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Location</label>
                <div className="relative">
                  <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={cityInput}
                    onChange={(e) => { setCityInput(e.target.value); setShowCitySuggestions(true); }}
                    onFocus={() => setShowCitySuggestions(true)}
                    placeholder="City name..."
                    className="w-full pl-10 pr-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-amber-500 outline-none"
                  />
                  {showCitySuggestions && cityInput && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-20 max-h-48 overflow-y-auto">
                      {citySuggestions
                        .filter((c) => c.toLowerCase().includes(cityInput.toLowerCase()))
                        .slice(0, 8)
                        .map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => handleCitySelect(c)}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          >
                            {c}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={handleUseLocation}
                    disabled={geo.loading}
                    className="flex-1 text-xs px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors disabled:opacity-50"
                  >
                    {geo.loading ? 'Detecting...' : 'Use My Location'}
                  </button>
                  <button
                    onClick={handleSaveLocation}
                    className="text-xs px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  >
                    Save
                  </button>
                </div>
                {geo.error && (
                  <p className="text-xs text-red-500 mt-1">{geo.error}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Date</label>
                <div className="flex items-center gap-2">
                  <button onClick={() => changeDate(-1)} className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 hover:text-amber-500 transition-colors">
                    <FiChevronLeft className="w-4 h-4" />
                  </button>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="flex-1 px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-gray-100 focus:border-amber-500 outline-none"
                  />
                  <button onClick={() => changeDate(1)} className="p-2 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 hover:text-amber-500 transition-colors">
                    <FiChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {formatDate(selectedDate, 'full')}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(Number(e.target.value))}
                  className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-gray-100 focus:border-amber-500 outline-none"
                >
                  {PRAYER_METHODS.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Options</label>
                <div className="flex gap-2">
                  <button
                    onClick={toggleAzan}
                    className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      azanSound
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {azanSound ? <FiVolume2 className="w-4 h-4" /> : <FiVolumeX className="w-4 h-4" />}
                    <span className="text-xs">Azan</span>
                  </button>
                  <button
                    onClick={() => setShowMonthly(!showMonthly)}
                    className={`flex-1 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      showMonthly
                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                        : 'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Monthly
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {loading && (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" text="Fetching prayer times..." />
        </div>
      )}

      {error && !loading && (
        <div className="max-w-4xl mx-auto px-4">
          <ErrorMessage message={error} onRetry={() => geo.latitude && geo.longitude && fetchPrayerTimes(geo.latitude, geo.longitude)} />
        </div>
      )}

      {!loading && !error && !geo.latitude && (
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <FiMapPin className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Location Required</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Enable location access or enter a city name to get accurate prayer times.</p>
          <button
            onClick={handleUseLocation}
            className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/25 hover:from-amber-600 hover:to-amber-700 transition-all"
          >
            <FiRefreshCw className="w-4 h-4 mr-2 inline-block" />
            Enable Location
          </button>
        </div>
      )}

      {!loading && !error && prayersWithStatus.length > 0 && (
        <>
          {nextPrayer && countdown && countdown.total > 0 && (
            <section className="pb-6">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center bg-gradient-to-r from-emerald-900/90 via-gray-900/90 to-amber-900/70 rounded-2xl border border-emerald-800/30 p-6 shadow-xl backdrop-blur-sm"
                >
                  <p className="text-xs text-emerald-300/80 uppercase tracking-widest mb-2">Next Prayer</p>
                  <p className="text-2xl font-bold text-white mb-2">{nextPrayer.name} ({nextPrayer.nameArabic})</p>
                  <p className="text-4xl md:text-5xl font-mono font-bold text-amber-400 tabular-nums">
                    {String(countdown.hours).padStart(2, '0')}:{String(countdown.minutes).padStart(2, '0')}:{String(countdown.seconds).padStart(2, '0')}
                  </p>
                  <p className="text-sm text-emerald-200/60 mt-2">Time remaining until {nextPrayer.name}</p>
                </motion.div>
              </div>
            </section>
          )}

          <section className="pb-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
                variants={stagger}
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {prayersWithStatus.map((p, idx) => (
                  <PrayerTimeCard
                    key={p.id}
                    prayer={p}
                    isNext={p.id === nextPrayerId}
                    index={idx}
                  />
                ))}
              </motion.div>
            </div>
          </section>
        </>
      )}

      {showMonthly && monthlyData && (
        <section className="pb-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Monthly Schedule</h2>
              <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm bg-white dark:bg-gray-900/80">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Date</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Fajr</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Sunrise</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Dhuhr</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Asr</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Maghrib</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Isha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: 7 }).map((_, i) => {
                      const d = new Date(selectedDate);
                      d.setDate(d.getDate() + i);
                      const dateStr = d.toISOString().split('T')[0];
                      // Display placeholder rows; real data would come from API
                      return (
                        <tr key={i} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                          <td className="px-4 py-3 text-gray-900 dark:text-gray-100 font-medium">{formatDate(dateStr, 'short')}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{prayerTimes?.timings?.Fajr || '—'}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{prayerTimes?.timings?.Sunrise || '—'}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{prayerTimes?.timings?.Dhuhr || '—'}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{prayerTimes?.timings?.Asr || '—'}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{prayerTimes?.timings?.Maghrib || '—'}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{prayerTimes?.timings?.Isha || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 italic">
                * Showing 7-day schedule. Full monthly data available with premium subscription.
              </p>
            </motion.div>
          </div>
        </section>
      )}
    </div>
  );
}
