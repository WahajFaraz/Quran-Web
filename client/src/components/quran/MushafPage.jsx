import { useMemo } from 'react';
import { SURAH_NAMES } from '../../utils/constants';

const FONT_SIZE_MAP = { base: 'text-[1.1rem]', lg: 'text-[1.25rem]', xl: 'text-[1.45rem]', '2xl': 'text-[1.65rem]', '3xl': 'text-[1.9rem]' };
const AYAH_FONT_SIZE = { base: 'text-[1.5rem]', lg: 'text-[1.7rem]', xl: 'text-[2rem]', '2xl': 'text-[2.3rem]', '3xl': 'text-[2.6rem]' };
const SURAH_HEADER_FONT = { base: 'text-lg', lg: 'text-xl', xl: 'text-2xl', '2xl': 'text-3xl', '3xl': 'text-4xl' };
const TRANSLATION_SIZE = { base: 'text-[10px]', lg: 'text-[11px]', xl: 'text-xs', '2xl': 'text-sm', '3xl': 'text-sm' };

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

const revelationTypesList = [
  'مكية', 'مدنية', 'مدنية', 'مدنية', 'مدنية', 'مكية', 'مكية', 'مدنية', 'مدنية', 'مكية',
  'مكية', 'مكية', 'مدنية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية',
  'مكية', 'مدنية', 'مكية', 'مدنية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية',
  'مكية', 'مكية', 'مدنية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية',
  'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مدنية', 'مدنية', 'مدنية', 'مكية',
  'مكية', 'مكية', 'مكية', 'مكية', 'مدنية', 'مكية', 'مدنية', 'مدنية', 'مدنية', 'مدنية',
  'مدنية', 'مدنية', 'مدنية', 'مدنية', 'مدنية', 'مدنية', 'مكية', 'مكية', 'مكية', 'مكية',
  'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية',
  'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية',
  'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مدنية', 'مكية', 'مكية', 'مكية',
  'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية',
  'مكية', 'مكية', 'مكية', 'مكية',
];

const totalAyahsBySurah = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109,
  123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
  112, 78, 118, 64, 77, 227, 93, 88, 69, 60,
  34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
  54, 53, 89, 59, 37, 35, 38, 29, 18, 45,
  60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
  14, 11, 11, 18, 12, 12, 30, 52, 52, 44,
  28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
  29, 19, 36, 25, 22, 17, 19, 26, 30, 20,
  15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
  11, 8, 3, 9, 5, 4, 7, 3, 6, 3,
  5, 4, 5, 6,
];

function convertToArabicNumeral(num) {
  const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).split('').map(d => arabicNumerals[parseInt(d, 10)] || d).join('');
}

const DecorativeDiamond = () => (
  <svg viewBox="0 0 40 40" fill="none" className="w-6 h-6 sm:w-8 sm:h-8">
    <rect x="2" y="2" width="36" height="36" rx="4" stroke="currentColor" strokeWidth="1.5" className="text-amber-700/50 dark:text-amber-500/40" />
    <path d="M20 6L34 20L20 34L6 20Z" stroke="currentColor" strokeWidth="0.8" fill="none" className="text-amber-700/40 dark:text-amber-500/30" />
    <path d="M20 10L30 20L20 30L10 20Z" stroke="currentColor" strokeWidth="0.6" fill="none" className="text-amber-600/30 dark:text-amber-400/20" />
  </svg>
);

