import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBookOpen, FiBookmark, FiBarChart2, FiHelpCircle, FiClock, FiArrowRight, FiBook, FiMessageSquare, FiStar, FiTrendingUp, FiCalendar, FiAward } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { useBookmarks, useReadingHistory, useLastRead } from '../../hooks/useQuran';
import { useHifzProgress, useHifzStreaks } from '../../hooks/useHifz';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import { formatDate, getTimeAgo } from '../../utils/helpers';
import { SURAH_NAMES } from '../../utils/constants';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' } }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

function StatCard({ icon: Icon, label, value, suffix, color, index }) {
  return (
    <motion.div
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="relative group bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg shadow-gray-200/50 dark:shadow-black/20 p-5 hover:shadow-xl transition-all duration-300 overflow-hidden"
    >
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full bg-gradient-to-bl ${color} opacity-10`} />
      <div className="relative flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{label}</p>
          <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">{value ?? '—'}{suffix}</p>
        </div>
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg shrink-0`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  );
}

function QuickActionCard({ icon: Icon, title, description, to, color, onClick }) {
  const Component = onClick ? 'button' : Link;
  const props = onClick ? { onClick } : { to };

  return (
    <motion.div variants={fadeUp} whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}>
      <Component
        {...props}
        className={`group flex items-center gap-4 p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl border border-white/20 dark:border-gray-700/30 shadow-md hover:shadow-lg transition-all duration-300 w-full text-left`}
      >
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg shrink-0 group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{title}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{description}</p>
        </div>
        <FiArrowRight className="w-4 h-4 text-gray-400 group-hover:text-amber-500 group-hover:translate-x-1 transition-all shrink-0" />
      </Component>
    </motion.div>
  );
}

function GreetingSkeleton() {
  return (
    <div className="space-y-3">
      <div className="skeleton h-8 w-64 rounded-lg" />
      <div className="skeleton h-4 w-96 rounded-lg" />
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-white/80 dark:bg-gray-900/80 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
          <div className="skeleton h-3 w-20 rounded mb-3" />
          <div className="skeleton h-8 w-16 rounded" />
        </div>
      ))}
    </div>
  );
}

