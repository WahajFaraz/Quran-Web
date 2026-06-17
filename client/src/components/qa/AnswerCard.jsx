import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiChevronUp, FiChevronDown, FiCheckCircle, FiShield, FiBookOpen, FiAward } from 'react-icons/fi';
import { getTimeAgo, formatDate } from '../../utils/helpers';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';

export default function AnswerCard({
  answer,
  isAccepted = false,
  isQuestionAuthor = false,
  currentUserId,
  onAccept,
  onVote,
}) {
  const [showEvidences, setShowEvidences] = useState(false);

  if (!answer) return null;

  const {
    _id, id, content, evidences = [],
    upvotes = 0, downvotes = 0, createdAt,
    author, isAccepted: answerAccepted,
  } = answer;

  const answerId = _id || id;
  const accepted = isAccepted || answerAccepted;
  const netVotes = upvotes - downvotes;
  const isAuthor = author && (author._id === currentUserId || author.id === currentUserId);
  const isAalim = author?.role === 'aalim' || author?.isAalim;

  const handleVote = (type) => {
    onVote?.(answerId, type);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        relative rounded-2xl border-2 p-5 transition-all duration-300
        ${accepted
          ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50/50 dark:bg-emerald-900/10 shadow-lg shadow-emerald-500/10'
          : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/50 hover:border-gray-200 dark:hover:border-gray-700'
        }
      `}
      id={`answer-${answerId}`}
    >
      {accepted && (
        <div className="absolute -top-3 right-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Badge variant="success" size="md">
              <FiCheckCircle className="w-3.5 h-3.5 mr-1" />
              Accepted Answer
            </Badge>
          </motion.div>
        </div>
      )}

      <div className="flex gap-4">
        <div className="flex flex-col items-center gap-1.5">
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => handleVote('upvote')}
            className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
            aria-label="Upvote"
          >
            <FiChevronUp className="w-5 h-5" />
          </motion.button>
          <span className={`text-sm font-bold min-w-[2rem] text-center ${netVotes > 0 ? 'text-emerald-600 dark:text-emerald-400' : netVotes < 0 ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
            {netVotes}
          </span>
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => handleVote('downvote')}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            aria-label="Downvote"
          >
            <FiChevronDown className="w-5 h-5" />
          </motion.button>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-3">
            <Avatar
              src={author?.avatar}
              name={author?.name || author?.username}
              size="sm"
              verified={isAalim || !!author?.isVerified}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  {author?.name || author?.username || 'Unknown'}
                </span>
                {(isAalim || author?.isVerified) && (
                  <FiShield className="w-4 h-4 text-amber-500" title="Verified Scholar" />
                )}
                {isAalim && (
                  <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-1.5 py-0.5 rounded">Aalim</span>
                )}
                {isAuthor && (
                  <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded">You</span>
                )}
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {formatDate(createdAt, 'datetime')}
              </p>
            </div>
          </div>

          <div className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed mb-4 whitespace-pre-wrap">
            {content}
          </div>

          {evidences.length > 0 && (
            <div className="mb-4">
              <button
                onClick={() => setShowEvidences(!showEvidences)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
              >
                <FiBookOpen className="w-3.5 h-3.5" />
                {showEvidences ? 'Hide' : 'Show'} Evidences ({evidences.length})
              </button>
              {showEvidences && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-2 space-y-2 pl-3 border-l-2 border-amber-300 dark:border-amber-700"
                >
                  {evidences.map((evidence, idx) => {
                    const ref = typeof evidence === 'string' ? evidence : evidence.reference || evidence.text;
                    return (
                      <div key={idx} className="text-sm text-gray-600 dark:text-gray-400 bg-amber-50/50 dark:bg-amber-900/10 rounded-lg p-2.5">
                        <span className="font-medium text-amber-700 dark:text-amber-400">Evidence {idx + 1}:</span>{' '}
                        {ref}
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </div>
          )}

          {isQuestionAuthor && !accepted && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onAccept?.(answerId)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-xl transition-colors"
              aria-label="Accept this answer"
            >
              <FiAward className="w-4 h-4" />
              Accept Answer
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
