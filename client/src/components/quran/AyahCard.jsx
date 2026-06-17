import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCopy, FiInfo, FiPlay, FiBookmark } from 'react-icons/fi';
import { HiOutlineHeart, HiHeart } from 'react-icons/hi';
import toast from 'react-hot-toast';
import ShareButton from '../common/ShareButton';
import TafseerPanel from './TafseerPanel';

export default function AyahCard({
  ayah,
  showTranslation = true,
  showTafseer = false,
  fontSize = 'xl',
  isBookmarked = false,
  isSelected = false,
  onBookmark,
  onTafseerToggle,
  onPlay,
  surahNumber,
  lineFormat,
}) {
  const [tafseerOpen, setTafseerOpen] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ayah.arabicText);
      toast.success('Ayah text copied');
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleTafseerToggle = () => {
    setTafseerOpen(!tafseerOpen);
    onTafseerToggle?.();
  };

  const isSajdah = ayah.sajdah;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className={`group relative rounded-2xl border transition-all duration-300 ${
        isSelected
          ? 'border-amber-400 dark:border-amber-500 bg-amber-50/50 dark:bg-amber-900/10 shadow-lg shadow-amber-500/10'
          : 'border-transparent bg-white/50 dark:bg-gray-900/50 hover:bg-white/80 dark:hover:bg-gray-900/80 hover:border-gray-200 dark:hover:border-gray-700 hover:shadow-md'
      }`}
    >
      {isSajdah && (
        <div className="absolute -top-3 right-4">
          <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold shadow-sm">
            <FiInfo className="w-3 h-3" />
            <span>Sajdah</span>
          </div>
        </div>
      )}

      <div className="p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="relative shrink-0 mt-1">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
              isSelected
                ? 'bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-amber-500/25'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
            }`}>
              <span className="text-xs font-bold">{ayah.ayahNumber}</span>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <p className={`text-${fontSize} font-arabic leading-loose text-gray-900 dark:text-gray-100 text-right`} dir="rtl">
              {ayah.arabicText}
            </p>

            {showTranslation && ayah.translation && (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 pt-3">
                {ayah.translation}
              </p>
            )}

            {ayah.juzNumber && (
              <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-medium">
                <span>Juz {ayah.juzNumber}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-1 mt-3 pt-2 border-t border-gray-100 dark:border-gray-800">
          {onPlay && (
            <button
              onClick={() => onPlay(ayah)}
              className="p-2 rounded-xl text-gray-400 hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all"
              aria-label="Play ayah audio"
            >
              <FiPlay className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => onBookmark(ayah)}
            className={`p-2 rounded-xl transition-all ${
              isBookmarked
                ? 'text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
            }`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
          >
            {isBookmarked ? <HiHeart className="w-4 h-4" /> : <HiOutlineHeart className="w-4 h-4" />}
          </button>

          <button
            onClick={handleCopy}
            className="p-2 rounded-xl text-gray-400 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all"
            aria-label="Copy ayah text"
          >
            <FiCopy className="w-4 h-4" />
          </button>

          <ShareButton url={`/quran/surah/${surahNumber}?ayah=${ayah.ayahNumber}`} />

          {onTafseerToggle && (
            <button
              onClick={handleTafseerToggle}
              className={`p-2 rounded-xl transition-all ${
                tafseerOpen
                  ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/20'
                  : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20'
              }`}
              aria-label="Toggle tafseer"
            >
              <FiBookmark className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {tafseerOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 sm:px-6 pb-4 border-t border-gray-100 dark:border-gray-800">
              <TafseerPanel
                surahNumber={surahNumber}
                ayahNumber={ayah.ayahNumber}
                isOpen={tafseerOpen}
                onClose={() => setTafseerOpen(false)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
