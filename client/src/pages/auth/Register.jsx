import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiUserPlus, FiBookOpen } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

const SPECIALIZATIONS = [
  'Aqeedah', 'Fiqh', 'Tafseer', 'Hadith', 'Tajweed',
  'Islamic History', 'Arabic Language', 'Comparative Religion', 'General',
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

function PasswordStrength({ password }) {
  if (!password) return null;
  const checks = [
    password.length >= 8,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const labels = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-emerald-500', 'bg-green-500'];
  const textColors = ['text-red-500', 'text-orange-500', 'text-yellow-500', 'text-emerald-500', 'text-green-500'];

  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < score ? colors[score - 1] : 'bg-gray-200 dark:bg-gray-700'
            }`}
          />
        ))}
      </div>
      <p className={`text-xs mt-1 font-medium ${textColors[score - 1] || 'text-gray-400'}`}>
        {labels[score - 1]}
      </p>
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const { register, isAuthenticated } = useAuth();
  const [accountType, setAccountType] = useState('user');
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    specialization: '', qualifications: '', bio: '',
  });
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    else if (form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 8) errs.password = 'Password must be at least 8 characters';
    if (!form.confirmPassword) errs.confirmPassword = 'Please confirm your password';
    else if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (accountType === 'aalim') {
      if (!form.specialization) errs.specialization = 'Specialization is required';
      if (!form.qualifications.trim()) errs.qualifications = 'Qualifications are required';
    }
    if (!agreeTerms) errs.terms = 'You must agree to the terms and conditions';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: accountType,
      };
      if (accountType === 'aalim') {
        payload.specialization = form.specialization;
        payload.qualifications = form.qualifications.trim();
        payload.bio = form.bio.trim();
      }
      await register(payload.name, payload.email, payload.password);
      toast.success('Account created successfully! Please log in.');
      navigate('/login', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Registration failed';
      toast.error(msg);
      setErrors({ form: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-gray-900 items-center justify-center">
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <pattern id="pattern-r" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M25 0L50 25L25 50L0 25Z" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-emerald-300" />
              <circle cx="25" cy="25" r="3" fill="currentColor" className="text-amber-400/30" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#pattern-r)" />
          </svg>
        </div>
        <div className="relative text-center px-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="w-20 h-20 mx-auto mb-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
              <FiBookOpen className="w-10 h-10 text-amber-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-3">Join Our Community</h2>
            <p className="text-emerald-200/70 text-lg max-w-md mx-auto leading-relaxed">
              Create an account to unlock personalized Quran reading, hifz tracking, and scholarly Q&A access.
            </p>
            <div className="mt-10 flex items-center justify-center gap-2">
              <div className="w-8 h-[1px] bg-emerald-500/30" />
              <span className="text-emerald-300/50 text-lg font-arabic">رَبِّ زِدْنِي عِلْمًا</span>
              <div className="w-8 h-[1px] bg-emerald-500/30" />
            </div>
            <p className="text-emerald-300/40 text-sm mt-2 font-arabic">"My Lord, increase me in knowledge"</p>
          </motion.div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md py-8"
        >
          <div className="text-center mb-8">
            <div className="lg:hidden w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center shadow-lg">
              <FiUserPlus className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Create Account</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">Begin your journey of knowledge</p>
          </div>

          {errors.form && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-600 dark:text-red-400"
            >
              {errors.form}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Account Type</label>
              <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
                {['user', 'aalim'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setAccountType(type)}
                    className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all ${
                      accountType === type
                        ? 'bg-white dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                  >
                    {type === 'user' ? 'User' : 'Aalim (Scholar)'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className={`w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-800/80 border-2 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none transition-all ${
                    errors.name ? 'border-red-300 focus:border-red-500' : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30'
                  }`}
                />
              </div>
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className={`w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-800/80 border-2 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none transition-all ${
                    errors.email ? 'border-red-300 focus:border-red-500' : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a password (min 8 chars)"
                  className={`w-full pl-11 pr-11 py-3 bg-white dark:bg-gray-800/80 border-2 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none transition-all ${
                    errors.password ? 'border-red-300 focus:border-red-500' : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                </button>
              </div>
              <PasswordStrength password={form.password} />
              <p className="text-xs text-gray-400 mt-1">At least 8 characters required</p>
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  className={`w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-800/80 border-2 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none transition-all ${
                    errors.confirmPassword ? 'border-red-300 focus:border-red-500' : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30'
                  }`}
                />
              </div>
              {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
            </div>

            <AnimatePresence>
              {accountType === 'aalim' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-5 overflow-hidden"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Specialization</label>
                    <select
                      name="specialization"
                      value={form.specialization}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 bg-white dark:bg-gray-800/80 border-2 rounded-xl text-gray-900 dark:text-gray-100 outline-none transition-all ${
                        errors.specialization ? 'border-red-300 focus:border-red-500' : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30'
                      }`}
                    >
                      <option value="">Select specialization</option>
                      {SPECIALIZATIONS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {errors.specialization && <p className="mt-1 text-xs text-red-500">{errors.specialization}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Qualifications</label>
                    <textarea
                      name="qualifications"
                      value={form.qualifications}
                      onChange={handleChange}
                      placeholder="List your Islamic studies qualifications, degrees, or certifications"
                      rows={3}
                      className={`w-full px-4 py-3 bg-white dark:bg-gray-800/80 border-2 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none transition-all resize-none ${
                        errors.qualifications ? 'border-red-300 focus:border-red-500' : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30'
                      }`}
                    />
                    {errors.qualifications && <p className="mt-1 text-xs text-red-500">{errors.qualifications}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Bio <span className="text-gray-400 font-normal">(optional)</span></label>
                    <textarea
                      name="bio"
                      value={form.bio}
                      onChange={handleChange}
                      placeholder="Tell us about yourself and your teaching background"
                      rows={3}
                      className="w-full px-4 py-3 bg-white dark:bg-gray-800/80 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 outline-none transition-all resize-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-gray-300 dark:border-gray-600 text-emerald-600 focus:ring-emerald-500"
              />
              <label className="text-sm text-gray-600 dark:text-gray-400">
                I agree to the{' '}
                <button type="button" className="font-medium text-emerald-600 dark:text-emerald-400 hover:underline">Terms of Service</button>
                {' '}and{' '}
                <button type="button" className="font-medium text-emerald-600 dark:text-emerald-400 hover:underline">Privacy Policy</button>
              </label>
            </div>
            {errors.terms && <p className="text-xs text-red-500">{errors.terms}</p>}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <FiUserPlus className="w-5 h-5" />
              )}
              <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
            </motion.button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
              Sign In
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
