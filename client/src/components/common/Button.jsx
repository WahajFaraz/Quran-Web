import { motion } from 'framer-motion';
import Loader from './LoadingSpinner';

const variants = {
  primary:
    'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg shadow-amber-500/25',
  secondary:
    'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-lg shadow-emerald-500/25',
  outline:
    'border-2 border-emerald-600 dark:border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20',
  ghost:
    'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100',
  danger:
    'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-lg shadow-red-500/25',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-5 py-2.5 text-sm gap-2',
  lg: 'px-7 py-3.5 text-base gap-2.5',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  children,
  onClick,
  type = 'button',
  className = '',
  fullWidth = false,
}) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      whileHover={isDisabled ? {} : { scale: 1.02 }}
      whileTap={isDisabled ? {} : { scale: 0.98 }}
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center font-medium rounded-xl
        transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2
        focus-visible:ring-amber-500 dark:focus-visible:ring-offset-gray-900
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${fullWidth ? 'w-full' : ''}
        ${variant === 'primary' ? 'hover:shadow-xl hover:shadow-amber-500/30' : ''}
        ${className}
      `}
    >
      {loading ? (
        <Loader size={size === 'lg' ? 'md' : 'sm'} />
      ) : Icon ? (
        <Icon className={size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />
      ) : null}
      {children && <span>{children}</span>}
    </motion.button>
  );
}
