import { motion } from 'framer-motion';
import { FiBook, FiVolume2, FiSliders, FiGrid, FiChevronRight, FiInfo } from 'react-icons/fi';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const ruleCategories = [
  {
    icon: FiVolume2,
    title: 'Makharij (Points of Articulation)',
    desc: 'Learn where each letter is pronounced from — the throat, tongue, lips, and nasal passage. There are 17 articulation points for the 28 letters.',
    rules: ['Throat letters (Halaq): 6 letters from 3 points', 'Tongue letters (Lisan): 18 letters from 10 points', 'Lip letters (Shafatan): 4 letters from 2 points', 'Nasal passage (Khayshum): Ghunnah'],
    color: 'from-emerald-600 to-emerald-700',
  },
  {
    icon: FiSliders,
    title: 'Sifaat (Characteristics)',
    desc: 'Each letter has permanent and occasional qualities that affect its sound. Understanding Sifaat helps perfect pronunciation.',
    rules: ['Hams (whisper) vs Jahr (loudness)', 'Shiddah (strength) vs Rakhawah (softness)', 'Isti\'la (elevation) vs Istifal (lowering)', 'Itbaq (adhesion) vs Infitah (opening)'],
    color: 'from-amber-600 to-amber-700',
  },
  {
    icon: FiGrid,
    title: 'Rules of Noon Saakin & Tanween',
    desc: 'Four rules apply when Noon Saakin or Tanween is followed by certain letters: Izhar, Idgham, Iqlab, and Ikhfa.',
    rules: ['Izhar (Clear): 6 throat letters', 'Idgham (Merge): 6 letters (with/without Ghunnah)', 'Iqlab (Change): 1 letter (ب)', 'Ikhfa (Hide): 15 remaining letters'],
    color: 'from-blue-600 to-blue-700',
  },
  {
    icon: FiSliders,
    title: 'Rules of Meem Saakin',
    desc: 'Three rules apply to Meem Saakin when followed by specific letters.',
    rules: ['Ikhfa Shafawi: Meem followed by ب', 'Idgham Shafawi: Meem followed by م', 'Izhar Shafawi: Meem followed by any other letter'],
    color: 'from-teal-600 to-teal-700',
  },
  {
    icon: FiBook,
    title: 'Madd (Elongation)',
    desc: 'Lengthening of certain letters under specific conditions. Madd is categorized into natural and secondary types.',
    rules: ['Madd Tabee\'i (Natural): 2 harakat', 'Madd Wajib Muttasil: 4-5 harakat', 'Madd Jaiz Munfasil: 4-5 harakat', 'Madd Lazim: 6 harakat (required)'],
    color: 'from-indigo-600 to-indigo-700',
  },
  {
    icon: FiInfo,
    title: 'Qalqalah (Echoing)',
    desc: 'A vibrating/echoing sound produced when certain letters (قطب جد) have a Sukoon or are at the end of a word.',
    rules: ['Qalqalah letters: ق ط ب ج د', 'Qalqalah Sughra: letter in middle of word', 'Qalqalah Kubra: letter at end of word/stop', 'Qalqalah Akbar: letter with shaddah at stop'],
    color: 'from-rose-600 to-rose-700',
  },
];

export default function TajweedRules() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-gray-900 py-24 lg:py-32">
        <div className="absolute inset-0 opacity-10 bg-islamic-pattern" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-amber-300 text-xs font-semibold mb-4 border border-white/10">Tajweed</motion.span>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              Tajweed <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Rules</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-emerald-200/80 max-w-2xl mx-auto leading-relaxed">
              Learn the rules of Quranic recitation to recite the Quran as it was revealed to the Prophet Muhammad (PBUH).
            </motion.p>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 dark:from-gray-950 to-transparent" />
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="text-center mb-12"
          >
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-4">
              Rules
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Tajweed <span className="bg-gradient-to-r from-emerald-500 to-emerald-600 bg-clip-text text-transparent">Categories</span>
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="space-y-6"
          >
            {ruleCategories.map((cat) => (
              <motion.div
                key={cat.title}
                variants={fadeUp}
                className="group p-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center shadow-lg shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                    <cat.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">{cat.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{cat.desc}</p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {cat.rules.map((rule) => (
                        <div key={rule} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                          <FiChevronRight className="w-3 h-3 text-emerald-500 shrink-0" />
                          {rule}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
