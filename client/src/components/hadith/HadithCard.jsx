import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiBook, FiUser, FiHash } from 'react-icons/fi';
import Badge from '../common/Badge';

const gradeConfig = {
  Sahih: { variant: 'success', label: 'Sahih' },
  Hasan: { variant: 'warning', label: 'Hasan' },
  Daif: { variant: 'default', label: 'Daʻīf' },
  'Daʻīf': { variant: 'default', label: 'Daʻīf' },
  Mawdu: { variant: 'error', label: 'Mawḍūʻ' },
  'Mawḍūʻ': { variant: 'error', label: 'Mawḍūʻ' },
};

function getGradeConfig(grade) {
  return gradeConfig[grade] || { variant: 'default', label: grade };
}

export default function HadithCard({ hadith, index = 0 }) {
  const navigate = useNavigate();

  if (!hadith) return null;

  const {
    id,
    hadithNumber,
    arabicText,
    translationEn,
    narrator,
    grade,
    bookName,
  } = hadith;

  const gradeInfo = getGradeConfig(grade);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: 'easeOut' }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      onClick={() => navigate(`/hadith/${id}`)}
      className="group cursor-pointer bg-white dark:bg-gray-900/80 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl hover:shadow-amber-500/5 hover:border-amber-200/50 dark:hover:border-amber-800/50 transition-all duration-300 overflow-hidden"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate(`/hadith/${id}`); }}
      aria-label={`Hadith ${hadithNumber} from ${bookName || 'unknown book'}`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-800/50 px-2.5 py-1 rounded-full">
              <FiHash className="w-3 h-3" />
              {hadithNumber}
            </span>
            {bookName && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2.5 py-1 rounded-full">
                <FiBook className="w-3 h-3" />
                {bookName}
              </span>
            )}
          </div>
          {grade && (
            <Badge variant={gradeInfo.variant} size="sm">
              {gradeInfo.label}
            </Badge>
          )}
        </div>

        {narrator && (
          <p className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mb-2.5">
            <FiUser className="w-3 h-3 shrink-0" />
            <span className="italic">Narrated by {narrator}</span>
          </p>
        )}

        {arabicText && (
          <p className="arabic-text text-lg md:text-xl leading-relaxed text-gray-800 dark:text-gray-200 mb-3 line-clamp-2">
            {arabicText}
          </p>
        )}

        {translationEn && (
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">
            {translationEn}
          </p>
        )}
      </div>
    </motion.div>
  );
}
