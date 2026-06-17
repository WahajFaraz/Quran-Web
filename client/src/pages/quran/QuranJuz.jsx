import { useState, useMemo, useCallback, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiBook, FiArrowUp, FiArrowDown, FiList } from 'react-icons/fi';
import { useJuz, useBookmarks, useAddBookmark, useRemoveBookmark } from '../../hooks/useQuran';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import AyahCard from '../../components/quran/AyahCard';
import { SURAH_NAMES } from '../../utils/constants';

export default function QuranJuz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const juzNum = Number(id) || 1;

  const { data: juzData, isLoading, error, refetch } = useJuz(juzNum);
  const { data: bookmarks } = useBookmarks();
  const addBookmark = useAddBookmark();
  const removeBookmark = useRemoveBookmark();

  const [showTranslation, setShowTranslation] = useState(true);
  const [fontSize, setFontSize] = useState('xl');
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 500);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const scrollToBottom = () => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });

  const handleBookmark = useCallback((ayah) => {
    if (!ayah) return;
    const existing = bookmarks?.find(
      (b) => b.surahNumber === ayah.surahNumber && b.ayahNumber === ayah.ayahNumber
    );
    if (existing) {
      removeBookmark.mutate(existing._id || existing.id);
    } else {
      addBookmark.mutate({
        surahNumber: ayah.surahNumber,
        surahName: ayah.surahName || SURAH_NAMES[ayah.surahNumber - 1],
        ayahNumber: ayah.ayahNumber,
        arabicText: ayah.arabicText,
        translation: ayah.translation,
      });
    }
  }, [bookmarks, addBookmark, removeBookmark]);

  const isBookmarked = useCallback(
    (surahNum, ayahNum) => bookmarks?.some((b) => b.surahNumber === surahNum && b.ayahNumber === ayahNum),
    [bookmarks]
  );

  const ayahs = useMemo(() => {
    const data = juzData?.ayahs || juzData?.verses || [];
    return data.length > 0 ? data : [];
  }, [juzData]);

  const surahList = useMemo(() => {
    if (!juzData?.surahs) return [];
    return juzData.surahs;
  }, [juzData]);

  const handlePlayAyah = useCallback((ayah) => {
    console.log('Play ayah:', ayah?.surahNumber, ayah?.ayahNumber);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <LoadingSkeleton type="text" count={3} />
          <div className="mt-8 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white/80 dark:bg-gray-900/80 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
                <LoadingSkeleton type="quran-line" count={3} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <ErrorMessage message={error.message || 'Failed to load juz'} onRetry={refetch} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900 via-gray-900 to-emerald-800 p-6 sm:p-10 mb-8 text-center"
        >
          <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
          <div className="relative">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2">
              {`Juz ${juzNum}`}
            </h1>
            <p className="text-lg font-arabic text-amber-400 mb-1" dir="rtl">{`الجزء ${juzNum}`}</p>
            {surahList.length > 0 && (
              <p className="text-sm text-gray-400 mt-3">
                Contains: {surahList.map((s, i) => (
                  <span key={s.surahNumber || s}>
                    {i > 0 && ', '}
                    <Link to={`/quran/surah/${s.surahNumber || s}`} className="text-amber-400 hover:text-amber-300 underline underline-offset-2">
                      {s.nameEnglish || SURAH_NAMES[(s.surahNumber || s) - 1] || `Surah ${s.surahNumber || s}`}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            <div className="flex items-center justify-center gap-4 mt-4 text-sm">
              <span className="text-gray-400">{ayahs.length} Ayahs</span>
            </div>
          </div>
        </motion.div>

        <div className="flex items-center justify-between mb-6">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              const prev = Math.max(1, juzNum - 1);
              navigate(`/quran/juz/${prev}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={juzNum <= 1}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <FiChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Previous Juz</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/quran')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-amber-400 transition-all"
          >
            <FiList className="w-4 h-4" />
            <span className="hidden sm:inline">All Juz</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              const next = Math.min(30, juzNum + 1);
              navigate(`/quran/juz/${next}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={juzNum >= 30}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <span className="hidden sm:inline">Next Juz</span>
            <FiChevronRight className="w-4 h-4" />
          </motion.button>
        </div>

        <div className="space-y-3">
          {ayahs.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
                <FiBook className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400">No ayahs loaded for this juz.</p>
            </div>
          ) : (
            ayahs.map((ayah, idx) => (
              <div key={`${ayah.surahNumber}-${ayah.ayahNumber}-${idx}`} id={`ayah-${ayah.surahNumber}-${ayah.ayahNumber}`}>
                <AyahCard
                  ayah={ayah}
                  showTranslation={showTranslation}
                  showTafseer={false}
                  fontSize={fontSize}
                  isBookmarked={isBookmarked(ayah.surahNumber, ayah.ayahNumber)}
                  isSelected={false}
                  onBookmark={handleBookmark}
                  onTafseerToggle={() => {}}
                  onPlay={handlePlayAyah}
                  surahNumber={ayah.surahNumber}
                />
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              const prev = Math.max(1, juzNum - 1);
              navigate(`/quran/juz/${prev}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={juzNum <= 1}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <FiChevronLeft className="w-4 h-4" />
            <span>Previous Juz</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              const next = Math.min(30, juzNum + 1);
              navigate(`/quran/juz/${next}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={juzNum >= 30}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <span>Next Juz</span>
            <FiChevronRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {showScrollTop && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="fixed bottom-6 right-6 flex flex-col gap-2 z-40"
        >
          <button
            onClick={scrollToTop}
            className="w-10 h-10 rounded-full bg-amber-500 text-white shadow-lg shadow-amber-500/30 flex items-center justify-center hover:bg-amber-600 transition-all"
            aria-label="Scroll to top"
          >
            <FiArrowUp className="w-4 h-4" />
          </button>
          <button
            onClick={scrollToBottom}
            className="w-10 h-10 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center hover:bg-emerald-600 transition-all"
            aria-label="Scroll to bottom"
          >
            <FiArrowDown className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
