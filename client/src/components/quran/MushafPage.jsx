import { useMemo } from 'react';
import { SURAH_NAMES } from '../../utils/constants';

const FONT_SIZE_MAP = { base: 'text-sm', lg: 'text-base', xl: 'text-lg', '2xl': 'text-xl', '3xl': 'text-2xl' };
const LINE_HEIGHT_MAP = { base: 'leading-8', lg: 'leading-9', xl: 'leading-[44px]', '2xl': 'leading-[48px]', '3xl': 'leading-[52px]' };
const AYAH_NUM_SIZE = { base: 'w-5 h-5 text-[8px]', lg: 'w-[22px] h-[22px] text-[9px]', xl: 'w-[26px] h-[26px] text-[10px]', '2xl': 'w-[28px] h-[28px] text-[11px]', '3xl': 'w-[30px] h-[30px] text-xs' };
const SURAH_HEADER_FONT = { base: 'text-sm', lg: 'text-base', xl: 'text-lg', '2xl': 'text-xl', '3xl': 'text-2xl' };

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
  'مكية', 'مكية', 'مدنية', 'مكية', 'الحجر', 'مكية', 'مكية', 'مكية', 'مكية', 'مكية',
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

export default function MushafPage({ ayahs, lines, fontSize = 'xl', showTranslation, pageNumber, totalPages, prevPageLastSurah }) {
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
      juzNumber: first.juz,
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

  return (
    <div className="relative mx-auto" style={{ maxWidth: '580px' }}>
      <div
        className="relative bg-[#faf8f2] dark:bg-gray-950 rounded-sm border border-gray-300 dark:border-gray-700 shadow-lg overflow-hidden"
        style={{ minHeight: '680px' }}
      >
        {/* Thin inner frame line - mimics the printed border */}
        <div className="m-[7px] sm:m-[9px] border border-gray-400/30 dark:border-gray-600/30 overflow-hidden" style={{ minHeight: 'calc(100% - 18px)' }}>
          <div className="px-3 sm:px-5 py-6 sm:py-8">

            {/* === Surah Header (rosette style) === */}
            {surahHeader && (
              <>
                {/* Decorative separator line above */}
                <div className="flex items-center justify-center mb-5 mt-1">
                  <div className="h-px flex-1 bg-gray-400/30 dark:bg-gray-600/30" />
                  <div className="mx-3 sm:mx-4 text-gray-400 dark:text-gray-500 select-none" style={{ fontSize: '8px', lineHeight: 1 }}>
                    ⁝⁝⁝⁝⁝⁝⁝⁝⁝⁝⁝⁝⁝⁝
                  </div>
                  <div className="h-px flex-1 bg-gray-400/30 dark:bg-gray-600/30" />
                </div>

                {/* Surah name in center - large Arabic */}
                <div className="text-center">
                  <span
                    className={`${SURAH_HEADER_FONT[fontSize] || 'text-lg'} text-gray-800 dark:text-gray-200 font-bold tracking-wide`}
                    dir="rtl"
                    style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}
                  >
                    {surahHeader.nameArabic}
                  </span>
                </div>

                {/* Revelation type + ayah count line */}
                <div className="text-center mt-1.5 mb-1">
                  <span
                    className="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400"
                    style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}
                    dir="rtl"
                  >
                    {surahHeader.revelationType} — {convertToArabicNumeral(surahHeader.totalAyahs)} — {surahHeader.number}
                  </span>
                </div>

                {/* Decorative rosette / star symbol below header */}
                <div className="text-center mb-4 mt-1">
                  <span className="text-gray-400 dark:text-gray-500 select-none text-[16px] sm:text-lg leading-none">
                    ❋
                  </span>
                </div>

                {/* Bismillah (not for Al-Fatiha 1 or At-Tawbah 9) */}
                {surahHeader.number !== 1 && surahHeader.number !== 9 && (
                  <div className="text-center mb-4">
                    <span
                      className="text-gray-700 dark:text-gray-300 tracking-wider"
                      dir="rtl"
                      style={{ fontFamily: "'Scheherazade New', 'Amiri', serif", fontSize: fontSize === 'base' ? '0.9rem' : fontSize === 'lg' ? '1rem' : fontSize === 'xl' ? '1.1rem' : fontSize === '2xl' ? '1.25rem' : '1.4rem' }}
                    >
                      ﷽
                    </span>
                  </div>
                )}
              </>
            )}

            {/* === Juz marker in left margin === */}
            {juzNumber && pageInfo.isNewSurah && (
              <div className="absolute right-0 top-1/3 -translate-y-1/2 hidden sm:block" dir="ltr">
                <div
                  className="flex flex-col items-center gap-0.5 px-[3px] py-2 border-l border-gray-400/20 dark:border-gray-600/20"
                  style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}
                >
                  <span className="text-[8px] text-gray-500/60 dark:text-gray-400/40">الجزء</span>
                  <span className="text-[10px] text-gray-600 dark:text-gray-400 font-bold">{convertToArabicNumeral(juzNumber)}</span>
                </div>
              </div>
            )}

            {/* === Ayah Lines — pure RTL block layout === */}
            <div dir="rtl">
              {lines.map((line, idx) => {
                const isLastLineOfAyah = idx === lines.length - 1 || lines[idx + 1].ayahNumber !== line.ayahNumber || lines[idx + 1].surahNumber !== line.surahNumber;
                const ayahData = ayahs.find(a => a.surahNumber === line.surahNumber && a.ayahNumber === line.ayahNumber);
                const isSajdah = ayahData?.sajdah;

                return (
                  <div
                    key={idx}
                    className={`${FONT_SIZE_MAP[fontSize]} ${LINE_HEIGHT_MAP[fontSize]} text-gray-800 dark:text-gray-200`}
                    style={{
                      fontFamily: "'Scheherazade New', 'Amiri', serif",
                      textAlign: 'justify',
                      wordSpacing: '0.01em',
                    }}
                  >
                    {line.text}
                    {isSajdah && (
                      <span className="text-gray-500 dark:text-gray-400 leading-none mx-[1px]"
                        style={{ fontSize: '0.7em' }}> ۩</span>
                    )}
                    {isLastLineOfAyah && (
                      <span
                        className="inline-flex items-center justify-center align-middle"
                        style={{
                          fontFamily: 'serif',
                          width: fontSize === 'base' ? '18px' : fontSize === 'lg' ? '20px' : fontSize === 'xl' ? '22px' : fontSize === '2xl' ? '24px' : '26px',
                          height: fontSize === 'base' ? '18px' : fontSize === 'lg' ? '20px' : fontSize === 'xl' ? '22px' : fontSize === '2xl' ? '24px' : '26px',
                          border: '1.5px solid #999',
                          borderRadius: '50%',
                          color: '#555',
                          background: 'transparent',
                          lineHeight: 1,
                          fontSize: fontSize === 'base' ? '8px' : fontSize === 'lg' ? '9px' : fontSize === 'xl' ? '10px' : fontSize === '2xl' ? '11px' : '12px',
                          marginRight: '3px',
                          verticalAlign: 'middle',
                        }}
                      >
                        {convertToArabicNumeral(line.ayahNumber)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* === Translation (optional, below the main text) === */}
            {showTranslation && ayahs.length > 0 && (
              <div className="mt-5 pt-4 border-t border-gray-300/50 dark:border-gray-700/50 space-y-2">
                {ayahs.map((ayah) => (
                  ayah.translation ? (
                    <div key={`${ayah.surahNumber}-${ayah.ayahNumber}`} className="flex gap-2 text-left" dir="ltr">
                      <span className="text-[9px] font-bold text-gray-500 dark:text-gray-400 mt-0.5 shrink-0 font-serif" dir="rtl">
                        {convertToArabicNumeral(ayah.ayahNumber)}
                      </span>
                      <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{ayah.translation}</p>
                    </div>
                  ) : null
                ))}
              </div>
            )}
          </div>
        </div>

        {/* === Page Footer === */}
        <div className="absolute bottom-2 sm:bottom-3 left-0 right-0 flex items-center justify-center gap-6 sm:gap-10 text-[9px] sm:text-[10px] text-gray-500 dark:text-gray-400 select-none">
          <span dir="rtl" style={{ fontFamily: "'Scheherazade New', 'Amiri', serif" }}>
            {pageInfo.surahsOnPage.length === 1 ? surahNamesArabic[pageInfo.firstSurahNumber - 1] || '' : ''}
          </span>
          <span className="font-bold text-gray-600 dark:text-gray-300" style={{ fontFamily: 'serif' }}>
            {convertToArabicNumeral(pageNumber)}
          </span>
          <span className="text-gray-500/60 dark:text-gray-500/60">
            {pageNumber}
          </span>
        </div>
      </div>
    </div>
  );
}

function convertToArabicNumeral(num) {
  const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).split('').map(d => arabicNumerals[parseInt(d, 10)] || d).join('');
}
