import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from './hooks/useAuth';

const Home = lazy(() => import('./pages/Home'));
const Quran = lazy(() => import('./pages/quran/Quran'));
const QuranSurah = lazy(() => import('./pages/quran/QuranSurah'));
const QuranMushafView = lazy(() => import('./pages/quran/QuranMushafView'));
const QuranJuz = lazy(() => import('./pages/quran/QuranJuz'));
const QuranSearch = lazy(() => import('./pages/quran/QuranSearch'));
const Hadith = lazy(() => import('./pages/hadith/Hadith'));
const HadithBooks = lazy(() => import('./pages/hadith/HadithBooks'));
const HadithDetail = lazy(() => import('./pages/hadith/HadithDetail'));
const HadithChapter = lazy(() => import('./pages/hadith/HadithChapter'));
const HadithSearch = lazy(() => import('./pages/hadith/HadithSearch'));
const QAPage = lazy(() => import('./pages/qa/QAPage'));
const QAQuestion = lazy(() => import('./pages/qa/QAQuestion'));
const PrayerTimes = lazy(() => import('./pages/PrayerTimes'));
const Qibla = lazy(() => import('./pages/Qibla'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const About = lazy(() => import('./pages/About'));
const Tafseer = lazy(() => import('./pages/Tafseer'));
const LearnArabic = lazy(() => import('./pages/LearnArabic'));
const TajweedRules = lazy(() => import('./pages/TajweedRules'));
const Contact = lazy(() => import('./pages/Contact'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Feedback = lazy(() => import('./pages/Feedback'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const DashboardProfile = lazy(() => import('./pages/dashboard/DashboardProfile'));
const DashboardBookmarks = lazy(() => import('./pages/dashboard/DashboardBookmarks'));
const DashboardHistory = lazy(() => import('./pages/dashboard/DashboardHistory'));
const DashboardHifz = lazy(() => import('./pages/dashboard/DashboardHifz'));
const DashboardSettings = lazy(() => import('./pages/dashboard/DashboardSettings'));
const HifzPage = lazy(() => import('./pages/hifz/HifzPage'));
const HifzProgress = lazy(() => import('./pages/hifz/HifzProgress'));
const HifzRevision = lazy(() => import('./pages/hifz/HifzRevision'));
const HifzAddRecord = lazy(() => import('./pages/hifz/HifzAddRecord'));
const AalimDashboard = lazy(() => import('./pages/aalim/AalimDashboard'));
const AalimAnswers = lazy(() => import('./pages/aalim/AalimAnswers'));
const AalimProfile = lazy(() => import('./pages/aalim/AalimProfile'));
const AskQuestion = lazy(() => import('./pages/qa/AskQuestion'));
const QAMyQuestions = lazy(() => import('./pages/qa/QAMyQuestions'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminAalims = lazy(() => import('./pages/admin/AdminAalims'));
const AdminContent = lazy(() => import('./pages/admin/AdminContent'));
const AdminReports = lazy(() => import('./pages/admin/AdminReports'));

const Navbar = lazy(() => import('./components/layout/Navbar'));
const Footer = lazy(() => import('./components/layout/Footer'));
const DashboardLayout = lazy(() => import('./components/layout/DashboardLayout'));
const AdminLayout = lazy(() => import('./components/layout/AdminLayout'));
const AalimLayout = lazy(() => import('./components/layout/AalimLayout'));

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-white dark:bg-gray-950">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-emerald-200 dark:border-emerald-900 border-t-emerald-600 dark:border-t-emerald-400 rounded-full animate-spin" />
        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Loading...</p>
      </div>
    </div>
  );
}

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

function ProtectedRoute({ children, roles = [] }) {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) return <LoadingFallback />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles.length > 0 && (!user || !roles.includes(user.role))) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function AdminRoute({ children }) {
  return (
    <ProtectedRoute roles={['admin']}>
      {children}
    </ProtectedRoute>
  );
}

function PublicLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-16">{children}</main>
      <Footer />
    </>
  );
}

function SuspenseWrapper({ children }) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <PageTransition>{children}</PageTransition>
    </Suspense>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public Routes */}
          <Route
            path="/"
            element={
              <PublicLayout>
                <SuspenseWrapper><Home /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/quran"
            element={
              <PublicLayout>
                <SuspenseWrapper><Quran /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/quran/surah/:id"
            element={
              <PublicLayout>
                <SuspenseWrapper><QuranSurah /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/quran/mushaf"
            element={
              <PublicLayout>
                <SuspenseWrapper><QuranMushafView /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/quran/juz/:id"
            element={
              <PublicLayout>
                <SuspenseWrapper><QuranJuz /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/quran/search"
            element={
              <PublicLayout>
                <SuspenseWrapper><QuranSearch /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/hadith"
            element={
              <PublicLayout>
                <SuspenseWrapper><Hadith /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/hadith/books/:bookSlug"
            element={
              <PublicLayout>
                <SuspenseWrapper><HadithBooks /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/hadith/search"
            element={
              <PublicLayout>
                <SuspenseWrapper><HadithSearch /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/hadith/books/:bookSlug/chapters/:chapterNumber"
            element={
              <PublicLayout>
                <SuspenseWrapper><HadithChapter /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/hadith/:id"
            element={
              <PublicLayout>
                <SuspenseWrapper><HadithDetail /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/qa"
            element={
              <PublicLayout>
                <SuspenseWrapper><QAPage /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/qa/question/:id"
            element={
              <PublicLayout>
                <SuspenseWrapper><QAQuestion /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/qa/ask"
            element={
              <PublicLayout>
                <SuspenseWrapper><AskQuestion /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/prayer-times"
            element={
              <PublicLayout>
                <SuspenseWrapper><PrayerTimes /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/qibla"
            element={
              <PublicLayout>
                <SuspenseWrapper><Qibla /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/login"
            element={
              <PublicLayout>
                <SuspenseWrapper><Login /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/register"
            element={
              <PublicLayout>
                <SuspenseWrapper><Register /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicLayout>
                <SuspenseWrapper><ForgotPassword /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/about"
            element={
              <PublicLayout>
                <SuspenseWrapper><About /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/tafseer"
            element={
              <PublicLayout>
                <SuspenseWrapper><Tafseer /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/learn-arabic"
            element={
              <PublicLayout>
                <SuspenseWrapper><LearnArabic /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/tajweed-rules"
            element={
              <PublicLayout>
                <SuspenseWrapper><TajweedRules /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/contact"
            element={
              <PublicLayout>
                <SuspenseWrapper><Contact /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/faq"
            element={
              <PublicLayout>
                <SuspenseWrapper><FAQ /></SuspenseWrapper>
              </PublicLayout>
            }
          />
          <Route
            path="/feedback"
            element={
              <PublicLayout>
                <SuspenseWrapper><Feedback /></SuspenseWrapper>
              </PublicLayout>
            }
          />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Suspense fallback={<LoadingFallback />}>
                  <DashboardLayout />
                </Suspense>
              </ProtectedRoute>
            }
          >
            <Route index element={<SuspenseWrapper><Dashboard /></SuspenseWrapper>} />
            <Route path="profile" element={<SuspenseWrapper><DashboardProfile /></SuspenseWrapper>} />
            <Route path="bookmarks" element={<SuspenseWrapper><DashboardBookmarks /></SuspenseWrapper>} />
            <Route path="history" element={<SuspenseWrapper><DashboardHistory /></SuspenseWrapper>} />
            <Route path="my-questions" element={<SuspenseWrapper><QAMyQuestions /></SuspenseWrapper>} />
            <Route path="hifz" element={<SuspenseWrapper><DashboardHifz /></SuspenseWrapper>} />
            <Route path="settings" element={<SuspenseWrapper><DashboardSettings /></SuspenseWrapper>} />
          </Route>

          <Route
            path="/hifz"
            element={
              <ProtectedRoute>
                <Suspense fallback={<LoadingFallback />}>
                  <DashboardLayout />
                </Suspense>
              </ProtectedRoute>
            }
          >
            <Route index element={<SuspenseWrapper><HifzPage /></SuspenseWrapper>} />
            <Route path="progress" element={<SuspenseWrapper><HifzProgress /></SuspenseWrapper>} />
            <Route path="revision" element={<SuspenseWrapper><HifzRevision /></SuspenseWrapper>} />
            <Route path="add" element={<SuspenseWrapper><HifzAddRecord /></SuspenseWrapper>} />
          </Route>

          {/* Aalim Routes */}
          <Route
            path="/aalim"
            element={
              <ProtectedRoute roles={['aalim', 'admin']}>
                <Suspense fallback={<LoadingFallback />}>
                  <AalimLayout />
                </Suspense>
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<SuspenseWrapper><AalimDashboard /></SuspenseWrapper>} />
            <Route path="answers" element={<SuspenseWrapper><AalimAnswers /></SuspenseWrapper>} />
            <Route path="profile" element={<SuspenseWrapper><AalimProfile /></SuspenseWrapper>} />
          </Route>

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Suspense fallback={<LoadingFallback />}>
                  <AdminLayout />
                </Suspense>
              </AdminRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<SuspenseWrapper><AdminDashboard /></SuspenseWrapper>} />
            <Route path="users" element={<SuspenseWrapper><AdminUsers /></SuspenseWrapper>} />
            <Route path="aalims" element={<SuspenseWrapper><AdminAalims /></SuspenseWrapper>} />
            <Route path="content" element={<SuspenseWrapper><AdminContent /></SuspenseWrapper>} />
            <Route path="reports" element={<SuspenseWrapper><AdminReports /></SuspenseWrapper>} />
          </Route>

          {/* 404 */}
          <Route
            path="*"
            element={
              <PublicLayout>
                <SuspenseWrapper><NotFound /></SuspenseWrapper>
              </PublicLayout>
            }
          />
        </Routes>
      </AnimatePresence>
    </>
  );
}
