import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBookmark, FiTrash2, FiSearch, FiGrid, FiList, FiFolder, FiChevronRight, FiExternalLink, FiX, FiClock } from 'react-icons/fi';
import { useBookmarks, useRemoveBookmark } from '../../hooks/useQuran';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import SearchBar from '../../components/common/SearchBar';
import { formatDate } from '../../utils/helpers';

function BookmarkCard({ bookmark, onRemove, onClick }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg shadow-gray-200/50 dark:shadow-black/20 hover:shadow-xl transition-all duration-300 overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-amber-500/5 to-transparent rounded-bl-3xl" />
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-md">
              <FiBookmark className="w-4 h-4 text-white" />
            </div>
            <div>
              <button
                onClick={() => onClick(bookmark)}
                className="text-sm font-bold text-gray-900 dark:text-gray-100 hover:text-amber-600 dark:hover:text-amber-400 transition-colors text-left"
              >
                {bookmark.surahName || `Surah ${bookmark.surahNumber}`}
              </button>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Ayah {bookmark.ayahNumber}
              </p>
            </div>
          </div>
          <button
            onClick={() => onRemove(bookmark._id || bookmark.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-all"
            aria-label="Remove bookmark"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        </div>

        {bookmark.arabicText && (
          <p className="text-lg font-arabic text-gray-900 dark:text-gray-100 text-right leading-relaxed mb-2" dir="rtl">
            {bookmark.arabicText}
          </p>
        )}

        {bookmark.translation && (
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2 mb-3">
            {bookmark.translation}
          </p>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-1 text-[10px] text-gray-400">
            <FiClock className="w-3 h-3" />
            <span>{formatDate(bookmark.createdAt || bookmark.date, 'relative')}</span>
          </div>
          <button
            onClick={() => onClick(bookmark)}
            className="text-[10px] font-medium text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5"
          >
            <span>Read</span>
            <FiExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardBookmarks() {
  const navigate = useNavigate();
  const { data: bookmarks, isLoading, error, refetch } = useBookmarks();
  const removeBookmark = useRemoveBookmark();

  const [searchQuery, setSearchQuery] = useState('');
  const [groupBySurah, setGroupBySurah] = useState(false);

  const allBookmarks = useMemo(() => {
    if (!bookmarks) return [];
    if (Array.isArray(bookmarks)) return bookmarks;
    if (bookmarks.bookmarks) return Array.isArray(bookmarks.bookmarks) ? bookmarks.bookmarks : [];
    if (bookmarks.data) return Array.isArray(bookmarks.data) ? bookmarks.data : [];
    return [];
  }, [bookmarks]);

  const filteredBookmarks = useMemo(() => {
    if (!searchQuery) return allBookmarks;
    const q = searchQuery.toLowerCase();
    return allBookmarks.filter(
      (b) =>
        (b.surahName || '').toLowerCase().includes(q) ||
        (b.arabicText || '').includes(q) ||
        (b.translation || '').toLowerCase().includes(q) ||
        String(b.ayahNumber).includes(q)
    );
  }, [allBookmarks, searchQuery]);

  const groupedBookmarks = useMemo(() => {
    if (!groupBySurah) return null;
    const groups = {};
    filteredBookmarks.forEach((b) => {
      const key = b.surahName || `Surah ${b.surahNumber}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(b);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredBookmarks, groupBySurah]);

  const handleRemove = (id) => {
    if (id) removeBookmark.mutate(id);
  };

  const handleNavigate = (bookmark) => {
    if (bookmark.surahNumber) {
      navigate(`/quran/surah/${bookmark.surahNumber}?ayah=${bookmark.ayahNumber}`);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <LoadingSkeleton type="text" count={1} />
        <div className="grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white/80 dark:bg-gray-900/80 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
              <LoadingSkeleton type="card" count={1} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error.message || 'Failed to load bookmarks'} onRetry={refetch} />;
  }

  if (allBookmarks.length === 0) {
    return (
      <EmptyState
        icon={FiBookmark}
        title="No Bookmarks Yet"
        description="Start reading the Quran and bookmark your favorite ayahs for quick access."
        actionLabel="Go to Quran"
        onAction={() => navigate('/quran')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
                My Bookmarks
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {allBookmarks.length} bookmarked {allBookmarks.length === 1 ? 'ayah' : 'ayahs'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setGroupBySurah(!groupBySurah)}
                className={`p-2 rounded-xl transition-all ${
                  groupBySurah
                    ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
                aria-label="Group by surah"
              >
                <FiFolder className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mb-6">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search bookmarks..."
            />
          </div>

          {filteredBookmarks.length === 0 ? (
            <EmptyState
              icon={FiSearch}
              title="No matching bookmarks"
              description={searchQuery ? `No bookmarks match "${searchQuery}"` : 'No bookmarks found'}
              actionLabel={searchQuery ? 'Clear Search' : undefined}
              onAction={searchQuery ? () => setSearchQuery('') : undefined}
            />
          ) : groupBySurah && groupedBookmarks ? (
            <div className="space-y-6">
              {groupedBookmarks.map(([surahName, items]) => (
                <div key={surahName}>
                  <div className="flex items-center gap-2 mb-3">
                    <FiChevronRight className="w-4 h-4 text-amber-500" />
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{surahName}</h3>
                    <span className="text-xs text-gray-400">({items.length})</span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <AnimatePresence>
                      {items.map((bm) => (
                        <BookmarkCard
                          key={bm._id || bm.id || `${bm.surahNumber}-${bm.ayahNumber}`}
                          bookmark={bm}
                          onRemove={handleRemove}
                          onClick={handleNavigate}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              <AnimatePresence>
                {filteredBookmarks.map((bm) => (
                  <BookmarkCard
                    key={bm._id || bm.id || `${bm.surahNumber}-${bm.ayahNumber}`}
                    bookmark={bm}
                    onRemove={handleRemove}
                    onClick={handleNavigate}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
