import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUserCheck, FiX, FiEye, FiDownload, FiCheck, FiClock, FiShield } from 'react-icons/fi';
import { getPendingAalims, verifyAalim } from '../../services/adminService';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import toast from 'react-hot-toast';

export default function AdminAalims() {
  const [aalims, setAalims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('pending');
  const [selectedAalim, setSelectedAalim] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => { loadAalims(); }, [tab]);

  const loadAalims = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getPendingAalims({ status: tab });
      setAalims(res.data?.data || res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (aalimId) => {
    try {
      await verifyAalim(aalimId, { status: 'approved' });
      setAalims(prev => prev.filter(a => a._id !== aalimId));
      toast.success('Aalim verified successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    }
  };

  const handleReject = async (aalimId) => {
    try {
      await verifyAalim(aalimId, { status: 'rejected', reason: rejectReason });
      setAalims(prev => prev.filter(a => a._id !== aalimId));
      setSelectedAalim(null);
      setRejectReason('');
      toast.success('Aalim rejected');
    } catch (err) {
      toast.error('Failed to reject');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Aalim Management</h1>
        <div className="flex gap-2">
          {['pending', 'approved', 'rejected'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm capitalize transition-colors ${
                tab === t ? 'bg-emerald-600 text-white shadow-lg' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}>{t} {t === 'pending' && <span className="ml-1 px-1.5 py-0.5 text-xs bg-amber-400 text-white rounded-full">{aalims.length}</span>}</button>
          ))}
        </div>
      </div>

      {loading ? <LoadingSkeleton type="card" count={4} /> : error ? <ErrorMessage message={error} onRetry={loadAalims} /> : aalims.length === 0 ? (
        <EmptyState icon={FiShield} title={`No ${tab} aalims`} description={`All aalim ${tab} requests are cleared.`} />
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {aalims.map(a => (
              <motion.div key={a._id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                className="p-5 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700/50">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-xl font-bold text-emerald-600 dark:text-emerald-400">
                      {a.fullName?.charAt(0) || a.userId?.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{a.fullName || a.userId?.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{a.userId?.email}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{a.specialization?.join(', ') || 'No specialization'}</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <Badge variant={tab === 'pending' ? 'warning' : tab === 'approved' ? 'success' : 'error'}>{tab}</Badge>
                        {a.yearsOfExperience && <Badge variant="info">{a.yearsOfExperience} years exp.</Badge>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {tab === 'pending' && (
                      <>
                        <button onClick={() => handleVerify(a._id)}
                          className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white rounded-xl text-sm hover:bg-emerald-700 transition-colors">
                          <FiCheck className="w-4 h-4" /> Approve
                        </button>
                        <button onClick={() => setSelectedAalim(a)}
                          className="flex items-center gap-1.5 px-3 py-2 bg-red-500 text-white rounded-xl text-sm hover:bg-red-600 transition-colors">
                          <FiX className="w-4 h-4" /> Reject
                        </button>
                      </>
                    )}
                    <button onClick={() => setSelectedAalim(a)} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                      <FiEye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal isOpen={!!selectedAalim} onClose={() => { setSelectedAalim(null); setRejectReason(''); }} title="Aalim Details" size="lg">
        {selectedAalim && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-2xl font-bold text-emerald-600">{selectedAalim.fullName?.charAt(0)}</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedAalim.fullName}</h3>
                <p className="text-gray-500 dark:text-gray-400">{selectedAalim.userId?.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-sm text-gray-500 dark:text-gray-400">Specialization</p><p className="font-medium text-gray-900 dark:text-white">{selectedAalim.specialization?.join(', ') || 'N/A'}</p></div>
              <div><p className="text-sm text-gray-500 dark:text-gray-400">Experience</p><p className="font-medium text-gray-900 dark:text-white">{selectedAalim.yearsOfExperience || 'N/A'} years</p></div>
              <div><p className="text-sm text-gray-500 dark:text-gray-400">Qualifications</p><p className="font-medium text-gray-900 dark:text-white">{selectedAalim.qualifications || 'N/A'}</p></div>
              <div><p className="text-sm text-gray-500 dark:text-gray-400">Languages</p><p className="font-medium text-gray-900 dark:text-white">{selectedAalim.languages?.join(', ') || 'N/A'}</p></div>
            </div>
            {selectedAalim.bio && <div><p className="text-sm text-gray-500 dark:text-gray-400">Bio</p><p className="text-gray-700 dark:text-gray-300 mt-1">{selectedAalim.bio}</p></div>}
            {selectedAalim.certificates?.length > 0 && (
              <div><p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Certificates</p><div className="flex flex-wrap gap-2">{selectedAalim.certificates.map((c, i) => (
                <a key={i} href={c.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                  <FiDownload className="w-4 h-4" /> Certificate {i + 1}
                </a>
              ))}</div></div>
            )}
            {tab === 'pending' && (
              <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Rejection reason (optional)..."
                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none focus:ring-2 focus:ring-emerald-500 outline-none" rows={3} />
                <div className="flex gap-2 mt-3">
                  <button onClick={() => handleVerify(selectedAalim._id)} className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors">Approve</button>
                  <button onClick={() => handleReject(selectedAalim._id)} className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-colors">Reject</button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
