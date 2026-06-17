import { motion } from 'framer-motion';
import { FiCompass } from 'react-icons/fi';

export default function QiblaCompass({ direction = 0 }) {
  const needleRotation = direction;

  const hadith = {
    text: 'The Prophet ﷺ said: "Between the east and the west is the Qibla."',
    source: 'Jami At-Tirmidhi 342',
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Compass */}
      <div className="relative w-64 h-64 md:w-72 md:h-72">
        {/* Outer geometric border */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 256 256">
          <defs>
            <linearGradient id="compassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d4921a" />
              <stop offset="100%" stopColor="#e8a820" />
            </linearGradient>
          </defs>
          {/* Outer star pattern */}
          {Array.from({ length: 8 }).map((_, i) => (
            <line
              key={i}
              x1="128"
              y1="8"
              x2="128"
              y2="40"
              stroke="url(#compassGrad)"
              strokeWidth="1.5"
              opacity="0.4"
              transform={`rotate(${i * 45} 128 128)`}
            />
          ))}
          <circle cx="128" cy="128" r="120" fill="none" stroke="url(#compassGrad)" strokeWidth="2" opacity="0.3" />
          <circle cx="128" cy="128" r="116" fill="none" stroke="url(#compassGrad)" strokeWidth="0.5" opacity="0.2" />
          {/* Inner decorative circles */}
          {Array.from({ length: 12 }).map((_, i) => (
            <circle
              key={i}
              cx="128"
              cy="16"
              r="2"
              fill="#d4921a"
              opacity="0.5"
              transform={`rotate(${i * 30} 128 128)`}
            />
          ))}
        </svg>

        {/* Compass face */}
        <div className="absolute inset-4 rounded-full bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 shadow-inner flex items-center justify-center border-2 border-amber-500/20">
          {/* Cardinal directions */}
          <span className="absolute top-3 text-xs font-bold text-red-500" style={{ fontFamily: 'serif' }}>N</span>
          <span className="absolute bottom-3 text-xs font-bold text-gray-400" style={{ fontFamily: 'serif' }}>S</span>
          <span className="absolute left-3 text-xs font-bold text-gray-400" style={{ fontFamily: 'serif' }}>W</span>
          <span className="absolute right-3 text-xs font-bold text-gray-400" style={{ fontFamily: 'serif' }}>E</span>

          {/* Degree markers */}
          {Array.from({ length: 36 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-0.5 bg-gray-300 dark:bg-gray-600"
              style={{
                height: i % 3 === 0 ? '8px' : '4px',
                transform: `rotate(${i * 10}deg) translateY(-${i % 3 === 0 ? '70px' : '73px'})`,
                transformOrigin: 'center center',
                opacity: i % 3 === 0 ? 0.8 : 0.4,
              }}
            />
          ))}

          {/* Needle container */}
          <motion.div
            className="relative w-full h-full flex items-center justify-center"
            animate={{ rotate: needleRotation }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            {/* Needle - bottom half */}
            <div className="absolute bottom-1/2 w-1.5 h-1/2 origin-bottom" style={{ transform: 'translateY(2px)' }}>
              <div className="w-full h-full rounded-t-full bg-gradient-to-t from-emerald-500 to-emerald-600 shadow-sm" />
            </div>
            {/* Needle - top half */}
            <div className="absolute top-1/2 w-1.5 h-1/2 origin-top" style={{ transform: 'translateY(-2px)' }}>
              <div className="w-full h-full rounded-b-full bg-gradient-to-b from-red-500 to-red-600 shadow-sm" />
            </div>
            {/* Center dot */}
            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg border-2 border-white dark:border-gray-800 z-10" />
            {/* Kaaba icon */}
            <div className="absolute w-6 h-6 opacity-10">
              <svg viewBox="0 0 24 24" className="w-full h-full text-gray-900 dark:text-gray-100">
                <rect x="7" y="4" width="10" height="16" rx="1" fill="currentColor" />
                <rect x="9" y="2" width="6" height="20" rx="0.5" fill="currentColor" opacity="0.5" />
              </svg>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Direction display */}
      <div className="text-center">
        <div className="flex items-center gap-2 justify-center">
          <FiCompass className="w-5 h-5 text-amber-500" />
          <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {Math.round(direction)}°
          </span>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Qibla Direction
        </p>
      </div>

      {/* Hadith */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="max-w-md text-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800/30"
      >
        <p className="text-sm text-gray-600 dark:text-gray-400 italic leading-relaxed">
          {hadith.text}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          — {hadith.source}
        </p>
      </motion.div>
    </div>
  );
}
