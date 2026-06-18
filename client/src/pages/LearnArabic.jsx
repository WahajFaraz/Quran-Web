import { motion } from 'framer-motion';
import { FiBookOpen, FiVolume2, FiEdit3, FiMessageSquare, FiChevronRight, FiStar, FiCheckCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const courses = [
  { icon: FiBookOpen, title: 'Arabic Alphabet', lessons: 12, desc: 'Master the 28 letters with proper pronunciation (Makharij).', level: 'Beginner' },
  { icon: FiVolume2, title: 'Tajweed Fundamentals', lessons: 18, desc: 'Learn the rules of Quranic recitation with practical exercises.', level: 'Beginner' },
  { icon: FiEdit3, title: 'Arabic Grammar (Nahw)', lessons: 24, desc: 'Understand sentence structure, nouns, verbs, and particles.', level: 'Intermediate' },
  { icon: FiMessageSquare, title: 'Vocabulary Building', lessons: 30, desc: 'Learn the most common Quranic words and phrases.', level: 'All Levels' },
  { icon: FiStar, title: 'Balaghah (Rhetoric)', lessons: 15, desc: 'Appreciate the linguistic miracles and eloquence of the Quran.', level: 'Advanced' },
  { icon: FiCheckCircle, title: 'Saraf (Morphology)', lessons: 20, desc: 'Study word patterns, roots, and derivations in Arabic.', level: 'Intermediate' },
];

const tips = [
  'Practice daily for at least 15 minutes — consistency beats intensity.',
  'Start with the Quranic Arabic vocabulary — 80% of Quran words come from just 2,000 roots.',
  'Listen to Quran recitation while reading the translation to build ear-to-eye connection.',
  'Use the "shadowing" technique: repeat after a reciter to improve pronunciation.',
  'Keep a personal vocabulary notebook for new words you encounter.',
];

export default function LearnArabic() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-gray-900 py-24 lg:py-32">
        <div className="absolute inset-0 opacity-10 bg-islamic-pattern" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-amber-300 text-xs font-semibold mb-4 border border-white/10">Learn Arabic</motion.span>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              Learn <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Arabic</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-emerald-200/80 max-w-2xl mx-auto leading-relaxed">
              Unlock the beauty of the Quran by learning Arabic — the language of revelation. Start your journey today.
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
              Curriculum
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Structured <span className="bg-gradient-to-r from-emerald-500 to-emerald-600 bg-clip-text text-transparent">Learning Path</span>
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {courses.map((course) => (
              <motion.div
                key={course.title}
                variants={fadeUp}
                className="group p-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg mb-4 group-hover:scale-110 transition-transform duration-300">
                  <course.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">{course.title}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium">{course.level}</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{course.desc}</p>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">{course.lessons} lessons</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-12"
          >
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-semibold mb-4">
              Tips
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Tips for <span className="bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">Success</span>
            </motion.h2>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="space-y-4"
          >
            {tips.map((tip, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-700/30"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {i + 1}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed pt-1.5">{tip}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
