import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiX, FiSliders, FiCheck } from 'react-icons/fi';

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search...',
  filters,
  debounceMs = 300,
  className = '',
}) {
  const [localValue, setLocalValue] = useState(value || '');
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});
  const filterRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);

  useEffect(() => {
    if (debounceMs <= 0) return;
    const timer = setTimeout(() => {
      if (localValue !== value) onChange?.(localValue);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [localValue, debounceMs, onChange, value]);

  useEffect(() => {
    const handler = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) setShowFilters(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    onSubmit?.(localValue);
  }, [localValue, onSubmit]);

  const clearSearch = useCallback(() => {
    setLocalValue('');
    onChange?.('');
    inputRef.current?.focus();
  }, [onChange]);

  const toggleFilter = (key, val) => {
    setActiveFilters(prev => ({
      ...prev,
      [key]: prev[key] === val ? undefined : val,
    }));
  };

  const activeFilterCount = Object.values(activeFilters).filter(Boolean).length;

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <FiSearch className="absolute left-3.5 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-11 pr-20 py-3 bg-white dark:bg-gray-800/80 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 outline-none transition-all"
        />
        <div className="absolute right-2 flex items-center gap-1">
          {localValue && (
            <button type="button" onClick={clearSearch} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700" aria-label="Clear search">
              <FiX className="w-4 h-4" />
            </button>
          )}
          {filters && filters.length > 0 && (
            <div className="relative" ref={filterRef}>
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className={`p-1.5 rounded-lg transition-colors ${activeFilterCount > 0 ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
              >
                <FiSliders className="w-4 h-4" />
              </button>
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-50 p-3"
                  >
                    {filters.map((filter) => (
                      <div key={filter.key} className="mb-2 last:mb-0">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                          {filter.label}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {filter.options.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => toggleFilter(filter.key, opt.value)}
                              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                                activeFilters[filter.key] === opt.value
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                  : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                              }`}
                            >
                              {activeFilters[filter.key] === opt.value && <FiCheck className="w-3 h-3" />}
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          <button
            type="submit"
            className="p-1.5 rounded-lg text-white bg-emerald-500 hover:bg-emerald-600 transition-colors"
            aria-label="Submit search"
          >
            <FiSearch className="w-4 h-4" />
          </button>
        </div>
      </div>
    </form>
  );
}
