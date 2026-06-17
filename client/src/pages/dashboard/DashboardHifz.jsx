import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBarChart2, FiTrendingUp, FiAward, FiCalendar, FiPlus, FiArrowRight, FiStar, FiBookOpen, FiTarget } from 'react-icons/fi';
import { useHifzProgress, useHifzStreaks, useHifzGoals } from '../../hooks/useHifz';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import ProgressBar from '../../components/common/ProgressBar';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' } }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

function MiniChart({ data = [] }) {
  if (data.length === 0) return null;
  const max = Math.max(...data.map(d => d.ayahs), 1);
  return (
    <div className="flex items-end gap-1.5 h-20">
      {data.map((day, i) => {
        const height = (day.ayahs / max) * 100;
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-[10px] text-gray-400 font-medium">{day.ayahs}</span>
            <div
              className="w-full rounded-t-md bg-gradient-to-t from-emerald-500 to-emerald-400 transition-all"
              style={{ height: `${Math.max(height, 4)}%` }}
              title={`${day.label}: ${day.ayahs} ayahs`}
            />
            <span className="text-[8px] text-gray-400">{day.label?.slice(0, 2)}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function DashboardHifz() {
  const navigate = useNavigate();
  const { data: progressData, isLoading: progressLoading, error: progressError, refetch: refetchProgress } = useHifzProgress();
  const { data: streakData, isLoading: streakLoading } = useHifzStreaks();
  const { data: goalsData, isLoading: goalsLoading } = useHifzGoals();

  const isLoading = progressLoading || streakLoading || goalsLoading;

  const stats = useMemo(() => {
    const p = progressData?.progress;
    const memorizedAyahs = p?.totalAyahsMemorized || 0;
    const percentage = p?.goal?.targetAyahsPerDay
      ? Math.min(Math.round((p.totalAyahsMemorized / (p.goal.targetAyahsPerDay * 30)) * 100), 100)
      : p?.totalAyahsMemorized > 0 ? Math.min(Math.round((p.totalAyahsMemorized / 6236) * 100), 100) : 0;
    const currentStreak = streakData?.streak?.currentStreak || 0;
    const dailyGoal = goalsData?.goal?.targetAyahsPerDay || 10;
    const dailyProgress = goalsData?.goal?.todayProgress || 0;
    return { memorizedAyahs, percentage, currentStreak, dailyGoal, dailyProgress };
  }, [progressData, streakData, goalsData]);

  const weekData = useMemo(() => {
    if (progressData?.progress?.last7Days) return progressData.progress.last7Days;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days.map(d => ({ label: d, ayahs: 0 }));
  }, [progressData]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48 rounded-lg" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-28 rounded-2xl" />)}
        </div>
        <div className="skeleton h-48 rounded-2xl" />
      </div>
    );
  }

  if (progressError) {
    return <ErrorMessage message={progressError.message || 'Failed to load hifz data'} onRetry={refetchProgress} />;
  }

  if (!progressData || stats.memorizedAyahs === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <EmptyState
          icon={FiBarChart2}
          title="Start Your Hifz Journey"
          description="Begin memorizing the Quran and track your progress here. Set goals and build your daily streak."
          actionLabel="Start Hifz"
          onAction={() => navigate('/hifz')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Hifz Summary</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Track your memorization progress</p>
            </div>
            <Link to="/hifz">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline">
                Full Dashboard
                <FiArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </motion.div>

          <motion.div variants={fadeUp} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="relative group bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-5 overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 rounded-bl-full bg-gradient-to-bl from-emerald-500/10 to-transparent" />
              <FiBookOpen className="w-5 h-5 text-emerald-500 mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.memorizedAyahs.toLocaleString()}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Memorized Ayahs</p>
            </div>
            <div className="relative group bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-5 overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 rounded-bl-full bg-gradient-to-bl from-amber-500/10 to-transparent" />
              <FiAward className="w-5 h-5 text-amber-500 mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.currentStreak}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Day Streak</p>
            </div>
            <div className="relative group bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-5 overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 rounded-bl-full bg-gradient-to-bl from-emerald-500/10 to-transparent" />
              <FiTarget className="w-5 h-5 text-emerald-500 mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.dailyGoal}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Daily Goal</p>
            </div>
            <div className="relative group bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-5 overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 rounded-bl-full bg-gradient-to-bl from-purple-500/10 to-transparent" />
              <FiStar className="w-5 h-5 text-purple-500 mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.percentage}%</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Overall Progress</p>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <motion.div variants={fadeUp}>
              <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-6 h-full">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Today's Progress</h2>
                  <Link to="/hifz/add">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline">
                      <FiPlus className="w-3 h-3" />
                      Quick Add
                    </span>
                  </Link>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Daily goal</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      {stats.dailyProgress} / {stats.dailyGoal} ayahs
                    </span>
                  </div>
                  <ProgressBar
                    value={stats.dailyGoal > 0 ? (stats.dailyProgress / stats.dailyGoal) * 100 : 0}
                    size="lg"
                    color="bg-gradient-to-r from-emerald-500 to-emerald-400"
                    showPercentage
                  />
                  <p className="text-xs text-gray-400">
                    {stats.dailyProgress >= stats.dailyGoal
                      ? 'Masha Allah! You have completed your daily goal!'
                      : `${stats.dailyGoal - stats.dailyProgress} more ayahs to reach your daily goal`}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div variants={fadeUp}>
              <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-6 h-full">
                <div className="flex items-center gap-2 mb-4">
                  <FiTrendingUp className="w-4 h-4 text-emerald-500" />
                  <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Last 7 Days</h2>
                </div>
                <MiniChart data={weekData} />
              </div>
            </motion.div>
          </div>

          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/hifz/add"
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 transition-all"
            >
              <FiPlus className="w-5 h-5" />
              Add New Memorization
            </Link>
            <Link
              to="/hifz"
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 bg-white/80 dark:bg-gray-900/80 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 font-semibold rounded-xl hover:shadow-lg transition-all"
            >
              <FiBarChart2 className="w-5 h-5" />
              Full Hifz Dashboard
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
