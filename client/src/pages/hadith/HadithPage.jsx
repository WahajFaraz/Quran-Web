import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiBook, FiSearch, FiShuffle, FiArrowRight, FiStar, FiBookOpen,
  FiUser, FiLayers, FiCheckCircle, FiAlertCircle, FiFilter,
} from 'react-icons/fi';
import hadithService from '../../services/hadithService';
import { HADITH_BOOKS } from '../../utils/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import HadithCard from '../../components/hadith/HadithCard';
import toast from 'react-hot-toast';

const grades = [
  { value: '', label: 'All Grades' },
  { value: 'Sahih', label: 'Sahih (Authentic)' },
  { value: 'Hasan', label: 'Hasan (Good)' },
  { value: 'Daif', label: 'Daʻīf (Weak)' },
];

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } };

const bookGradeMap = {
  bukhari: 'Sahih',
  muslim: 'Sahih',
  abudawud: 'Hasan',
  tirmidhi: 'Hasan',
  nasai: 'Sahih',
  ibnmajah: 'Hasan',
  malik: 'Sahih',
  musnad: 'Varying',
  darimi: 'Hasan',
};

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

const gradeBadgeClass = {
  Sahih: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Hasan: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  Daif: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  Varying: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

export default function HadithPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [randomHadith, setRandomHadith] = useState(null);
  const [randomLoading, setRandomLoading] = useState(false);
  const [randomError, setRandomError] = useState(null);

  const fetchRandomHadith = useCallback(async () => {
    setRandomLoading(true);
    setRandomError(null);
    try {
      const data = await hadithService.getRandomHadith();
      setRandomHadith(data.hadith);
    } catch (err) {
      setRandomError(err.message || 'Failed to load random hadith');
    } finally {
      setRandomLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRandomHadith();
  }, [fetchRandomHadith]);

  const filteredBooks = HADITH_BOOKS.filter((book) => {
    const matchesSearch = !searchQuery || book.name.toLowerCase().includes(searchQuery.toLowerCase()) || book.nameArabic.includes(searchQuery);
    const matchesGrade = !selectedGrade || bookGradeMap[book.slug] === selectedGrade;
    return matchesSearch && matchesGrade;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/hadith/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-gray-900 to-gray-950 py-16 lg:py-24">
        <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="text-center max-w-3xl mx-auto">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 text-amber-300 text-xs font-semibold mb-5 border border-amber-500/20">
              <FiBook className="w-3.5 h-3.5" />
              Collection of Authentic Hadith
            </motion.div>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              Hadith Library
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-emerald-200/80 max-w-2xl mx-auto leading-relaxed">
              Explore the sayings, actions, and approvals of Prophet Muhammad ﷺ
              through authentic hadith collections with scholarly grading.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <section className="relative -mt-8 pb-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-black/30 border border-gray-100 dark:border-gray-800 p-4 sm:p-6">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search hadith by keyword, narrator, or topic..."
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30 outline-none transition-all"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/25 transition-all inline-flex items-center gap-2 justify-center"
              >
                <FiSearch className="w-4 h-4" />
                Search
              </button>
            </form>

            <div className="flex items-center gap-3 mt-4 flex-wrap">
              <FiFilter className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Filter by grade:</span>
              <div className="flex gap-1.5 flex-wrap">
                {grades.map((g) => (
                  <button
                    key={g.value}
                    onClick={() => setSelectedGrade(g.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      selectedGrade === g.value
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 ring-1 ring-amber-300 dark:ring-amber-700'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeUp} className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Hadith Collections
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {filteredBooks.length} book{filteredBooks.length !== 1 ? 's' : ''} available
                </p>
              </div>
            </motion.div>

            {filteredBooks.length === 0 ? (
              <motion.div variants={fadeUp} className="text-center py-16">
                <FiBookOpen className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">No books found</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Try adjusting your search or filter criteria.</p>
              </motion.div>
            ) : (
              <motion.div variants={fadeUp} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredBooks.map((book) => {
                  const grade = bookGradeMap[book.slug];
                  return (
                    <motion.div
                      key={book.slug}
                      whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    >
                      <Link
                        to={`/hadith/books/${book.slug}`}
                        className="block h-full bg-white dark:bg-gray-900/80 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl hover:shadow-amber-500/5 hover:border-amber-200/50 dark:hover:border-amber-800/50 transition-all duration-300 p-6"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/25 shrink-0">
                            <FiBook className="w-6 h-6 text-white" />
                          </div>
                          {grade && (
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${gradeBadgeClass[grade] || gradeBadgeClass.Varying}`}>
                              {grade}
                            </span>
                          )}
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">
                          {book.name}
                        </h3>
                        <p className="arabic-text text-base text-gray-500 dark:text-gray-400 mb-3" dir="rtl">
                          {book.nameArabic}
                        </p>

                        <div className="space-y-1.5 mb-4">
                          <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                            <FiUser className="w-3 h-3 shrink-0" />
                            {bookAuthors[book.slug] || 'Compiled by scholars'}
                          </p>
                          <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                            <FiLayers className="w-3 h-3 shrink-0" />
                            {book.hadithCount.toLocaleString()} hadith
                          </p>
                        </div>

                        <div className="flex items-center gap-1 text-sm font-medium text-amber-600 dark:text-amber-400 group-hover:gap-2 transition-all">
                          <span>Browse Hadith</span>
                          <FiArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      <section className="py-12 bg-white dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="bg-gradient-to-br from-emerald-900/10 via-gray-900/5 to-amber-900/10 dark:from-emerald-900/20 dark:via-gray-900/10 dark:to-amber-900/20 rounded-3xl border border-emerald-200/30 dark:border-emerald-800/30 p-6 sm:p-8 lg:p-10"
          >
            <motion.div variants={fadeUp} className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <FiShuffle className="w-6 h-6 text-amber-500" />
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100">
                  Random Hadith
                </h2>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchRandomHadith}
                disabled={randomLoading}
                className="px-4 py-2 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium rounded-xl hover:bg-amber-200 dark:hover:bg-amber-900/50 transition-colors text-sm disabled:opacity-50"
              >
                {randomLoading ? 'Loading...' : 'Shuffle'}
              </motion.button>
            </motion.div>

            {randomLoading && (
              <div className="flex justify-center py-10">
                <LoadingSpinner size="md" text="Loading random hadith..." />
              </div>
            )}

            {randomError && (
              <ErrorMessage message={randomError} onRetry={fetchRandomHadith} />
            )}

            {!randomLoading && !randomError && randomHadith && (
              <HadithCard hadith={randomHadith} />
            )}

            {!randomLoading && !randomError && !randomHadith && (
              <div className="text-center py-10">
                <FiStar className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400 text-sm">Click shuffle to get a random hadith.</p>
              </div>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
