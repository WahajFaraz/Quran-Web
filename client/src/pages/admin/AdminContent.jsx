import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFlag, FiTrash2, FiAlertCircle, FiCheck, FiX, FiMessageSquare } from 'react-icons/fi';
import { getReports, deleteContent } from '../../services/adminService';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';

export default function AdminContent() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('pending');
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => { loadReports(); }, [filter]);

  const loadReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getReports({ status: filter });
      setReports(res.data?.data || res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    try {
      await deleteContent(id);
      setReports(prev => prev.filter(r => r._id !== id));
      setSelectedReport(null);
      toast.success('Content removed');
    } catch (err) {
      toast.error('Failed to remove content');
    }
  };

  const handleDismiss = (id) => {
    setReports(prev => prev.filter(r => r._id !== id));
    toast.success('Report dismissed');
  };

  if (loading && reports.length === 0) return <LoadingSkeleton type="card" count={5} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Content Moderation</h1>
        <div className="flex gap-2">
          {['pending', 'resolved', 'dismissed'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm capitalize transition-colors ${
                filter === f ? 'bg-emerald-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}>{f}</button>
          ))}
        </div>
      </div>

      {error ? <ErrorMessage message={error} onRetry={loadReports} /> : reports.length === 0 ? (
        <EmptyState icon={FiFlag} title="No reports" description={`No ${filter} reports at this time.`} />
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {reports.map(report => (
              <motion.div key={report._id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                className="p-4 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700/50">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-full">
                    <FiFlag className="w-4 h-4 text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{report.type || 'Content Report'}</p>
                      <Badge variant={filter === 'pending' ? 'warning' : filter === 'resolved' ? 'success' : 'default'}>{filter}</Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">{report.reason || report.description || 'No details provided'}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400 dark:text-gray-500">
                      <span>Reported by: {report.reportedBy?.name || 'Anonymous'}</span>
                      <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setSelectedReport(report)} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                      <FiAlertCircle className="w-4 h-4" />
                    </button>
                    {filter === 'pending' && (
                      <>
                        <button onClick={() => handleRemove(report._id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDismiss(report._id)} className="p-2 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors">
                          <FiCheck className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal isOpen={!!selectedReport} onClose={() => setSelectedReport(null)} title="Report Details" size="md">
        {selectedReport && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{selectedReport.content || selectedReport.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500 dark:text-gray-400">Type:</span> <span className="text-gray-900 dark:text-white capitalize">{selectedReport.type || 'General'}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400">Date:</span> <span className="text-gray-900 dark:text-white">{new Date(selectedReport.createdAt).toLocaleDateString()}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400">Reporter:</span> <span className="text-gray-900 dark:text-white">{selectedReport.reportedBy?.name || 'Anonymous'}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400">Status:</span> <Badge variant={filter === 'pending' ? 'warning' : 'success'}>{filter}</Badge></div>
            </div>
            {filter === 'pending' && (
              <div className="flex gap-2 pt-2">
                <button onClick={() => { handleRemove(selectedReport._id); }} className="flex items-center gap-2 flex-1 px-4 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-colors">
                  <FiTrash2 className="w-4 h-4" /> Remove Content
                </button>
                <button onClick={() => { handleDismiss(selectedReport._id); }} className="flex items-center gap-2 flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors">
                  <FiCheck className="w-4 h-4" /> Dismiss Report
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
