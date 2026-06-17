import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown, FiCheck } from 'react-icons/fi';
import { LINE_FORMATS } from '../../utils/constants';

const visualPreviews = {
  15: Array.from({ length: 15 }, (_, i) => ({ lines: i + 1, width: 60 + Math.random() * 30 })),
  16: Array.from({ length: 16 }, (_, i) => ({ lines: i + 1, width: 55 + Math.random() * 35 })),
  17: Array.from({ length: 17 }, (_, i) => ({ lines: i + 1, width: 50 + Math.random() * 35 })),
  21: Array.from({ length: 21 }, (_, i) => ({ lines: i + 1, width: 45 + Math.random() * 35 })),
};

export default function LineFormatSelector({ currentFormat, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const format = LINE_FORMATS[currentFormat] || LINE_FORMATS[15];
  const previewLines = visualPreviews[currentFormat] || visualPreviews[15];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-gray-100 hover:border-amber-400 dark:hover:border-amber-500 transition-all"
      >
        <span className="font-medium">{format.name}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <FiChevronDown className="w-4 h-4 text-gray-400" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden"
          >
            {Object.entries(LINE_FORMATS).map(([key, fmt]) => {
              const isActive = Number(key) === currentFormat;
              const preview = visualPreviews[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    onChange(Number(key));
                    setOpen(false);
                    localStorage.setItem('quran-line-format', key);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 transition-colors ${
                    isActive
                      ? 'bg-amber-50 dark:bg-amber-900/20'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm font-semibold ${isActive ? 'text-amber-600 dark:text-amber-400' : 'text-gray-900 dark:text-gray-100'}`}>
                        {fmt.name}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{fmt.pages} pages</span>
                    </div>
                    <div className="flex gap-0.5 items-end h-6">
                      {preview.slice(0, 8).map((line, i) => (
                        <div
                          key={i}
                          className={`h-full rounded-sm transition-all ${
                            isActive ? 'bg-amber-400/60' : 'bg-gray-300 dark:bg-gray-600'
                          }`}
                          style={{ width: `${line.width / preview.length}%`, height: `${((i + 1) / 21) * 100}%` }}
                        />
                      ))}
                      <span className="text-[10px] text-gray-400 ml-1">{fmt.wordsPerLine} w/l</span>
                    </div>
                  </div>
                  {isActive && (
                    <FiCheck className="w-5 h-5 text-amber-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
