import { motion } from 'framer-motion';
import { FiBookOpen, FiDatabase, FiBook, FiHelpCircle, FiClock, FiCompass, FiStar, FiHeart, FiUsers, FiGlobe, FiMail, FiMapPin } from 'react-icons/fi';
import wahajImg from '../assets/images/team/wahaj-faraz.jpeg';
import hamzaImg from '../assets/images/team/hamza-islam.jpeg';
import faizanImg from '../assets/images/team/faizan-azfar.jpeg';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const features = [
  { icon: FiBookOpen, title: 'Quran Reading', description: 'Read the Holy Quran with multiple translations, tafseer, and adjustable line formats for easy memorization.' },
  { icon: FiDatabase, title: 'Hifz Management', description: 'Track memorization progress, set daily goals, and manage revision schedules with smart reminders.' },
  { icon: FiBook, title: 'Hadith Library', description: 'Access authentic hadith collections from Bukhari, Muslim, Abu Dawud, and more with powerful search.' },
  { icon: FiHelpCircle, title: 'Q&A Forum', description: 'Ask questions and get answers from verified Islamic scholars (Aalim) on various topics.' },
  { icon: FiClock, title: 'Prayer Times', description: 'Accurate prayer times based on your location with multiple calculation methods and customizable alerts.' },
  { icon: FiCompass, title: 'Qibla Direction', description: 'Find the precise Qibla direction from anywhere using your device compass and maps.' },
  { icon: FiGlobe, title: 'Multiple Languages', description: 'Quran translations and interface available in English, Urdu, Indonesian, Malay, Turkish, and more.' },
  { icon: FiStar, title: 'Bookmarks & Notes', description: 'Save your favorite ayahs, add personal notes, and pick up reading from where you left off.' },
];

const team = [
  {
    name: 'Wahaj Faraz',
    role: 'Full-Stack Developer',
    img: wahajImg,
    thought: '"I believe the Quran is a guidance for all of humanity, and technology is the bridge that can connect every soul to its divine message. This platform is my humble effort to serve the Ummah and make the words of Allah accessible to every seeker of truth, wherever they may be."',
    color: 'from-emerald-500 to-amber-500',
  },
  {
    name: 'Hamza Islam',
    role: 'Aspiring Full-Stack Developer',
    img: hamzaImg,
    thought: '"The preservation and dissemination of Islamic knowledge is a responsibility upon every Muslim. Through this platform, I hope to make the teachings of our beloved Prophet ﷺ and the beauty of the Quran accessible to seekers of knowledge around the world, inspiring a deeper connection with their Deen."',
    color: 'from-amber-500 to-emerald-500',
  },
  {
    name: 'S.M Faizan Azfar',
    role: 'Technology Enthusiast & Future Developer',
    img: faizanImg,
    thought: '"Every feature we built, from accurate prayer times to Qibla direction and Hifz tracking, was designed with the sincere intention of bringing the Muslim community closer to their Deen. May this platform be a means of sadaqah jariyah for all of us — a lasting legacy that benefits generations to come."',
    color: 'from-emerald-500 to-teal-500',
  },
];

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-gray-900 py-24 lg:py-32">
        <div className="absolute inset-0 opacity-10 bg-islamic-pattern" />
        <div className="absolute top-0 left-0 w-full h-full">
          <svg className="w-full h-full opacity-5" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
            <pattern id="about-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M20 0L40 20L20 40L0 20Z" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-amber-300" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#about-pattern)" />
          </svg>
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-amber-300 text-xs font-semibold mb-4 border border-white/10">
              About Us
            </motion.span>
            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
              Our{' '}
              <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Mission</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-emerald-200/80 max-w-2xl mx-auto leading-relaxed">
              Nur Al-Quran aims to make the Holy Quran accessible to everyone through modern technology while preserving the traditional methods of learning and memorization.
            </motion.p>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 dark:from-gray-950 to-transparent" />
      </section>

      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-4">
              Why Nur Al-Quran
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Everything You Need in{' '}
              <span className="bg-gradient-to-r from-emerald-500 to-emerald-600 bg-clip-text text-transparent">One Platform</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              We combine traditional Islamic learning tools with modern technology for an enriching spiritual experience.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                className="group p-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center"
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-6">
              Our{' '}
              <span className="bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">Vision</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-gray-500 dark:text-gray-400 leading-relaxed max-w-3xl mx-auto">
              To become the most comprehensive and accessible digital platform for Quran learning, memorization, and Islamic knowledge, serving Muslims worldwide with authentic content and modern tools.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-12 grid grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-emerald-500 to-emerald-600 bg-clip-text text-transparent">Free</div>
                <p className="text-sm text-gray-400 mt-1">Always free to use</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">Authentic</div>
                <p className="text-sm text-gray-400 mt-1">Verified content</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-emerald-500 to-amber-500 bg-clip-text text-transparent">Global</div>
                <p className="text-sm text-gray-400 mt-1">Serving worldwide</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.span variants={fadeUp} className="inline-block px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-semibold mb-4">
              Team
            </motion.span>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Built with{' '}
              <span className="inline-block"><FiHeart className="w-8 h-8 inline-block text-red-500 mx-1" /></span>{' '}
              for the Ummah
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              A dedicated team working together to serve the Muslim community.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid md:grid-cols-3 gap-8"
          >
            {team.map((member) => (
              <motion.div
                key={member.name}
                variants={fadeUp}
                className="text-center p-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className={`w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br ${member.color} p-1 shadow-lg`}>
                  <img
                    src={member.img}
                    alt={member.name}
                    className="w-full h-full rounded-full object-cover border-2 border-white dark:border-gray-900"
                  />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">{member.name}</h3>
                <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mt-1">{member.role}</p>
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <FiBookOpen className="w-4 h-4 text-amber-400 mx-auto mb-2" />
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed italic">{member.thought}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-br from-emerald-900 to-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="text-center"
          >
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-white mb-8">
              Get in{' '}
              <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Touch</span>
            </motion.h2>
            <motion.div variants={fadeUp} className="grid sm:grid-cols-3 gap-6 text-left">
              <div className="p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
                <FiMail className="w-6 h-6 text-amber-400 mb-3" />
                <h3 className="text-sm font-semibold text-white mb-1">Email</h3>
                <p className="text-sm text-emerald-200/70">support@nur-alquran.com</p>
              </div>
              <div className="p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
                <FiGlobe className="w-6 h-6 text-amber-400 mb-3" />
                <h3 className="text-sm font-semibold text-white mb-1">Website</h3>
                <p className="text-sm text-emerald-200/70">www.nur-alquran.com</p>
              </div>
              <div className="p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
                <FiUsers className="w-6 h-6 text-amber-400 mb-3" />
                <h3 className="text-sm font-semibold text-white mb-1">Community</h3>
                <p className="text-sm text-emerald-200/70">Join our growing community</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
