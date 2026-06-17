import { motion } from 'framer-motion';
import { FiBook, FiMapPin } from 'react-icons/fi';
import { HiOutlineClock } from 'react-icons/hi';
import Badge from '../common/Badge';

export default function SurahCard({ surah, onClick }) {
  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group relative w-full text-left bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg shadow-gray-200/50 dark:shadow-black/20 hover:shadow-xl hover:shadow-amber-500/5 hover:border-amber-200/50 dark:hover:border-amber-800/50 transition-all duration-300 overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/5 to-transparent rounded-bl-3xl" />
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className="relative shrink-0">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/25">
              <span className="text-white font-bold text-sm">{surah.number}</span>
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-gray-900" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-xl font-arabic font-bold text-gray-900 dark:text-gray-100 truncate group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors" dir="rtl">
                  {surah.nameArabic || surah.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                  {surah.nameEnglish || surah.englishName}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <Badge variant={surah.revelationType === 'Meccan' ? 'gold' : 'info'} size="sm">
                {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
              </Badge>
              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <FiBook className="w-3.5 h-3.5" />
                <span>{surah.totalAyahs} ayahs</span>
              </div>
              {surah.para && (
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <FiMapPin className="w-3.5 h-3.5" />
                  <span>Juz {surah.para}</span>
                </div>
              )}
              {surah.page && (
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <HiOutlineClock className="w-3.5 h-3.5" />
                  <span>Page {surah.page}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-500/0 via-amber-500/50 to-amber-500/0 scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
    </motion.button>
  );
}
