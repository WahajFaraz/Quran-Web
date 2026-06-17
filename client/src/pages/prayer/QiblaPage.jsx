import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCompass, FiMapPin, FiTarget, FiNavigation, FiInfo, FiRefreshCw } from 'react-icons/fi';
import prayerService from '../../services/prayerService';
import { useGeolocation } from '../../hooks/useGeolocation';
import QiblaCompass from '../../components/common/QiblaCompass';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import toast from 'react-hot-toast';

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 25 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45 } } };

const hadith = {
  text: 'The Prophet ﷺ said: "Between the east and the west is the Qibla."',
  source: 'Jami At-Tirmidhi 342',
};

export default function QiblaPage() {
  const geo = useGeolocation();
  const [direction, setDirection] = useState(null);
  const [distance, setDistance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (geo.latitude && geo.longitude) {
      fetchQibla(geo.latitude, geo.longitude);
    }
  }, [geo.latitude, geo.longitude]);

  const fetchQibla = async (lat, lng) => {
    setLoading(true);
    setError(null);
    try {
      const data = await prayerService.getQiblaDirection(lat, lng);
      setDirection(data.direction);
      setDistance(data.distance || null);
    } catch (err) {
      setError(err.message || 'Failed to get Qibla direction');
    } finally {
      setLoading(false);
    }
  };

  const handleFindQibla = () => {
    if (!geo.latitude && !geo.longitude) {
      geo.requestPosition();
    } else {
      fetchQibla(geo.latitude, geo.longitude);
    }
  };

  const getCardinalDirection = (deg) => {
    if (deg === null || deg === undefined) return '—';
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-gray-900 to-gray-950 py-14 lg:py-20">
        <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 text-amber-300 text-xs font-semibold mb-5 border border-amber-500/20">
              <FiCompass className="w-3.5 h-3.5" />
              Find the Sacred Direction
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              Qibla Direction
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-emerald-200/80 max-w-2xl mx-auto">
              Find the exact direction to the Kaaba in Makkah from anywhere in the world.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {!geo.latitude && !geo.loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <FiCompass className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-6" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Location Required</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
                Allow location access to calculate the Qibla direction from your current position.
              </p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleFindQibla}
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold rounded-xl shadow-xl shadow-amber-500/25 transition-all"
              >
                <FiTarget className="w-5 h-5" />
                Find Qibla
              </motion.button>
            </motion.div>
          )}

          {geo.loading && (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" text="Detecting your location..." />
            </div>
          )}

          {error && (
            <ErrorMessage message={error} onRetry={handleFindQibla} />
          )}

          {geo.permission === 'denied' && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <FiInfo className="w-12 h-12 text-amber-500 mx-auto mb-4" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Location Permission Denied</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-4">
                Please enable location access in your browser settings to use the Qibla finder. You can also check your browser's address bar for the location icon.
              </p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleFindQibla}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
              >
                <FiRefreshCw className="w-4 h-4" />
                Try Again
              </motion.button>
            </motion.div>
          )}

          {loading && (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" text="Calculating Qibla direction..." />
            </div>
          )}

          {!loading && direction !== null && !error && (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12"
            >
              <motion.div variants={fadeUp} className="flex-shrink-0">
                <QiblaCompass direction={direction} />
              </motion.div>

              <motion.div variants={fadeUp} className="flex-1 space-y-5 w-full max-w-md">
                <div className="bg-white dark:bg-gray-900/80 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-5">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Your Location</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                        <FiMapPin className="w-4 h-4 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 dark:text-gray-500">Latitude</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{geo.latitude?.toFixed(4) || '—'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                        <FiMapPin className="w-4 h-4 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 dark:text-gray-500">Longitude</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{geo.longitude?.toFixed(4) || '—'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                        <FiNavigation className="w-4 h-4 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 dark:text-gray-500">Accuracy</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {geo.accuracy ? `${Math.round(geo.accuracy)}m` : '—'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-900/80 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-5">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Qibla Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                        <FiCompass className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 dark:text-gray-500">Direction</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                          {Math.round(direction)}° {getCardinalDirection(direction)}
                        </p>
                      </div>
                    </div>
                    {distance && (
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                          <FiTarget className="w-4 h-4 text-emerald-500" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 dark:text-gray-500">Distance to Makkah</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {distance.toLocaleString()} km
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleFindQibla}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-medium rounded-xl shadow-lg shadow-amber-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <FiRefreshCw className="w-4 h-4" />
                  Recalculate
                </motion.button>
              </motion.div>
            </motion.div>
          )}

          {!loading && !error && direction !== null && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-10 max-w-3xl mx-auto"
            >
              <div className="bg-gradient-to-br from-emerald-50 to-amber-50 dark:from-emerald-900/20 dark:to-amber-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-800/30 p-6">
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                  <FiInfo className="w-4 h-4 text-amber-500" />
                  How to Find the Qibla Indoors
                </h3>
                <ol className="space-y-3 text-sm text-gray-600 dark:text-gray-400 list-decimal list-inside">
                  <li>Use a compass app on your phone to find the direction {Math.round(direction)}° ({getCardinalDirection(direction)}).</li>
                  <li>Stand facing this direction — this is the Qibla direction.</li>
                  <li>If using a physical compass, account for magnetic declination in your area.</li>
                  <li>Many modern mosques have prayer rugs or floor markings indicating the Qibla direction.</li>
                  <li>If you are unsure, make your best effort (ijtihad) and your prayer will be accepted, insha'Allah.</li>
                  <li>When traveling, most hotels now indicate the Qibla direction in each room with a ceiling sticker.</li>
                </ol>
              </div>

              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700/50 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400 italic leading-relaxed">
                  "{hadith.text}"
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">— {hadith.source}</p>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
