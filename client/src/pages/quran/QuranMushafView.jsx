import { useState, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiSettings, FiBookOpen } from 'react-icons/fi';
import { useAllAyahs } from '../../hooks/useQuran';
import MushafPage from '../../components/quran/MushafPage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import { LINE_FORMATS, SURAH_NAMES } from '../../utils/constants';
import { splitAyahsIntoLines, paginateLines } from '../../utils/mushafLayout';

const FONT_SIZES = ['base', 'lg', 'xl', '2xl', '3xl'];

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

export default function QuranMushafView() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { data, isLoading, error, refetch } = useAllAyahs();

  const allAyahs = data?.ayahs || [];

  const [lineFormat, setLineFormat] = useState(() => Number(localStorage.getItem('quran-line-format')) || 15);
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('quran-font-size') || 'xl');
  const [showTranslation, setShowTranslation] = useState(() => localStorage.getItem('quran-show-translation') !== 'false');
  const [showSettings, setShowSettings] = useState(false);

  const pageParam = Number(searchParams.get('page')) || 1;

  const allLines = useMemo(
    () => splitAyahsIntoLines(allAyahs, lineFormat, fontSize),
    [allAyahs, lineFormat, fontSize]
  );

  const linePages = useMemo(
    () => paginateLines(allLines, lineFormat),
    [allLines, lineFormat]
  );

  const totalPages = linePages.length;
  const currentPage = Math.min(Math.max(1, pageParam), totalPages || 1);
  const pageLines = linePages[currentPage - 1] || [];

  const pageAyahs = useMemo(() => {
    const seenAyahs = new Set();
    const result = [];
    for (const line of pageLines) {
      const ayah = allAyahs.find(a => a.surahNumber === line.surahNumber && a.ayahNumber === line.ayahNumber);
      if (ayah && !seenAyahs.has(`${ayah.surahNumber}-${ayah.ayahNumber}`)) {
        seenAyahs.add(`${ayah.surahNumber}-${ayah.ayahNumber}`);
        result.push(ayah);
      }
    }
    return result;
  }, [pageLines, allAyahs]);

  const pageInfo = useMemo(() => {
    if (pageAyahs.length === 0) return { surahNames: '', ayahRange: '', juzInfo: '' };
    const first = pageAyahs[0];
    const last = pageAyahs[pageAyahs.length - 1];
    const surahs = [];
    const seen = new Set();
    for (const a of pageAyahs) {
      const num = a.surahNumber;
      if (!seen.has(num)) {
        seen.add(num);
        surahs.push(num);
      }
    }
    const surahStr = surahs
      .map((n) => `${surahNamesArabic[n - 1] || ''} (${SURAH_NAMES[n - 1] || n})`)
      .join(' - ');
    const juz = first?.juz || '—';
    return {
      surahNames: surahStr,
      ayahRange: `${first?.surahNumber}:${first?.ayahNumber || ''} - ${last?.surahNumber}:${last?.ayahNumber || ''}`,
      juzInfo: `Juz ${juz}`,
    };
  }, [pageAyahs]);

  const goToPage = useCallback((p) => {
    const target = Math.max(1, Math.min(p, totalPages));
    setSearchParams({ page: String(target) }, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [totalPages, setSearchParams]);

  const fontSizeMap = {
    base: 'text-base', lg: 'text-lg', xl: 'text-xl', '2xl': 'text-2xl', '3xl': 'text-3xl',
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <LoadingSkeleton type="text" count={2} />
          <div className="mt-8 space-y-4">
            <LoadingSkeleton type="quran-line" count={15} />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <ErrorMessage message={error.message || 'Failed to load Quran'} onRetry={refetch} />
        </div>
      </div>
    );
  }

  if (totalPages === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-lg">No Quran data available.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="flex gap-6">
          <div className="flex-1 min-w-0">
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
                  Mushaf - Page {currentPage}
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {pageInfo.surahNames}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <span>{pageInfo.ayahRange}</span>
                <span className="w-1 h-1 rounded-full bg-gray-400" />
                <span>{pageInfo.juzInfo}</span>
                <span className="w-1 h-1 rounded-full bg-gray-400" />
                <span>{totalPages} pages</span>
              </div>
            </motion.div>

            <MushafPage
              ayahs={pageAyahs}
              lines={pageLines}
              fontSize={fontSize}
              showTranslation={showTranslation}
              pageNumber={currentPage}
              totalPages={totalPages}
              prevPageLastSurah={currentPage > 1 ? linePages[currentPage - 2]?.[linePages[currentPage - 2]?.length - 1]?.surahNumber : null}
            />

            <div className="mt-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(1)}
                  disabled={currentPage <= 1}
                  className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  First
                </button>
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <FiChevronLeft className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={currentPage}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (val >= 1 && val <= totalPages) goToPage(val);
                  }}
                  className="w-16 px-2 py-1.5 text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:border-amber-500 outline-none"
                />
                <span className="text-sm text-gray-500 dark:text-gray-400">/ {totalPages}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <FiChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage >= totalPages}
                  className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Last
                </button>
              </div>
            </div>
          </div>

          <div className="hidden lg:block w-72 shrink-0">
            <div className="sticky top-24 space-y-4">
              <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-gray-200 dark:border-gray-700 p-4 shadow-lg shadow-black/5">
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Settings
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                      Line Format
                    </label>
                    <div className="flex gap-1">
                      {[15, 16, 17, 21].map((fmt) => (
                        <button
                          key={fmt}
                          onClick={() => {
                            setLineFormat(fmt);
                            localStorage.setItem('quran-line-format', String(fmt));
                            goToPage(1);
                          }}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            lineFormat === fmt
                              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                          }`}
                        >
                          {fmt}L
                        </button>
                      ))}
                    </div>
                    {LINE_FORMATS[lineFormat] && (
                      <p className="text-[10px] text-gray-400 mt-1">
                        ~{LINE_FORMATS[lineFormat].pages} pages
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                      Font Size
                    </label>
                    <div className="flex gap-1">
                      {FONT_SIZES.map((size) => (
                        <button
                          key={size}
                          onClick={() => {
                            setFontSize(size);
                            localStorage.setItem('quran-font-size', size);
                          }}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            fontSize === size
                              ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                          }`}
                        >
                          {size === 'base' ? 'A' : size === 'lg' ? 'A+' : size === 'xl' ? 'A++' : size === '2xl' ? 'A+++' : 'A++++'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-700 dark:text-gray-300">Translation</span>
                    <button
                      onClick={() => {
                        setShowTranslation(!showTranslation);
                        localStorage.setItem('quran-show-translation', String(!showTranslation));
                      }}
                      className={`relative w-10 h-5 rounded-full transition-colors ${showTranslation ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${showTranslation ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </button>
                  </label>
                </div>
              </div>

              <button
                onClick={() => navigate('/quran')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-sm font-medium rounded-xl shadow-lg shadow-amber-500/25 transition-all"
              >
                <FiBookOpen className="w-4 h-4" />
                <span>Surah View</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}