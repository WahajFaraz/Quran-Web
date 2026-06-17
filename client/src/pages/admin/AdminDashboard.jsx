import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUsers, FiUserCheck, FiMessageSquare, FiClock, FiAlertTriangle, FiTrendingUp } from 'react-icons/fi';
import { getDashboardStats } from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

const statCards = [
  { key: 'totalUsers', label: 'Total Users', icon: FiUsers, color: 'blue' },
  { key: 'totalAalims', label: 'Verified Aalims', icon: FiUserCheck, color: 'emerald' },
  { key: 'totalQuestions', label: 'Total Questions', icon: FiMessageSquare, color: 'amber' },
  { key: 'pendingVerifications', label: 'Pending Verifications', icon: FiClock, color: 'purple' },
  { key: 'reportsToday', label: 'Reports Today', icon: FiAlertTriangle, color: 'red' },
  { key: 'activeUsers', label: 'Active Today', icon: FiTrendingUp, color: 'cyan' },
];

const colorMap = {
  blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400', icon: 'text-blue-500' },
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', icon: 'text-emerald-500' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400', icon: 'text-amber-500' },
  purple: { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400', icon: 'text-purple-500' },
  red: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400', icon: 'text-red-500' },
  cyan: { bg: 'bg-cyan-50 dark:bg-cyan-900/20', text: 'text-cyan-600 dark:text-cyan-400', icon: 'text-cyan-500' },
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => { loadStats(); }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getDashboardStats();
      setStats(res.data?.data || res.data || {});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (error) return <ErrorMessage message={error} onRetry={loadStats} />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Platform overview and management</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ staggerChildren: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4"
      >
        {statCards.map(({ key, label, icon: Icon, color }) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-5 rounded-2xl border border-gray-100 dark:border-gray-700/50 ${colorMap[color].bg}`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg bg-white dark:bg-gray-800 shadow-sm`}>
                <Icon className={`w-5 h-5 ${colorMap[color].icon}`} />
              </div>
            </div>
            <p className={`text-2xl font-bold ${colorMap[color].text}`}>{stats[key] || 0}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{label}</p>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700/50">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {(stats.recentActivity || []).length > 0 ? stats.recentActivity.map((activity, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-gray-600 dark:text-gray-400">{activity.message}</span>
                <span className="text-gray-400 dark:text-gray-500 ml-auto text-xs">{activity.time}</span>
              </div>
            )) : (
              <p className="text-gray-400 dark:text-gray-500 text-sm">No recent activity</p>
            )}
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700/50">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Manage Users', href: '/admin/users', color: 'bg-blue-500' },
              { label: 'Verify Aalims', href: '/admin/aalims', color: 'bg-emerald-500' },
              { label: 'Moderate Content', href: '/admin/content', color: 'bg-amber-500' },
              { label: 'View Reports', href: '/admin/reports', color: 'bg-purple-500' },
            ].map(action => (
              <a
                key={action.label}
                href={action.href}
                className={`${action.color} text-white px-4 py-3 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity text-center`}
              >
                {action.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
