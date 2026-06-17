import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiRefreshCw, FiBarChart2, FiBookOpen, FiTarget, FiClock, FiCalendar, FiChevronRight } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { useHifzProgress, useHifzStreaks, useRevisionSchedule } from '../../hooks/useHifz';
import HifzStreak from '../../components/hifz/HifzStreak';
import ProgressChart from '../../components/hifz/ProgressChart';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import ProgressBar from '../../components/common/ProgressBar';

const motivationalQuotes = [
  { text: 'The best among you are those who learn the Quran and teach it.', source: 'Sahih Bukhari' },
  { text: 'Read the Quran, for it will come as an intercessor for its reciters on the Day of Resurrection.', source: 'Sahih Muslim' },
  { text: 'The one who is proficient in the recitation of the Quran will be with the honorable and obedient scribes (angels).', source: 'Sahih Bukhari & Muslim' },
  { text: 'Whoever recites a letter from the Book of Allah will be credited with a good deed, and a good deed gets ten-fold reward.', source: 'Jami At-Tirmidhi' },
  { text: 'And We have certainly made the Quran easy to remember. So is there any who will remember?', source: "Surah Al-Qamar, 54:17" },
];

const quickActions = [
  { label: 'Add New Memorization', icon: FiPlus, to: '/hifz/add', color: 'from-emerald-500 to-emerald-600', shadow: 'shadow-emerald-500/25' },
  { label: 'Start Revision', icon: FiRefreshCw, to: '/hifz/revision', color: 'from-amber-500 to-amber-600', shadow: 'shadow-amber-500/25' },
  { label: 'View Progress', icon: FiBarChart2, to: '/hifz/progress', color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/25' },
];

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card hover:shadow-xl transition-all duration-300"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</p>
          <p className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
          {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  );
}

function StatSkeleton() {
  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-8 w-16" />
          <div className="skeleton h-3 w-32" />
        </div>
        <div className="skeleton h-11 w-11 rounded-xl" />
      </div>
    </div>
  );
}

