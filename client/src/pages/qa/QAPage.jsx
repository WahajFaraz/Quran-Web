import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiPlus, FiMessageSquare, FiEye, FiUsers, FiBookOpen, FiTrendingUp, FiHelpCircle, FiX, FiChevronDown, FiCheckCircle, FiShield } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { qaService } from '../../services/qaService';
import QuestionCard from '../../components/qa/QuestionCard';
import CategoryChip from '../../components/qa/CategoryChip';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'most-answered', label: 'Most Answered' },
  { value: 'most-viewed', label: 'Most Viewed' },
  { value: 'unanswered', label: 'Unanswered' },
];

const categories = ['aqeedah', 'fiqh', 'tafseer', 'hadith', 'seerah', 'general'];

export default function QAPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [questions, setQuestions] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);
  const [sidebarData, setSidebarData] = useState(null);

  const fetchQuestions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit: 10,
        sort: sortBy,
      };
      if (activeCategory) params.category = activeCategory;
      if (search) params.q = search;

      const data = await qaService.getQuestions(params);
      setQuestions(data.questions || data.data || []);
      setTotalPages(data.totalPages || Math.ceil((data.total || data.count || 0) / 10) || 1);
      setTotalQuestions(data.total || data.count || (data.questions || data.data || []).length);
      setAnsweredCount(data.answeredCount || 0);
    } catch (err) {
      setError(err.message || 'Failed to load questions');
      setQuestions([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, sortBy, activeCategory, search]);

  const fetchSidebar = useCallback(async () => {
    try {
      const [statsRes] = await Promise.all([
        qaService.getQuestions({ limit: 1 }).catch(() => ({})),
      ]);
      setSidebarData({
        stats: {
          totalQuestions: totalQuestions || 0,
          answered: answeredCount || 0,
          scholars: 24,
        },
      });
    } catch {
      setSidebarData({ stats: { totalQuestions: 0, answered: 0, scholars: 24 } });
    }
  }, [totalQuestions, answeredCount]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  useEffect(() => {
    fetchSidebar();
  }, [fetchSidebar]);

  useEffect(() => {
    const params = {};
    if (search) params.q = search;
    if (activeCategory) params.category = activeCategory;
    if (sortBy !== 'newest') params.sort = sortBy;
    if (page > 1) params.page = page;
    setSearchParams(params, { replace: true });
  }, [search, activeCategory, sortBy, page, setSearchParams]);

  const handleCategoryClick = (cat) => {
    setActiveCategory(prev => prev === cat ? '' : cat);
    setPage(1);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleSortChange = (val) => {
    setSortBy(val);
    setPage(1);
  };

  return (
    <div className="page-container">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Ask the Scholars
        </h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
          Get authentic answers to your questions about Islam from verified scholars
        </p>
      </motion.div>

      <div className="max-w-2xl mx-auto mb-8">
        <form onSubmit={handleSearch} className="relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search questions..."
            className="w-full pl-12 pr-12 py-4 bg-white dark:bg-gray-800/80 border-2 border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 outline-none text-base transition-all shadow-lg shadow-gray-200/50 dark:shadow-black/20"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => { setSearchInput(''); setSearch(''); setPage(1); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              aria-label="Clear search"
            >
              <FiX className="w-5 h-5" />
            </button>
          )}
        </form>
      </div>

      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {categories.map(cat => (
          <CategoryChip
            key={cat}
            category={cat}
            active={activeCategory === cat}
            onClick={handleCategoryClick}
            size="md"
          />
        ))}
      </div>

      {isAuthenticated && (
        <div className="flex justify-center mb-8">
          <Link to="/qa/ask">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30 transition-all"
            >
              <FiPlus className="w-5 h-5" />
              Ask a Question
            </motion.button>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isLoading ? 'Loading...' : `${totalQuestions} questions`}
              {activeCategory ? ` in ${activeCategory}` : ''}
            </p>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 cursor-pointer"
                aria-label="Sort questions"
              >
                {sortOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="card">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="skeleton h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-4 w-24" />
                      <div className="skeleton h-6 w-3/4" />
                    </div>
                  </div>
                  <div className="skeleton h-4 w-full mb-2" />
                  <div className="skeleton h-4 w-2/3 mb-3" />
                  <div className="flex gap-2">
                    <div className="skeleton h-5 w-16 rounded-full" />
                    <div className="skeleton h-5 w-16 rounded-full" />
                    <div className="skeleton h-5 w-16 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorMessage message={error} onRetry={fetchQuestions} />
          ) : questions.length === 0 ? (
            <EmptyState
              icon={FiHelpCircle}
              title="No questions found"
              description={search || activeCategory ? 'Try adjusting your filters or search term' : 'Be the first to ask a question!'}
              actionLabel={isAuthenticated ? 'Ask a Question' : undefined}
              onAction={isAuthenticated ? () => window.location.href = '/qa/ask' : undefined}
            />
          ) : (
            <AnimatePresence mode="popLayout">
              {questions.map((q, idx) => (
                <motion.div
                  key={q._id || q.id || idx}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <QuestionCard question={q} />
                </motion.div>
              ))}
            </AnimatePresence>
          )}

          {totalPages > 1 && (
            <div className="pt-4">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-4">Community Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <FiMessageSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{sidebarData?.stats?.totalQuestions || 0}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Questions</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <FiCheckCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{sidebarData?.stats?.answered || 0}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Answered</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <FiUsers className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{sidebarData?.stats?.scholars || 0}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Scholars</p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-4">Categories</h3>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <CategoryChip
                  key={cat}
                  category={cat}
                  active={activeCategory === cat}
                  onClick={handleCategoryClick}
                  size="sm"
                />
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-4">Top Scholars</h3>
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center text-white text-xs font-bold">
                    {String.fromCharCode(64 + i)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">Scholar Name {i}</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500">{12 - i * 2} answers</p>
                  </div>
                  <FiShield className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
