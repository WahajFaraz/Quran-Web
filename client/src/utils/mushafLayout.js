const CHARS_PER_LINE = {
  15: { base: 30, lg: 26, xl: 22, '2xl': 18, '3xl': 14 },
  16: { base: 34, lg: 30, xl: 26, '2xl': 22, '3xl': 17 },
  17: { base: 38, lg: 34, xl: 30, '2xl': 26, '3xl': 19 },
  21: { base: 44, lg: 40, xl: 34, '2xl': 30, '3xl': 23 },
};

function getMaxChars(lineFormat, fontSize) {
  return CHARS_PER_LINE[lineFormat]?.[fontSize] || 22;
}

/**
 * Group ayahs by their actual Mushaf page (15-line Mushaf page number).
 * Skips ayahs with no page data (page15Line = 0/null).
 */
export function groupAyahsByPage(ayahs) {
  const pageMap = {};
  for (const ayah of ayahs) {
    const pageNum = ayah.page15Line || ayah.page;
    if (!pageNum || pageNum === 0) continue;
    if (!pageMap[pageNum]) pageMap[pageNum] = [];
    pageMap[pageNum].push(ayah);
  }
  return Object.entries(pageMap)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([page, pageAyahs]) => ({ page: Number(page), ayahs: pageAyahs }));
}

/**
 * Split ayah text into word-wrapped lines.
 */
export function splitAyahsIntoLines(ayahs, lineFormat = 15, fontSize = 'xl') {
  const maxChars = getMaxChars(lineFormat, fontSize);
  const lines = [];
  let currentWords = [];
  let currentSurah = null;
  let currentAyah = null;

  for (const ayah of ayahs) {
    const text = (ayah.arabicText || '').trim();
    if (!text) {
      currentSurah = ayah.surahNumber;
      currentAyah = ayah.ayahNumber;
      continue;
    }
    const words = text.split(/\s+/).filter(Boolean);
    for (const word of words) {
      const lineLen = currentWords.join(' ').length;
      if (lineLen + word.length + (currentWords.length > 0 ? 1 : 0) > maxChars && currentWords.length > 0) {
        lines.push({
          surahNumber: currentSurah,
          ayahNumber: currentAyah,
          words: [...currentWords],
          text: currentWords.join(' '),
        });
        currentWords = [word];
      } else {
        currentWords.push(word);
      }
    }
    currentSurah = ayah.surahNumber;
    currentAyah = ayah.ayahNumber;
  }
  if (currentWords.length > 0) {
    lines.push({
      surahNumber: currentSurah,
      ayahNumber: currentAyah,
      words: [...currentWords],
      text: currentWords.join(' '),
    });
  }
  return lines;
}

/**
 * Paginate ayahs using actual Mushaf page numbers.
 * Returns array of { pageNumber, ayahs, lines }.
 */
export function paginateByMushafPages(ayahs, lineFormat = 15, fontSize = 'xl') {
  const maxChars = getMaxChars(lineFormat, fontSize);
  let pageGroups = groupAyahsByPage(ayahs);

  if (pageGroups.length === 0) {
    pageGroups = [{ page: 1, ayahs }];
  }

  return pageGroups.map(({ page, ayahs: pageAyahs }) => {
    const lines = [];
    let currentWords = [];
    let currentSurah = null;
    let currentAyah = null;

    for (const ayah of pageAyahs) {
      const text = (ayah.arabicText || '').trim();
      if (!text) {
        currentSurah = ayah.surahNumber;
        currentAyah = ayah.ayahNumber;
        continue;
      }
      const words = text.split(/\s+/).filter(Boolean);
      for (const word of words) {
        const lineLen = currentWords.join(' ').length;
        if (lineLen + word.length + (currentWords.length > 0 ? 1 : 0) > maxChars && currentWords.length > 0) {
          lines.push({
            surahNumber: currentSurah,
            ayahNumber: currentAyah,
            words: [...currentWords],
            text: currentWords.join(' '),
          });
          currentWords = [word];
        } else {
          currentWords.push(word);
        }
      }
      currentSurah = ayah.surahNumber;
      currentAyah = ayah.ayahNumber;
    }
    if (currentWords.length > 0) {
      lines.push({
        surahNumber: currentSurah,
        ayahNumber: currentAyah,
        words: [...currentWords],
        text: currentWords.join(' '),
      });
    }

    return { pageNumber: page, ayahs: pageAyahs, lines };
  });
}

/**
 * Old pagination — groups lines into fixed-size pages.
 */
export function paginateLines(lines, lineFormat = 15) {
  const perPage = lineFormat;
  const pages = [];
  for (let i = 0; i < lines.length; i += perPage) {
    pages.push(lines.slice(i, i + perPage));
  }
  return pages;
}

/**
 * Old ayah-based pagination (deprecated).
 */
export function paginateAyahs(ayahs, lineFormat = 15) {
  const maxChars = (CHARS_PER_LINE[lineFormat]?.xl || 20) * lineFormat;
  const pages = [];
  let currentPage = [];
  let currentChars = 0;
  for (const ayah of ayahs) {
    const text = ayah.arabicText || '';
    const len = text.length;
    if (currentChars + len > maxChars && currentPage.length > 0) {
      if (currentChars > maxChars * 0.5) {
        pages.push(currentPage);
        currentPage = [];
        currentChars = 0;
      }
    }
    currentPage.push(ayah);
    currentChars += len;
  }
  if (currentPage.length > 0) pages.push(currentPage);
  return pages;
}