function SectionSkeleton() {
  return (
    <div className="bg-white/80 dark:bg-gray-900/80 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
      <div className="skeleton h-5 w-32 rounded mb-4" />
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <div className="skeleton h-10 w-10 rounded-lg shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-4 w-3/4 rounded" />
              <div className="skeleton h-3 w-1/2 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const dailyAyahs = [
  { arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا', surah: 'Ash-Sharh', ayah: 6, translation: 'Indeed, with hardship comes ease.' },
  { arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ', surah: 'Al-Baqarah', ayah: 152, translation: 'So remember Me; I will remember you.' },
  { arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ', surah: 'At-Talaq', ayah: 3, translation: 'And whoever relies upon Allah – then He is sufficient for him.' },
  { arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', surah: 'Al-Baqarah', ayah: 201, translation: 'Our Lord, give us in this world good and in the Hereafter good and protect us from the punishment of the Fire.' },
  { arabic: 'إِنَّ اللَّهَ يُحِبُّ التَّوَّابِينَ وَيُحِبُّ الْمُتَطَهِّرِينَ', surah: 'Al-Baqarah', ayah: 222, translation: 'Indeed, Allah loves those who are constantly repentant and loves those who purify themselves.' },
  { arabic: 'وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ', surah: 'Hud', ayah: 88, translation: 'And my success is not but through Allah.' },
    { arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي', surah: 'Ta-Ha', ayah: '25-26', translation: 'My Lord, expand for me my chest and ease for me my task.' },
];

function getDailyAyah() {
  const day = new Date().getDate();
  return dailyAyahs[day % dailyAyahs.length];
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: bookmarksData, isLoading: bmLoading, error: bmError } = useBookmarks();
  const { data: historyData, isLoading: historyLoading, error: historyError } = useReadingHistory();
  const { data: lastReadData, isLoading: lastReadLoading } = useLastRead();
  const lastRead = useMemo(() => {
    if (!lastReadData) return null;
    const record = lastReadData.lastRead || lastReadData;
    if (!record?.surahNumber) return null;
    return record;
  }, [lastReadData]);
  const { data: hifzData, isLoading: hifzLoading } = useHifzProgress();
  const { data: streakData } = useHifzStreaks();

  const bookmarks = useMemo(() => {
    if (!bookmarksData) return [];
    const arr = Array.isArray(bookmarksData) ? bookmarksData : bookmarksData.bookmarks || bookmarksData.data || [];
    return arr.slice(0, 5);
  }, [bookmarksData]);

  const history = useMemo(() => {
    if (!historyData) return [];
    const arr = Array.isArray(historyData) ? historyData : historyData.history || historyData.data || [];
    return arr.slice(0, 5);
  }, [historyData]);

  const hifzProgress = useMemo(() => {
    const p = hifzData?.progress;
    if (!p) return 0;
    return p.goal?.targetAyahsPerDay
      ? Math.min(Math.round((p.totalAyahsMemorized / (p.goal.targetAyahsPerDay * 30)) * 100), 100)
      : p.totalAyahsMemorized > 0 ? Math.min(Math.round((p.totalAyahsMemorized / 6236) * 100), 100) : 0;
  }, [hifzData]);

  const stats = useMemo(() => {
    const totalMinutes = history?.reduce?.((sum, h) => sum + (h.durationMinutes || 0), 0) || 0;
    const totalBookmarks = Array.isArray(bookmarksData) ? bookmarksData.length : bookmarksData?.bookmarks?.length || bookmarksData?.data?.length || 0;
    const questionsCount = user?.questionsCount || 0;
    return { totalMinutes, totalBookmarks, hifzProgress, questionsCount };
  }, [history, bookmarksData, hifzProgress, user]);

  const isLoading = bmLoading || historyLoading || lastReadLoading || hifzLoading;
  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  const ayah = getDailyAyah();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          {/* Greeting */}
          <motion.div variants={fadeUp} className="mb-8">
            {isLoading && !user ? (
              <GreetingSkeleton />
            ) : (
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-gray-900 p-6 md:p-8">
                <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
                <div className="relative">
                  <p className="text-emerald-200/80 text-sm font-medium">
                    {greeting}
                  </p>
                  <h1 className="text-2xl md:text-3xl font-bold text-white mt-1">
                    {user?.name || 'Dear User'} 🌙
                  </h1>
                  <p className="text-emerald-200/70 text-sm mt-1 max-w-lg">
                    Welcome to Nur Al-Quran. May your day be filled with blessings and barakah.
                  </p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Stats */}
          <motion.div variants={fadeUp} className="mb-8">
            {isLoading ? <StatsSkeleton /> : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={FiClock} label="Reading Time" value={stats.totalMinutes} suffix=" min" color="from-emerald-500 to-emerald-600" index={0} />
                <StatCard icon={FiBookmark} label="Bookmarks" value={stats.totalBookmarks} suffix="" color="from-amber-500 to-amber-600" index={1} />
                <StatCard icon={FiBarChart2} label="Hifz Progress" value={stats.hifzProgress} suffix="%" color="from-emerald-500 to-teal-500" index={2} />
                <StatCard icon={FiHelpCircle} label="Questions" value={stats.questionsCount} suffix="" color="from-amber-500 to-orange-500" index={3} />
              </div>
            )}
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={fadeUp} className="mb-8">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Quick Actions</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <QuickActionCard
                icon={FiBookOpen}
                title="Continue Reading"
                description={lastRead ? `${SURAH_NAMES[lastRead.surahNumber - 1] || 'Surah'} • Ayah ${lastRead.ayahNumber}` : 'Start reading Quran'}
                to={lastRead ? `/quran/surah/${lastRead.surahNumber}?ayah=${lastRead.ayahNumber}` : '/quran'}
                color="from-emerald-500 to-emerald-600"
              />
              <QuickActionCard
                icon={FiStar}
                title="Start Hifz Session"
                description="Memorize or revise"
                to="/dashboard/hifz"
                color="from-amber-500 to-amber-600"
              />
              <QuickActionCard
                icon={FiBook}
                title="Browse Hadith"
                description="Explore authentic collections"
                to="/hadith"
                color="from-emerald-500 to-teal-500"
              />
              <QuickActionCard
                icon={FiMessageSquare}
                title="Ask a Question"
                description="Get answers from scholars"
                to="/qa/ask"
                color="from-amber-500 to-orange-500"
              />
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {/* Recent Bookmarks */}
            <motion.div variants={fadeUp}>
              <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg shadow-gray-200/50 dark:shadow-black/20 p-5 h-full">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">Recent Bookmarks</h2>
                  <Link to="/dashboard/bookmarks" className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline">
                    View All
                  </Link>
                </div>
                {bmLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="skeleton h-12 rounded-lg" />
                    ))}
                  </div>
                ) : bmError ? (
                  <ErrorMessage message="Failed to load bookmarks" />
                ) : bookmarks.length === 0 ? (
                  <div className="py-8 text-center">
                    <FiBookmark className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">No bookmarks yet</p>
                    <Link to="/quran" className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline mt-1 inline-block">
                      Start reading
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {bookmarks.map((bm, i) => (
                      <button
                        key={bm._id || i}
                        onClick={() => navigate(`/quran/surah/${bm.surahNumber}?ayah=${bm.ayahNumber}`)}
                        className="flex items-center gap-3 w-full p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                          <FiBookmark className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                            {bm.surahName || `Surah ${bm.surahNumber}`} · Ayah {bm.ayahNumber}
                          </p>
                          <p className="text-xs text-gray-400">{formatDate(bm.createdAt || bm.date, 'relative')}</p>
                        </div>
                        <FiArrowRight className="w-4 h-4 text-gray-300 group-hover:text-amber-500 transition-colors shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Reading History */}
            <motion.div variants={fadeUp}>
              <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg shadow-gray-200/50 dark:shadow-black/20 p-5 h-full">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">Reading History</h2>
                  <Link to="/dashboard/history" className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline">
                    View All
                  </Link>
                </div>
                {historyLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="skeleton h-12 rounded-lg" />
                    ))}
                  </div>
                ) : historyError ? (
                  <ErrorMessage message="Failed to load history" />
                ) : history.length === 0 ? (
                  <div className="py-8 text-center">
                    <FiClock className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">No reading history</p>
                    <Link to="/quran" className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline mt-1 inline-block">
                      Start reading
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {history.map((h, i) => (
                      <button
                        key={h._id || i}
                        onClick={() => navigate(`/quran/surah/${h.surahNumber}${h.ayahNumber ? `?ayah=${h.ayahNumber}` : ''}`)}
                        className="flex items-center gap-3 w-full p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                          <FiClock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                            {h.surahName || `Surah ${h.surahNumber}`}{h.ayahNumber ? ` · Ayah ${h.ayahNumber}` : ''}
                          </p>
                          <p className="text-xs text-gray-400">{formatDate(h.createdAt || h.date, 'relative')}</p>
                        </div>
                        <FiArrowRight className="w-4 h-4 text-gray-300 group-hover:text-emerald-500 transition-colors shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Daily Ayah */}
            <motion.div variants={fadeUp}>
              <div className="relative overflow-hidden bg-gradient-to-br from-emerald-900 to-gray-900 rounded-2xl p-6 shadow-lg">
                <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-4">
                    <FiStar className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Daily Ayah</span>
                  </div>
                  <p className="text-2xl md:text-3xl font-arabic text-white text-right leading-relaxed mb-4" dir="rtl">
                    {ayah.arabic}
                  </p>
                  <p className="text-sm text-emerald-200/80 leading-relaxed mb-3">
                    "{ayah.translation}"
                  </p>
                  <p className="text-xs text-emerald-300/60">
                    {ayah.surah} · {ayah.ayah}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Hifz Activity Summary */}
            <motion.div variants={fadeUp}>
              <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg shadow-gray-200/50 dark:shadow-black/20 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">Hifz Activity</h2>
                  <Link to="/dashboard/hifz" className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline">
                    Manage
                  </Link>
                </div>
                {hifzLoading ? (
                  <div className="space-y-3">
                    <div className="skeleton h-20 rounded-xl" />
                    <div className="skeleton h-3 w-full rounded" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg">
                          <FiTrendingUp className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Today's Progress</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {hifzData?.progress?.memorizedCount || 0} records today
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{stats.hifzProgress}%</p>
                        <p className="text-xs text-gray-400">Overall</p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(stats.hifzProgress, 100)}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"
                      />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <FiCalendar className="w-3.5 h-3.5" />
                      <span>Streak: {streakData?.streak?.currentStreak || 0} days</span>
                      <span className="mx-1">·</span>
                      <FiAward className="w-3.5 h-3.5" />
                      <span>{hifzData?.progress?.totalAyahsMemorized || 0} ayahs memorized</span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
