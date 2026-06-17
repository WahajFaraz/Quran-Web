import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiSettings, FiList, FiHeadphones, FiChevronsLeft, FiChevronsRight } from 'react-icons/fi';
import { useSurah } from '../../hooks/useQuran';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import MushafPage from '../../components/quran/MushafPage';
import { SURAH_NAMES, QARI_LIST } from '../../utils/constants';
import { splitAyahsIntoLines, paginateLines } from '../../utils/mushafLayout';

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

const revelationTypes = [
  'Meccan', 'Medinan', 'Medinan', 'Medinan', 'Medinan', 'Meccan', 'Meccan', 'Meccan', 'Medinan', 'Meccan',
  'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan',
  'Meccan', 'Medinan', 'Meccan', 'Medinan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan',
  'Meccan', 'Meccan', 'Medinan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan',
  'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Medinan', 'Medinan', 'Medinan', 'Meccan',
  'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Medinan', 'Meccan', 'Medinan', 'Medinan', 'Medinan', 'Medinan',
  'Medinan', 'Medinan', 'Medinan', 'Medinan', 'Medinan', 'Medinan', 'Meccan', 'Meccan', 'Meccan', 'Meccan',
  'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Medinan', 'Meccan', 'Meccan', 'Meccan', 'Meccan',
  'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan',
  'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Medinan', 'Medinan', 'Meccan',
  'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Meccan', 'Medinan',
  'Meccan', 'Meccan', 'Meccan', 'Meccan',
];

const totalAyahs = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
  112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
  54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
  14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
  29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
  11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
];

