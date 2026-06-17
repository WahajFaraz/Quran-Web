import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBookOpen, FiDatabase, FiBook, FiHelpCircle, FiClock, FiCompass, FiStar, FiArrowRight, FiMessageCircle, FiShield } from 'react-icons/fi';
import HeroSection from '../components/layout/HeroSection';
import LastReadBanner from '../components/quran/LastReadBanner';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const featureCards = [
  {
    icon: FiBookOpen,
    title: 'Quran Reading',
    description: 'Read the Holy Quran with Arabic text, translations, and tafseer. Choose from multiple Mushaf line formats.',
    link: '/quran',
    color: 'from-amber-500 to-amber-600',
    shadowColor: 'shadow-amber-500/25',
  },
  {
    icon: FiDatabase,
    title: 'Hifz Management',
    description: 'Track your memorization progress, manage daily revision, and get personalized hifz scheduling.',
    link: '/hifz',
    color: 'from-emerald-500 to-emerald-600',
    shadowColor: 'shadow-emerald-500/25',
    protected: true,
  },
  {
    icon: FiBook,
    title: 'Hadith Library',
    description: 'Explore authentic hadith collections including Sahih Bukhari, Muslim, and more with search capabilities.',
    link: '/hadith',
    color: 'from-amber-500 to-amber-600',
    shadowColor: 'shadow-amber-500/25',
  },
  {
    icon: FiHelpCircle,
    title: 'Islamic Q&A',
    description: 'Ask scholars and get answers to your questions about Islam, faith, and daily practices.',
    link: '/qa',
    color: 'from-emerald-500 to-emerald-600',
    shadowColor: 'shadow-emerald-500/25',
  },
  {
    icon: FiClock,
    title: 'Prayer Times',
    description: 'Accurate prayer times based on your location with multiple calculation methods and notifications.',
    link: '/prayer-times',
    color: 'from-amber-500 to-amber-600',
    shadowColor: 'shadow-amber-500/25',
  },
  {
    icon: FiCompass,
    title: 'Qibla Direction',
    description: 'Find the exact Qibla direction from anywhere in the world with our interactive compass.',
    link: '/qibla',
    color: 'from-emerald-500 to-emerald-600',
    shadowColor: 'shadow-emerald-500/25',
  },
];

const stats = [
  { value: 114, label: 'Surahs', suffix: '' },
  { value: 6236, label: 'Ayahs', suffix: '+' },
  { value: 75, label: 'Years of Knowledge', suffix: '+' },
  { value: 1, label: 'Divine Book', suffix: '' },
];

const testimonials = [
  {
    quote: 'This app has transformed my Quran reading journey. The hifz management feature is incredibly helpful for my memorization goals.',
    author: 'Ahmed Hassan',
    role: 'Student',
    avatar: 'AH',
  },
  {
    quote: 'The most comprehensive Islamic app I have ever used. Prayer times, Qibla direction, and authentic hadith all in one place.',
    author: 'Fatima Al-Rashid',
    role: 'Teacher',
    avatar: 'FA',
  },
  {
    quote: 'The tafseer and translation options make understanding the Quran so accessible. May Allah reward the team abundantly.',
    author: 'Omar Mahmoud',
    role: 'Engineer',
    avatar: 'OM',
  },
];

function CountUp({ value, suffix, duration = 2 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const step = Math.ceil(value / (duration * 60));
          const timer = setInterval(() => {
            setCount((prev) => {
              const next = prev + step;
              if (next >= value) {
                clearInterval(timer);
                return value;
              }
              return next;
            });
          }, 1000 / 60);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value, duration]);

  return (
    <span ref={ref} className="text-3xl md:text-4xl font-bold text-amber-400">
      {count}{suffix}
    </span>
  );
}

function IslamicPattern({ className = '' }) {
  return (
    <div className={`relative h-24 overflow-hidden ${className}`}>
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]">
        <svg className="w-full h-full" viewBox="0 0 1200 100" preserveAspectRatio="none">
          <path d="M0,50 C200,0 400,100 600,50 C800,0 1000,100 1200,50 L1200,100 L0,100 Z" fill="currentColor" className="text-emerald-800 dark:text-emerald-300" />
        </svg>
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
          <span className="text-amber-500/30 text-lg">﷽</span>
          <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent" />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <HeroSection />

      <IslamicPattern />

      <section className="relative py-20 lg:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-900/5 via-transparent to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-semibold mb-4">
              Comprehensive Islamic Platform
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Everything You Need in{' '}
              <span className="bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">One Place</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              From Quran reading to prayer times, we provide all the tools to strengthen your connection with Islam.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {featureCards.map((card) => (
              <motion.div key={card.title} variants={fadeUp}>
                <Link
                  to={card.link}
                  className="group block h-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg shadow-gray-200/50 dark:shadow-black/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="p-6 sm:p-8">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg ${card.shadowColor} mb-5 group-hover:scale-110 transition-transform duration-300`}>
                      <card.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                      {card.title}
                      {card.protected && (
                        <FiShield className="inline-block w-3.5 h-3.5 ml-1.5 text-amber-500" />
                      )}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-4">
                      {card.description}
                    </p>
                    <div className="flex items-center gap-1 text-sm font-medium text-amber-600 dark:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>Explore</span>
                      <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LastReadBanner />
      </div>

      <IslamicPattern className="rotate-180" />

      <section className="relative py-20 lg:py-28">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900 to-gray-950 dark:from-gray-950 dark:to-black" />
        <div className="absolute inset-0 bg-islamic-pattern opacity-[0.03]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              The{' '}
              <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Quran</span>{' '}
              in Numbers
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-gray-400 max-w-2xl mx-auto">
              The eternal miracle of Islam, revealed to Prophet Muhammad (peace be upon him).
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12"
          >
            {stats.map((stat) => (
              <motion.div key={stat.label} variants={fadeUp} className="text-center">
                <CountUp value={stat.value} suffix={stat.suffix} />
                <div className="text-sm md:text-base text-gray-400 mt-2 uppercase tracking-wider">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <IslamicPattern />

      <section className="relative py-20 lg:py-28 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="text-center mb-16"
          >
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-4">
              What Our Users Say
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Loved by the{' '}
              <span className="bg-gradient-to-r from-emerald-500 to-emerald-600 bg-clip-text text-transparent">Community</span>
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid md:grid-cols-3 gap-6"
          >
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="relative p-6 sm:p-8 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700/50"
              >
                <FiMessageCircle className="w-8 h-8 text-amber-500/20 dark:text-amber-500/10 mb-4" />
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-6 italic">
                  "{t.quote}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-emerald-500 flex items-center justify-center text-white text-sm font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{t.author}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="relative py-20 lg:py-28 bg-gradient-to-br from-emerald-900 to-gray-900 overflow-hidden">
        <div className="absolute inset-0 bg-islamic-pattern opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              Start Your Spiritual Journey
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-emerald-200/80 max-w-2xl mx-auto mb-10">
              Begin reading, learning, and connecting with the Quran today. All resources are free and accessible.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/quran"
                className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold rounded-xl shadow-2xl shadow-amber-500/30 transition-all"
              >
                <FiBookOpen className="w-5 h-5" />
                <span>Read Quran Now</span>
                <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/register"
                className="group inline-flex items-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold rounded-xl border border-white/20 transition-all"
              >
                <FiStar className="w-5 h-5" />
                <span>Create Account</span>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
