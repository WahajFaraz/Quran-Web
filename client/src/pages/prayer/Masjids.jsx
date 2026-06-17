import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiMapPin, FiSearch, FiGrid, FiList, FiNavigation,
  FiStar, FiClock, FiHome, FiPhone, FiExternalLink,
  FiRefreshCw,
} from 'react-icons/fi';
import prayerService from '../../services/prayerService';
import { useGeolocation } from '../../hooks/useGeolocation';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

function StarRating({ rating }) {
  if (!rating) return null;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <FiStar
          key={i}
          className={`w-3 h-3 ${i < Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}`}
        />
      ))}
      <span className="text-xs text-gray-400 dark:text-gray-500 ml-1">({rating.toFixed(1)})</span>
    </div>
  );
}

export default function Masjids() {
  const geo = useGeolocation();
  const [masjids, setMasjids] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('list');

  useEffect(() => {
    if (geo.latitude && geo.longitude) {
      fetchMasjids(geo.latitude, geo.longitude);
    }
  }, [geo.latitude, geo.longitude]);

  const fetchMasjids = async (lat, lng) => {
    setLoading(true);
    setError(null);
    try {
      const data = await prayerService.getNearbyMasjids(lat, lng);
      setMasjids(data?.masjids || data || []);
    } catch (err) {
      setError(err.message || 'Failed to load nearby masjids');
    } finally {
      setLoading(false);
    }
  };

  const handleFindNearMe = () => {
    if (!geo.latitude && !geo.longitude) {
      geo.requestPosition();
    } else {
      fetchMasjids(geo.latitude, geo.longitude);
    }
  };

  const filteredMasjids = masjids.filter((m) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (m.name && m.name.toLowerCase().includes(q))
      || (m.address && m.address.toLowerCase().includes(q));
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-gray-900 to-gray-950 py-14 lg:py-20">
        <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 text-amber-300 text-xs font-semibold mb-5 border border-amber-500/20">
              <FiHome className="w-3.5 h-3.5" />
              Houses of Allah
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              Nearby Masjids
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-emerald-200/80 max-w-2xl mx-auto">
              Find masjids and Islamic centers near your location.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <section className="relative -mt-6 pb-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-black/30 border border-gray-100 dark:border-gray-800 p-4 sm:p-6"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search masjid by name or address..."
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30 outline-none transition-all"
                />
              </div>
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleFindNearMe}
                  disabled={geo.loading}
                  className="px-5 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <FiNavigation className="w-4 h-4" />
                  {geo.loading ? 'Detecting...' : 'Find Near Me'}
                </motion.button>
                <div className="flex rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-3 transition-colors ${viewMode === 'list' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' : 'bg-white dark:bg-gray-900 text-gray-400 hover:text-gray-600'}`}
                    aria-label="List view"
                  >
                    <FiList className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-3 transition-colors ${viewMode === 'grid' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' : 'bg-white dark:bg-gray-900 text-gray-400 hover:text-gray-600'}`}
                    aria-label="Grid view"
                  >
                    <FiGrid className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {geo.error && (
              <p className="text-xs text-red-500 mt-2">{geo.error}</p>
            )}
          </motion.div>
        </div>
      </section>

      {loading && (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" text="Finding nearby masjids..." />
        </div>
      )}

      {error && !loading && (
        <div className="max-w-5xl mx-auto px-4">
          <ErrorMessage message={error} onRetry={() => geo.latitude && geo.longitude && fetchMasjids(geo.latitude, geo.longitude)} />
        </div>
      )}

      {!loading && !error && !geo.latitude && (
        <div className="max-w-5xl mx-auto px-4 py-16 text-center">
          <FiMapPin className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Location Required</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Enable location access to find masjids near you.</p>
          <button
            onClick={handleFindNearMe}
            className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/25 hover:from-amber-600 hover:to-amber-700 transition-all"
          >
            <FiNavigation className="w-4 h-4 mr-2 inline-block" />
            Find Near Me
          </button>
        </div>
      )}

      {!loading && !error && geo.latitude && filteredMasjids.length === 0 && (
        <div className="max-w-5xl mx-auto px-4">
          <EmptyState
            icon={FiHome}
            title={searchQuery ? 'No masjids found' : 'No masjids nearby'}
            description={searchQuery ? 'Try a different search term.' : 'No masjids found in your area. Try expanding your search radius.'}
            actionLabel={searchQuery ? undefined : 'Refresh'}
            onAction={searchQuery ? undefined : handleFindNearMe}
          />
        </div>
      )}

      {!loading && !error && filteredMasjids.length > 0 && (
        <section className="pb-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Found <strong className="text-gray-900 dark:text-gray-100">{filteredMasjids.length}</strong> masjid{filteredMasjids.length !== 1 ? 's' : ''} near you
              </p>
            </div>

            {/* Simplified map view */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 bg-gray-100 dark:bg-gray-800 rounded-2xl h-48 sm:h-64 overflow-hidden relative border border-gray-200 dark:border-gray-700"
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <FiMapPin className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Map view with {filteredMasjids.length} masjid{filteredMasjids.length !== 1 ? 's' : ''}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    Latitude: {geo.latitude?.toFixed(4)} | Longitude: {geo.longitude?.toFixed(4)}
                  </p>
                </div>
              </div>
              {filteredMasjids.slice(0, 5).map((m, i) => (
                <div
                  key={m.id || i}
                  className="absolute w-3 h-3 bg-amber-500 rounded-full border-2 border-white dark:border-gray-800 shadow-lg"
                  style={{
                    left: `${15 + (i * 17) % 70}%`,
                    top: `${20 + (i * 13) % 60}%`,
                  }}
                  title={m.name}
                />
              ))}
            </motion.div>

            {viewMode === 'list' ? (
              <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-3">
                {filteredMasjids.map((masjid, idx) => (
                  <motion.div
                    key={masjid.id || idx}
                    variants={fadeUp}
                    className="bg-white dark:bg-gray-900/80 rounded-xl border border-gray-100 dark:border-gray-800 p-4 sm:p-5 hover:shadow-md hover:border-amber-200/50 dark:hover:border-amber-800/50 transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                        <FiHome className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">{masjid.name}</h3>
                            {masjid.distance !== undefined && (
                              <Badge variant="info" size="sm">{masjid.distance < 1 ? `${Math.round(masjid.distance * 1000)}m` : `${masjid.distance.toFixed(1)}km`}</Badge>
                            )}
                          </div>
                          {masjid.rating && <StarRating rating={masjid.rating} />}
                        </div>
                        {masjid.address && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 flex items-center gap-1">
                            <FiMapPin className="w-3 h-3 shrink-0" />
                            {masjid.address}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-3 mt-3">
                          {masjid.phone && (
                            <a href={`tel:${masjid.phone}`} className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1">
                              <FiPhone className="w-3 h-3" /> {masjid.phone}
                            </a>
                          )}
                          {masjid.website && (
                            <a href={masjid.website} target="_blank" rel="noopener noreferrer" className="text-xs text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1">
                              <FiExternalLink className="w-3 h-3" /> Website
                            </a>
                          )}
                          {masjid.prayerTimes && masjid.prayerTimes.next && (
                            <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                              <FiClock className="w-3 h-3" /> Next: {masjid.prayerTimes.next}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={stagger}
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {filteredMasjids.map((masjid, idx) => (
                  <motion.div
                    key={masjid.id || idx}
                    variants={fadeUp}
                    className="bg-white dark:bg-gray-900/80 rounded-xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-md hover:border-amber-200/50 dark:hover:border-amber-800/50 transition-all"
                  >
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mb-3">
                      <FiHome className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-1">{masjid.name}</h3>
                    {masjid.distance !== undefined && (
                      <Badge variant="info" size="sm">{masjid.distance < 1 ? `${Math.round(masjid.distance * 1000)}m` : `${masjid.distance.toFixed(1)}km`}</Badge>
                    )}
                    {masjid.address && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">{masjid.address}</p>
                    )}
                    {masjid.rating && (
                      <div className="mt-2"><StarRating rating={masjid.rating} /></div>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
