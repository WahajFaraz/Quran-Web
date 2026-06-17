import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHome, FiBookOpen, FiBook, FiBookmark, FiClock,
  FiSettings, FiLogOut, FiMenu, FiX, FiChevronLeft,
  FiHelpCircle, FiMessageSquare, FiBarChart2,
} from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';

const navItems = [
  { label: 'Dashboard Overview', path: '/dashboard', icon: FiHome, roles: ['user', 'aalim', 'admin'] },
  { label: 'Reading', path: '/dashboard', icon: FiBookOpen, roles: ['user', 'aalim', 'admin'] },
  { label: 'Hifz Management', path: '/dashboard/hifz', icon: FiBarChart2, roles: ['user', 'aalim', 'admin'] },
  { label: 'My Bookmarks', path: '/dashboard/bookmarks', icon: FiBookmark, roles: ['user', 'aalim', 'admin'] },
  { label: 'Reading History', path: '/dashboard/history', icon: FiClock, roles: ['user', 'aalim', 'admin'] },
  { label: 'Saved Tafseer', path: '/dashboard/bookmarks', icon: FiBook, roles: ['user', 'aalim', 'admin'] },
  { label: 'My Questions', path: '/dashboard/bookmarks', icon: FiHelpCircle, roles: ['user', 'aalim'] },
  { label: 'My Answers', path: '/dashboard/bookmarks', icon: FiMessageSquare, roles: ['aalim'] },
  { label: 'Settings', path: '/dashboard/settings', icon: FiSettings, roles: ['user', 'aalim', 'admin'] },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const userRole = user?.role || 'user';

  const filteredNav = navItems.filter(
    (item) => item.roles.includes(userRole) || item.roles.includes('user')
  );

  const isActive = (path) => {
    if (path === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(path);
  };

  const SidebarContent = ({ mobile = false }) => (
    <div className={`flex flex-col h-full ${mobile ? '' : ''}`}>
      {/* User section */}
      <div className={`p-4 border-b border-gray-100 dark:border-gray-800 ${mobile ? '' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
            {user?.name?.charAt(0) || 'U'}
          </div>
          {(!collapsed || mobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 capitalize truncate">
                {user?.role || 'user'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-1">
        {filteredNav.map((item) => (
          <NavLink
            key={item.label}
            to={item.path}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
              isActive(item.path)
                ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800/50'
            } ${collapsed && !mobile ? 'justify-center px-2' : ''}`}
            title={collapsed && !mobile ? item.label : undefined}
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {(!collapsed || mobile) && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-100 dark:border-gray-800">
        <button
          onClick={logout}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all w-full ${
            collapsed && !mobile ? 'justify-center px-2' : ''
          }`}
        >
          <FiLogOut className="w-5 h-5 shrink-0" />
          {(!collapsed || mobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-20 left-4 z-50 p-2.5 rounded-xl bg-white dark:bg-gray-900 shadow-lg border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle sidebar"
      >
        {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
      </button>

      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="flex items-center justify-end p-2">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <FiChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute left-0 top-0 bottom-0 w-72 max-w-[80vw] bg-white dark:bg-gray-950 shadow-2xl overflow-y-auto"
            >
              <SidebarContent mobile />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
