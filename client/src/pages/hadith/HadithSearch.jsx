import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiBook, FiHome, FiFilter, FiX, FiSliders, FiChevronDown } from 'react-icons/fi';
import hadithService from '../../services/hadithService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import HadithCard from '../../components/hadith/HadithCard';
import { useDebounce } from '../../hooks/useDebounce';

const ITEMS_PER_PAGE = 10;

const books = [
  { value: '', label: 'All Books' },
  { value: 'bukhari', label: 'Sahih Bukhari' },
  { value: 'muslim', label: 'Sahih Muslim' },
  { value: 'abudawud', label: 'Sunan Abi Dawud' },
  { value: 'tirmidhi', label: 'Jami Al-Tirmidhi' },
  { value: 'nasai', label: 'Sunan Al-Nasai' },
  { value: 'ibnmajah', label: 'Sunan Ibn Majah' },
  { value: 'musnad', label: 'Musnad Ahmed' },
  { value: 'malik', label: 'Muwatta Malik' },
];

const grades = [
  { value: '', label: 'All Grades' },
  { value: 'sahih', label: 'Sahih' },
  { value: 'hasan', label: 'Hasan' },
  { value: 'daif', label: 'Daif' },
];

export default function HadithSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const [filterBook, setFilterBook] = useState('');
  const [filterGrade, setFilterGrade] = useState('');

  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    if (debouncedQuery.trim()) {
      setSearchParams({ q: debouncedQuery.trim() }, { replace: true });
      performSearch(debouncedQuery.trim());
    } else {
      setResults([]);
      setTotalResults(0);
      setCurrentPage(1);
    }
  }, [debouncedQuery, filterBook, filterGrade]);

  const performSearch = async (searchTerm) => {
    setLoading(true);
    setError(null);
    try {
      const data = await hadithService.searchHadith(searchTerm);
      let list = data?.hadiths || data?.results || data?.hadith || (Array.isArray(data) ? data : []);
      if (filterBook) list = list.filter((h) => h.bookSlug === filterBook || h.bookName?.toLowerCase().includes(filterBook));
      if (filterGrade) list = list.filter((h) => h.grade === filterGrade);
      setResults(list);
      setTotalResults(list.length);
      setCurrentPage(1);
    } catch (err) {
      setError(err.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      performSearch(query.trim());
    }
  };

  const clearFilters = () => {
    setFilterBook('');
    setFilterGrade('');
  };

  const totalPages = Math.ceil(results.length / ITEMS_PER_PAGE);
  const paginatedResults = results.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const hasActiveFilters = filterBook || filterGrade;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="relative bg-gradient-to-br from-emerald-900 via-gray-900 to-gray-950 py-12 lg:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <nav className="flex items-center gap-2 text-sm text-emerald-200/70 mb-4" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-amber-300"><FiHome className="w-4 h-4" /></Link>
              <span className="text-emerald-200/40">/</span>
              <Link to="/hadith" className="hover:text-amber-300">Hadith</Link>
              <span className="text-emerald-200/40">/</span>
              <span className="text-amber-300/80 font-medium">Search</span>
            </nav>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">Search Hadith</h1>
            <p className="text-emerald-200/70">Find hadith by keyword, narrator, or topic across all collections.</p>
          </motion.div>
        </div>
      </div>

      <section className="relative -mt-6 pb-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-black/30 border border-gray-100 dark:border-gray-800 p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search hadith..."
                    className="w-full pl-12 pr-10 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30 outline-none transition-all"
                  />
                  {query && (
                    <button type="button" onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                      <FiX className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="px-6 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/25 transition-all inline-flex items-center gap-2 justify-center"
                >
                  <FiSearch className="w-4 h-4" />
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className={`px-4 py-3.5 rounded-xl border-2 transition-all inline-flex items-center gap-2 ${
                    hasActiveFilters
                      ? 'border-amber-300 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <FiSliders className="w-4 h-4" />
                  <span className="hidden sm:inline">Filters</span>
                  {hasActiveFilters && (
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                  )}
                </button>
              </div>

              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800"
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Book</label>
                      <select
                        value={filterBook}
                        onChange={(e) => setFilterBook(e.target.value)}
                        className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:border-amber-500 outline-none"
                      >
                        {books.map((b) => (
                          <option key={b.value} value={b.value}>{b.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Grade</label>
                      <select
                        value={filterGrade}
                        onChange={(e) => setFilterGrade(e.target.value)}
                        className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:border-amber-500 outline-none"
                      >
                        {grades.map((g) => (
                          <option key={g.value} value={g.value}>{g.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-3 text-xs text-amber-600 dark:text-amber-400 hover:underline"
                    >
                      Clear all filters
                    </button>
                  )}
                </motion.div>
              )}
            </form>
          </motion.div>
        </div>
      </section>

      <section className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading && (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" text="Searching hadith..." />
            </div>
          )}

          {error && !loading && (
            <ErrorMessage message={error} onRetry={() => performSearch(query)} />
          )}

          {!loading && !error && query && results.length === 0 && (
            <EmptyState
              icon={FiSearch}
              title="No results found"
              description={`No hadith matching "${query}"${hasActiveFilters ? ' with current filters' : ''}. Try a different search term.`}
            />
          )}

          {!loading && !error && results.length > 0 && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Found <strong className="text-gray-900 dark:text-gray-100">{totalResults}</strong> result{totalResults !== 1 ? 's' : ''} for "{query}"
                  {hasActiveFilters && ' (filtered)'}
                </p>
              </motion.div>

              <motion.div initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }} className="space-y-4">
                {paginatedResults.map((hadith, idx) => (
                  <HadithCard key={hadith.id || idx} hadith={hadith} index={idx} />
                ))}
              </motion.div>

              {totalPages > 1 && (
                <div className="mt-8">
                  <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                </div>
              )}
            </>
          )}

          {!loading && !error && !query && (
            <EmptyState
              icon={FiSearch}
              title="Search Hadith"
              description="Enter a keyword, narrator name, or topic to search across all hadith collections."
            />
          )}
        </div>
      </section>
    </div>
  );
}
