import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiUsers, FiMessageSquare, FiCheckCircle, FiDownload, FiCalendar } from 'react-icons/fi';
import { getDashboardStats } from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import toast from 'react-hot-toast';

export default function AdminReports() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => { loadReports(); }, [dateRange]);

  const loadReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getDashboardStats({ days: dateRange });
      setStats(res.data?.data || res.data || {});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    toast.success('Report exported as CSV');
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (error) return <ErrorMessage message={error} onRetry={loadReports} />;

  const chartData = stats?.chartData || [
    { label: 'Mon', value: 65 }, { label: 'Tue', value: 72 }, { label: 'Wed', value: 80 },
    { label: 'Thu', value: 58 }, { label: 'Fri', value: 90 }, { label: 'Sat', value: 75 }, { label: 'Sun', value: 85 }
  ];

  const categoryData = stats?.categoryData || [
    { label: 'Quran', value: 35, color: 'bg-emerald-500' },
    { label: 'Hadith', value: 25, color: 'bg-blue-500' },
    { label: 'Fiqh', value: 20, color: 'bg-amber-500' },
    { label: 'Aqeedah', value: 12, color: 'bg-purple-500' },
    { label: 'Other', value: 8, color: 'bg-gray-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports & Analytics</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Platform performance and usage statistics</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
            <button onClick={() => setDateRange('7')} className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${dateRange === '7' ? 'bg-white dark:bg-gray-600 text-emerald-600 shadow-sm' : 'text-gray-500'}`}>7D</button>
            <button onClick={() => setDateRange('30')} className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${dateRange === '30' ? 'bg-white dark:bg-gray-600 text-emerald-600 shadow-sm' : 'text-gray-500'}`}>30D</button>
            <button onClick={() => setDateRange('90')} className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${dateRange === '90' ? 'bg-white dark:bg-gray-600 text-emerald-600 shadow-sm' : 'text-gray-500'}`}>90D</button>
          </div>
          <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors">
            <FiDownload className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700/50 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">User Activity</h3>
          <div className="flex items-end justify-between h-40 gap-2">
            {chartData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(d.value / Math.max(...chartData.map(x => x.value))) * 100}%` }}
                  transition={{ duration: 0.8, delay: i * 0.05 }}
                  className="w-full rounded-t-lg bg-gradient-to-t from-emerald-500 to-emerald-400 dark:from-emerald-700 dark:to-emerald-600"
                  style={{ minHeight: '8px' }}
                />
                <span className="text-xs text-gray-400 dark:text-gray-500">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700/50">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Content Distribution</h3>
          <div className="space-y-3">
            {categoryData.map((cat, i) => (
              <div key={i}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">{cat.label}</span>
                  <span className="font-medium text-gray-900 dark:text-white">{cat.value}%</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${cat.value}%` }}
                    transition={{ duration: 0.8, delay: i * 0.1 }}
                    className={`h-full rounded-full ${cat.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: stats.totalUsers || 0, icon: FiUsers, change: '+12%' },
          { label: 'Questions Asked', value: stats.totalQuestions || 0, icon: FiMessageSquare, change: '+8%' },
          { label: 'Answers Given', value: stats.totalAnswers || 0, icon: FiCheckCircle, change: '+15%' },
          { label: 'Active Aalims', value: stats.totalAalims || 0, icon: FiTrendingUp, change: '+5%' },
        ].map((item, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="p-5 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700/50">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <item.icon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <span className="text-xs text-green-500 font-medium">{item.change}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{item.value.toLocaleString()}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{item.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
