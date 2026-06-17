import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiEdit2, FiTrash2, FiMessageSquare, FiEye, FiClock, FiPlus } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { qaService } from '../../services/qaService';
import { getTimeAgo } from '../../utils/helpers';
import CategoryChip from '../../components/qa/CategoryChip';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Tabs from '../../components/common/Tabs';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'answered', label: 'Answered' },
  { id: 'closed', label: 'Closed' },
];

export default function QAMyQuestions() {
  const { isAuthenticated } = useAuth();

  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchQuestions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await qaService.getMyQuestions();
      setQuestions(data.questions || data.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load questions');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchQuestions();
  }, [isAuthenticated, fetchQuestions]);

  const filteredQuestions = questions.filter(q => {
    if (activeTab === 'all') return true;
    if (activeTab === 'open') return !q.isAnswered && q.status !== 'closed';
    if (activeTab === 'answered') return q.isAnswered || q.status === 'answered';
    if (activeTab === 'closed') return q.status === 'closed';
    return true;
  });

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleting(true);
    try {
      await qaService.deleteQuestion(deleteModal);
      toast.success('Question deleted');
      setDeleteModal(null);
      fetchQuestions();
    } catch (err) {
      toast.error(err.message || 'Failed to delete question');
    } finally {
      setDeleting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="page-container">
        <EmptyState
          icon={FiMessageSquare}
          title="Login to view your questions"
          description="Please login to see your questions and answers"
          actionLabel="Login"
          onAction={() => window.location.href = '/login'}
        />
      </div>
    );
  }

  return (
    <div className="page-container">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">My Questions</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {questions.length} question{questions.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <Link to="/qa/ask">
          <Button icon={FiPlus}>Ask New Question</Button>
        </Link>
      </motion.div>

      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        className="mb-6"
      />

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="card">
              <div className="flex items-start gap-3">
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-6 w-3/4" />
                  <div className="skeleton h-4 w-full" />
                  <div className="flex gap-4">
                    <div className="skeleton h-4 w-16" />
                    <div className="skeleton h-4 w-16" />
                    <div className="skeleton h-4 w-24" />
                  </div>
                </div>
                <div className="flex gap-1">
                  <div className="skeleton h-9 w-9 rounded-lg" />
                  <div className="skeleton h-9 w-9 rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchQuestions} />
      ) : filteredQuestions.length === 0 ? (
        <EmptyState
          icon={FiMessageSquare}
          title={activeTab === 'all' ? 'No questions yet' : `No ${activeTab} questions`}
          description={activeTab === 'all' ? 'Ask your first question to the scholars' : `You don't have any ${activeTab} questions`}
          actionLabel="Ask a Question"
          onAction={() => window.location.href = '/qa/ask'}
        />
      ) : (
        <AnimatePresence mode="popLayout">
          {filteredQuestions.map((q, idx) => {
            const qId = q._id || q.id;
            const isAnswered = q.isAnswered || q.status === 'answered';
            const isClosed = q.status === 'closed';

            return (
              <motion.div
                key={qId || idx}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mb-4"
              >
                <Card hover>
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <CategoryChip category={q.category} size="sm" />
                        {isAnswered && (
                          <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                            Answered
                          </span>
                        )}
                        {isClosed && (
                          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
                            Closed
                          </span>
                        )}
                        {!isAnswered && !isClosed && (
                          <span className="text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-full">
                            Open
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/qa/question/${qId}`}
                        className="text-base font-bold text-gray-900 dark:text-gray-100 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors line-clamp-1"
                      >
                        {q.title}
                      </Link>

                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">
                        {q.content?.replace(/<[^>]*>/g, '').slice(0, 150)}
                      </p>

                      <div className="flex items-center gap-4 mt-3 text-xs text-gray-400 dark:text-gray-500">
                        <span className="flex items-center gap-1">
                          <FiMessageSquare className="w-3.5 h-3.5" />
                          {q.answerCount || 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <FiEye className="w-3.5 h-3.5" />
                          {q.viewCount || 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <FiClock className="w-3.5 h-3.5" />
                          {getTimeAgo(q.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Link
                        to={`/qa/question/${qId}/edit`}
                        className="p-2 rounded-lg text-gray-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                        aria-label="Edit question"
                      >
                        <FiEdit2 className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => setDeleteModal(qId)}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        aria-label="Delete question"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      )}

      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Delete Question"
        size="sm"
      >
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          Are you sure you want to delete this question? This action cannot be undone.
        </p>
        <div className="flex items-center gap-3">
          <Button
            variant="danger"
            onClick={handleDelete}
            loading={deleting}
            disabled={deleting}
          >
            Delete
          </Button>
          <Button variant="ghost" onClick={() => setDeleteModal(null)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </div>
  );
}