export default function MushafPage({ ayahs, lines, fontSize = 'xl', translationLang = 'en', pageNumber, totalPages, prevPageLastSurah }) {
  const pageInfo = useMemo(() => {
    if (!ayahs.length) return { isNewSurah: false, juzNumber: null, hasSajdah: false, surahsOnPage: [] };
    const first = ayahs[0];
    const surahsOnPage = [];
    const seen = new Set();
    for (const a of ayahs) {
      if (!seen.has(a.surahNumber)) {
        seen.add(a.surahNumber);
        surahsOnPage.push(a.surahNumber);
      }
    }
    return {
      firstSurahNumber: first.surahNumber,
      isNewSurah: !prevPageLastSurah || prevPageLastSurah !== first.surahNumber,
      surahsOnPage,
      juzNumber: first.juz || first.juzNumber,
      hasSajdah: ayahs.some(a => a.sajdah),
    };
  }, [ayahs, prevPageLastSurah]);

  const surahHeader = useMemo(() => {
    if (!pageInfo.isNewSurah) return null;
    const sn = pageInfo.firstSurahNumber;
    if (!sn) return null;
    return {
      nameArabic: surahNamesArabic[sn - 1] || '',
      nameEnglish: SURAH_NAMES[sn - 1] || '',
      number: sn,
      revelationType: revelationTypesList[sn - 1] || '',
      totalAyahs: totalAyahsBySurah[sn - 1] || '',
    };
  }, [pageInfo]);

  const juzNumber = pageInfo.juzNumber;
  const hasTranslation = translationLang !== 'off';

  const fontSizeClass = FONT_SIZE_MAP[fontSize] || 'text-[1.45rem]';
  const ayahFontClass = AYAH_FONT_SIZE[fontSize] || 'text-[2rem]';
  const transSizeClass = TRANSLATION_SIZE[fontSize] || 'text-xs';

  return (
    <div className="relative mx-auto w-full" style={{ maxWidth: '680px' }}>
      <div
        className="relative rounded-sm overflow-hidden shadow-xl"
        style={{ minHeight: '780px' }}
      >
        {/* Background */}
        <div className="absolute inset-0 bg-[#f5f0e1] dark:bg-[#0f0f1a]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,240,0.4)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,240,0.02)_0%,transparent_70%)]" />

        {/* Decorative border */}
        <div
          className="absolute inset-[3px] rounded-sm pointer-events-none"
          style={{
            border: '2px solid #b8a88a',
            boxShadow: 'inset 0 0 0 4px rgba(232,220,200,0.6), inset 0 0 0 7px #b8a88a',
          }}
        />

        {/* Corner diamonds */}
        <div className="absolute top-2 left-2 z-10 text-amber-700/50 dark:text-amber-500/40"><DecorativeDiamond /></div>
        <div className="absolute top-2 right-2 z-10 text-amber-700/50 dark:text-amber-500/40"><DecorativeDiamond /></div>
        <div className="absolute bottom-2 left-2 z-10 text-amber-700/50 dark:text-amber-500/40"><DecorativeDiamond /></div>
        <div className="absolute bottom-2 right-2 z-10 text-amber-700/50 dark:text-amber-500/40"><DecorativeDiamond /></div>

        {/* Inner content */}
        <div className="relative px-8 sm:px-12 py-10 sm:py-12" style={{ minHeight: '100%' }}>
          {/* Surah Header */}
          {surahHeader && (
            <div className="mb-8">
              <div className="flex items-center justify-center mb-4">
                <div className="h-[1px] flex-1" style={{ background: 'linear-gradient(to left, transparent, #c4b693, transparent)' }} />
                <div className="mx-3 text-[#b8a88a] dark:text-[#c4b693] text-[10px] tracking-[0.3em] select-none">✦</div>
                <div className="h-[1px] flex-1" style={{ background: 'linear-gradient(to right, transparent, #c4b693, transparent)' }} />
              </div>

              <div className="text-center">
                <div className="inline-flex flex-col items-center">
                  <div className="flex items-center gap-4 mb-1">
                    <span className="text-[#b8a88a] dark:text-[#c4b693] text-lg">◈</span>
                    <span className="text-[#b8a88a] dark:text-[#c4b693] text-xs tracking-[0.5em]">✦ ✦ ✦</span>
                    <span className="text-[#b8a88a] dark:text-[#c4b693] text-lg">◈</span>
                  </div>
                  <span
                    className={`${SURAH_HEADER_FONT[fontSize] || 'text-2xl'} text-gray-800 dark:text-gray-100 font-bold tracking-wide`}
                    dir="rtl"
                    style={{ fontFamily: "'Scheherazade New', 'Amiri', 'Traditional Arabic', serif" }}
                  >
                    {surahHeader.nameArabic}
                  </span>
                  {surahHeader.number === 1 && (
                    <span
                      className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-1"
                      style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}
                    >
                      {surahHeader.nameEnglish}
                    </span>
                  )}
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-[10px] text-gray-500 dark:text-gray-400" style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}>
                      {surahHeader.revelationType}
                    </span>
                    <span className="text-[#b8a88a] dark:text-[#c4b693] text-[8px]">◈</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400" style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}>
                      {convertToArabicNumeral(surahHeader.totalAyahs)} آية
                    </span>
                    <span className="text-[#b8a88a] dark:text-[#c4b693] text-[8px]">◈</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400" style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}>
                      {surahHeader.number}
                    </span>
                  </div>
                </div>
              </div>

              {/* Rosette */}
              <div className="text-center mt-4 mb-1">
                <span className="text-[#b8a88a] dark:text-[#c4b693] text-xl select-none leading-none">۞</span>
              </div>

              {/* Bismillah */}
              {surahHeader.number !== 1 && surahHeader.number !== 9 && (
                <div className="text-center mt-4 mb-2">
                  <span
                    className="inline-block text-gray-700 dark:text-gray-300 tracking-wider px-10 py-2 rounded-sm"
                    dir="rtl"
                    style={{
                      fontFamily: "'Scheherazade New', 'Amiri', serif",
                      fontSize: ayahFontClass.includes('text-[1.5') ? '1.1rem' : ayahFontClass.includes('text-[1.7') ? '1.25rem' : ayahFontClass.includes('text-[2') ? '1.4rem' : ayahFontClass.includes('text-[2.3') ? '1.6rem' : '1.8rem',
                      background: 'linear-gradient(to right, transparent, rgba(196, 182, 147, 0.12), transparent)',
                    }}
                  >
                    ﷽
                  </span>
                </div>
              )}

              <div className="flex items-center justify-center mt-3">
                <div className="h-[1px] flex-1" style={{ background: 'linear-gradient(to left, transparent, #c4b693, transparent)' }} />
                <div className="mx-3 text-[#b8a88a] dark:text-[#c4b693] text-[10px] tracking-[0.3em] select-none">✦</div>
                <div className="h-[1px] flex-1" style={{ background: 'linear-gradient(to right, transparent, #c4b693, transparent)' }} />
              </div>
            </div>
          )}

          {/* Juz marker */}
          {juzNumber && pageInfo.isNewSurah && (
            <div className="absolute right-3 sm:right-5 top-1/3 -translate-y-1/2 hidden sm:block" dir="ltr">
              <div className="flex flex-col items-center gap-0.5 px-1 py-3" style={{ borderRight: '1px solid rgba(196, 182, 147, 0.3)' }}>
                <span className="text-[7px] text-gray-500/60 dark:text-gray-400/40" style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}>الجزء</span>
                <span className="text-[9px] text-gray-600 dark:text-gray-400 font-bold" style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}>{convertToArabicNumeral(juzNumber)}</span>
              </div>
            </div>
          )}

          {/* Ayah Lines */}
          <div dir="rtl">
            {lines.map((line, idx) => {
              const isLastLineOfAyah = idx === lines.length - 1 || lines[idx + 1].ayahNumber !== line.ayahNumber || lines[idx + 1].surahNumber !== line.surahNumber;
              const ayahData = ayahs.find(a => a.surahNumber === line.surahNumber && a.ayahNumber === line.ayahNumber);
              const isSajdah = ayahData?.sajdah;
              const showTranslation = isLastLineOfAyah && hasTranslation && ayahData;
              const transText = showTranslation ? (translationLang === 'ur' ? ayahData.translationUr : ayahData.translation) : null;

              return (
                <div key={idx} className={isLastLineOfAyah ? 'mb-4' : 'mb-0'}>
                  <div
                    className={`${fontSizeClass} leading-[2.8rem] sm:leading-[3.2rem] text-gray-900 dark:text-[#e8dcc8] transition-colors`}
                    style={{
                      fontFamily: "'Scheherazade New', 'Amiri', 'Traditional Arabic', serif",
                      direction: 'rtl',
                      textAlign: 'justify',
                    }}
                  >
                    <span>{line.text}</span>

                    {/* Sajdah symbol */}
                    {isSajdah && (
                      <span className="text-gray-500 dark:text-gray-400 leading-none mx-[2px]" style={{ fontSize: '0.75em' }}> ۩</span>
                    )}

                    {/* Ayah-end circle */}
                    {isLastLineOfAyah && (
                      <span
                        className="inline-flex items-center justify-center align-middle mx-1.5 text-amber-800 dark:text-amber-300"
                        style={{
                          fontFamily: "'Scheherazade New', 'Amiri', serif",
                          width: fontSize === 'base' ? '22px' : fontSize === 'lg' ? '24px' : fontSize === 'xl' ? '26px' : fontSize === '2xl' ? '30px' : '34px',
                          height: fontSize === 'base' ? '22px' : fontSize === 'lg' ? '24px' : fontSize === 'xl' ? '26px' : fontSize === '2xl' ? '30px' : '34px',
                          border: '2px solid #b8a88a',
                          borderRadius: '50%',
                          background: 'rgba(255,255,255,0.3)',
                          lineHeight: 1,
                          fontSize: fontSize === 'base' ? '10px' : fontSize === 'lg' ? '11px' : fontSize === 'xl' ? '12px' : fontSize === '2xl' ? '13px' : '14px',
                          verticalAlign: 'middle',
                          position: 'relative',
                          top: '-1px',
                        }}
                      >
                        {convertToArabicNumeral(line.ayahNumber)}
                      </span>
                    )}
                  </div>

                  {/* Translation */}
                  {transText && (
                    <div className="text-left mt-1.5" dir={translationLang === 'ur' ? 'rtl' : 'ltr'}>
                      <div
                        className={`${transSizeClass} text-gray-700 dark:text-gray-300 leading-relaxed px-3.5 py-2 rounded-md`}
                        style={{
                          background: 'linear-gradient(to right, rgba(196, 182, 147, 0.12), rgba(196, 182, 147, 0.04))',
                          borderLeft: translationLang !== 'ur' ? '3px solid rgba(180, 160, 120, 0.5)' : 'none',
                          borderRight: translationLang === 'ur' ? '3px solid rgba(180, 160, 120, 0.5)' : 'none',
                          fontFamily: translationLang === 'ur' ? "'Noto Nastaliq Urdu', 'Traditional Arabic', serif" : "'Inter', 'Segoe UI', sans-serif",
                        }}
                      >
                        {transText}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Hizb marker */}
          {lines.length > 0 && (
            <div className="text-center my-4">
              <span className="text-[#b8a88a] dark:text-[#c4b693] text-lg select-none leading-none">﴿ ﴾</span>
            </div>
          )}
        </div>

        {/* Page Footer */}
        <div
          className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-8 py-2.5 text-[10px] text-gray-500 dark:text-gray-400 select-none z-10"
          style={{
            borderTop: '1px solid rgba(196, 182, 147, 0.25)',
            background: 'linear-gradient(to top, rgba(245, 240, 225, 0.9), transparent)',
          }}
        >
          <div className="absolute inset-0 bg-[#0f0f1a]/90 dark:block hidden pointer-events-none" />
          <span dir="rtl" style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}>
            {pageInfo.surahsOnPage.length === 1 ? surahNamesArabic[pageInfo.firstSurahNumber - 1] || '' : ''}
          </span>
          <span className="text-gray-700 dark:text-gray-300 font-bold text-sm" style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}>
            {convertToArabicNumeral(pageNumber)}
          </span>
          <span className="text-gray-400 dark:text-gray-500">
            {pageNumber}
          </span>
        </div>
      </div>
    </div>
  );
}