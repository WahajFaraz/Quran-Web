const CHARS_PER_LINE = {
  15: { base: 30, lg: 26, xl: 22, '2xl': 18, '3xl': 14 },
  16: { base: 34, lg: 30, xl: 26, '2xl': 22, '3xl': 17 },
  17: { base: 38, lg: 34, xl: 30, '2xl': 26, '3xl': 19 },
  21: { base: 44, lg: 40, xl: 34, '2xl': 30, '3xl': 23 },
};

export function splitAyahsIntoLines(ayahs, lineFormat = 15, fontSize = 'xl') {
  const maxChars = CHARS_PER_LINE[lineFormat]?.[fontSize] || 22;
  const lines = [];
  let currentWords = [];
  let currentSurah = null;
  let currentAyah = null;

  for (const ayah of ayahs) {
    const text = (ayah.arabicText || '').trim();
    if (!text) continue;
    const words = text.split(/\s+/);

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

export function paginateLines(lines, lineFormat = 15) {
  const perPage = lineFormat;
  const pages = [];
  for (let i = 0; i < lines.length; i += perPage) {
    pages.push(lines.slice(i, i + perPage));
  }
  return pages;
}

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
