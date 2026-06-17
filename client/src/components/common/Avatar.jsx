import { useState } from 'react';
import { motion } from 'framer-motion';

const sizes = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

const statusColors = {
  online: 'bg-emerald-500',
  offline: 'bg-gray-400',
  away: 'bg-amber-500',
};

const statusSizes = {
  sm: 'w-2.5 h-2.5 border',
  md: 'w-3 h-3 border-2',
  lg: 'w-3.5 h-3.5 border-2',
  xl: 'w-4 h-4 border-2',
};

function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map(n => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function getColorFromName(name) {
  if (!name) return 'bg-emerald-500';
  const colors = [
    'bg-emerald-500', 'bg-amber-500', 'bg-blue-500', 'bg-purple-500',
    'bg-rose-500', 'bg-teal-500', 'bg-indigo-500', 'bg-orange-500',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

export default function Avatar({
  src,
  name,
  size = 'md',
  status,
  verified = false,
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative inline-flex shrink-0">
      <motion.div
        whileHover={{ scale: 1.05 }}
        className={`
          relative ${sizes[size] || sizes.md} rounded-full
          flex items-center justify-center font-bold text-white
          overflow-hidden
          ${verified ? 'ring-2 ring-amber-400 ring-offset-2 dark:ring-offset-gray-900' : ''}
          ${src && !imgError ? '' : getColorFromName(name)}
        `}
      >
        {src && !imgError ? (
          <img
            src={src}
            alt={name || 'Avatar'}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <span>{getInitials(name)}</span>
        )}
      </motion.div>
      {status && (
        <span
          className={`
            absolute -bottom-0.5 -right-0.5 rounded-full
            ${statusColors[status] || statusColors.offline}
            ${statusSizes[size] || statusSizes.md}
            border-white dark:border-gray-900
          `}
        />
      )}
    </div>
  );
}
