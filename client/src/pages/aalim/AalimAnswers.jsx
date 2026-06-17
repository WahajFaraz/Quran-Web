import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageSquare, FiSend, FiChevronDown, FiChevronUp, FiClock, FiUser, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { qaService } from '../../services/qaService';
import { useAuth } from '../../hooks/useAuth';
import Tabs from '../../components/common/Tabs';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import { getTimeAgo } from '../../utils/helpers';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'all', label: 'All Answers' },
  { id: 'pending', label: 'Pending Questions' },
  { id: 'answered', label: 'Answered' },
];

const listItem = {
  hidden: { opacity: 0, y: 10 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.3 } }),
};

export default function AalimAnswers() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [questions, setQuestions] = useState([]);
  const [myAnswers, setMyAnswers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [answerText, setAnswerText] = useState({});
  const [submitting, setSubmitting] = useState({});

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [allQ, myAns] = await Promise.all([
        qaService.getQuestions({ limit: 50 }).catch(() => ({ questions: [], data: [] })),
        qaService.getPendingAnswers().catch(() => []),
      ]);
      setQuestions(allQ.questions || allQ.data || []);
      setMyAnswers(myAns.answers || myAns.data || myAns || []);
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const pendingQuestions = questions.filter(q => !q.isAnswered && q.status !== 'closed');
  const answeredQuestions = questions.filter(q => q.isAnswered);

  const getDisplayList = () => {
    if (activeTab === 'pending') return pendingQuestions;
    if (activeTab === 'answered') return answeredQuestions;
    return questions;
  };

  const displayList = getDisplayList();

  const handleSubmitAnswer = async (questionId) => {
    const content = answerText[questionId];
    if (!content?.trim()) {
      toast.error('Please write an answer');
      return;
    }
    setSubmitting(prev => ({ ...prev, [questionId]: true }));
    try {
      await qaService.submitAnswer(questionId, { content: content.trim() });
      toast.success('Answer submitted successfully!');
      setAnswerText(prev => ({ ...prev, [questionId]: '' }));
      setExpandedId(null);
      fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to submit answer');
    } finally {
      setSubmitting(prev => ({ ...prev, [questionId]: false }));
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading questions..." />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchData} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">My Answers</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Manage and respond to questions</p>
          </div>

          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg overflow-hidden">
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

            {displayList.length === 0 ? (
              <div className="py-12">
                <EmptyState
                  icon={FiMessageSquare}
                  title={
                    activeTab === 'pending' ? 'No Pending Questions' :
                    activeTab === 'answered' ? 'No Answered Questions' :
                    'No Questions Yet'
                  }
                  description={
                    activeTab === 'pending' ? 'All questions have been answered. Check back later.' :
                    activeTab === 'answered' ? 'You haven\'t answered any questions yet.' :
                    'Questions will appear here once they are posted.'
                  }
                />
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                <AnimatePresence>
                  {displayList.map((item, idx) => {
                    const isQuestion = item.title !== undefined;
                    const qId = item._id || item.id || item.questionId;
                    const isExpanded = expandedId === qId;

                    return (
                      <motion.div
                        key={qId || idx}
                        custom={idx}
                        variants={listItem}
                        initial="hidden"
                        animate="visible"
                        className="p-4 sm:p-6"
                      >
                        <button
                          onClick={() => toggleExpand(qId)}
                          className="w-full text-left"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                {isQuestion && !item.isAnswered && (
                                  <Badge variant="warning" size="sm">Pending</Badge>
                                )}
                                {isQuestion && item.isAnswered && (
                                  <Badge variant="success" size="sm">Answered</Badge>
                                )}
                                {!isQuestion && (
                                  <Badge variant="info" size="sm">My Answer</Badge>
                                )}
                    {item.category && (
                      <span className="text-[10px] text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
                        {item.category}
                      </span>
                    )}
                              </div>
                              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 line-clamp-1">
                                {isQuestion ? item.title : item.question?.title || 'Answer'}
                              </h3>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                                {(item.content || item.question?.content || '')?.replace(/<[^>]*>/g, '')}
                              </p>
                              <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400">
                                <span className="flex items-center gap-1">
                                  <FiUser className="w-3 h-3" />
                                  {item.asker?.name || item.user?.name || 'Anonymous'}
                                </span>
                                <span className="flex items-center gap-1">
                                  <FiClock className="w-3 h-3" />
                                  {getTimeAgo(item.createdAt)}
                                </span>
                              </div>
                            </div>
                            <div className="shrink-0 mt-1">
                              {isExpanded ? (
                                <FiChevronUp className="w-5 h-5 text-gray-400" />
                              ) : (
                                <FiChevronDown className="w-5 h-5 text-gray-400" />
                              )}
                            </div>
                          </div>
                        </button>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 overflow-hidden"
                            >
                              <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Question:</p>
                                <p className="text-sm text-gray-900 dark:text-gray-100">
                                  {(item.content || item.question?.content || '')?.replace(/<[^>]*>/g, '')}
                                </p>
                              </div>

                              {item.isAnswered || !isQuestion ? (
                                <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
                                  <div className="flex items-center gap-1.5 mb-2">
                                    <FiCheckCircle className="w-4 h-4 text-emerald-500" />
                                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Answer</span>
                                  </div>
                                  <p className="text-sm text-gray-700 dark:text-gray-300">
                                    {item.answer?.content || item.content || 'Answer provided'}
                                  </p>
                                </div>
                              ) : (
                                <div className="space-y-3">
                                  <textarea
                                    value={answerText[qId] || ''}
                                    onChange={(e) => setAnswerText(prev => ({ ...prev, [qId]: e.target.value }))}
                                    placeholder="Write your answer..."
                                    rows={4}
                                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 transition-all resize-none"
                                  />
                                  <div className="flex items-center gap-2">
                                    <Button
                                      variant="primary"
                                      size="sm"
                                      icon={FiSend}
                                      loading={submitting[qId]}
                                      disabled={!answerText[qId]?.trim()}
                                      onClick={() => handleSubmitAnswer(qId)}
                                    >
                                      Submit Answer
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => { setExpandedId(null); setAnswerText(prev => ({ ...prev, [qId]: '' })); }}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