export default function HifzPage() {
  const { user } = useAuth();
  const { data: progress, isLoading: progressLoading, error: progressError, refetch: refetchProgress } = useHifzProgress();
  const { data: streaks, isLoading: streaksLoading } = useHifzStreaks();
  const { data: revision, isLoading: revisionLoading } = useRevisionSchedule();

  const todaysQuote = useMemo(() => motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)], []);

  const stats = progress?.stats || {};
  const surahProgress = progress?.surahProgress || [];
  const recentActivity = progress?.recentActivity || [];

  const totalMemorized = stats.totalAyahsMemorized || progress?.totalMemorized || stats.totalMemorized || 0;
  const currentStreak = streaks?.currentStreak || stats.currentStreak || 0;
  const longestStreak = streaks?.longestStreak || stats.longestStreak || 0;
  const revisionDue = stats.revisionDue || revision?.dueCount || 0;
  const dailyGoal = stats.dailyGoal || 10;
  const dailyProgress = stats.dailyProgress || 0;
  const dailyPercent = dailyGoal > 0 ? Math.min(Math.round((dailyProgress / dailyGoal) * 100), 100) : 0;

  const isLoading = progressLoading || streaksLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <StatSkeleton key={i} />)}
        </div>
        <div className="flex gap-3">
          {[1, 2, 3].map(i => <div key={i} className="skeleton h-12 flex-1 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="skeleton h-80 rounded-2xl" />
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (progressError) {
    return <ErrorMessage message={progressError.message || 'Failed to load hifz data'} onRetry={refetchProgress} />;
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
            Welcome back, {user?.name || user?.username || 'Hafidh'} {currentStreak > 0 && <span role="img" aria-label="fire">🔥</span>}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Track your Quran memorization journey</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FiBookOpen}
          label="Total Memorized"
          value={`${totalMemorized}`}
          sub="Ayahs"
          color="bg-emerald-500"
        />
        <StatCard
          icon={FiClock}
          label="Current Streak"
          value={`${currentStreak}`}
          sub={`${currentStreak === 1 ? 'Day' : 'Days'}`}
          color="bg-amber-500"
        />
        <StatCard
          icon={FiRefreshCw}
          label="Revision Due"
          value={`${revisionDue}`}
          sub="Ayahs to review"
          color="bg-red-500"
        />
        <StatCard
          icon={FiTarget}
          label="Daily Goal"
          value={`${dailyPercent}%`}
          sub={`${dailyProgress}/${dailyGoal} ayahs`}
          color="bg-blue-500"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        {quickActions.map((action) => (
          <Link key={action.to} to={action.to}>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={`inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r ${action.color} ${action.shadow} text-white font-medium rounded-xl shadow-lg transition-all hover:shadow-xl`}
            >
              <action.icon className="w-4 h-4" />
              {action.label}
            </motion.button>
          </Link>
        ))}
      </div>

      {dailyGoal > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Today's Progress</h3>
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{dailyProgress}/{dailyGoal}</span>
          </div>
          <ProgressBar value={dailyPercent} size="lg" animated />
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            {dailyPercent >= 100 ? "Masha'Allah! You've completed today's goal! 🎉" : `${dailyGoal - dailyProgress} more ayahs to reach today's goal`}
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ProgressChart
            surahProgress={surahProgress}
            onSurahClick={(num) => { }}
          />

          {recentActivity.length > 0 && (
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Recent Activity</h3>
              </div>
              <div className="space-y-3">
                {recentActivity.slice(0, 10).map((activity, idx) => (
                  <motion.div
                    key={activity._id || activity.id || idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg ${
                      activity.type === 'new' ? 'bg-emerald-100 dark:bg-emerald-900/30' :
                      activity.type === 'revision' ? 'bg-amber-100 dark:bg-amber-900/30' :
                      'bg-blue-100 dark:bg-blue-900/30'
                    }`}>
                      {activity.type === 'new' ? '📖' : activity.type === 'revision' ? '🔄' : '📝'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                        {activity.description || `Memorized ${activity.ayahs || ''} ayahs from ${activity.surah || ''}`}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{activity.date ? new Date(activity.date).toLocaleDateString() : ''}</p>
                    </div>
                    <span className="text-xs font-medium text-gray-400 dark:text-gray-500 shrink-0">
                      {activity.timeAgo || ''}
                    </span>
                  </motion.div>
                ))}
              </div>
            </Card>
          )}

          {recentActivity.length === 0 && !progressLoading && (
            <EmptyState
              icon={FiBookOpen}
              title="No activity yet"
              description="Start your hifz journey by adding your first memorization record."
              actionLabel="Add Memorization"
              onAction={() => window.location.href = '/hifz/add'}
            />
          )}
        </div>

        <div className="space-y-6">
          <HifzStreak
            currentStreak={currentStreak}
            longestStreak={longestStreak}
            activityData={streaks?.activityData || progress?.activityData || []}
          />

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Next Revision</h3>
              <FiCalendar className="w-5 h-5 text-gray-400" />
            </div>
            {revisionLoading ? (
              <LoadingSkeleton count={3} />
            ) : revision?.schedule?.length > 0 ? (
              <div className="space-y-2">
                {revision.schedule.slice(0, 5).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <div className="flex items-center gap-2 min-w-0">
                      <FiClock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300 truncate">
                        {item.surahName || item.surah} {item.ayahs ? `(${item.ayahs})` : ''}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 shrink-0 ml-2">
                      {item.dueDate ? new Date(item.dueDate).toLocaleDateString() : item.dueIn || ''}
                    </span>
                  </div>
                ))}
                {revision.schedule.length > 5 && (
                  <Link to="/hifz/revision" className="block text-center text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 mt-2">
                    View all ({revision.schedule.length})
                  </Link>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">No revision scheduled. Great job!</p>
            )}
          </Card>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card bg-gradient-to-br from-amber-50 to-emerald-50 dark:from-amber-900/20 dark:to-emerald-900/20 border-amber-200/50 dark:border-amber-700/30"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">💡</span>
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">Daily Inspiration</h3>
            </div>
            <blockquote className="text-sm text-gray-700 dark:text-gray-300 italic leading-relaxed mb-2">
              "{todaysQuote.text}"
            </blockquote>
            <p className="text-xs text-gray-500 dark:text-gray-400">— {todaysQuote.source}</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
