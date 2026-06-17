import { motion } from 'framer-motion';

const paddings = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export default function Card({
  children,
  className = '',
  hover = false,
  padding = 'md',
  onClick,
}) {
  const Component = onClick ? motion.button : motion.div;

  return (
    <Component
      {...(onClick ? { whileHover: { scale: 1.01 }, whileTap: { scale: 0.99 }, type: 'button' } : {})}
      onClick={onClick}
      className={`
        bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg
        rounded-2xl border border-white/20 dark:border-gray-700/30
        shadow-lg shadow-gray-200/50 dark:shadow-black/20
        ${paddings[padding] || paddings.md}
        ${hover ? 'hover:shadow-xl hover:shadow-emerald-500/5 hover:border-emerald-200/50 dark:hover:border-emerald-800/50 transition-all duration-300' : ''}
        ${onClick ? 'cursor-pointer text-left w-full' : ''}
        ${className}
      `}
    >
      {children}
    </Component>
  );
}
