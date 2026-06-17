import { motion } from 'framer-motion';
import { FiStar } from 'react-icons/fi';

const sizeMap = {
  sm: 'w-5 h-5',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

const containerSizeMap = {
  sm: 'w-8 h-8',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
};

export default function LoadingSpinner({ size = 'md', color, text }) {
  const sizeClass = sizeMap[size] || sizeMap.md;
  const containerClass = containerSizeMap[size] || containerSizeMap.md;

  return (
    <div className="flex flex-col items-center justify-center gap-3" role="status" aria-label="Loading">
      <div className={`relative ${containerClass}`}>
        <motion.div
          className={`absolute inset-0 rounded-full border-2 border-transparent ${color ? '' : 'border-t-amber-500 border-r-amber-500'} `}
          style={color ? { borderTopColor: color, borderRightColor: color } : {}}
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        />
        <motion.div
          className={`absolute inset-1 rounded-full border-2 border-transparent ${color ? '' : 'border-t-emerald-400 border-l-emerald-400'}`}
          style={color ? { borderTopColor: color, borderLeftColor: color } : {}}
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <FiStar className={`${sizeClass} text-amber-500`} />
        </div>
      </div>
      {text && (
        <motion.p
          className="text-sm font-medium text-gray-500 dark:text-gray-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {text}
        </motion.p>
      )}
    </div>
  );
}
