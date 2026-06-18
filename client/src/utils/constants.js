export const APP_NAME = 'Nur Al-Quran';
export const APP_DESCRIPTION = 'Your comprehensive Islamic companion for Quran reading, memorization, and Islamic knowledge';

export const QARI_LIST = [
  { id: 1, name: 'Abdul Rahman Al-Sudais', nameArabic: 'عبد الرحمن السديس', style: 'Mujawwad', region: 'Saudi Arabia' },
  { id: 2, name: 'Mishary Rashid Al-Afasy', nameArabic: 'مشاري راشد العفاسي', style: 'Mujawwad', region: 'Kuwait' },
  { id: 3, name: 'Saad Al-Ghamidi', nameArabic: 'سعد الغامدي', style: 'Murattal', region: 'Saudi Arabia' },
  { id: 4, name: 'Maher Al-Muaiqly', nameArabic: 'ماهر المعيقلي', style: 'Mujawwad', region: 'Saudi Arabia' },
  { id: 5, name: 'Abdul Basit Abdul Samad', nameArabic: 'عبد الباسط عبد الصمد', style: 'Mujawwad', region: 'Egypt' },
  { id: 6, name: 'Hani Rifai', nameArabic: 'هاني الرفاعي', style: 'Mujawwad', region: 'Saudi Arabia' },
  { id: 7, name: 'Yasser Al-Dosari', nameArabic: 'ياسر الدوسري', style: 'Mujawwad', region: 'Saudi Arabia' },
  { id: 8, name: 'Nasser Al-Qatami', nameArabic: 'ناصر القطامي', style: 'Mujawwad', region: 'Saudi Arabia' },
  { id: 9, name: 'Khalil Al-Hussary', nameArabic: 'خليل الحصري', style: 'Murattal', region: 'Egypt' },
  { id: 10, name: 'Muhammad Jibreel', nameArabic: 'محمد جبريل', style: 'Mujawwad', region: 'Egypt' },
  { id: 11, name: 'Ali Jaber', nameArabic: 'علي جابر', style: 'Mujawwad', region: 'Indonesia' },
  { id: 12, name: 'Ahmad Al-Ajmi', nameArabic: 'أحمد العجمي', style: 'Murattal', region: 'Kuwait' },
  { id: 13, name: 'Salah Al-Budair', nameArabic: 'صلاح البدير', style: 'Murattal', region: 'Saudi Arabia' },
  { id: 14, name: 'Abdullah Basfar', nameArabic: 'عبد الله باسفر', style: 'Mujawwad', region: 'Saudi Arabia' },
  { id: 15, name: 'Islam Sobhi', nameArabic: 'إسلام صبحي', style: 'Mujawwad', region: 'Egypt' },
];

export const TAJWEED_RULES = {
  noonSakinah: {
    name: 'Noon Sakinah & Tanween',
    nameArabic: 'النون الساكنة والتنوين',
    rules: [
      { rule: 'Idhar', description: 'Clear pronunciation - letters: ء ه ع ح غ خ', icon: '🔊' },
      { rule: 'Idgham', description: 'Merging - letters: ي ن م و', icon: '🔄' },
      { rule: 'Iqlaab', description: 'Conversion - letter: ب', icon: '↔️' },
      { rule: 'Ikhfa', description: 'Concealment - remaining letters', icon: '🔇' },
    ],
  },
  meemSakinah: {
    name: 'Meem Sakinah',
    nameArabic: 'الميم الساكنة',
    rules: [
      { rule: 'Idgham Shafawi', description: 'When followed by another م', icon: '🔄' },
      { rule: 'Ikhfa Shafawi', description: 'When followed by ب', icon: '🔇' },
      { rule: 'Idhar Shafawi', description: 'When followed by any other letter', icon: '🔊' },
    ],
  },
  madd: {
    name: 'Madd (Prolongation)',
    nameArabic: 'المدود',
    rules: [
      { rule: 'Madd Tabee\'ee', description: 'Natural prolongation - 2 counts', icon: '➖' },
      { rule: 'Madd Wajib Muttasil', description: 'Connected obligatory - 4-5 counts', icon: '➕' },
      { rule: 'Madd Jaiz Munfasil', description: 'Separated permissible - 4-5 counts', icon: '➗' },
      { rule: 'Madd Lazim', description: 'Necessary prolongation - 6 counts', icon: '✖️' },
      { rule: 'Madd Ariz Lil Sukoon', description: 'Due to stopping - 2-6 counts', icon: '⏹️' },
      { rule: 'Madd Leen', description: 'Soft prolongation - 2-6 counts', icon: '🌊' },
    ],
  },
  qalqalah: {
    name: 'Qalqalah',
    nameArabic: 'القلقلة',
    description: 'Echoing sound for letters: ق ط ب ج د',
    letters: ['ق', 'ط', 'ب', 'ج', 'د'],
  },
  ghunnah: {
    name: 'Ghunnah',
    nameArabic: 'الغنة',
    description: 'Nasalization sound from the nose',
  },
};

