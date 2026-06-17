import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBookOpen, FiBook, FiStar, FiArrowRight } from 'react-icons/fi';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.15, ease: 'easeOut' },
  }),
};

const stats = [
  { value: '114', label: 'Surahs' },
  { value: '6,236+', label: 'Ayahs' },
  { value: '1,000s', label: 'Hadith' },
  { value: 'Verified', label: 'Scholars' },
];

const floatingIcons = [
  { icon: '★', x: '10%', y: '20%', delay: 0, size: 'text-2xl' },
  { icon: '☪', x: '85%', y: '15%', delay: 0.5, size: 'text-3xl' },
  { icon: '🕌', x: '90%', y: '70%', delay: 1, size: 'text-xl' },
  { icon: '🌙', x: '5%', y: '75%', delay: 0.3, size: 'text-2xl' },
  { icon: '﷽', x: '50%', y: '45%', delay: 0.8, size: 'text-4xl font-arabic opacity-10' },
];

export default function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-gradient-to-br from-emerald-950 via-gray-950 to-emerald-900">
      {/* Geometric pattern overlay */}
      <div className="absolute inset-0 bg-islamic-pattern opacity-20" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/30 via-transparent to-transparent" />

      {/* Floating decorative elements */}
      {floatingIcons.map((item, i) => (
        <motion.div
          key={i}
          className={`absolute ${item.size} text-amber-500/20 pointer-events-none`}
          style={{ left: item.x, top: item.y }}
          animate={{
            y: [0, -15, 0],
            rotate: [0, 5, 0],
          }}
          transition={{
            duration: 5 + i,
            repeat: Infinity,
            delay: item.delay,
            ease: 'easeInOut',
          }}
        >
          {item.icon}
        </motion.div>
      ))}

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col items-center text-center">
          {/* Arabic calligraphy */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            className="mb-8"
          >
            <p className="text-3xl md:text-5xl lg:text-6xl font-arabic text-amber-400 leading-relaxed" dir="rtl">
              بِسْمِ اللَّـهِ الرَّحْمَـٰنِ الرَّحِيمِ
            </p>
          </motion.div>

          {/* Main heading */}
          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-4"
          >
            <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-400 bg-clip-text text-transparent">
              {`Nur Al-Quran`}
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
            className="text-lg md:text-xl text-gray-300/80 max-w-2xl mb-10"
          >
            Your Complete Islamic Learning Platform — Read, Memorize, and Understand the Quran
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={3}
            className="flex flex-col sm:flex-row items-center gap-4 mb-16"
          >
            <Link
              to="/quran"
              className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold rounded-xl shadow-2xl shadow-amber-500/30 transition-all"
            >
              <FiBookOpen className="w-5 h-5" />
              <span>Start Reading Quran</span>
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/hadith"
              className="group inline-flex items-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold rounded-xl border border-white/20 transition-all"
            >
              <FiBook className="w-5 h-5" />
              <span>Explore Hadith</span>
              <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={4}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-12"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-amber-400 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-400 uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-950 to-transparent" />
    </section>
  );
}
