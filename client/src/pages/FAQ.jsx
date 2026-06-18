import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown, FiSearch } from 'react-icons/fi';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const faqs = [
  {
    category: 'General',
    items: [
      { q: 'What is Nur Al-Quran?', a: 'Nur Al-Quran is a comprehensive digital platform for Quran reading, memorization (Hifz), Hadith study, prayer times, Qibla direction, and Islamic Q&A with verified scholars.' },
      { q: 'Is Nur Al-Quran free to use?', a: 'Yes, all core features are completely free. We believe Islamic knowledge should be accessible to everyone.' },
      { q: 'Do I need to create an account?', a: 'You can browse Quran, Hadith, and prayer times without an account. However, creating an account lets you save bookmarks, track Hifz progress, and ask questions.' },
    ],
  },
  {
    category: 'Quran & Hifz',
    items: [
      { q: 'What Quran translations are available?', a: 'We offer translations in English, Urdu, Indonesian, Malay, Turkish, Bengali, Russian, French, Spanish, and more.' },
      { q: 'Can I track my Hifz progress?', a: 'Yes! Our Hifz tracking system lets you set daily goals, track memorized pages, schedule revision, and monitor your overall progress.' },
      { q: 'What is the Mushaf view?', a: 'The Mushaf view displays the Quran in a traditional page layout, similar to a physical Mushaf, making it easier for those familiar with printed Quran.' },
    ],
  },
  {
    category: 'Hadith',
    items: [
      { q: 'Which Hadith collections are available?', a: 'We have Sahih Bukhari, Sahih Muslim, Sunan Abu Dawud, Jami At-Tirmidhi, Sunan An-Nasai, Sunan Ibn Majah, and more.' },
      { q: 'Are the Hadith authentic?', a: 'We source our Hadith data from verified, academically recognized databases with proper grading and chain information.' },
    ],
  },
  {
    category: 'Prayer & Qibla',
    items: [
      { q: 'How accurate are the prayer times?', a: 'Prayer times are calculated using your device location with multiple calculation methods. Accuracy depends on your location data.' },
      { q: 'How does Qibla direction work?', a: 'We use your device\'s compass and GPS to determine the precise Qibla direction from your current location.' },
    ],
  },
  {
    category: 'Account & Privacy',
    items: [
      { q: 'How do I reset my password?', a: 'Click "Forgot Password" on the login page and enter your email. You will receive a reset link if an account with that email exists.' },
      { q: 'Is my data safe?', a: 'Yes, we use industry-standard encryption and security practices. Your personal data is never shared with third parties.' },
    ],
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);
  const [search, setSearch] = useState('');

  const filtered = faqs.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (item) =>
        item.q.toLowerCase().includes(search.toLowerCase()) ||
        item.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-gray-900 py-24 lg:py-32">
        <div className="absolute inset-0 opacity-10 bg-islamic-pattern" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-amber-300 text-xs font-semibold mb-4 border border-white/10">FAQ</motion.span>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              Frequently Asked <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Questions</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-emerald-200/80 max-w-2xl mx-auto leading-relaxed">
              Find answers to common questions about Nur Al-Quran.
            </motion.p>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 dark:from-gray-950 to-transparent" />
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative max-w-md mx-auto mb-12">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search FAQs..."
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
            />
          </div>

          {filtered.map((cat) => (
            <div key={cat.category} className="mb-10">
              <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-4">{cat.category}</h3>
              <div className="space-y-3">
                {cat.items.map((item, idx) => {
                  const globalIdx = `${cat.category}-${idx}`;
                  const isOpen = openIndex === globalIdx;
                  return (
                    <motion.div
                      key={globalIdx}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      variants={fadeUp}
                      className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg overflow-hidden"
                    >
                      <button
                        onClick={() => setOpenIndex(isOpen ? null : globalIdx)}
                        className="w-full flex items-center justify-between p-5 text-left"
                      >
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100 pr-4">{item.q}</span>
                        <FiChevronDown className={`w-5 h-5 text-gray-400 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <p className="px-5 pb-5 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{item.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
