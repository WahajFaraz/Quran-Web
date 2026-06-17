import { motion } from 'framer-motion';

const categoryColors = {
  aqeedah: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-700/50', active: 'bg-blue-600 text-white border-blue-600' },
  fiqh: { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-700/50', active: 'bg-emerald-600 text-white border-emerald-600' },
  tafseer: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-700/50', active: 'bg-amber-600 text-white border-amber-600' },
  hadith: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-700/50', active: 'bg-purple-600 text-white border-purple-600' },
  seerah: { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-300', border: 'border-orange-200 dark:border-orange-700/50', active: 'bg-orange-600 text-white border-orange-600' },
  general: { bg: 'bg-gray-100 dark:bg-gray-700/50', text: 'text-gray-700 dark:text-gray-300', border: 'border-gray-200 dark:border-gray-600/50', active: 'bg-gray-600 text-white border-gray-600' },
  tajweed: { bg: 'bg-cyan-100 dark:bg-cyan-900/30', text: 'text-cyan-700 dark:text-cyan-300', border: 'border-cyan-200 dark:border-cyan-700/50', active: 'bg-cyan-600 text-white border-cyan-600' },
  dua: { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-700 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-700/50', active: 'bg-rose-600 text-white border-rose-600' },
  family: { bg: 'bg-pink-100 dark:bg-pink-900/30', text: 'text-pink-700 dark:text-pink-300', border: 'border-pink-200 dark:border-pink-700/50', active: 'bg-pink-600 text-white border-pink-600' },
  business: { bg: 'bg-teal-100 dark:bg-teal-900/30', text: 'text-teal-700 dark:text-teal-300', border: 'border-teal-200 dark:border-teal-700/50', active: 'bg-teal-600 text-white border-teal-600' },
  fasting: { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-300', border: 'border-indigo-200 dark:border-indigo-700/50', active: 'bg-indigo-600 text-white border-indigo-600' },
  hajj: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-300', border: 'border-yellow-200 dark:border-yellow-700/50', active: 'bg-yellow-600 text-white border-yellow-600' },
  purification: { bg: 'bg-sky-100 dark:bg-sky-900/30', text: 'text-sky-700 dark:text-sky-300', border: 'border-sky-200 dark:border-sky-700/50', active: 'bg-sky-600 text-white border-sky-600' },
};

const defaultColor = categoryColors.general;

const sizes = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

export default function CategoryChip({
  category,
  active = false,
  onClick,
  size = 'md',
}) {
  const slug = (category || '').toLowerCase().replace(/\s+/g, '-');
  const colors = categoryColors[slug] || defaultColor;

  const base = `
    inline-flex items-center font-medium rounded-full border transition-all duration-200
    ${sizes[size] || sizes.md}
    ${onClick ? 'cursor-pointer hover:shadow-md' : ''}
  `;

  const style = active
    ? `${base} ${colors.active}`
    : `${base} ${colors.bg} ${colors.text} ${colors.border}`;

  const label = slug.charAt(0).toUpperCase() + slug.slice(1);

  const content = (
    <span className={style} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined}>
      {label}
    </span>
  );

  if (onClick) {
    return (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onClick(slug)}
        className={style}
        aria-label={`Filter by ${label}`}
        aria-pressed={active}
      >
        {label}
      </motion.button>
    );
  }

  return content;
}
