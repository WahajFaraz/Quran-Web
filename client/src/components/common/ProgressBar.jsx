import { motion } from 'framer-motion';

const sizes = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

export default function ProgressBar({
  value = 0,
  label,
  showPercentage = false,
  color,
  size = 'md',
  animated = true,
  className = '',
}) {
  const clamped = Math.min(Math.max(value, 0), 100);

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between mb-2">
          {label && (
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {label}
            </span>
          )}
          {showPercentage && (
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
              {Math.round(clamped)}%
            </span>
          )}
        </div>
      )}
      <div className={`w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden ${sizes[size] || sizes.md}`}>
        <motion.div
          initial={animated ? { width: 0 } : false}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`
            h-full rounded-full relative
            ${color || 'bg-gradient-to-r from-emerald-500 to-amber-500'}
            ${size === 'lg' ? 'after:absolute after:inset-0 after:bg-gradient-to-r after:from-transparent after:via-white/20 after:to-transparent after:animate-pulse' : ''}
          `}
          style={color ? { background: color } : {}}
        />
      </div>
    </div>
  );
}
