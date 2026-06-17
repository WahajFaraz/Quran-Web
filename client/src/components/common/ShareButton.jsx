import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiShare2, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ShareButton({
  url,
  title = 'Share',
  text = '',
  className = '',
}) {
  const [copied, setCopied] = useState(false);

  const handleShare = useCallback(async () => {
    const shareUrl = url || window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title, text: text || title, url: shareUrl });
      } catch {
        // user cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        toast.success('Link copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
      } catch {
        toast.error('Failed to copy link');
      }
    }
  }, [url, title, text]);

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleShare}
      className={`
        inline-flex items-center justify-center w-10 h-10 rounded-xl
        bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400
        hover:bg-emerald-50 dark:hover:bg-emerald-900/20
        hover:text-emerald-600 dark:hover:text-emerald-400
        transition-all duration-200 ${className}
      `}
      aria-label="Share"
    >
      {copied ? <FiCheck className="w-5 h-5 text-emerald-500" /> : <FiShare2 className="w-5 h-5" />}
    </motion.button>
  );
}
