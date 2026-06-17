import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiBook, FiAward, FiUpload, FiSave, FiCheckCircle, FiShield, FiAlertCircle, FiCamera, FiFileText } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Select from '../../components/common/Select';
import toast from 'react-hot-toast';

const SPECIALIZATIONS = [
  { value: 'Aqeedah', label: 'Aqeedah' },
  { value: 'Fiqh', label: 'Fiqh' },
  { value: 'Tafseer', label: 'Tafseer' },
  { value: 'Hadith', label: 'Hadith' },
  { value: 'Tajweed', label: 'Tajweed' },
  { value: 'Islamic History', label: 'Islamic History' },
  { value: 'Arabic Language', label: 'Arabic Language' },
  { value: 'Comparative Religion', label: 'Comparative Religion' },
  { value: 'General', label: 'General' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AalimProfile() {
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef(null);
  const certInputRef = useRef(null);

  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    specialization: user?.specialization || '',
    qualifications: user?.qualifications || '',
  });
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [certFile, setCertFile] = useState(null);
  const [certName, setCertName] = useState(user?.certificate ? 'certificate.pdf' : '');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const isVerified = user?.isVerified || false;
  const verificationStatus = user?.verificationStatus || 'unverified';

  useEffect(() => {
    setForm({
      name: user?.name || '',
      bio: user?.bio || '',
      specialization: user?.specialization || '',
      qualifications: user?.qualifications || '',
    });
    setAvatarPreview(user?.avatar || null);
  }, [user]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.specialization) errs.specialization = 'Specialization is required';
    if (!form.qualifications.trim()) errs.qualifications = 'Qualifications are required';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return; }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleCertSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('File must be under 10MB'); return; }
    setCertFile(file);
    setCertName(file.name);
  };

  const handleSave = async () => {
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name.trim());
      formData.append('bio', form.bio.trim());
      formData.append('specialization', form.specialization);
      formData.append('qualifications', form.qualifications.trim());
      if (avatarFile) formData.append('avatar', avatarFile);
      if (certFile) formData.append('certificate', certFile);
      await updateProfile(formData);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-3xl mx-auto">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Aalim Profile</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your scholar profile and credentials</p>
          </div>

          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center text-white text-3xl font-bold overflow-hidden ring-4 ring-emerald-100 dark:ring-emerald-900/50">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span>{user?.name?.charAt(0) || 'A'}</span>
                  )}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-amber-500 hover:bg-amber-600 text-white flex items-center justify-center shadow-lg transition-colors"
                >
                  <FiCamera className="w-4 h-4" />
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarSelect} />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{user?.name || 'Scholar'}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{user?.role || 'aalim'}</p>
                <div className="mt-2 flex items-center gap-2 justify-center sm:justify-start">
                  {isVerified ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      <FiCheckCircle className="w-3.5 h-3.5" />
                      Verified Scholar
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                      <FiAlertCircle className="w-3.5 h-3.5" />
                      {verificationStatus === 'pending' ? 'Verification Pending' : 'Not Verified'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-6">
            <div className="flex items-center gap-2 mb-6">
              <FiShield className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">Verification Status</h2>
            </div>
            {isVerified ? (
              <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                <FiCheckCircle className="w-6 h-6 text-emerald-500 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Verified Scholar</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">Your credentials have been verified. You can now answer questions.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
                  <FiAlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">Verification Required</p>
                    <p className="text-xs text-amber-600 dark:text-amber-400">Upload your Islamic studies certificate to get verified as a scholar.</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Upload Certificate</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => certInputRef.current?.click()}
                      className="flex items-center gap-2 px-4 py-3 bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:border-emerald-500 hover:text-emerald-600 transition-all"
                    >
                      <FiUpload className="w-4 h-4" />
                      {certName || 'Choose file...'}
                    </button>
                    <input ref={certInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleCertSelect} />
                    {certName && (
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <FiFileText className="w-3.5 h-3.5" />
                        {certName}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Accepted: PDF, JPG, PNG (max 10MB)</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-6">
            <div className="flex items-center gap-2 mb-6">
              <FiAward className="w-5 h-5 text-emerald-500" />
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">Scholar Information</h2>
            </div>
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
              <Select
                label="Specialization"
                options={SPECIALIZATIONS}
                value={form.specialization}
                onChange={(val) => { setForm(prev => ({ ...prev, specialization: val })); setErrors(prev => ({ ...prev, specialization: '' })); }}
                error={errors.specialization}
                placeholder="Select your specialization"
              />
              <Textarea
                label="Qualifications"
                name="qualifications"
                value={form.qualifications}
                onChange={handleChange}
                error={errors.qualifications}
                required
                placeholder="List your academic qualifications, degrees, and certifications in Islamic studies"
                rows={3}
              />
              <Textarea
                label="Bio"
                name="bio"
                value={form.bio}
                onChange={handleChange}
                placeholder="Tell the community about yourself, your teaching background, and areas of expertise"
                rows={4}
                maxLength={500}
              />
            </div>
            <div className="mt-6 flex justify-end border-t border-gray-100 dark:border-gray-800 pt-4">
              <Button variant="primary" icon={FiSave} loading={saving} onClick={handleSave}>
                Save Profile
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
