const shimmerBase = 'bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 bg-[length:200%_100%] animate-pulse';

const variants = {
  text: { width: '100%', height: '1rem', className: 'rounded-md' },
  card: { width: '100%', height: '12rem', className: 'rounded-2xl' },
  circle: { width: '3rem', height: '3rem', className: 'rounded-full' },
  table: { width: '100%', height: '3rem', className: 'rounded-lg' },
  'quran-line': { width: '100%', height: '2.5rem', className: 'rounded-md' },
};

export default function LoadingSkeleton({ type = 'text', count = 1 }) {
  const variant = variants[type] || variants.text;

  return (
    <div className="flex flex-col gap-3" role="status" aria-label="Loading content">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`${shimmerBase} ${variant.className}`}
          style={{ width: type === 'quran-line' ? `${85 + Math.random() * 15}%` : variant.width, height: variant.height }}
        />
      ))}
    </div>
  );
}
