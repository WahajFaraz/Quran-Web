import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiClock, FiTrash2, FiBookOpen, FiChevronRight, FiCalendar, FiAlertTriangle } from 'react-icons/fi';
import { useReadingHistory } from '../../hooks/useQuran';
import { quranService } from '../../services/quranService';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import { formatDate, getTimeAgo } from '../../utils/helpers';
import toast from 'react-hot-toast';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const listItem = {
  hidden: { opacity: 0, x: -20 },
  visible: (i) => ({ opacity: 1, x: 0, transition: { delay: i * 0.04, duration: 0.3 } }),
};

function groupByDate(items) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const thisWeekStart = new Date(today);
  thisWeekStart.setDate(thisWeekStart.getDate() - today.getDay());

  const groups = { Today: [], Yesterday: [], 'This Week': [], Earlier: [] };

  items.forEach((item) => {
    const d = new Date(item.createdAt || item.date);
    const dDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (dDate.getTime() === today.getTime()) groups.Today.push(item);
    else if (dDate.getTime() === yesterday.getTime()) groups.Yesterday.push(item);
    else if (dDate >= thisWeekStart) groups['This Week'].push(item);
    else groups.Earlier.push(item);
  });

  return Object.entries(groups).filter(([, items]) => items.length > 0);
}

function HistorySkeleton() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-48 rounded-lg" />
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-20 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function DashboardHistory() {
  const navigate = useNavigate();
  const { data: historyData, isLoading, error, refetch } = useReadingHistory();
  const [clearing, setClearing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const history = useMemo(() => {
    if (!historyData) return [];
    if (Array.isArray(historyData)) return historyData;
    return historyData.history || historyData.data || [];
  }, [historyData]);

  const grouped = useMemo(() => groupByDate(history), [history]);

  const handleClear = useCallback(async () => {
    setClearing(true);
    try {
      await quranService.clearReadingHistory();
      toast.success('Reading history cleared');
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to clear history');
    } finally {
      setClearing(false);
      setShowConfirm(false);
    }
  }, [refetch]);

  const handleContinue = (item) => {
    const surahNum = item.surahNumber || item.surah;
    const ayahNum = item.ayahNumber || item.ayah;
    if (surahNum) {
      navigate(`/quran/surah/${surahNum}${ayahNum ? `?ayah=${ayahNum}` : ''}`);
    }
  };

  if (isLoading) return <HistorySkeleton />;
  if (error) return <ErrorMessage message={error.message || 'Failed to load history'} onRetry={refetch} />;

  if (history.length === 0) {
    return (
      <EmptyState
        icon={FiClock}
        title="No Reading History"
        description="Your reading sessions will appear here. Start reading the Quran to build your history."
        actionLabel="Start Reading"
        onAction={() => navigate('/quran')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto">
        <motion.div variants={fadeUp} initial="hidden" animate="visible">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Reading History</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {history.length} session{history.length !== 1 ? 's' : ''}
              </p>
            </div>
            {history.length > 0 && (
              <div className="relative">
                {!showConfirm ? (
                  <button
                    onClick={() => setShowConfirm(true)}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-xl transition-colors"
                  >
                    <FiTrash2 className="w-4 h-4" />
                    Clear History
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800"
                  >
                    <FiAlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                    <span className="text-xs text-red-600 dark:text-red-400">Are you sure?</span>
                    <button
                      onClick={handleClear}
                      disabled={clearing}
                      className="px-3 py-1 text-xs font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg disabled:opacity-50"
                    >
                      {clearing ? '...' : 'Yes'}
                    </button>
                    <button
                      onClick={() => setShowConfirm(false)}
                      className="px-3 py-1 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg"
                    >
                      No
                    </button>
                  </motion.div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-8">
            {grouped.map(([groupName, items]) => (
              <motion.div
                key={groupName}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
              >
                <div className="flex items-center gap-2 mb-3">
                  <FiCalendar className="w-4 h-4 text-amber-500" />
                  <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    {groupName}
                  </h2>
                  <span className="text-xs text-gray-400">({items.length})</span>
                </div>

                <div className="space-y-2">
                  <AnimatePresence>
                    {items.map((item, idx) => (
                      <motion.div
                        key={item._id || item.id || `${item.surahNumber}-${item.ayahNumber}-${idx}`}
                        custom={idx}
                        variants={listItem}
                        initial="hidden"
                        animate="visible"
                        exit={{ opacity: 0, x: -20 }}
                        layout
                        className="group flex items-center gap-4 p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-xl border border-white/20 dark:border-gray-700/30 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
                        onClick={() => handleContinue(item)}
                      >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-md shrink-0">
                          <FiBookOpen className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                            {item.surahName || `Surah ${item.surahNumber || ''}`}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {item.ayahNumber && <span>Ayah {item.ayahNumber}</span>}
                            {item.pageNumber && <span>Page {item.pageNumber}</span>}
                            <span className="inline-block w-1 h-1 rounded-full bg-gray-400" />
                            <span>{getTimeAgo(item.createdAt || item.date)}</span>
                          </div>
                        </div>
                        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          Continue
                          <FiChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
