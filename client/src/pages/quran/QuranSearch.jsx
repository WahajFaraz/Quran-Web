import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiBookOpen, FiX } from 'react-icons/fi';
import { useSearch } from '../../hooks/useQuran';
import { useDebounce } from '../../hooks/useDebounce';
import SearchBar from '../../components/common/SearchBar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { SURAH_NAMES } from '../../utils/constants';

const surahNamesArabic = [
  'الفاتحة', 'البقرة', 'آل عمران', 'النساء', 'المائدة', 'الأنعام', 'الأعراف', 'الأنفال', 'التوبة', 'يونس',
  'هود', 'يوسف', 'الرعد', 'إبراهيم', 'الحجر', 'النحل', 'الإسراء', 'الكهف', 'مريم', 'طه',
  'الأنبياء', 'الحج', 'المؤمنون', 'النور', 'الفرقان', 'الشعراء', 'النمل', 'القصص', 'العنكبوت', 'الروم',
  'لقمان', 'السجدة', 'الأحزاب', 'سبأ', 'فاطر', 'يس', 'الصافات', 'ص', 'الزمر', 'غافر',
  'فصلت', 'الشورى', 'الزخرف', 'الدخان', 'الجاثية', 'الأحقاف', 'محمد', 'الفتح', 'الحجرات', 'ق',
  'الذاريات', 'الطور', 'النجم', 'القمر', 'الرحمن', 'الواقعة', 'الحديد', 'المجادلة', 'الحشر', 'الممتحنة',
  'الصف', 'الجمعة', 'المنافقون', 'التغابن', 'الطلاق', 'التحريم', 'الملك', 'القلم', 'الحاقة', 'المعارج',
  'نوح', 'الجن', 'المزمل', 'المدثر', 'القيامة', 'الإنسان', 'المرسلات', 'النبا', 'النازعات', 'عبس',
  'التكوير', 'الانفطار', 'المطففين', 'الانشقاق', 'البروج', 'الطارق', 'الأعلى', 'الغاشية', 'الفجر', 'البلد',
  'الشمس', 'الليل', 'الضحى', 'الشرح', 'التين', 'العلق', 'القدر', 'البينة', 'الزلزلة', 'العاديات',
  'القارعة', 'التكاثر', 'العصر', 'الهمزة', 'الفيل', 'قريش', 'الماعون', 'الكوثر', 'الكافرون', 'النصر',
  'المسد', 'الإخلاص', 'الفلق', 'الناس',
];

const PER_PAGE = 15;

function highlightText(text, query) {
  if (!text || !query) return text;
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase()
      ? <mark key={i} className="bg-amber-200 dark:bg-amber-800/60 text-amber-900 dark:text-amber-200 px-0.5 rounded">{part}</mark>
      : part
  );
}

export default function QuranSearch() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [searchMode, setSearchMode] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const debouncedQuery = useDebounce(query, 400);
  const { data: searchResults, isLoading, error, refetch } = useSearch(debouncedQuery);

  useEffect(() => {
    if (debouncedQuery) {
      setSearchParams({ q: debouncedQuery });
    }
  }, [debouncedQuery, setSearchParams]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery]);

  const allResults = Array.isArray(searchResults)
    ? searchResults
    : searchResults?.results || searchResults?.data || [];

  const filteredResults = searchMode === 'all'
    ? allResults
    : allResults.filter((r) => {
        const text = (r.arabicText || r.arabic || '').toLowerCase();
        const enText = (r.translation || r.english || '').toLowerCase();
        const urText = (r.urdu || '').toLowerCase();
        const q = debouncedQuery.toLowerCase();
        if (searchMode === 'arabic') return text.includes(q);
        if (searchMode === 'english') return enText.includes(q);
        if (searchMode === 'urdu') return urText.includes(q);
        return true;
      });

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PER_PAGE));
  const paginatedResults = filteredResults.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE
  );

  const handleResultClick = (result) => {
    const surahNum = result.surahNumber || result.surah;
    const ayahNum = result.ayahNumber || result.ayah || result.verse;
    if (surahNum) {
      navigate(`/quran/surah/${surahNum}${ayahNum ? `?ayah=${ayahNum}` : ''}`);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setSearchParams({});
  };

  const searchModes = [
    { key: 'searchMode', label: 'Search in', options: [
      { value: 'all', label: 'All' },
      { value: 'arabic', label: 'Arabic' },
      { value: 'english', label: 'English' },
      { value: 'urdu', label: 'Urdu' },
    ]},
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Search the Quran
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Search across Arabic text, translations, and tafseer
            </p>
          </div>

          <div className="mb-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <SearchBar
                  value={query}
                  onChange={setQuery}
                  placeholder="Search the Quran..."
                  filters={searchModes}
                />
              </div>
              <div className="flex gap-2">
                {['all', 'arabic', 'english', 'urdu'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setSearchMode(mode)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                      searchMode === mode
                        ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-700'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-transparent hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {mode === 'all' ? 'All' : mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isLoading && debouncedQuery ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="bg-white/80 dark:bg-gray-900/80 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
                  <LoadingSkeleton type="text" count={3} />
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorMessage message={error.message || 'Search failed'} onRetry={refetch} />
          ) : !debouncedQuery ? (
            <EmptyState
              icon={FiSearch}
              title="Search the Quran"
              description="Enter a word or phrase to search across the entire Quran"
            />
          ) : paginatedResults.length === 0 ? (
            <EmptyState
              icon={FiSearch}
              title="No results found"
              description={`No results found for "${debouncedQuery}". Try a different search term.`}
              actionLabel="Clear Search"
              onAction={clearSearch}
            />
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''} for "{debouncedQuery}"
                </p>
                <button
                  onClick={clearSearch}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors"
                >
                  <FiX className="w-3 h-3" />
                  Clear
                </button>
              </div>

              <div className="space-y-3">
                {paginatedResults.map((result, idx) => {
                  const surahNum = result.surahNumber || result.surah;
                  const ayahNum = result.ayahNumber || result.ayah || result.verse;
                  const arabicText = result.arabicText || result.arabic || '';
                  const translation = result.translation || result.english || result.text || '';
                  const surahName = result.surahName || (surahNum ? SURAH_NAMES[surahNum - 1] : '');

                  return (
                    <motion.button
                      key={`${surahNum}-${ayahNum}-${idx}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      whileHover={{ scale: 1.005 }}
                      whileTap={{ scale: 0.995 }}
                      onClick={() => handleResultClick(result)}
                      className="w-full text-left bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 p-4 sm:p-5 hover:border-amber-200/50 dark:hover:border-amber-800/50 hover:shadow-lg transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
                          <FiBookOpen className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                              {surahName}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              {surahNum}:{ayahNum}
                            </span>
                          </div>
                          <p className="text-lg font-arabic text-gray-900 dark:text-gray-100 text-right leading-relaxed mb-1" dir="rtl">
                            {highlightText(arabicText, debouncedQuery)}
                          </p>
                          {translation && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                              {highlightText(translation, debouncedQuery)}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="mt-8">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
