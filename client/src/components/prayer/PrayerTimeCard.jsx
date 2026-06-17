import { motion } from 'framer-motion';
import { FiSunrise, FiSun, FiCloud, FiSunset, FiMoon, FiStar } from 'react-icons/fi';

const prayerIcons = {
  fajr: FiSunrise,
  sunrise: FiSun,
  dhuhr: FiSun,
  asr: FiCloud,
  maghrib: FiSunset,
  isha: FiMoon,
};

const prayerGradients = {
  fajr: 'from-indigo-900/40 via-purple-900/20 to-amber-900/10',
  sunrise: 'from-orange-500/20 via-amber-400/15 to-yellow-300/10',
  dhuhr: 'from-sky-500/20 via-amber-400/10 to-white/5',
  asr: 'from-amber-600/20 via-yellow-500/15 to-orange-400/10',
  maghrib: 'from-orange-700/30 via-red-600/20 to-purple-800/10',
  isha: 'from-indigo-950/40 via-blue-900/20 to-purple-900/10',
};

const prayerColors = {
  fajr: { bg: 'from-indigo-500 to-purple-600', shadow: 'shadow-indigo-500/25', text: 'text-indigo-600 dark:text-indigo-400' },
  sunrise: { bg: 'from-orange-500 to-amber-500', shadow: 'shadow-orange-500/25', text: 'text-orange-600 dark:text-orange-400' },
  dhuhr: { bg: 'from-sky-500 to-blue-500', shadow: 'shadow-sky-500/25', text: 'text-sky-600 dark:text-sky-400' },
  asr: { bg: 'from-amber-500 to-yellow-500', shadow: 'shadow-amber-500/25', text: 'text-amber-600 dark:text-amber-400' },
  maghrib: { bg: 'from-red-500 to-orange-500', shadow: 'shadow-red-500/25', text: 'text-red-600 dark:text-red-400' },
  isha: { bg: 'from-indigo-600 to-purple-600', shadow: 'shadow-indigo-500/25', text: 'text-indigo-600 dark:text-indigo-400' },
};

export default function PrayerTimeCard({ prayer, isNext = false, index = 0 }) {
  if (!prayer) return null;

  const { id, name, nameArabic, time } = prayer;
  const Icon = prayerIcons[id] || FiStar;
  const gradient = prayerGradients[id] || 'from-gray-500/20 to-gray-400/10';
  const colors = prayerColors[id] || prayerColors.fajr;
  const isPassed = prayer.isPassed;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-2xl border transition-all duration-500 ${
        isNext
          ? 'border-amber-400 dark:border-amber-500 shadow-lg shadow-amber-500/20 dark:shadow-amber-500/10 scale-[1.02]'
          : isPassed
            ? 'border-gray-200 dark:border-gray-700/50 opacity-60'
            : 'border-gray-200 dark:border-gray-700/50'
      }`}
    >
      {isNext && (
        <motion.div
          className="absolute inset-0 rounded-2xl"
          animate={{ boxShadow: ['0 0 0 0 rgba(212, 146, 26, 0.3)', '0 0 0 6px rgba(212, 146, 26, 0)', '0 0 0 0 rgba(212, 146, 26, 0.3)'] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <div className={`relative bg-gradient-to-br ${gradient} backdrop-blur-sm p-5`}>
        {isNext && (
          <div className="absolute top-3 right-3">
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-lg"
            >
              <FiStar className="w-2.5 h-2.5" />
              Next
            </motion.span>
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${colors.bg} flex items-center justify-center shadow-lg ${colors.shadow} shrink-0`}>
            <Icon className="w-6 h-6 text-white" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                {name}
              </h3>
              <span className="text-xs text-gray-400 dark:text-gray-500 arabic-text">
                {nameArabic}
              </span>
            </div>
            <p className={`text-2xl md:text-3xl font-bold tracking-tight font-mono mt-0.5 ${isNext ? colors.text : 'text-gray-900 dark:text-gray-100'}`}>
              {time}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
