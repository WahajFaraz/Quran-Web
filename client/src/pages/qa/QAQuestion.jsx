import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronUp, FiChevronDown, FiMessageSquare, FiEye, FiClock, FiShare2, FiBookmark, FiCheckCircle, FiSend, FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { qaService } from '../../services/qaService';
import { getTimeAgo, formatDate, generateShareUrl } from '../../utils/helpers';
import AnswerCard from '../../components/qa/AnswerCard';
import CategoryChip from '../../components/qa/CategoryChip';
import Avatar from '../../components/common/Avatar';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Textarea from '../../components/common/Textarea';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import toast from 'react-hot-toast';

export default function QAQuestion() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();

  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [answerContent, setAnswerContent] = useState('');
  const [evidenceInput, setEvidenceInput] = useState('');
  const [evidences, setEvidences] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  const fetchQuestion = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await qaService.getQuestion(id);
      setQuestion(data.question || data);
      setAnswers(data.answers || []);
    } catch (err) {
      setError(err.message || 'Failed to load question');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchQuestion();
  }, [fetchQuestion]);

  const handleVoteQuestion = async (type) => {
    if (!isAuthenticated) {
      toast.error('Please login to vote');
      return;
    }
    try {
      await qaService.voteQuestion(id, type);
      toast.success('Vote recorded');
      fetchQuestion();
    } catch (err) {
      toast.error(err.message || 'Failed to vote');
    }
  };

  const handleVoteAnswer = async (answerId, type) => {
    if (!isAuthenticated) {
      toast.error('Please login to vote');
      return;
    }
    try {
      await qaService.voteAnswer(answerId, type);
      fetchQuestion();
    } catch (err) {
      toast.error(err.message || 'Failed to vote');
    }
  };

  const handleAcceptAnswer = async (answerId) => {
    try {
      await qaService.acceptAnswer(answerId);
      toast.success('Answer accepted!');
      fetchQuestion();
    } catch (err) {
      toast.error(err.message || 'Failed to accept answer');
    }
  };

  const addEvidence = () => {
    const e = evidenceInput.trim();
    if (e && !evidences.includes(e)) {
      setEvidences(prev => [...prev, e]);
      setEvidenceInput('');
    }
  };

  const removeEvidence = (idx) => {
    setEvidences(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to submit an answer');
      return;
    }
    if (!answerContent.trim()) {
      toast.error('Please write an answer');
      return;
    }

    setSubmitting(true);
    try {
      await qaService.submitAnswer(id, {
        content: answerContent,
        evidences,
      });
      toast.success('Answer submitted successfully');
      setAnswerContent('');
      setEvidences([]);
      fetchQuestion();
    } catch (err) {
      toast.error(err.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = async () => {
    const url = generateShareUrl('question', id);
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const handleBookmark = () => {
    if (!isAuthenticated) {
      toast.error('Please login to bookmark');
      return;
    }
    setBookmarked(prev => !prev);
    toast.success(bookmarked ? 'Bookmark removed' : 'Question bookmarked');
  };

  const sortedAnswers = [...answers].sort((a, b) => {
    if (a.isAccepted) return -1;
    if (b.isAccepted) return 1;
    const aVotes = (a.upvotes || 0) - (a.downvotes || 0);
    const bVotes = (b.upvotes || 0) - (b.downvotes || 0);
    return bVotes - aVotes;
  });

  const isQuestionAuthor = question?.author && user &&
    (question.author._id === user._id || question.author.id === user.id);

  const isAalim = user?.role === 'aalim' || user?.role === 'admin';

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="max-w-4xl mx-auto">
          <div className="skeleton h-8 w-64 mb-6" />
          <div className="skeleton h-12 w-full mb-4" />
          <div className="skeleton h-32 w-full mb-8" />
          <div className="skeleton h-48 w-full mb-4" />
          <div className="skeleton h-48 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <ErrorMessage message={error} onRetry={fetchQuestion} />
      </div>
    );
  }

  if (!question) {
    return (
      <div className="page-container">
        <ErrorMessage message="Question not found" />
      </div>
    );
  }

  const qVotes = (question.upvotes || 0) - (question.downvotes || 0);

  return (
    <div className="page-container">
      <Link
        to="/qa"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 mb-6 transition-colors"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back to Questions
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <div className="flex gap-4">
              <div className="flex flex-col items-center gap-1.5">
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => handleVoteQuestion('upvote')}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                  aria-label="Upvote question"
                >
                  <FiChevronUp className="w-5 h-5" />
                </motion.button>
                <span className={`text-sm font-bold min-w-[2rem] text-center ${qVotes > 0 ? 'text-emerald-600 dark:text-emerald-400' : qVotes < 0 ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
                  {qVotes}
                </span>
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => handleVoteQuestion('downvote')}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  aria-label="Downvote question"
                >
                  <FiChevronDown className="w-5 h-5" />
                </motion.button>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <CategoryChip category={question.category} size="sm" />
                  {question.isAnswered && (
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                      Answered
                    </span>
                  )}
                </div>

                <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">
                  {question.title}
                </h1>

                <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-4">
                  <Avatar
                    src={question.author?.avatar}
                    name={question.author?.name || question.author?.username}
                    size="sm"
                  />
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    {question.author?.name || question.author?.username}
                  </span>
                  <span className="flex items-center gap-1">
                    <FiClock className="w-3.5 h-3.5" />
                    {getTimeAgo(question.createdAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <FiEye className="w-3.5 h-3.5" />
                    {question.viewCount} views
                  </span>
                </div>

                <div className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed mb-4 whitespace-pre-wrap">
                  {question.content}
                </div>

                {question.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {question.tags.map(tag => (
                      <span key={typeof tag === 'string' ? tag : tag.name} className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
                        {typeof tag === 'string' ? tag : tag.name}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <button
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                  >
                    <FiShare2 className="w-3.5 h-3.5" />
                    Share
                  </button>
                  <button
                    onClick={handleBookmark}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      bookmarked
                        ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20'
                        : 'text-gray-500 dark:text-gray-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20'
                    }`}
                  >
                    <FiBookmark className="w-3.5 h-3.5" fill={bookmarked ? 'currentColor' : 'none'} />
                    {bookmarked ? 'Bookmarked' : 'Bookmark'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              <FiMessageSquare className="w-4 h-4 inline mr-1.5" />
              Answers ({answers.length})
            </h2>
          </div>

          {sortedAnswers.length === 0 ? (
            <Card className="text-center py-8">
              <FiMessageSquare className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No answers yet. Be the first to answer!</p>
            </Card>
          ) : (
            <AnimatePresence mode="popLayout">
              {sortedAnswers.map((answer) => (
                <motion.div
                  key={answer._id || answer.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <AnswerCard
                    answer={answer}
                    isAccepted={answer.isAccepted}
                    isQuestionAuthor={isQuestionAuthor}
                    currentUserId={user?._id || user?.id}
                    onAccept={handleAcceptAnswer}
                    onVote={handleVoteAnswer}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          )}

          {(isAuthenticated && (isAalim || isQuestionAuthor)) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card"
            >
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
                {isAalim ? 'Submit an Answer' : 'Your Answer'}
              </h3>
              <form onSubmit={handleSubmitAnswer} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Your Answer <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={answerContent}
                    onChange={(e) => setAnswerContent(e.target.value)}
                    rows={6}
                    placeholder="Write your answer in detail..."
                    className="w-full px-4 py-3 bg-white dark:bg-gray-800/80 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 outline-none transition-all resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Add Evidences
                  </label>
                  <div className="flex items-center gap-2 mb-2">
                    <input
                      type="text"
                      value={evidenceInput}
                      onChange={(e) => setEvidenceInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addEvidence())}
                      placeholder="Quran reference, hadith, or scholarly citation..."
                      className="flex-1 px-4 py-2.5 bg-white dark:bg-gray-800/80 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 outline-none transition-all"
                    />
                    <Button type="button" size="sm" onClick={addEvidence}>Add</Button>
                  </div>
                  {evidences.length > 0 && (
                    <div className="space-y-1.5">
                      {evidences.map((ev, idx) => (
                        <div key={idx} className="flex items-center gap-2 px-3 py-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-sm text-amber-800 dark:text-amber-200">
                          <span className="flex-1">{ev}</span>
                          <button type="button" onClick={() => removeEvidence(idx)} className="text-amber-500 hover:text-amber-700 dark:hover:text-amber-300 shrink-0">&times;</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button
                  type="submit"
                  icon={FiSend}
                  loading={submitting}
                  disabled={submitting || !answerContent.trim()}
                >
                  Submit Answer
                </Button>
              </form>
            </motion.div>
          )}

          {!isAuthenticated && (
            <Card className="text-center py-6">
              <p className="text-gray-500 dark:text-gray-400 mb-3">Please login to submit an answer</p>
              <Link to="/login">
                <Button>Login</Button>
              </Link>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-4">Question Info</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Asked</span>
                <span className="text-gray-900 dark:text-gray-100">{formatDate(question.createdAt, 'datetime')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Views</span>
                <span className="text-gray-900 dark:text-gray-100">{question.viewCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Answers</span>
                <span className="text-gray-900 dark:text-gray-100">{answers.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Category</span>
                <CategoryChip category={question.category} size="sm" />
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-4">Related Questions</h3>
            {question.related?.length > 0 ? (
              <div className="space-y-2">
                {question.related.slice(0, 5).map((rq, idx) => (
                  <Link
                    key={rq._id || rq.id || idx}
                    to={`/qa/question/${rq._id || rq.id}`}
                    className="block text-sm text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0 transition-colors"
                  >
                    {rq.title}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 dark:text-gray-500">No related questions</p>
            )}
          </Card>

          <Card>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-4">About the Author</h3>
            <div className="flex items-center gap-3">
              <Avatar
                src={question.author?.avatar}
                name={question.author?.name || question.author?.username}
                size="md"
              />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  {question.author?.name || question.author?.username}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  Member since {question.author?.createdAt ? formatDate(question.author.createdAt, 'short') : ''}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
