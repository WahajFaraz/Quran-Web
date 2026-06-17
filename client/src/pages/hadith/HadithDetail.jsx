import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiBook, FiHome, FiCopy, FiShare2, FiCheck, FiBookmark,
  FiBookOpen, FiUser, FiArrowLeft, FiArrowRight, FiInfo,
} from 'react-icons/fi';
import hadithService from '../../services/hadithService';
import { HADITH_BOOKS } from '../../utils/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import Badge from '../../components/common/Badge';
import Tabs from '../../components/common/Tabs';
import HadithCard from '../../components/hadith/HadithCard';
import toast from 'react-hot-toast';

const gradeConfig = {
  Sahih: { variant: 'success', label: 'Sahih (Authentic)', desc: 'A hadith with a continuous chain of narrators known for their reliability and absence of hidden defects.' },
  Hasan: { variant: 'warning', label: 'Hasan (Good)', desc: 'A hadith whose chain is slightly less reliable than Sahih but still acceptable and used as evidence.' },
  Daif: { variant: 'default', label: 'Daʻīf (Weak)', desc: 'A hadith that does not meet the criteria of Sahih or Hasan due to issues in its chain or text.' },
  'Daʻīf': { variant: 'default', label: 'Daʻīf (Weak)', desc: 'A hadith that does not meet the criteria of Sahih or Hasan due to issues in its chain or text.' },
  Mawdu: { variant: 'error', label: 'Mawḍūʻ (Fabricated)', desc: 'A fabricated hadith falsely attributed to the Prophet ﷺ. Not accepted as evidence.' },
  'Mawḍūʻ': { variant: 'error', label: 'Mawḍūʻ (Fabricated)', desc: 'A fabricated hadith falsely attributed to the Prophet ﷺ. Not accepted as evidence.' },
};

const tabs = [
  { id: 'en', label: 'English' },
  { id: 'ur', label: 'Urdu' },
  { id: 'bn', label: 'Bangla' },
];

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