export const PRAYER_METHODS = [
  { id: 0, name: 'Shia Ithna-Ansari', location: 'Shia' },
  { id: 1, name: 'University of Islamic Sciences, Karachi', location: 'Pakistan, Bangladesh, India' },
  { id: 2, name: 'Islamic Society of North America (ISNA)', location: 'USA, Canada' },
  { id: 3, name: 'Muslim World League (MWL)', location: 'Europe, Far East' },
  { id: 4, name: 'Umm Al-Qura University, Makkah', location: 'Saudi Arabia' },
  { id: 5, name: 'Egyptian General Authority of Survey', location: 'Egypt' },
  { id: 7, name: 'Institute of Geophysics, University of Tehran', location: 'Iran' },
  { id: 8, name: 'Gulf Region', location: 'Gulf Countries' },
  { id: 9, name: 'Kuwait', location: 'Kuwait' },
  { id: 10, name: 'Qatar', location: 'Qatar' },
  { id: 11, name: 'Majlis Ugama Islam Singapura', location: 'Singapore' },
  { id: 12, name: 'Union Organization Islamic de France', location: 'France' },
  { id: 13, name: 'Diyanet İşleri Başkanlığı', location: 'Turkey' },
  { id: 14, name: 'Spiritual Administration of Muslims of Russia', location: 'Russia' },
  { id: 15, name: 'Moonsighting Committee', location: 'UK' },
];

export const LINE_FORMATS = {
  15: { name: '15 Lines', pages: 604, wordsPerLine: 12 },
  16: { name: '16 Lines', pages: 562, wordsPerLine: 11 },
  17: { name: '17 Lines', pages: 542, wordsPerLine: 10 },
  21: { name: '21 Lines', pages: 480, wordsPerLine: 9 },
};

export const HADITH_BOOKS = [
  { slug: 'bukhari', name: 'Sahih Bukhari', nameArabic: 'صحيح البخاري', hadithCount: 7580 },
  { slug: 'muslim', name: 'Sahih Muslim', nameArabic: 'صحيح مسلم', hadithCount: 7360 },
  { slug: 'abudawud', name: 'Sunan Abi Dawud', nameArabic: 'سنن أبي داود', hadithCount: 5272 },
  { slug: 'tirmidhi', name: 'Jami Al-Tirmidhi', nameArabic: 'جامع الترمذي', hadithCount: 3924 },
  { slug: 'nasai', name: 'Sunan Al-Nasai', nameArabic: 'سنن النسائي', hadithCount: 5679 },
  { slug: 'ibnmajah', name: 'Sunan Ibn Majah', nameArabic: 'سنن ابن ماجه', hadithCount: 4338 },
  { slug: 'musnad', name: 'Musnad Ahmed', nameArabic: 'مسند أحمد', hadithCount: 2 },
  { slug: 'malik', name: 'Muwatta Malik', nameArabic: 'موطأ مالك', hadithCount: 1829 },
  { slug: 'darimi', name: 'Sunan Al-Darimi', nameArabic: 'سنن الدارمي', hadithCount: 2 },
];

export const QA_CATEGORIES = [
  { id: 1, name: 'Aqeedah', nameArabic: 'العقيدة', slug: 'aqeedah', icon: '📖' },
  { id: 2, name: 'Fiqh', nameArabic: 'الفقه', slug: 'fiqh', icon: '⚖️' },
  { id: 3, name: 'Tafseer', nameArabic: 'التفسير', slug: 'tafseer', icon: '📜' },
  { id: 4, name: 'Hadith', nameArabic: 'الحديث', slug: 'hadith', icon: '📚' },
  { id: 5, name: 'Tajweed', nameArabic: 'التجويد', slug: 'tajweed', icon: '🎯' },
  { id: 6, name: 'Supplication', nameArabic: 'الأدعية', slug: 'dua', icon: '🤲' },
  { id: 7, name: 'Family', nameArabic: 'الأسرة', slug: 'family', icon: '👨‍👩‍👧‍👦' },
  { id: 8, name: 'Business & Finance', nameArabic: 'المعاملات', slug: 'business', icon: '💼' },
  { id: 9, name: 'Purification', nameArabic: 'الطهارة', slug: 'purification', icon: '✨' },
  { id: 10, name: 'Fasting', nameArabic: 'الصيام', slug: 'fasting', icon: '🌙' },
  { id: 11, name: 'Hajj & Umrah', nameArabic: 'الحج والعمرة', slug: 'hajj', icon: '🕋' },
  { id: 12, name: 'General', nameArabic: 'عام', slug: 'general', icon: '📋' },
];

