import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiAward } from 'react-icons/fi';

function getLast30Days() {
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export default function HifzStreak({
  currentStreak = 0,
  longestStreak = 0,
  activityData = [],
}) {
  const last30Days = useMemo(() => getLast30Days(), []);
  const activitySet = useMemo(() => new Set(activityData.map(d => {
    if (typeof d === 'string') return d.slice(0, 10);
    if (d instanceof Date) return d.toISOString().slice(0, 10);
    return d;
  })), [activityData]);

  const today = new Date().toISOString().slice(0, 10);
  const todayIndex = last30Days.indexOf(today);

  const daysWithStatus = last30Days.map((date, idx) => {
    const isActive = activitySet.has(date);
    const isFuture = idx > todayIndex;
    const isToday = idx === todayIndex;
    let status = 'inactive';
    if (isFuture) status = 'future';
    else if (isActive) status = 'active';
    else if (isToday) status = 'today-inactive';
    else status = 'broken';
    return { date, status, isToday, dayNum: new Date(date).getDate() };
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Hifz Streak</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Keep the momentum going!</p>
        </div>
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          className="text-4xl"
          role="img"
          aria-label="Fire streak"
        >
          🔥
        </motion.div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">{currentStreak}</p>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">Current Streak</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{longestStreak}</p>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">Longest Streak</p>
        </div>
      </div>

      <div className="mb-3">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Last 30 Days</p>
        <div className="grid grid-cols-10 gap-1" role="grid" aria-label="Activity calendar">
          {daysWithStatus.map((day) => (
            <motion.div
              key={day.date}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              className={`
                aspect-square rounded-md flex items-center justify-center text-[9px] font-medium
                ${day.status === 'active'
                  ? 'bg-emerald-500 dark:bg-emerald-600 text-white shadow-sm shadow-emerald-500/30'
                  : day.status === 'today-inactive'
                    ? 'bg-amber-200 dark:bg-amber-800/50 text-amber-700 dark:text-amber-300 border border-amber-400 dark:border-amber-600'
                    : day.status === 'broken'
                      ? 'bg-red-200 dark:bg-red-900/40 text-red-600 dark:text-red-400'
                      : day.status === 'future'
                        ? 'bg-gray-100 dark:bg-gray-800/50 text-gray-300 dark:text-gray-600'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500'
                }
                ${day.isToday ? 'ring-2 ring-amber-500 ring-offset-1 dark:ring-offset-gray-900' : ''}
              `}
              title={`${day.date} - ${day.status === 'active' ? 'Memorized' : day.status === 'broken' ? 'Missed' : day.status === 'today-inactive' ? 'Not yet' : day.status === 'future' ? 'Future' : 'Inactive'}`}
              role="gridcell"
              aria-label={`${day.date}: ${day.status === 'active' ? 'Active' : day.status === 'broken' ? 'Broken' : 'No activity'}`}
            >
              {day.dayNum}
            </motion.div>
          ))}
        </div>
      </div>

      {currentStreak > 0 ? (
        <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg px-3 py-2">
          <FiTrendingUp className="w-4 h-4 shrink-0" />
          <span>You're on a {currentStreak}-day streak! {currentStreak >= 7 ? 'Masha\'Allah! 🌟' : 'Keep going!'}</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-lg px-3 py-2">
          <FiAward className="w-4 h-4 shrink-0" />
          <span>Start your hifz journey today!</span>
        </div>
      )}
    </motion.div>
  );
}
