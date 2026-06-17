import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function Textarea({
  label,
  name,
  placeholder,
  value,
  onChange,
  error,
  required,
  disabled,
  maxLength,
  rows = 4,
  autoResize = false,
  className = '',
}) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (autoResize && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [value, autoResize]);

  const charCount = value?.length || 0;

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        ref={textareaRef}
        id={name}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        rows={rows}
        maxLength={maxLength}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`
          w-full px-4 py-3 bg-white dark:bg-gray-800/80
          border-2 rounded-xl text-gray-900 dark:text-gray-100
          placeholder-gray-400 dark:placeholder-gray-500
          transition-all duration-200 outline-none resize-none
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error
            ? 'border-red-300 dark:border-red-700 focus:border-red-500 focus:ring-2 focus:ring-red-500/30'
            : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30'
          }
        `}
      />
      <div className="flex items-center justify-between mt-1.5">
        {error ? (
          <motion.p
            id={`${name}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-red-500 dark:text-red-400"
            role="alert"
          >
            {error}
          </motion.p>
        ) : <span />}
        {maxLength && (
          <span className={`text-xs ${charCount > maxLength * 0.9 ? 'text-amber-500' : 'text-gray-400 dark:text-gray-500'}`}>
            {charCount}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