export const NAV_LINKS = [
  { name: 'Home', nameArabic: 'الرئيسية', path: '/', icon: 'FiHome' },
  { name: 'Quran', nameArabic: 'القرآن', path: '/quran', icon: 'FiBookOpen' },
  { name: 'Hadith', nameArabic: 'الحديث', path: '/hadith', icon: 'FiBook' },
  { name: 'Q&A', nameArabic: 'سؤال وجواب', path: '/qa', icon: 'FiHelpCircle' },
  { name: 'Prayer Times', nameArabic: 'مواقيت الصلاة', path: '/prayer-times', icon: 'FiClock' },
  { name: 'Qibla', nameArabic: 'القبلة', path: '/qibla', icon: 'FiCompass' },
];

export const SURAH_NAMES = [
  'Al-Fatihah', 'Al-Baqarah', "Aali Imran", 'An-Nisa', "Al-Ma'idah",
  "Al-An'am", "Al-A'raf", "Al-Anfal", "At-Tawbah", "Yunus",
  "Hud", "Yusuf", "Ar-Ra'd", "Ibrahim", "Al-Hijr",
  "An-Nahl", "Al-Isra", "Al-Kahf", "Maryam", "Ta-Ha",
  "Al-Anbiya", "Al-Hajj", "Al-Mu'minun", "An-Nur", "Al-Furqan",
  "Ash-Shu'ara", "An-Naml", "Al-Qasas", "Al-Ankabut", "Ar-Rum",
  "Luqman", "As-Sajda", "Al-Ahzab", "Saba", "Fatir",
  "Ya-Sin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir",
  "Fussilat", "Ash-Shura", "Az-Zukhruf", "Ad-Dukhan", "Al-Jathiya",
  "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf",
  "Adh-Dhariyat", "At-Tur", "An-Najm", "Al-Qamar", "Ar-Rahman",
  "Al-Waqi'a", "Al-Hadid", "Al-Mujadila", "Al-Hashr", "Al-Mumtahina",
  "As-Saff", "Al-Jumu'a", "Al-Munafiqun", "At-Taghabun", "At-Talaq",
  "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqa", "Al-Ma'arij",
  "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddaththir", "Al-Qiyama",
  "Al-Insan", "Al-Mursalat", "An-Naba", "An-Nazi'at", "Abasa",
  "At-Takwir", "Al-Infitar", "Al-Mutaffifin", "Al-Inshiqaq", "Al-Buruj",
  "At-Tariq", "Al-A'la", "Al-Ghashiya", "Al-Fajr", "Al-Balad",
  "Ash-Shams", "Al-Layl", "Ad-Duhaa", "Ash-Sharh", "At-Tin",
  "Al-Alaq", "Al-Qadr", "Al-Bayyina", "Az-Zalzala", "Al-Adiyat",
  "Al-Qari'a", "At-Takathur", "Al-Asr", "Al-Humaza", "Al-Fil",
  "Quraish", "Al-Ma'un", "Al-Kawthar", "Al-Kafirun", "An-Nasr",
  "Al-Masad", "Al-Ikhlas", "Al-Falaq", "An-Nas",
];

export const QARI_EVERYAYAH_MAP = {
  1: 'Abdurrahmaan_As-Sudais',
  2: 'Mishari_Rashid_al-Afasy',
  3: 'Saad_al-Ghamidi',
  4: 'Maher_Al-Muaiqly',
  5: 'Abdul_Basit_Murattal',
  6: 'Hani_Rifai',
  7: 'Yasser_Ad-Dosari',
  8: 'Nasser_Al-Qatami',
  9: 'Khalil_Al-Hussary',
  10: 'Muhammad_Jibreel',
  11: 'Ali_Jaber',
  12: 'Ahmad_Al-Ajmi',
  13: 'Salah_Al-Budair',
  14: 'Abdullah_Basfar',
  15: 'Islam_Sobhi',
};