export default function HadithDetail() {
  const { id } = useParams();
  const [hadith, setHadith] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [translationTab, setTranslationTab] = useState('en');

  useEffect(() => {
    async function fetchHadith() {
      setLoading(true);
      setError(null);
      try {
        const data = await hadithService.getHadith(id);
        setHadith(data.hadith);
        setRelated(data.hadith?.related || []);
      } catch (err) {
        setError(err.message || 'Failed to load hadith');
      } finally {
        setLoading(false);
      }
    }
    fetchHadith();
  }, [id]);

  const handleCopy = async () => {
    if (!hadith) return;
    try {
      const text = `${hadith.arabicText}\n\n${hadith.translationEn || ''}\n\n— ${hadith.narrator ? `Narrated by ${hadith.narrator}` : ''} (${hadith.bookName || ''} ${hadith.hadithNumber})`;
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Hadith copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: 'Hadith', text: hadith?.translationEn || '', url }); } catch { /* cancel */ }
    } else {
      await handleCopy();
    }
  };

  const handleBookmark = () => {
    try {
      const bookmarks = JSON.parse(localStorage.getItem('hadith-bookmarks') || '[]');
      if (bookmarked) {
        const updated = bookmarks.filter((b) => b.id !== hadith.id);
        localStorage.setItem('hadith-bookmarks', JSON.stringify(updated));
        setBookmarked(false);
        toast.success('Bookmark removed');
      } else {
        bookmarks.push({ id: hadith.id, hadithNumber: hadith.hadithNumber, bookName: hadith.bookName, arabicText: hadith.arabicText, timestamp: Date.now() });
        localStorage.setItem('hadith-bookmarks', JSON.stringify(bookmarks));
        setBookmarked(true);
        toast.success('Hadith bookmarked');
      }
    } catch {
      toast.error('Failed to update bookmark');
    }
  };

  useEffect(() => {
    if (hadith) {
      try {
        const bookmarks = JSON.parse(localStorage.getItem('hadith-bookmarks') || '[]');
        setBookmarked(bookmarks.some((b) => b.id === hadith.id));
      } catch { /* ignore */ }
    }
  }, [hadith]);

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

  if (!hadith) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <FiBookOpen className="w-14 h-14 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Hadith not found</h2>
          <Link to="/hadith" className="text-amber-600 dark:text-amber-400 hover:underline mt-2 inline-block">Back to Library</Link>
        </div>
      </div>
    );
  }

  const gradeInfo = gradeConfig[hadith.grade] || gradeConfig.Daif;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="relative bg-gradient-to-br from-emerald-900 via-gray-900 to-gray-950 py-10 lg:py-14 overflow-hidden">
        <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <nav className="flex items-center gap-2 text-sm text-emerald-200/70 mb-4 flex-wrap" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-amber-300"><FiHome className="w-4 h-4" /></Link>
              <span className="text-emerald-200/40">/</span>
              <Link to="/hadith" className="hover:text-amber-300">Hadith</Link>
              <span className="text-emerald-200/40">/</span>
              {hadith.bookSlug && (
                <>
                  <Link to={`/hadith/books/${hadith.bookSlug}`} className="hover:text-amber-300 truncate max-w-[150px]">{hadith.bookName || hadith.bookSlug}</Link>
                  <span className="text-emerald-200/40">/</span>
                </>
              )}
              <span className="text-amber-300/80 font-medium">Hadith {hadith.hadithNumber}</span>
            </nav>
          </motion.div>
        </div>
      </div>

      <section className="py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp} className="bg-white dark:bg-gray-900/80 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-lg font-bold">
                      {hadith.hadithNumber}
                    </span>
                    {hadith.grade && (
                      <Badge variant={gradeInfo.variant} size="md">
                        {gradeInfo.label}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleBookmark}
                      className={`p-2.5 rounded-xl transition-all ${
                        bookmarked
                          ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-500'
                          : 'text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20'
                      }`}
                      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark hadith'}
                    >
                      <FiBookmark className={`w-5 h-5 ${bookmarked ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={handleCopy}
                      className="p-2.5 rounded-xl text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all"
                      aria-label="Copy hadith"
                    >
                      {copied ? <FiCheck className="w-5 h-5 text-emerald-500" /> : <FiCopy className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={handleShare}
                      className="p-2.5 rounded-xl text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-all"
                      aria-label="Share hadith"
                    >
                      <FiShare2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {hadith.narrator && (
                  <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-5">
                    <FiUser className="w-4 h-4" />
                    <span>Narrated by <strong className="text-gray-700 dark:text-gray-300">{hadith.narrator}</strong></span>
                  </div>
                )}

                {hadith.arabicText && (
                  <div className="arabic-text text-2xl md:text-3xl leading-[2.2] text-gray-800 dark:text-gray-200 mb-6 p-5 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-800/30 rounded-xl border border-gray-100 dark:border-gray-700/50">
                    {hadith.arabicText}
                  </div>
                )}

                <div className="mb-6">
                  <Tabs tabs={tabs} activeTab={translationTab} onChange={setTranslationTab} />
                  <div className="mt-4">
                    {translationTab === 'en' && hadith.translationEn && (
                      <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed">{hadith.translationEn}</p>
                    )}
                    {translationTab === 'ur' && hadith.translationUr && (
                      <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed" dir="rtl">{hadith.translationUr}</p>
                    )}
                    {translationTab === 'bn' && hadith.translationBn && (
                      <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed">{hadith.translationBn}</p>
                    )}
                    {(translationTab === 'ur' && !hadith.translationUr) && (
                      <p className="text-sm text-gray-400 italic">Urdu translation not available for this hadith.</p>
                    )}
                    {(translationTab === 'bn' && !hadith.translationBn) && (
                      <p className="text-sm text-gray-400 italic">Bangla translation not available for this hadith.</p>
                    )}
                  </div>
                </div>

                {hadith.grade && (
                  <div className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700/50 mb-4">
                    <div className="flex items-start gap-3">
                      <FiInfo className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">Grade: {gradeInfo.label}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{hadith.gradeExplanation || gradeInfo.desc}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500 dark:text-gray-400 pt-4 border-t border-gray-100 dark:border-gray-800">
                  {hadith.source && <span><strong>Source:</strong> {hadith.source}</span>}
                  {hadith.bookReference && <span><strong>Reference:</strong> {hadith.bookReference}</span>}
                  {hadith.bookName && <span><strong>Book:</strong> {hadith.bookName}</span>}
                  {hadith.chapterName && <span><strong>Chapter:</strong> {hadith.chapterName}</span>}
                </div>
              </div>
            </motion.div>

            {related.length > 0 && (
              <motion.div variants={fadeUp}>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                  <FiBookOpen className="w-5 h-5 text-amber-500" />
                  Related Hadith
                </h2>
                <div className="space-y-4">
                  {related.slice(0, 3).map((h, i) => (
                    <HadithCard key={h.id || i} hadith={h} index={i} />
                  ))}
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
