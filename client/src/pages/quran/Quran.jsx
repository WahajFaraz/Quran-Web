import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBookOpen, FiGrid, FiSearch, FiBookmark } from 'react-icons/fi';
import { useSurahs } from '../../hooks/useQuran';
import SearchBar from '../../components/common/SearchBar';
import Tabs from '../../components/common/Tabs';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import SurahCard from '../../components/quran/SurahCard';
import LastReadBanner from '../../components/quran/LastReadBanner';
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

const revelationTypes = [
  'Meccan', 'Medinan', 'Medinan', 'Medinan', 'Medinan', 'Meccan', 'Meccan', 'Medinan', 'Medinan', 'Meccan',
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

const juzList = Array.from({ length: 30 }, (_, i) => ({
  number: i + 1,
  name: `Juz ${i + 1}`,
  nameArabic: `الجزء ${i + 1}`,
}));

function SurahListView({ surahs, searchQuery, isLoading, error, navigate }) {
  const filtered = useMemo(() => {
    if (!searchQuery) return surahs;
    const q = searchQuery.toLowerCase();
    return surahs.filter(
      (s) =>
        (s.nameEnglish || SURAH_NAMES[s.number - 1] || '').toLowerCase().includes(q) ||
        (s.nameArabic || surahNamesArabic[s.number - 1] || '').includes(q) ||
        String(s.number).includes(q)
    );
  }, [surahs, searchQuery]);

  if (isLoading) {
    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="bg-white/80 dark:bg-gray-900/80 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
            <LoadingSkeleton type="card" count={1} />
          </div>
        ))}
      </div>
    );
  }

  if (error) return <ErrorMessage message={error.message} onRetry={() => window.location.reload()} />;

  if (filtered.length === 0) {
    return (
      <EmptyState
        icon={FiSearch}
        title="No surahs found"
        description={searchQuery ? `No results for "${searchQuery}"` : 'No surahs available'}
      />
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.03 } } }}
      className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {filtered.map((surah) => (
        <motion.div
          key={surah.number}
          variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
        >
          <SurahCard
            surah={{
              number: surah.number,
              name: surah.nameEnglish || SURAH_NAMES[surah.number - 1] || `Surah ${surah.number}`,
              nameEnglish: surah.nameEnglish || SURAH_NAMES[surah.number - 1] || `Surah ${surah.number}`,
              nameArabic: surah.nameArabic || surahNamesArabic[surah.number - 1],
              totalAyahs: surah.totalAyahs || totalAyahs[surah.number - 1],
              revelationType: surah.revelationType || revelationTypes[surah.number - 1],
              para: surah.para || Math.ceil(surah.number / 4),
            }}
            onClick={() => navigate(`/quran/surah/${surah.number}`)}
          />
        </motion.div>
      ))}
    </motion.div>
  );
}

function JuzListView({ surahs, navigate }) {
  const juzSurahs = useMemo(() => {
    return juzList.map((juz) => {
      const inJuz = (surahs || []).filter(
        (s) => s.para === juz.number || (s.para && s.para <= juz.number && s.para + 1 >= juz.number)
      );
      return { ...juz, surahs: inJuz.length > 0 ? inJuz : [] };
    });
  }, [surahs]);

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {juzList.map((juz) => {
        const count = surahs ? surahs.filter((s) => s.para === juz.number || (s.para && s.para <= juz.number && s.para + 1 >= juz.number)).length : 0;
        return (
          <motion.button
            key={juz.number}
            whileHover={{ y: -4, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(`/quran/juz/${juz.number}`)}
            className="group relative text-left bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg shadow-gray-200/50 dark:shadow-black/20 hover:shadow-xl hover:shadow-emerald-500/5 hover:border-emerald-200/50 dark:hover:border-emerald-800/50 transition-all duration-300 overflow-hidden p-5"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <span className="text-white font-bold text-lg">{juz.number}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {juz.name}
                </h3>
                <p className="text-sm font-arabic text-gray-500 dark:text-gray-400 mt-0.5" dir="rtl">{juz.nameArabic}</p>
                <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                  <FiBookOpen className="w-3 h-3" />
                  <span>{count} surahs</span>
                </div>
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

export default function Quran() {
  const navigate = useNavigate();
  const { data: surahs, isLoading, error } = useSurahs();
  const [activeTab, setActiveTab] = useState('surahs');
  const [searchQuery, setSearchQuery] = useState('');

  const allSurahs = useMemo(() => {
    if (surahs && Array.isArray(surahs)) return surahs;
    if (surahs?.surahs && Array.isArray(surahs.surahs)) {
      return surahs.surahs.map(s => ({
        number: s.surahNumber,
        nameEnglish: s.surahNameEnglish || s.surahName,
        nameArabic: s.surahNameArabic,
        revelationType: s.revelationType,
        totalAyahs: s.totalAyahs,
        para: s.paraNumber,
        page: s.pages,
      }));
    }
    return SURAH_NAMES.map((name, i) => ({
      number: i + 1,
      nameEnglish: name,
      nameArabic: surahNamesArabic[i],
      totalAyahs: totalAyahs[i],
      revelationType: revelationTypes[i],
      para: Math.ceil((i + 1) / 4),
    }));
  }, [surahs]);

  const tabs = [
    { id: 'surahs', label: 'Surahs', icon: '📖', badge: allSurahs.length },
    { id: 'juz', label: 'Juz / Para', icon: '📑', badge: 30 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="mb-6 sm:mb-8">
          <LastReadBanner />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-gray-100">
                Al-Quran
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Read, explore, and reflect upon the words of Allah
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/quran/mushaf')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white text-sm font-medium rounded-xl shadow-lg shadow-emerald-500/25 transition-all"
              >
                <FiBookOpen className="w-4 h-4" />
                <span>Mushaf</span>
              </button>
              <button
                onClick={() => navigate('/quran/search')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-sm font-medium rounded-xl shadow-lg shadow-amber-500/25 transition-all"
              >
                <FiSearch className="w-4 h-4" />
                <span>Search</span>
              </button>
              <button
                onClick={() => navigate('/dashboard/bookmarks')}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-amber-400 dark:hover:border-amber-500 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-xl transition-all"
              >
                <FiBookmark className="w-4 h-4" />
                <span>Bookmarks</span>
              </button>
            </div>
          </div>

          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} className="mb-6" />

          {activeTab === 'surahs' && (
            <>
              <div className="mb-6">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search surah by name or number..."
                />
              </div>
              <SurahListView
                surahs={allSurahs}
                searchQuery={searchQuery}
                isLoading={isLoading}
                error={error}
                navigate={navigate}
              />
            </>
          )}

          {activeTab === 'juz' && (
            <JuzListView surahs={allSurahs} navigate={navigate} />
          )}
        </motion.div>
      </div>
    </div>
  );
}
