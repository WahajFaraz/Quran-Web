const https = require('https');
const fs = require('fs');
const path = require('path');

const API_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';

const BOOK_CONFIG = {
  bukhari: { name: 'Sahih Bukhari', nameArabic: 'صحيح البخاري' },
  muslim: { name: 'Sahih Muslim', nameArabic: 'صحيح مسلم' },
  abudawud: { name: 'Sunan Abi Dawud', nameArabic: 'سنن أبي داود' },
  tirmidhi: { name: 'Jami Al-Tirmidhi', nameArabic: 'جامع الترمذي' },
  nasai: { name: 'Sunan Al-Nasai', nameArabic: 'سنن النسائي' },
  ibnmajah: { name: 'Sunan Ibn Majah', nameArabic: 'سنن ابن ماجه' },
  malik: { name: 'Muwatta Malik', nameArabic: 'موطأ مالك' },
};

const CACHE_DIR = path.join(__dirname, '..', 'data', '.hadith_cache');

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function download(url, slug, lang) {
  const cachePath = path.join(CACHE_DIR, `${lang}-${slug}.json`);
  if (fs.existsSync(cachePath)) {
    console.log(`  Using cached ${lang}-${slug}.json`);
    return Promise.resolve(JSON.parse(fs.readFileSync(cachePath, 'utf8')));
  }

  return new Promise((resolve, reject) => {
    const chunks = [];
    https.get(url, { timeout: 180000 }, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        return;
      }
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const jsonStr = Buffer.concat(chunks).toString('utf8');
        try {
          const data = JSON.parse(jsonStr);
          fs.writeFileSync(cachePath, jsonStr, 'utf8');
          console.log(`  Cached ${lang}-${slug}.json (${(jsonStr.length / 1024 / 1024).toFixed(1)} MB)`);
          resolve(data);
        } catch (e) {
          reject(new Error(`JSON parse error for ${url}: ${e.message}`));
        }
      });
      res.on('error', reject);
    }).on('error', reject).on('timeout', function () { this.destroy(); reject(new Error('Timeout')); });
  });
}

async function fetchEdition(slug, lang) {
  const url = `${API_BASE}/${lang}-${slug}.min.json`;
  console.log(`  Downloading ${url}...`);
  return await download(url, slug, lang);
}

function extractNarrator(englishText) {
  const match = englishText.match(/^Narrated\s+([^:]+):/);
  return match ? match[1].trim() : null;
}

function stripNarratorPrefix(englishText) {
  return englishText.replace(/^Narrated\s+[^:]+:\s*/, '').trim();
}

async function fetchBookData(slug, bookName, bookNameArabic) {
  console.log(`\nFetching ${bookName} (${slug})...`);

  const araData = await fetchEdition(slug, 'ara');
  const engData = await fetchEdition(slug, 'eng');

  const araSections = araData.metadata?.sections || {};
  const engSections = engData.metadata?.sections || {};
  const araHadiths = araData.hadiths;
  const engHadiths = engData.hadiths;

  if (!araHadiths || !engHadiths) {
    console.log(`  No hadith data found for ${slug}`);
    return [];
  }

  const engMap = {};
  for (const key of Object.keys(engHadiths)) {
    const h = engHadiths[key];
    const refKey = `${h.reference.book}-${h.hadithnumber}`;
    engMap[refKey] = h;
  }

  const documents = [];
  const seen = new Set();

  for (const key of Object.keys(araHadiths)) {
    const ara = araHadiths[key];
    const chapterNum = ara.reference?.book || 1;
    const hadithNum = ara.hadithnumber || parseInt(key) + 1;
    const refKey = `${chapterNum}-${hadithNum}`;

    if (seen.has(refKey)) continue;
    seen.add(refKey);

    const eng = engMap[refKey];
    const englishText = eng ? eng.text || eng.translation || '' : '';
    const narrator = eng ? extractNarrator(eng.text || '') : null;
    const cleanEnglish = eng ? stripNarratorPrefix(eng.text || '') : '';

    const arabicText = ara.text || '';
    if (!arabicText) continue;

    documents.push({
      bookName,
      bookNameArabic,
      bookSlug: slug,
      chapterNumber: chapterNum,
      chapterName: engSections[String(chapterNum)] || '',
      chapterNameArabic: araSections[String(chapterNum)] || '',
      hadithNumber: String(hadithNum),
      narrator: narrator || '',
      arabicText,
      translationEn: cleanEnglish,
      translationUr: '',
      translationBn: '',
      grade: 'sahih',
      gradeInfo: `${bookName} ${hadithNum}`,
      source: bookName,
      bookReference: `Book ${chapterNum}, Hadith ${hadithNum}`,
      textLength: arabicText.length,
      keywords: [],
    });
  }

  console.log(`  ✅ ${documents.length} hadiths fetched for ${bookName}`);
  return documents;
}

async function fetchAllHadithData() {
  ensureCacheDir();
  const allDocs = [];

  for (const [slug, config] of Object.entries(BOOK_CONFIG)) {
    try {
      const docs = await fetchBookData(slug, config.name, config.nameArabic);
      allDocs.push(...docs);
    } catch (err) {
      console.error(`  ❌ Failed to fetch ${config.name}: ${err.message}`);
    }
  }

  return allDocs;
}

module.exports = { fetchAllHadithData, BOOK_CONFIG };
