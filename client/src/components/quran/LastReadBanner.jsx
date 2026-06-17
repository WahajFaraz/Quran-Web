import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBookOpen, FiArrowRight, FiX, FiClock } from 'react-icons/fi';
import { useLastRead } from '../../hooks/useQuran';
import { formatDate } from '../../utils/helpers';

export default function LastReadBanner({ onDismiss }) {
  const [dismissed, setDismissed] = useState(false);
  const { data: lastRead, isLoading } = useLastRead();

  if (isLoading || !lastRead || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.97 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600/90 to-emerald-800/90 dark:from-emerald-900/80 dark:to-gray-900/80 border border-emerald-500/30 shadow-lg shadow-emerald-500/10"
      >
        <div className="absolute inset-0 bg-islamic-pattern opacity-5" />
        <div className="relative p-4 sm:p-5 flex items-center gap-4">
          <div className="hidden sm:flex w-12 h-12 rounded-xl bg-white/15 items-center justify-center backdrop-blur-sm">
            <FiBookOpen className="w-6 h-6 text-white" />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white/90">Continue Reading</p>
            <p className="text-base font-bold text-white mt-0.5">
              {lastRead.surahName || `Surah ${lastRead.surahNumber}`}
              {lastRead.ayahNumber && <span className="font-normal text-white/70"> - Ayah {lastRead.ayahNumber}</span>}
            </p>
            <div className="flex items-center gap-2 mt-1 text-xs text-white/60">
              <FiClock className="w-3 h-3" />
              <span>{formatDate(lastRead.lastReadAt || lastRead.updatedAt, 'relative')}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/quran/surah/${lastRead.surahNumber}${lastRead.ayahNumber ? `?ayah=${lastRead.ayahNumber}` : ''}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white text-sm font-medium rounded-xl transition-all group"
            >
              <span>Read</span>
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <button
              onClick={handleDismiss}
              className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-all"
              aria-label="Dismiss"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
