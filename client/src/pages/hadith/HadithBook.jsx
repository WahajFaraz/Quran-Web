import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBook, FiChevronLeft, FiList, FiHome, FiBookOpen, FiUser, FiLayers, FiSearch } from 'react-icons/fi';
import hadithService from '../../services/hadithService';
import { HADITH_BOOKS } from '../../utils/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useDebounce } from '../../hooks/useDebounce';

const bookAuthors = {
  bukhari: 'Muhammad al-Bukhari',
  muslim: 'Muslim ibn al-Hajjaj',
  abudawud: 'Abu Dawud al-Sijistani',
  tirmidhi: 'Al-Tirmidhi',
  nasai: 'Al-Nasai',
  ibnmajah: 'Ibn Majah',
  malik: 'Malik ibn Anas',
  musnad: 'Ahmad ibn Hanbal',
  darimi: 'Al-Darimi',
};

const containerVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.04 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } } };

export default function HadithBook() {
  const { bookSlug } = useParams();
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);

  const bookMeta = HADITH_BOOKS.find((b) => b.slug === bookSlug);
  const author = bookAuthors[bookSlug] || 'Compiled by scholars';

  useEffect(() => {
    async function fetchChapters() {
      setLoading(true);
      setError(null);
      try {
        const data = await hadithService.getChapters(bookSlug);
        setChapters(data?.chapters || data || []);
      } catch (err) {
        setError(err.message || 'Failed to load chapters');
      } finally {
        setLoading(false);
      }
    }
    fetchChapters();
  }, [bookSlug]);

  const filteredChapters = (Array.isArray(chapters) ? chapters : []).filter((ch) => {
    if (!debouncedSearch) return true;
    const q = debouncedSearch.toLowerCase();
    const chapterName = ch.chapterName || ch.name || '';
    return chapterName.toLowerCase().includes(q);
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading chapters..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <ErrorMessage message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="relative bg-gradient-to-br from-emerald-900 via-gray-900 to-gray-950 py-12 lg:py-16 overflow-hidden">
        <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <nav className="flex items-center gap-2 text-sm text-emerald-200/70 mb-6" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-amber-300 transition-colors"><FiHome className="w-4 h-4" /></Link>
              <span className="text-emerald-200/40">/</span>
              <Link to="/hadith" className="hover:text-amber-300 transition-colors">Hadith</Link>
              <span className="text-emerald-200/40">/</span>
              <span className="text-amber-300/80 font-medium">{bookMeta?.name || bookSlug}</span>
            </nav>
          </motion.div>

          <motion.div initial="hidden" animate="visible" variants={containerVariants} className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-xl shadow-amber-500/25 shrink-0">
              <FiBook className="w-8 h-8 text-white" />
            </div>
            <div>
              <motion.h1 variants={itemVariants} className="text-3xl md:text-4xl font-bold text-white mb-2">
                {bookMeta?.name || bookSlug}
              </motion.h1>
              {bookMeta?.nameArabic && (
                <motion.p variants={itemVariants} className="arabic-text text-xl text-emerald-200/80 mb-3" dir="rtl">
                  {bookMeta.nameArabic}
                </motion.p>
              )}
              <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4 text-sm text-emerald-200/70">
                <span className="flex items-center gap-1.5">
                  <FiUser className="w-4 h-4" /> {author}
                </span>
                <span className="flex items-center gap-1.5">
                  <FiLayers className="w-4 h-4" /> {bookMeta?.hadithCount?.toLocaleString() || '—'} hadith
                </span>
                <span className="flex items-center gap-1.5">
                  <FiList className="w-4 h-4" /> {filteredChapters.length} chapter{filteredChapters.length !== 1 ? 's' : ''}
                </span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      <section className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="relative mb-6">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapters..."
                className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30 outline-none transition-all"
              />
            </div>
          </motion.div>

          {filteredChapters.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
              <FiBookOpen className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">No chapters found</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {debouncedSearch ? 'Try a different search term.' : 'No chapters available for this book.'}
              </p>
            </motion.div>
          ) : (
            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-2">
              {filteredChapters.map((ch, idx) => (
                <motion.div key={ch.chapterNumber || ch.id || idx} variants={itemVariants}>
                    <Link
                      to={`/hadith/books/${bookSlug}/chapters/${ch.chapterNumber || ch.number || ch.id}`}
                      className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900/80 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-amber-200/50 dark:hover:border-amber-800/50 hover:shadow-md transition-all duration-200 group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center shrink-0 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/40 transition-colors">
                        <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                          {ch.chapterNumber || ch.number || idx + 1}
                        </span>
                      </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {ch.chapterName || ch.name || `Chapter ${ch.chapterNumber || ch.number || idx + 1}`}
                      </h3>
                      {(ch.totalHadith !== undefined) && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                          {ch.totalHadith} hadith
                        </p>
                      )}
                    </div>
                    <FiChevronLeft className="w-5 h-5 text-gray-300 dark:text-gray-600 group-hover:text-amber-500 transition-colors -scale-x-100" />
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
