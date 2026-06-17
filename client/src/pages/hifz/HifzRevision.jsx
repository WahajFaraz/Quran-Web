import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheckCircle, FiCircle, FiFilter, FiPlay, FiCalendar, FiRefreshCw, FiChevronLeft, FiChevronRight, FiBookOpen } from 'react-icons/fi';
import { useRevisionSchedule, useHifzStreaks, useUpdateHifzRecord } from '../../hooks/useHifz';
import HifzStreak from '../../components/hifz/HifzStreak';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

export default function HifzRevision() {
  const { data: revision, isLoading, error, refetch } = useRevisionSchedule();
  const { data: streaks } = useHifzStreaks();
  const updateRecord = useUpdateHifzRecord();

  const [filterSurah, setFilterSurah] = useState('');
  const [checkedItems, setCheckedItems] = useState({});
  const [focusMode, setFocusMode] = useState(false);
  const [currentFocusIdx, setCurrentFocusIdx] = useState(0);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const history = revision?.history || [];
  const dueItems = revision?.schedule || [];


  const filteredItems = useMemo(() => {
    if (!filterSurah) return dueItems;
    return dueItems.filter(item =>
      item.surahName?.toLowerCase().includes(filterSurah.toLowerCase()) ||
      item.surah?.toString() === filterSurah
    );
  }, [dueItems, filterSurah]);

  const uniqueSurahs = useMemo(() => {
    const names = new Map();
    dueItems.forEach(item => {
      const name = item.surahName || `Surah ${item.surah}`;
      if (!names.has(name)) {
        names.set(name, { name, count: 0 });
      }
      names.get(name).count++;
    });
    return Array.from(names.values());
  }, [dueItems]);

  const toggleCheck = (id) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleMarkRevised = (item) => {
    const id = item._id || item.id;
    updateRecord.mutate({ id, data: { lastRevised: new Date().toISOString() } }, {
      onSuccess: () => {
        setCheckedItems(prev => ({ ...prev, [id]: true }));
        toast.success('Marked as revised!');
      },
    });
  };

  const allChecked = filteredItems.length > 0 && filteredItems.every(item => checkedItems[item._id || item.id]);
  const checkedCount = filteredItems.filter(item => checkedItems[item._id || item.id]).length;

  const handleStartFocus = () => {
    if (filteredItems.length === 0) {
      toast.error('No items to revise');
      return;
    }
    setFocusMode(true);
    setCurrentFocusIdx(0);
  };

  const focusItem = focusMode && filteredItems[currentFocusIdx];

  const calendarDays = useMemo(() => {
    const [yr, mo] = calendarMonth.split('-').map(Number);
    const daysInMonth = new Date(yr, mo, 0).getDate();
    const firstDay = new Date(yr, mo - 1, 1).getDay();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${yr}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hadActivity = history.some(h => {
        const hDate = typeof h === 'string' ? h : h.date;
        return hDate?.slice(0, 10) === dateStr;
      });
      days.push({ date: dateStr, day: d, active: hadActivity });
    }
    return days;
  }, [calendarMonth, history]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="skeleton h-64 rounded-2xl" />
          </div>
          <div className="skeleton h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error.message || 'Failed to load revision schedule'} onRetry={refetch} />;
  }

  if (focusMode && focusItem) {
    return (
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card text-center py-12"
        >
          <div className="text-6xl mb-6">📖</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            {focusItem.surahName || `Surah ${focusItem.surah}`}
          </h2>
          <p className="text-lg text-gray-500 dark:text-gray-400 mb-8">
            {focusItem.ayahs || focusItem.range || `${focusItem.fromAyah}-${focusItem.toAyah}`}
          </p>
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className="text-sm text-gray-400 dark:text-gray-500">
              {currentFocusIdx + 1} of {filteredItems.length}
            </span>
          </div>
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="secondary"
              icon={FiCheckCircle}
              onClick={() => {
                handleMarkRevised(focusItem);
                if (currentFocusIdx < filteredItems.length - 1) {
                  setCurrentFocusIdx(prev => prev + 1);
                } else {
                  setFocusMode(false);
                  toast.success('Revision session complete! 🎉');
                }
              }}
            >
              {currentFocusIdx < filteredItems.length - 1 ? 'Next' : 'Finish'}
            </Button>
            <Button variant="ghost" onClick={() => setFocusMode(false)}>
              Exit
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">Revision Planner</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Stay on top of your revision schedule</p>
        </div>
        <Button
          icon={FiPlay}
          onClick={handleStartFocus}
          disabled={filteredItems.length === 0}
        >
          Start Revision Session
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                Today's Revision ({dueItems.length})
              </h3>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select
                    value={filterSurah}
                    onChange={(e) => setFilterSurah(e.target.value)}
                    className="pl-9 pr-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 appearance-none cursor-pointer"
                    aria-label="Filter by surah"
                  >
                    <option value="">All Surahs</option>
                    {uniqueSurahs.map(s => (
                      <option key={s.name} value={s.name}>{s.name} ({s.count})</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {allChecked && filteredItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl text-center"
              >
                <FiCheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">All caught up! 🎉</p>
                <p className="text-xs text-emerald-600 dark:text-emerald-400">Masha'Allah, you've completed today's revision.</p>
              </motion.div>
            )}

            {filteredItems.length === 0 ? (
              <EmptyState
                icon={FiBookOpen}
                title={dueItems.length === 0 ? "No revision needed" : "No matches"}
                description={dueItems.length === 0 ? "You're all caught up with your revision. Great job!" : `No items match "${filterSurah}"`}
              />
            ) : (
              <div className="space-y-2">
                {filteredItems.map((item, idx) => {
                  const itemId = item._id || item.id || idx;
                  const checked = checkedItems[itemId];
                  return (
                    <motion.div
                      key={itemId}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                        checked
                          ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/10'
                          : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/50 hover:border-gray-200 dark:hover:border-gray-700'
                      }`}
                      onClick={() => !checked && toggleCheck(itemId)}
                      role="checkbox"
                      aria-checked={checked}
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleCheck(itemId); } }}
                    >
                      <button
                        onClick={(e) => { e.stopPropagation(); toggleCheck(itemId); }}
                        className="shrink-0 focus:outline-none"
                        aria-label={checked ? 'Mark as unchecked' : 'Mark as revised'}
                      >
                        {checked ? (
                          <FiCheckCircle className="w-6 h-6 text-emerald-500" />
                        ) : (
                          <FiCircle className="w-6 h-6 text-gray-300 dark:text-gray-600 hover:text-emerald-400 transition-colors" />
                        )}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${checked ? 'text-gray-400 dark:text-gray-500 line-through' : 'text-gray-900 dark:text-gray-100'}`}>
                          {item.surahName || `Surah ${item.surah}`}
                        </p>
                        <p className={`text-xs ${checked ? 'text-gray-300 dark:text-gray-600' : 'text-gray-500 dark:text-gray-400'}`}>
                          {item.ayahs || item.range || `${item.fromAyah || ''} - ${item.toAyah || ''}`}
                        </p>
                      </div>
                      {!checked && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => { e.stopPropagation(); handleMarkRevised(item); }}
                          className="shrink-0 px-3 py-1.5 text-xs font-medium text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg transition-colors"
                        >
                          Mark Revised
                        </motion.button>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}

            {filteredItems.length > 0 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {checkedCount}/{filteredItems.length} completed
                </span>
                <div className="w-32 h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(checkedCount / filteredItems.length) * 100}%` }}
                    className="h-full rounded-full bg-emerald-500"
                  />
                </div>
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                <FiCalendar className="w-4 h-4 inline mr-1.5 text-emerald-500" />
                Revision History
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const [yr, mo] = calendarMonth.split('-').map(Number);
                    const prev = new Date(yr, mo - 2, 1);
                    setCalendarMonth(`${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`);
                  }}
                  className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Previous month"
                >
                  <FiChevronLeft className="w-4 h-4 text-gray-500" />
                </button>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-[120px] text-center">
                  {new Date(calendarMonth + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })}
                </span>
                <button
                  onClick={() => {
                    const [yr, mo] = calendarMonth.split('-').map(Number);
                    const next = new Date(yr, mo, 1);
                    setCalendarMonth(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`);
                  }}
                  className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Next month"
                >
                  <FiChevronRight className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                <div key={d} className="text-center text-[10px] font-semibold text-gray-400 dark:text-gray-500 py-1">{d}</div>
              ))}
              {calendarDays.map((day, idx) => (
                <div
                  key={idx}
                  className={`aspect-square rounded-lg flex items-center justify-center text-xs ${
                    day
                      ? day.active
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400'
                      : ''
                  }`}
                  title={day ? `${day.date}${day.active ? ' - Revised' : ''}` : ''}
                >
                  {day?.day || ''}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-100 dark:bg-emerald-900/40" /> Revised
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-gray-50 dark:bg-gray-800/50" /> No revision
              </span>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <HifzStreak
            currentStreak={streaks?.currentStreak || 0}
            longestStreak={streaks?.longestStreak || 0}
            activityData={streaks?.activityData || history || []}
          />

          <Card>
            <div className="flex items-center gap-2 mb-3">
              <FiRefreshCw className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Revision Stats</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <span className="text-sm text-gray-600 dark:text-gray-400">Due Today</span>
                <span className="text-lg font-bold text-amber-600 dark:text-amber-400">{dueItems.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <span className="text-sm text-gray-600 dark:text-gray-400">Completed</span>
                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{history.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                <span className="text-sm text-gray-600 dark:text-gray-400">Surah Count</span>
                <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{uniqueSurahs.length}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
