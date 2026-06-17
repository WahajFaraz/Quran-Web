import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiPhone, FiLock, FiCamera, FiCheckCircle, FiAlertTriangle, FiSave, FiTrash2 } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import authService from '../../services/authService';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import toast from 'react-hot-toast';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

function validateForm(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Name is required';
  if (form.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (form.phone && !/^\+?[\d\s\-()]{7,15}$/.test(form.phone)) errors.phone = 'Invalid phone number';
  return errors;
}

function validatePassword(passwords) {
  const errors = {};
  if (passwords.currentPassword || passwords.newPassword || passwords.confirmPassword) {
    if (!passwords.currentPassword) errors.currentPassword = 'Current password is required';
    if (!passwords.newPassword) errors.newPassword = 'New password is required';
    else if (passwords.newPassword.length < 8) errors.newPassword = 'Must be at least 8 characters';
    if (!passwords.confirmPassword) errors.confirmPassword = 'Please confirm new password';
    else if (passwords.newPassword !== passwords.confirmPassword) errors.confirmPassword = 'Passwords do not match';
  }
  return errors;
}

export default function DashboardProfile() {
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    phone: user?.phone || '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      bio: user?.bio || '',
      phone: user?.phone || '',
    });
    setAvatarPreview(user?.avatar || null);
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswords(prev => ({ ...prev, [name]: value }));
    if (passwordErrors[name]) setPasswordErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB');
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    const validation = validateForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSaving(true);
    try {
      const updateData = { name: form.name.trim(), bio: form.bio.trim(), phone: form.phone.trim() };
      if (avatarFile) {
        const formData = new FormData();
        formData.append('avatar', avatarFile);
        formData.append('name', updateData.name);
        formData.append('bio', updateData.bio);
        formData.append('phone', updateData.phone);
        await updateProfile(formData);
      } else {
        await updateProfile(updateData);
      }
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async () => {
    const validation = validatePassword(passwords);
    setPasswordErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setChangingPassword(true);
    try {
      await authService.updatePassword(passwords.currentPassword, passwords.newPassword);
      toast.success('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      toast.error('Account deletion is not available in demo mode');
    } catch (error) {
      toast.error(error.message || 'Failed to delete account');
    }
    setShowDeleteConfirm(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-3xl mx-auto">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Profile Settings</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your personal information and account settings</p>
          </div>

          {/* Avatar Section */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center text-white text-3xl font-bold overflow-hidden ring-4 ring-emerald-100 dark:ring-emerald-900/50">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span>{user?.name?.charAt(0) || 'U'}</span>
                  )}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center shadow-lg transition-colors"
                  aria-label="Change avatar"
                >
                  <FiCamera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarSelect}
                />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{user?.name || 'User'}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{user?.role || 'user'}</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline mt-1"
                >
                  Change photo
                </button>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-6">Personal Information</h2>
            <div className="space-y-5">
              <Input
                label="Full Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                error={errors.name}
                icon={FiUser}
                required
                placeholder="Enter your name"
              />
              <div className="relative">
                <Input
                  label="Email Address"
                  name="email"
                  value={form.email}
                  disabled
                  icon={FiMail}
                  helperText="Email cannot be changed"
                />
                <div className="absolute right-11 top-9">
                  <FiCheckCircle className="w-4 h-4 text-emerald-500" title="Verified" />
                </div>
              </div>
              <Textarea
                label="Bio"
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Tell us about yourself..."
                rows={3}
                maxLength={500}
              />
              <Input
                label="Phone Number"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                error={errors.phone}
                icon={FiPhone}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div className="mt-6 flex justify-end">
              <Button
                variant="primary"
                icon={FiSave}
                loading={saving}
                onClick={handleSave}
              >
                Save Changes
              </Button>
            </div>
          </div>

          {/* Password Change */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-6">Change Password</h2>
            <div className="space-y-5">
              <Input
                label="Current Password"
                name="currentPassword"
                type="password"
                value={passwords.currentPassword}
                onChange={handlePasswordChange}
                error={passwordErrors.currentPassword}
                icon={FiLock}
                placeholder="Enter current password"
              />
              <Input
                label="New Password"
                name="newPassword"
                type="password"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                error={passwordErrors.newPassword}
                icon={FiLock}
                placeholder="Enter new password (min 8 characters)"
              />
              <Input
                label="Confirm New Password"
                name="confirmPassword"
                type="password"
                value={passwords.confirmPassword}
                onChange={handlePasswordChange}
                error={passwordErrors.confirmPassword}
                icon={FiLock}
                placeholder="Confirm new password"
              />
            </div>
            <div className="mt-6 flex justify-end">
              <Button
                variant="secondary"
                icon={FiLock}
                loading={changingPassword}
                onClick={handlePasswordSave}
              >
                Change Password
              </Button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-red-200 dark:border-red-900/50 shadow-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <FiAlertTriangle className="w-5 h-5 text-red-500" />
              <h2 className="text-lg font-bold text-red-600 dark:text-red-400">Danger Zone</h2>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Once you delete your account, there is no going back. Please be certain.
            </p>
            {!showDeleteConfirm ? (
              <Button
                variant="danger"
                icon={FiTrash2}
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete Account
              </Button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <p className="text-sm font-medium text-red-600 dark:text-red-400">
                  Are you absolutely sure? This action cannot be undone.
                </p>
                <div className="flex items-center gap-3">
                  <Button variant="danger" onClick={handleDeleteAccount}>
                    Yes, Delete My Account
                  </Button>
                  <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>
                    Cancel
                  </Button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
