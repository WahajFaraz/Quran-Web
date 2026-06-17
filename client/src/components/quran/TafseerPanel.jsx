import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiBook, FiUser, FiChevronLeft } from 'react-icons/fi';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import { useTafseer } from '../../hooks/useQuran';

const TAFSEER_SOURCES = [
  { id: 'ibn-kathir', name: 'Tafseer Ibn Kathir', nameArabic: 'تفسير ابن كثير', scholar: 'Ibn Kathir' },
  { id: 'muyassar', name: 'Tafseer Al-Muyassar', nameArabic: 'التفسير الميسر', scholar: 'Various' },
  { id: 'tabari', name: 'Tafseer Al-Tabari', nameArabic: 'تفسير الطبري', scholar: 'Al-Tabari' },
  { id: 'qurtubi', name: 'Tafseer Al-Qurtubi', nameArabic: 'تفسير القرطبي', scholar: 'Al-Qurtubi' },
  { id: 'saadi', name: 'Tafseer Al-Sa\'di', nameArabic: 'تفسير السعدي', scholar: 'Al-Sa\'di' },
];

export default function TafseerPanel({ surahNumber, ayahNumber, isOpen, onClose }) {
  const [activeSource, setActiveSource] = useState('ibn-kathir');
  const { data: tafseerData, isLoading, error, refetch } = useTafseer(surahNumber, ayahNumber);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="mt-3"
        >
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <FiBook className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Tafseer
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <div className="flex overflow-x-auto border-b border-gray-200 dark:border-gray-700 scrollbar-thin">
              {TAFSEER_SOURCES.map((source) => (
                <button
                  key={source.id}
                  onClick={() => setActiveSource(source.id)}
                  className={`shrink-0 px-3 py-2 text-xs font-medium transition-colors border-b-2 ${
                    activeSource === source.id
                      ? 'text-amber-600 dark:text-amber-400 border-amber-500'
                      : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <span className="hidden sm:inline">{source.name}</span>
                  <span className="sm:hidden">{source.nameArabic}</span>
                </button>
              ))}
            </div>

            <div className="p-4 max-h-64 overflow-y-auto scrollbar-thin">
              {isLoading ? (
                <LoadingSpinner size="sm" text="Loading tafseer..." />
              ) : error ? (
                <ErrorMessage message={error.message || 'Failed to load tafseer'} onRetry={refetch} />
              ) : tafseerData ? (
                <div>
                  <div className="flex items-center gap-2 mb-3 text-xs text-gray-500 dark:text-gray-400">
                    <FiUser className="w-3 h-3" />
                    <span>{TAFSEER_SOURCES.find(s => s.id === activeSource)?.scholar}</span>
                    <FiChevronLeft className="w-3 h-3" />
                    <span>Surah {surahNumber}:{ayahNumber}</span>
                  </div>
                  <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {tafseerData[activeSource] || tafseerData.text || 'No tafseer available for this source.'}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-4">Select a verse to view tafseer.</p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
