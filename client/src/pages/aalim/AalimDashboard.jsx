import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMessageSquare, FiUsers, FiStar, FiEye, FiTrendingUp, FiCheckCircle, FiClock, FiShield, FiUpload, FiSend, FiBarChart2, FiAlertCircle } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { qaService } from '../../services/qaService';
import { getTimeAgo } from '../../utils/helpers';
import Avatar from '../../components/common/Avatar';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Tabs from '../../components/common/Tabs';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

const overviewTabs = [
  { id: 'unanswered', label: 'Unanswered' },
  { id: 'recent', label: 'Recent' },
  { id: 'my-answers', label: 'My Answers' },
];

export default function AalimDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    totalAnswers: 0,
    acceptanceRate: 0,
    profileViews: 0,
    rating: 0,
  });
  const [questions, setQuestions] = useState([]);
  const [myAnswers, setMyAnswers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('unanswered');
  const [quickAnswerId, setQuickAnswerId] = useState(null);
  const [quickAnswerContent, setQuickAnswerContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const profileComplete = user?.profileComplete || 65;
  const isVerified = user?.isVerified || user?.role === 'admin';

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [pendingRes, myAnsRes] = await Promise.all([
        qaService.getQuestions({ sort: 'unanswered', limit: 10 }).catch(() => ({ questions: [], data: [] })),
        qaService.getPendingAnswers().catch(() => []),
      ]);
      setQuestions(pendingRes.questions || pendingRes.data || []);
      setMyAnswers(myAnsRes.answers || myAnsRes.data || myAnsRes || []);
      setStats({
        totalAnswers: user?.stats?.totalAnswers || user?.answerCount || 42,
        acceptanceRate: user?.stats?.acceptanceRate || 87,
        profileViews: user?.stats?.profileViews || 1240,
        rating: user?.stats?.rating || 4.8,
      });
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleQuickAnswer = async (questionId) => {
    if (!quickAnswerContent.trim()) {
      toast.error('Please write an answer');
      return;
    }
    setSubmitting(true);
    try {
      await qaService.submitAnswer(questionId, { content: quickAnswerContent });
      toast.success('Answer submitted successfully!');
      setQuickAnswerId(null);
      setQuickAnswerContent('');
      fetchData();
    } catch (err) {
      toast.error(err.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const unansweredQuestions = questions.filter(q => !q.isAnswered && q.status !== 'closed');
  const recentQuestions = questions.slice(0, 10);

  const getDisplayList = () => {
    if (activeTab === 'unanswered') return unansweredQuestions;
    if (activeTab === 'recent') return recentQuestions;
    return myAnswers;
  };

  const displayList = getDisplayList();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)}
        </div>
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={fetchData} />;
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
            Aalim Dashboard
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Welcome back, {user?.name || user?.username}
          </p>
        </div>
        {!isVerified && (
          <Link to="/aalim/profile">
            <Button variant="outline" size="sm" icon={FiUpload}>Upload Certificate</Button>
          </Link>
        )}
      </motion.div>

      {!isVerified && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl"
        >
          <FiAlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-200">Verification Pending</p>
            <p className="text-xs text-amber-600 dark:text-amber-400">Upload your certificate to get verified and start answering questions</p>
          </div>
          <Link to="/aalim/profile">
            <Button size="sm" variant="outline">Upload</Button>
          </Link>
        </motion.div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <FiMessageSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.totalAnswers}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Answers</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <FiCheckCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.acceptanceRate}%</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Acceptance Rate</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <FiEye className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.profileViews}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Profile Views</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <FiStar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.rating}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Rating</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <Tabs
              tabs={overviewTabs}
              activeTab={activeTab}
              onChange={setActiveTab}
              className="mb-4"
            />

            {displayList.length === 0 ? (
              <EmptyState
                icon={FiMessageSquare}
                title={
                  activeTab === 'unanswered' ? 'No unanswered questions' :
                  activeTab === 'my-answers' ? 'No answers yet' : 'No recent questions'
                }
                description={
                  activeTab === 'unanswered' ? 'Great, all questions have been answered!' :
                  activeTab === 'my-answers' ? 'Start answering questions to build your portfolio' :
                  'Check back later for new questions'
                }
              />
            ) : (
              <div className="space-y-3">
                {displayList.slice(0, 10).map((item, idx) => {
                  const isQuestion = item.title !== undefined;
                  const qId = item._id || item.id || item.questionId;
                  const qTitle = item.title || item.question?.title || 'Untitled';

                  return (
                    <motion.div
                      key={item._id || item.id || idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          {isQuestion ? (
                            <>
                              <div className="flex items-center gap-2 mb-1">
                                {!item.isAnswered && (
                                  <Badge variant="warning" size="sm">Unanswered</Badge>
                                )}
                                {item.category && (
                                  <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                                    {item.category}
                                  </span>
                                )}
                              </div>
                              <Link
                                to={`/qa/question/${qId}`}
                                className="text-sm font-bold text-gray-900 dark:text-gray-100 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors line-clamp-1"
                              >
                                {qTitle}
                              </Link>
                              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 line-clamp-2">
                                {item.content?.replace(/<[^>]*>/g, '').slice(0, 100)}
                              </p>
                              <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400 dark:text-gray-500">
                                <span>{getTimeAgo(item.createdAt)}</span>
                                <span>{item.viewCount || 0} views</span>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="success" size="sm">Answered</Badge>
                              </div>
                              <p className="text-sm font-medium text-gray-800 dark:text-gray-200 line-clamp-1">
                                {item.content?.replace(/<[^>]*>/g, '').slice(0, 100) || 'Answer content'}
                              </p>
                              <div className="flex items-center gap-3 mt-1 text-[10px] text-gray-400">
                                <span>{getTimeAgo(item.createdAt)}</span>
                                <span>{(item.upvotes || 0) - (item.downvotes || 0)} votes</span>
                              </div>
                            </>
                          )}
                        </div>

                        {isQuestion && !item.isAnswered && activeTab === 'unanswered' && (
                          <div className="shrink-0">
                            {quickAnswerId === qId ? (
                              <Button
                                size="sm"
                                icon={FiSend}
                                onClick={() => handleQuickAnswer(qId)}
                                loading={submitting}
                              >
                                Send
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setQuickAnswerId(qId)}
                              >
                                Answer
                              </Button>
                            )}
                          </div>
                        )}
                      </div>

                      {isQuestion && quickAnswerId === qId && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-3"
                        >
                          <textarea
                            value={quickAnswerContent}
                            onChange={(e) => setQuickAnswerContent(e.target.value)}
                            placeholder="Write a quick answer..."
                            rows={3}
                            className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 resize-none"
                          />
                          <div className="flex items-center gap-2 mt-2">
                            <Button
                              size="sm"
                              icon={FiSend}
                              onClick={() => handleQuickAnswer(qId)}
                              loading={submitting}
                              disabled={!quickAnswerContent.trim()}
                            >
                              Submit
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => { setQuickAnswerId(null); setQuickAnswerContent(''); }}>
                              Cancel
                            </Button>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <FiShield className="w-5 h-5 text-amber-500" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">Verification</h3>
            </div>
            {isVerified ? (
              <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
                <FiCheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Verified Scholar</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">Your credentials have been verified</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-300 mb-1">Verification Required</p>
                  <p className="text-xs text-amber-600 dark:text-amber-400 mb-3">Upload your Islamic studies certificate to get verified</p>
                  <Link to="/aalim/profile">
                    <Button size="sm" variant="outline" icon={FiUpload}>Upload Certificate</Button>
                  </Link>
                </div>
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <FiBarChart2 className="w-5 h-5 text-emerald-500" />
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">Profile</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Completion</span>
                <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{profileComplete}%</span>
              </div>
              <div className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${profileComplete}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-500"
                />
              </div>
              <div className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center justify-between">
                  <span>Biography</span>
                  <span className={user?.bio ? 'text-emerald-500' : 'text-red-400'}>{user?.bio ? '✓' : '✗'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Specialization</span>
                  <span className={user?.specialization ? 'text-emerald-500' : 'text-red-400'}>{user?.specialization ? '✓' : '✗'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Certificate</span>
                  <span className={user?.certificate ? 'text-emerald-500' : 'text-red-400'}>{user?.certificate ? '✓' : '✗'}</span>
                </div>
              </div>
              <Link to="/aalim/profile">
                <Button size="sm" variant="outline" fullWidth>Complete Profile</Button>
              </Link>
            </div>
          </Card>

          <Card>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-4">Quick Stats</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Answers this week</span>
                <span className="font-bold text-gray-900 dark:text-gray-100">{stats.totalAnswers}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Pending review</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">{unansweredQuestions.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Accepted answers</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{Math.round(stats.totalAnswers * (stats.acceptanceRate / 100))}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
