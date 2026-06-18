import { motion } from 'framer-motion';
import { FiBook, FiSearch, FiUser, FiLayers, FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useState } from 'react';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const tafseerBooks = [
  { name: 'Tafsir Ibn Kathir', author: 'Ibn Kathir', era: '8th Century', desc: 'One of the most widely used tafseer, known for its reliance on Quran, Sunnah, and Salaf understanding.', color: 'from-emerald-600 to-emerald-700' },
  { name: 'Tafsir al-Tabari', author: 'Al-Tabari', era: '9th Century', desc: 'The mother of all tafseer works, comprehensive collection of interpretations from the Salaf.', color: 'from-amber-600 to-amber-700' },
  { name: 'Tafsir al-Qurtubi', author: 'Al-Qurtubi', era: '13th Century', desc: 'Renowned for its focus on juristic rulings derived from the Quran.', color: 'from-blue-600 to-blue-700' },
  { name: 'Tafsir al-Sa\'di', author: 'Al-Sa\'di', era: '20th Century', desc: 'A concise and easy-to-understand modern tafseer.', color: 'from-teal-600 to-teal-700' },
  { name: 'Maariful Quran', author: 'Mufti Shafi', era: '20th Century', desc: 'A comprehensive Urdu tafseer with English translation.', color: 'from-indigo-600 to-indigo-700' },
  { name: 'Fi Zilal al-Quran', author: 'Sayyid Qutb', era: '20th Century', desc: 'A contemporary literary and thematic tafseer.', color: 'from-rose-600 to-rose-700' },
];

const surahList = [
  { id: 1, name: 'Al-Fatihah', ayah: 1, scholar: 'Ibn Kathir' },
  { id: 2, name: 'Al-Baqarah', ayah: 255, scholar: 'Al-Tabari' },
  { id: 18, name: 'Al-Kahf', ayah: 1, scholar: 'Al-Qurtubi' },
  { id: 36, name: 'Ya-Sin', ayah: 1, scholar: 'Al-Sa\'di' },
  { id: 55, name: 'Ar-Rahman', ayah: 1, scholar: 'Ibn Kathir' },
  { id: 67, name: 'Al-Mulk', ayah: 1, scholar: 'Maariful Quran' },
];

export default function Tafseer() {
  const [search, setSearch] = useState('');

  const filtered = tafseerBooks.filter(
    (b) => b.name.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-gray-900 py-24 lg:py-32">
        <div className="absolute inset-0 opacity-10 bg-islamic-pattern" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-amber-300 text-xs font-semibold mb-4 border border-white/10">Tafseer</motion.span>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              Quran<span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent"> Tafseer</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-emerald-200/80 max-w-2xl mx-auto leading-relaxed">
              Explore the deep meanings and interpretations of the Quran through classical and contemporary tafseer works.
            </motion.p>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 dark:from-gray-950 to-transparent" />
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative max-w-md mx-auto mb-12">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tafseer books or scholars..."
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
            />
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filtered.map((book) => (
              <motion.div
                key={book.name}
                variants={fadeUp}
                className="group p-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${book.color} flex items-center justify-center shadow-lg mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <FiBook className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">{book.name}</h3>
                <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-2">
                  <FiUser className="w-3.5 h-3.5 inline mr-1" />{book.author} — {book.era}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{book.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-12"
          >
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-semibold mb-4">
              Sample Tafaseer
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Explore Tafseer by <span className="bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">Surah</span>
            </motion.h2>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-3 gap-6"
          >
            {surahList.map((s) => (
              <motion.div
                key={s.id}
                variants={fadeUp}
                className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700/30"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {s.id}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{s.name}</p>
                  <p className="text-xs text-gray-400">Ayah {s.ayah} — {s.scholar}</p>
                </div>
                <FiArrowRight className="w-4 h-4 text-gray-300 dark:text-gray-600 shrink-0" />
              </motion.div>
            ))}
          </motion.div>
          <motion.div variants={fadeUp} className="text-center mt-10">
            <Link
              to="/quran"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-medium hover:from-emerald-600 hover:to-emerald-700 transition-all"
            >
              <FiLayers className="w-5 h-5" /> Browse Quran with Tafseer
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
