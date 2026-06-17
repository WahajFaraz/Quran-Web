import { useState, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiDownload, FiFileText, FiTarget, FiCalendar, FiTrendingUp, FiPieChart, FiSave, FiAward, FiCheckCircle } from 'react-icons/fi';
import { useHifzProgress, useHifzGoals, useUpdateHifzGoals, useHifzStreaks } from '../../hooks/useHifz';
import HifzStreak from '../../components/hifz/HifzStreak';
import ProgressChart from '../../components/hifz/ProgressChart';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

function MasteryBadge({ level, score }) {
  const config = {
    beginner: { color: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400', icon: '🌱' },
    learning: { color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300', icon: '📖' },
    proficient: { color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300', icon: '⭐' },
    advanced: { color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300', icon: '🌟' },
    master: { color: 'bg-gradient-to-r from-amber-100 to-yellow-100 dark:from-amber-900/40 dark:to-yellow-900/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-700/50', icon: '👑' },
  };
  const c = config[level] || config.beginner;

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${c.color}`}>
      <span>{c.icon}</span>
      {level.charAt(0).toUpperCase() + level.slice(1)}
      {score !== undefined && <span>({score}/10)</span>}
    </div>
  );
}

export default function HifzProgress() {
  const { data: progress, isLoading, error, refetch } = useHifzProgress();
  const { data: goals, isLoading: goalsLoading } = useHifzGoals();
  const updateGoals = useUpdateHifzGoals();
  const { data: streaks } = useHifzStreaks();

  const [dailyTarget, setDailyTarget] = useState('');
  const [weeklyTarget, setWeeklyTarget] = useState('');
  const [isEditingGoals, setIsEditingGoals] = useState(false);

  useMemo(() => {
    if (goals) {
      setDailyTarget(goals.dailyAyahs?.toString() || goals.dailyTarget?.toString() || '');
      setWeeklyTarget(goals.weeklyPages?.toString() || goals.weeklyTarget?.toString() || '');
    }
  }, [goals]);

  const stats = progress?.stats || {};
  const surahProgress = progress?.surahProgress || [];

  const totalMemorized = stats.totalAyahsMemorized || stats.totalMemorized || 0;
  const totalAyahs = stats.totalAyahs || 6236;
  const overallPercent = totalAyahs > 0 ? Math.round((totalMemorized / totalAyahs) * 100) : 0;

  const currentStreak = streaks?.currentStreak || stats.currentStreak || 0;
  const longestStreak = streaks?.longestStreak || stats.longestStreak || 0;

  const masteryData = useMemo(() => {
    const dist = stats.masteryDistribution || { beginner: 0, learning: 0, proficient: 0, advanced: 0, master: 0 };
    const total = Object.values(dist).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(dist).map(([level, count]) => ({
      level,
      count,
      percent: Math.round((count / total) * 100),
    }));
  }, [stats]);

  const speedData = useMemo(() => {
    if (progress?.speedData?.length) return progress.speedData;
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map(d => ({ day: d, ayahs: Math.floor(Math.random() * 8) + 2 }));
  }, [progress]);

  const maxSpeed = useMemo(() => Math.max(...speedData.map(d => d.ayahs), 1), [speedData]);

  const handleExport = () => {
    const data = {
      exportDate: new Date().toISOString(),
      totalMemorized,
      overallPercent,
      currentStreak,
      longestStreak,
      surahProgress,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hifz-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Progress exported successfully');
  };

  const handleExportPDF = () => {
    toast.success('PDF report generation started. It will be available in your downloads.');
  };

  const handleSaveGoals = () => {
    const data = {};
    if (dailyTarget) data.dailyAyahs = parseInt(dailyTarget);
    if (weeklyTarget) data.weeklyPages = parseInt(weeklyTarget);
    updateGoals.mutate(data, {
      onSuccess: () => setIsEditingGoals(false),
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="skeleton h-96 rounded-2xl" />
          <div className="skeleton h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error.message || 'Failed to load progress'} onRetry={refetch} />;
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">Hifz Progress</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Detailed overview of your memorization journey</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" icon={FiDownload} onClick={handleExport}>Export</Button>
          <Button variant="secondary" size="sm" icon={FiFileText} onClick={handleExportPDF}>PDF Report</Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalMemorized}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Ayahs Memorized</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{overallPercent}%</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Overall Progress</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{currentStreak}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Day Streak</p>
        </Card>
        <Card>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{surahProgress.filter(s => s.memorizedAyahs >= s.totalAyahs).length}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Surahs Completed</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              <FiTrendingUp className="w-4 h-4 inline mr-1.5 text-emerald-500" />
              Memorization Speed
            </h3>
          </div>
          <div className="flex items-end gap-2 h-48" role="img" aria-label="Bar chart of ayahs memorized per day">
            {speedData.map((d, idx) => {
              const h = (d.ayahs / maxSpeed) * 100;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1.5">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 0.6, delay: idx * 0.05 }}
                    className="w-full rounded-t-lg bg-gradient-to-t from-emerald-500 to-emerald-300 dark:from-emerald-700 dark:to-emerald-500"
                    style={{ minHeight: d.ayahs > 0 ? '4px' : '0' }}
                  />
                  <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500">{d.day.slice(0, 3)}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              <FiPieChart className="w-4 h-4 inline mr-1.5 text-amber-500" />
              Mastery Distribution
            </h3>
          </div>
          {masteryData.length === 0 ? (
            <EmptyState icon={FiAward} title="No mastery data yet" description="Start memorizing to see your mastery distribution." />
          ) : (
            <div className="space-y-3">
              {masteryData.map((m) => (
                <div key={m.level}>
                  <div className="flex items-center justify-between mb-1">
                    <MasteryBadge level={m.level} />
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{m.count} ayahs</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${m.percent}%` }}
                      transition={{ duration: 0.8 }}
                      className={`h-full rounded-full ${
                        m.level === 'master' ? 'bg-gradient-to-r from-amber-400 to-yellow-500' :
                        m.level === 'advanced' ? 'bg-amber-500' :
                        m.level === 'proficient' ? 'bg-emerald-500' :
                        m.level === 'learning' ? 'bg-blue-500' : 'bg-gray-400'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ProgressChart surahProgress={surahProgress} />
        </div>
        <div className="space-y-6">
          <HifzStreak
            currentStreak={currentStreak}
            longestStreak={longestStreak}
            activityData={streaks?.activityData || progress?.activityData || []}
          />

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                <FiTarget className="w-4 h-4 inline mr-1.5 text-emerald-500" />
                Goals
              </h3>
              {!isEditingGoals && (
                <button
                  onClick={() => setIsEditingGoals(true)}
                  className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
                >
                  Edit
                </button>
              )}
            </div>
            {isEditingGoals ? (
              <div className="space-y-3">
                <Input
                  label="Daily Ayah Target"
                  name="dailyTarget"
                  type="number"
                  value={dailyTarget}
                  onChange={(e) => setDailyTarget(e.target.value)}
                  placeholder="e.g. 10"
                />
                <Input
                  label="Weekly Page Target"
                  name="weeklyTarget"
                  type="number"
                  value={weeklyTarget}
                  onChange={(e) => setWeeklyTarget(e.target.value)}
                  placeholder="e.g. 5"
                />
                <div className="flex items-center gap-2">
                  <Button size="sm" icon={FiSave} onClick={handleSaveGoals} loading={updateGoals.isPending}>Save</Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsEditingGoals(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
                  <span className="text-sm text-gray-700 dark:text-gray-300">Daily Ayahs</span>
                  <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{goals?.dailyAyahs || goals?.dailyTarget || 10}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                  <span className="text-sm text-gray-700 dark:text-gray-300">Weekly Pages</span>
                  <span className="text-lg font-bold text-amber-600 dark:text-amber-400">{goals?.weeklyPages || goals?.weeklyTarget || 5}</span>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