function SettingsPanel({
  fontSize, setFontSize, showTranslation, setShowTranslation, showTafseer, setShowTafseer,
  lineFormat, setLineFormat, selectedQari, setSelectedQari, surahNumber,
}) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Font Size</label>
        <div className="flex gap-1">
          {['base', 'lg', 'xl', '2xl', '3xl'].map((size) => (
            <button key={size} onClick={() => setFontSize(size)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${fontSize === size ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
            >{size === 'base' ? 'A' : size === 'lg' ? 'A+' : size === 'xl' ? 'A++' : size === '2xl' ? 'A+++' : 'A++++'}</button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Line Format</label>
        <div className="flex gap-1">
          {[15, 16, 17, 21].map((fmt) => (
            <button key={fmt} onClick={() => { setLineFormat(fmt); localStorage.setItem('quran-line-format', String(fmt)); }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${lineFormat === fmt ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
            >{fmt}L</button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <label className="flex items-center justify-between">
          <span className="text-sm text-gray-700 dark:text-gray-300">Translation</span>
          <button onClick={() => setShowTranslation(!showTranslation)}
            className={`relative w-10 h-5 rounded-full transition-colors ${showTranslation ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`}
          ><div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${showTranslation ? 'translate-x-5' : 'translate-x-0.5'}`} /></button>
        </label>
        <label className="flex items-center justify-between">
          <span className="text-sm text-gray-700 dark:text-gray-300">Tafseer</span>
          <button onClick={() => setShowTafseer(!showTafseer)}
            className={`relative w-10 h-5 rounded-full transition-colors ${showTafseer ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`}
          ><div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${showTafseer ? 'translate-x-5' : 'translate-x-0.5'}`} /></button>
        </label>
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Qari</label>
        <select value={selectedQari} onChange={(e) => { setSelectedQari(Number(e.target.value)); localStorage.setItem('quran-qari', e.target.value); }}
          className="w-full px-3 py-2 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:border-amber-500 outline-none"
        >{QARI_LIST.map((qari) => (<option key={qari.id} value={qari.id}>{qari.name}</option>))}</select>
      </div>
    </div>
  );
}

export default function QuranSurah() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const surahNum = Number(id) || 1;

  const { data: surahData, isLoading, error, refetch } = useSurah(surahNum);

  const pageParam = Number(searchParams.get('page')) || 1;

  const [currentPage, setCurrentPage] = useState(pageParam);
  const [showTranslation, setShowTranslation] = useState(() => localStorage.getItem('quran-show-translation') !== 'false');
  const [showTafseer, setShowTafseer] = useState(() => localStorage.getItem('quran-show-tafseer') === 'true');
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('quran-font-size') || 'xl');
  const [lineFormat, setLineFormat] = useState(() => Number(localStorage.getItem('quran-line-format')) || 15);
  const [selectedQari, setSelectedQari] = useState(() => Number(localStorage.getItem('quran-qari')) || 1);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => { localStorage.setItem('quran-show-translation', String(showTranslation)); }, [showTranslation]);
  useEffect(() => { localStorage.setItem('quran-show-tafseer', String(showTafseer)); }, [showTafseer]);
  useEffect(() => { localStorage.setItem('quran-font-size', fontSize); }, [fontSize]);

  const rawSurah = surahData?.surah || surahData;

  const ayahs = useMemo(() => {
    const data = rawSurah?.ayahs || [];
    if (data.length > 0) {
      return data.map(a => ({ ...a, translation: a.translationEn || a.translation || '', juzNumber: a.juz || a.juzNumber }));
    }
    const count = totalAyahs[surahNum - 1] || 7;
    return Array.from({ length: count }, (_, i) => ({ ayahNumber: i + 1, arabicText: '', translation: '', surahNumber: surahNum }));
  }, [rawSurah, surahNum]);

  const allLines = useMemo(
    () => splitAyahsIntoLines(ayahs, lineFormat, fontSize),
    [ayahs, lineFormat, fontSize]
  );

  const linePages = useMemo(
    () => paginateLines(allLines, lineFormat),
    [allLines, lineFormat]
  );

  const totalPages = linePages.length;
  const pageLines = linePages[Math.min(Math.max(0, currentPage - 1), totalPages - 1)] || [];

  const currentAyahs = useMemo(() => {
    const seen = new Set();
    const result = [];
    for (const line of pageLines) {
      const ayah = ayahs.find(a => a.surahNumber === line.surahNumber && a.ayahNumber === line.ayahNumber);
      if (ayah && !seen.has(`${ayah.surahNumber}-${ayah.ayahNumber}`)) {
        seen.add(`${ayah.surahNumber}-${ayah.ayahNumber}`);
        result.push(ayah);
      }
    }
    return result;
  }, [pageLines, ayahs]);

  useEffect(() => {
    setCurrentPage(1);
  }, [surahNum]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages || 1);
  }, [totalPages]);

  const surahInfo = useMemo(() => ({
    number: surahNum,
    nameEnglish: rawSurah?.surahNameEnglish || rawSurah?.nameEnglish || SURAH_NAMES[surahNum - 1] || `Surah ${surahNum}`,
    nameArabic: rawSurah?.surahNameArabic || rawSurah?.nameArabic || surahNamesArabic[surahNum - 1],
    revelationType: rawSurah?.revelationType || revelationTypes[surahNum - 1],
    totalAyahs: rawSurah?.totalAyahs || totalAyahs[surahNum - 1],
    para: rawSurah?.paraNumber || rawSurah?.para || Math.ceil(surahNum / 4),
  }), [rawSurah, surahNum]);

  const showBismillah = surahNum !== 9 && surahNum !== 1;

  const surahOptions = SURAH_NAMES.map((name, i) => ({ value: i + 1, label: `${i + 1}. ${name}` }));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <LoadingSkeleton type="text" count={2} />
          <div className="mt-8 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white/80 dark:bg-gray-900/80 rounded-2xl p-10 border border-gray-200 dark:border-gray-700">
                <LoadingSkeleton type="quran-line" count={5} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <ErrorMessage message={error.message || 'Failed to load surah'} onRetry={refetch} />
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
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900 via-gray-900 to-emerald-800 p-6 sm:p-10 mb-8 text-center"
            >
              <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
              <div className="relative">
                <div className="flex items-center justify-center gap-3 mb-2">
                  <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <span className="text-amber-400 font-bold text-lg">{surahInfo.number}</span>
                  </div>
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-arabic text-white mb-3" dir="rtl">{surahInfo.nameArabic}</h1>
                <h2 className="text-xl sm:text-2xl font-bold text-amber-400 mb-2">{surahInfo.nameEnglish}</h2>
                <div className="flex items-center justify-center gap-4 text-sm text-gray-400">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10">{surahInfo.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}</span>
                  <span>{surahInfo.totalAyahs} Ayahs</span>
                  {surahInfo.para && <span>Juz {surahInfo.para}</span>}
                </div>
              </div>
            </motion.div>

            {showBismillah && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-center py-8 mb-6 border-b border-gray-200 dark:border-gray-800"
              >
                <p className="text-2xl sm:text-3xl font-arabic text-gray-600 dark:text-gray-400 leading-relaxed" dir="rtl">
                  بِسْمِ اللَّـهِ الرَّحْمَـٰنِ الرَّحِيمِ
                </p>
              </motion.div>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Page {currentPage} of {totalPages}
                </div>
              </div>

              <MushafPage
                ayahs={currentAyahs}
                lines={pageLines}
                fontSize={fontSize}
                showTranslation={showTranslation}
                pageNumber={currentPage}
                totalPages={totalPages}
                prevPageLastSurah={currentPage > 1 ? linePages[currentPage - 2]?.[linePages[currentPage - 2]?.length - 1]?.surahNumber : null}
              />

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-4">
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage <= 1}
                    className="p-2 rounded-xl text-gray-400 hover:text-amber-500 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                    aria-label="First page"
                  ><FiChevronsLeft className="w-5 h-5" /></button>
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                    className="inline-flex items-center gap-1 px-4 py-2 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  ><FiChevronLeft className="w-4 h-4" /><span className="hidden sm:inline">Previous</span></button>

                  <div className="flex items-center gap-1">
                    {totalPages <= 7 ? (
                      Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                        <button key={p} onClick={() => setCurrentPage(p)}
                          className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${p === currentPage ? 'bg-amber-500 text-white shadow-md' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                        >{p}</button>
                      ))
                    ) : (
                      <>
                        {[1, 2, 3].map(p => (
                          <button key={p} onClick={() => setCurrentPage(p)}
                            className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${p === currentPage ? 'bg-amber-500 text-white shadow-md' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                          >{p}</button>
                        ))}
                        <span className="px-1 text-gray-400">...</span>
                        {[totalPages - 2, totalPages - 1, totalPages].map(p => (
                          <button key={p} onClick={() => setCurrentPage(p)}
                            className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${p === currentPage ? 'bg-amber-500 text-white shadow-md' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                          >{p}</button>
                        ))}
                      </>
                    )}
                  </div>

                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages}
                    className="inline-flex items-center gap-1 px-4 py-2 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  ><span className="hidden sm:inline">Next</span><FiChevronRight className="w-4 h-4" /></button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage >= totalPages}
                    className="p-2 rounded-xl text-gray-400 hover:text-amber-500 disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                    aria-label="Last page"
                  ><FiChevronsRight className="w-5 h-5" /></button>
                </div>
              )}

              <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
                <button
                  onClick={() => { const prev = Math.max(1, surahNum - 1); navigate(`/quran/surah/${prev}`); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  disabled={surahNum <= 1}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                ><FiChevronLeft className="w-4 h-4" /><span className="hidden sm:inline">Previous Surah</span></button>
                <button
                  onClick={() => { const next = Math.min(114, surahNum + 1); navigate(`/quran/surah/${next}`); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  disabled={surahNum >= 114}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-amber-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                ><span className="hidden sm:inline">Next Surah</span><FiChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          <div className="hidden lg:block w-72 shrink-0">
            <div className="sticky top-24 space-y-4">
              <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-gray-200 dark:border-gray-700 p-4 shadow-lg shadow-black/5">
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Quick Navigation</h3>
                <select value={surahNum} onChange={(e) => navigate(`/quran/surah/${e.target.value}`)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:border-amber-500 outline-none mb-3"
                >{surahOptions.map((opt) => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}</select>
                <div className="flex gap-2">
                  <button onClick={() => setShowSettings(!showSettings)}
                    className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${showSettings ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
                  ><FiSettings className="w-3.5 h-3.5" /> Settings</button>
                  <button onClick={() => navigate('/quran')}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 text-xs font-medium transition-all"
                  ><FiList className="w-3.5 h-3.5" /> Surahs</button>
                </div>
                {showSettings && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                    <SettingsPanel fontSize={fontSize} setFontSize={setFontSize} showTranslation={showTranslation} setShowTranslation={setShowTranslation}
                      showTafseer={showTafseer} setShowTafseer={setShowTafseer} lineFormat={lineFormat} setLineFormat={setLineFormat}
                      selectedQari={selectedQari} setSelectedQari={setSelectedQari} surahNumber={surahNum} />
                  </motion.div>
                )}
              </div>
              <button onClick={() => { const audioEl = new Audio(); audioEl.play().catch(() => {}); }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-sm font-medium rounded-xl shadow-lg shadow-emerald-500/25 transition-all"
              ><FiHeadphones className="w-4 h-4" /><span>Play Full Surah</span></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
