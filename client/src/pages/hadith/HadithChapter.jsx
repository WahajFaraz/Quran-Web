import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiBook, FiChevronLeft, FiHome, FiCopy, FiShare2, FiCheck,
  FiArrowLeft,
} from 'react-icons/fi';
import hadithService from '../../services/hadithService';
import { HADITH_BOOKS } from '../../utils/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';

const gradeConfig = {
  sahih: { variant: 'success', label: 'Sahih (Authentic)' },
  hasan: { variant: 'warning', label: 'Hasan (Good)' },
  daif: { variant: 'default', label: 'Daʻīf (Weak)' },
  mawdu: { variant: 'error', label: 'Mawḍūʻ (Fabricated)' },
};

const ITEMS_PER_PAGE = 10;

export default function HadithChapter() {
  const { bookSlug, chapterNumber } = useParams();
  const [hadithList, setHadithList] = useState([]);
  const [chapterName, setChapterName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedId, setCopiedId] = useState(null);

  const bookMeta = HADITH_BOOKS.find((b) => b.slug === bookSlug);

  useEffect(() => {
    async function fetchHadith() {
      setLoading(true);
      setError(null);
      setCurrentPage(1);
      try {
        const data = await hadithService.getHadithByChapter(bookSlug, chapterNumber);
        const list = data?.hadiths || data?.hadith || data?.results || (Array.isArray(data) ? data : []);
        setHadithList(list);
        const first = Array.isArray(list) && list.length > 0 ? list[0] : null;
        setChapterName(first?.chapterName || data?.chapterName || `Chapter ${chapterNumber}`);
      } catch (err) {
        setError(err.message || 'Failed to load hadith');
      } finally {
        setLoading(false);
      }
    }
    fetchHadith();
  }, [bookSlug, chapterNumber]);

  const totalPages = Math.ceil(hadithList.length / ITEMS_PER_PAGE);
  const paginatedHadith = hadithList.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleCopy = async (hadith) => {
    try {
      const text = `${hadith.arabicText}\n\n${hadith.translationEn || ''}\n\n— ${hadith.narrator ? `Narrated by ${hadith.narrator}` : ''} (${hadith.bookName || bookMeta?.name || ''} ${hadith.hadithNumber})`;
      await navigator.clipboard.writeText(text);
      setCopiedId(hadith.id);
      toast.success('Hadith copied to clipboard');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleShare = async (hadith) => {
    const url = `${window.location.origin}/hadith/${hadith.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Hadith', text: hadith.translationEn || '', url });
      } catch { /* cancel */ }
    } else {
      await handleCopy(hadith);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading hadith..." />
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
      <div className="relative bg-gradient-to-br from-emerald-900 via-gray-900 to-gray-950 py-10 lg:py-14 overflow-hidden">
        <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <nav className="flex items-center gap-2 text-sm text-emerald-200/70 mb-4" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-amber-300"><FiHome className="w-4 h-4" /></Link>
              <span className="text-emerald-200/40">/</span>
              <Link to="/hadith" className="hover:text-amber-300">Hadith</Link>
              <span className="text-emerald-200/40">/</span>
              <Link to={`/hadith/books/${bookSlug}`} className="hover:text-amber-300 truncate max-w-[150px]">{bookMeta?.name || bookSlug}</Link>
              <span className="text-emerald-200/40">/</span>
              <span className="text-amber-300/80 font-medium truncate max-w-[200px]">{chapterName}</span>
            </nav>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
            <Link
              to={`/hadith/books/${bookSlug}`}
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-all shrink-0"
              aria-label="Back to chapters"
            >
              <FiArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">{chapterName}</h1>
              <p className="text-sm text-emerald-200/70 mt-1">
                {bookMeta?.name || bookSlug} — {hadithList.length} hadith
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      <section className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {paginatedHadith.length === 0 ? (
            <div className="text-center py-16">
              <FiBook className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">No hadith in this chapter</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">This chapter is empty or the data is unavailable.</p>
            </div>
          ) : (
            <motion.div initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }} className="space-y-5">
              {paginatedHadith.map((hadith, idx) => {
                const gradeInfo = gradeConfig[hadith.grade?.toLowerCase()] || gradeConfig.daif;
                return (
                  <motion.div
                    key={hadith.id || idx}
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35 } } }}
                    className="bg-white dark:bg-gray-900/80 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm p-5 sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-sm font-bold">
                          {hadith.hadithNumber || hadith.number || idx + 1}
                        </span>
                        {hadith.grade && (
                          <Badge variant={gradeInfo.variant} size="sm">
                            {gradeInfo.label}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleCopy(hadith)}
                          className="p-2 rounded-lg text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all"
                          aria-label="Copy hadith"
                        >
                          {copiedId === hadith.id ? <FiCheck className="w-4 h-4 text-emerald-500" /> : <FiCopy className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => handleShare(hadith)}
                          className="p-2 rounded-lg text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all"
                          aria-label="Share hadith"
                        >
                          <FiShare2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {hadith.narrator && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 italic mb-3">
                        Narrated by {hadith.narrator}
                      </p>
                    )}

                    {hadith.arabicText && (
                      <div className="arabic-text text-xl md:text-2xl leading-relaxed text-gray-800 dark:text-gray-200 mb-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700/50">
                        {hadith.arabicText}
                      </div>
                    )}

                    {hadith.translationEn && (
                      <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-3">
                        {hadith.translationEn}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 dark:text-gray-500 pt-3 border-t border-gray-100 dark:border-gray-800">
                      {hadith.source && <span>Source: {hadith.source}</span>}
                      {hadith.bookReference && <span>Reference: {hadith.bookReference}</span>}
                      {hadith.chapterName && <span>Chapter: {hadith.chapterName}</span>}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
