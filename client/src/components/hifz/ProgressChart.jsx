import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiChevronDown, FiChevronUp, FiSearch } from 'react-icons/fi';
import { SURAH_NAMES } from '../../utils/constants';

export default function ProgressChart({ surahProgress = [], onSurahClick }) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('surah');
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    let list = surahProgress.length > 0 ? surahProgress
      : SURAH_NAMES.map((name, idx) => ({
          surahNumber: idx + 1,
          surahName: name,
          totalAyahs: 0,
          memorizedAyahs: 0,
        }));

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(s =>
        s.surahName.toLowerCase().includes(q) ||
        s.surahNumber.toString().includes(q)
      );
    }

    if (sortBy === 'surah') list.sort((a, b) => a.surahNumber - b.surahNumber);
    else if (sortBy === 'progress') list.sort((a, b) => (b.memorizedAyahs / (b.totalAyahs || 1)) - (a.memorizedAyahs / (a.totalAyahs || 1)));
    else if (sortBy === 'name') list.sort((a, b) => a.surahName.localeCompare(b.surahName));

    return list;
  }, [surahProgress, search, sortBy]);

  const displayList = showAll ? filtered : filtered.slice(0, 20);

  const totalMemorized = filtered.reduce((a, s) => a + s.memorizedAyahs, 0);
  const totalAyahsAll = filtered.reduce((a, s) => a + s.totalAyahs, 0);
  const overallPercent = totalAyahsAll > 0 ? Math.round((totalMemorized / totalAyahsAll) * 100) : 0;

  const notStarted = filtered.filter(s => s.memorizedAyahs === 0).length;
  const inProgress = filtered.filter(s => s.memorizedAyahs > 0 && s.memorizedAyahs < s.totalAyahs).length;
  const completed = filtered.filter(s => s.memorizedAyahs > 0 && s.memorizedAyahs >= s.totalAyahs).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Surah Progress</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{filtered.length} surahs</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search surah..."
              className="pl-9 pr-3 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 w-40"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            aria-label="Sort by"
          >
            <option value="surah">Surah</option>
            <option value="progress">Progress</option>
            <option value="name">Name</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{completed}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Completed</p>
        </div>
        <div className="text-center p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{inProgress}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">In Progress</p>
        </div>
        <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
          <p className="text-2xl font-bold text-gray-400 dark:text-gray-500">{notStarted}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Not Started</p>
        </div>
      </div>

      {overallPercent > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Progress</span>
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{overallPercent}%</span>
          </div>
          <div className="w-full h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${overallPercent}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-amber-400"
            />
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{totalMemorized} / {totalAyahsAll} ayahs memorized</p>
        </div>
      )}

      <div className="space-y-2 max-h-[600px] overflow-y-auto scrollbar-thin pr-1" role="list" aria-label="Surah progress list">
        {displayList.length === 0 ? (
          <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm">
            No surahs found matching "{search}"
          </div>
        ) : displayList.map((surah, idx) => {
          const pct = surah.totalAyahs > 0 ? Math.round((surah.memorizedAyahs / surah.totalAyahs) * 100) : 0;
          let barColor = 'bg-gray-200 dark:bg-gray-700';
          if (pct >= 100) barColor = 'bg-emerald-500 dark:bg-emerald-600';
          else if (pct > 0) barColor = 'bg-gradient-to-r from-amber-500 to-emerald-500';

          return (
            <motion.button
              key={surah.surahNumber}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.02 }}
              onClick={() => onSurahClick?.(surah.surahNumber)}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left group"
              role="listitem"
              aria-label={`${surah.surahName} - ${pct}% memorized`}
            >
              <span className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0">
                {surah.surahNumber}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {surah.surahName}
                  </span>
                  <span className="text-xs font-bold text-gray-500 dark:text-gray-400 ml-2 shrink-0">
                    {pct}%
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.5, delay: idx * 0.02 }}
                    className={`h-full rounded-full ${barColor}`}
                  />
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-gray-400 dark:text-gray-500">
                    {surah.memorizedAyahs}/{surah.totalAyahs} ayahs
                  </span>
                  {pct >= 100 && (
                    <span className="text-[10px]" role="img" aria-label="Completed">✅</span>
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {filtered.length > 20 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full mt-3 flex items-center justify-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 py-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
        >
          {showAll ? (
            <>Show Less <FiChevronUp className="w-4 h-4" /></>
          ) : (
            <>Show All ({filtered.length}) <FiChevronDown className="w-4 h-4" /></>
          )}
        </button>
      )}
    </motion.div>
  );
}
