import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiMessageSquare, FiEye, FiClock } from 'react-icons/fi';
import { getTimeAgo } from '../../utils/helpers';
import CategoryChip from './CategoryChip';
import Avatar from '../common/Avatar';

export default function QuestionCard({ question }) {
  if (!question) return null;

  const {
    _id, id, title, content, category, slug: catSlug,
    answerCount = 0, viewCount = 0, createdAt,
    author, tags = [],
  } = question;

  const questionId = _id || id;
  const catSlugValue = catSlug || category;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Link
        to={`/qa/question/${questionId}`}
        className="block card hover:shadow-xl hover:shadow-emerald-500/5 hover:border-emerald-200/50 dark:hover:border-emerald-800/50 transition-all duration-300 group"
      >
        <div className="flex items-start gap-3 mb-3">
          {author && (
            <Avatar
              src={author.avatar}
              name={author.name || author.username}
              size="sm"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {category && (
                <CategoryChip category={catSlugValue || category} size="sm" />
              )}
              {answerCount > 0 && (
                <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                  Answered
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug">
              {title}
            </h3>
          </div>
        </div>

        {content && (
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 leading-relaxed">
            {content.replace(/<[^>]*>/g, '').slice(0, 200)}
          </p>
        )}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {tags.slice(0, 4).map((tag) => (
              <span
                key={typeof tag === 'string' ? tag : tag._id || tag.name}
                className="text-[10px] font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full"
              >
                {typeof tag === 'string' ? tag : tag.name}
              </span>
            ))}
            {tags.length > 4 && (
              <span className="text-[10px] text-gray-400 dark:text-gray-500">+{tags.length - 4}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 pt-2 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            {author && (
              <span className="font-medium text-gray-500 dark:text-gray-400 truncate max-w-[120px]">
                {author.name || author.username}
              </span>
            )}
            <span className="flex items-center gap-1">
              <FiMessageSquare className="w-3.5 h-3.5" />
              {answerCount}
            </span>
            <span className="flex items-center gap-1">
              <FiEye className="w-3.5 h-3.5" />
              {viewCount}
            </span>
          </div>
          <span className="flex items-center gap-1">
            <FiClock className="w-3.5 h-3.5" />
            {getTimeAgo(createdAt)}
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
