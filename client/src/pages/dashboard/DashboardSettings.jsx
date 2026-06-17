import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiSun, FiMoon, FiMonitor, FiBook, FiVolume2, FiBell, FiEye, FiShield, FiSave, FiSliders, FiGlobe, FiType } from 'react-icons/fi';
import { useTheme } from '../../hooks/useTheme';
import { QARI_LIST, LINE_FORMATS } from '../../utils/constants';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import toast from 'react-hot-toast';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const SETTINGS_KEY = 'nur-al-quran-settings';

function loadSettings() {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

const qariOptions = QARI_LIST.map((q) => ({ value: q.id, label: q.name }));

const lineFormatOptions = Object.entries(LINE_FORMATS).map(([key, val]) => ({
  value: Number(key),
  label: val.name,
}));

const translationOptions = [
  { value: 'en.asad', label: 'English - Muhammad Asad' },
  { value: 'en.pickthall', label: 'English - Pickthall' },
  { value: 'en.yusufali', label: 'English - Yusuf Ali' },
  { value: 'en.sahih', label: 'English - Sahih International' },
  { value: 'ur.jalandhry', label: 'Urdu - Jalandhry' },
  { value: 'id.indonesian', label: 'Indonesian - Ministry of Religious Affairs' },
  { value: 'ms.basmeih', label: 'Malay - Basmeih' },
  { value: 'tr.ates', label: 'Turkish - Ates' },
];

function SectionCard({ title, description, icon: Icon, children, onSave, saving = false }) {
  return (
    <motion.div variants={fadeUp} className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg rounded-2xl border border-white/20 dark:border-gray-700/30 shadow-lg p-6">
      <div className="flex items-start gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-md shrink-0">
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">{title}</h2>
          {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>}
        </div>
      </div>
      {children}
      {onSave && (
        <div className="mt-6 flex justify-end border-t border-gray-100 dark:border-gray-800 pt-4">
          <Button variant="secondary" size="sm" icon={FiSave} loading={saving} onClick={onSave}>
            Save Changes
          </Button>
        </div>
      )}
    </motion.div>
  );
}

function ToggleSwitch({ label, description, enabled, onChange }) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex-1 pr-4">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{label}</p>
        {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!enabled)}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
          enabled ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-700'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
            enabled ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export default function DashboardSettings() {
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState(loadSettings);
  const [saving, setSaving] = useState({});

  const updateSetting = useCallback((key, value) => {
    setSettings(prev => {
      const next = { ...prev, [key]: value };
      saveSettings(next);
      return next;
    });
  }, []);

  const themeOptions = [
    { id: 'light', label: 'Light', icon: FiSun },
    { id: 'dark', label: 'Dark', icon: FiMoon },
    { id: 'system', label: 'System', icon: FiMonitor },
  ];

  const handleThemeChange = (newTheme) => {
    if (newTheme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', isDark);
    } else {
      document.documentElement.classList.toggle('dark', newTheme === 'dark');
    }
    localStorage.setItem('nur-al-quran-theme', newTheme);
    updateSetting('theme', newTheme);
  };

  const handleSave = (section) => {
    setSaving(prev => ({ ...prev, [section]: true }));
    saveSettings(settings);
    setTimeout(() => {
      setSaving(prev => ({ ...prev, [section]: false }));
      toast.success(`${section} settings saved`);
    }, 400);
  };

  useEffect(() => {
    const saved = loadSettings();
    setSettings(saved);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-3xl mx-auto">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Customize your app experience</p>
          </div>

          <SectionCard
            title="Appearance"
            description="Choose your preferred theme"
            icon={FiSun}
            onSave={() => handleSave('Appearance')}
            saving={saving['Appearance']}
          >
            <div className="flex gap-3">
              {themeOptions.map((opt) => {
                const isActive = (settings.theme || theme) === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleThemeChange(opt.id)}
                    className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300'
                        : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <opt.icon className="w-6 h-6" />
                    <span className="text-xs font-medium">{opt.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <FiEye className="w-4 h-4" />
                <span>Preview: </span>
                <div className={`w-4 h-4 rounded-full ${theme === 'dark' ? 'bg-gray-900 border border-gray-600' : 'bg-white border border-gray-300'}`} />
                <span className="text-gray-900 dark:text-gray-100 font-medium">{theme === 'dark' ? 'Dark' : 'Light'}</span>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Quran Preferences"
            description="Customize your reading experience"
            icon={FiBook}
            onSave={() => handleSave('Quran')}
            saving={saving['Quran']}
          >
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Default Line Format</label>
                <Select
                  options={lineFormatOptions}
                  value={settings.lineFormat || 15}
                  onChange={(val) => updateSetting('lineFormat', val)}
                  placeholder="Select format"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Translation Language</label>
                <Select
                  options={translationOptions}
                  value={settings.translation || 'en.sahih'}
                  onChange={(val) => updateSetting('translation', val)}
                  searchable
                  placeholder="Select translation"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Font Size: {settings.fontSize || 16}px
                </label>
                <div className="flex items-center gap-3">
                  <FiType className="w-4 h-4 text-gray-400" />
                  <input
                    type="range"
                    min="12"
                    max="32"
                    value={settings.fontSize || 16}
                    onChange={(e) => updateSetting('fontSize', Number(e.target.value))}
                    className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
                  />
                  <FiType className="w-5 h-5 text-gray-400" />
                </div>
              </div>
              <ToggleSwitch
                label="Show Translation"
                description="Display translation below Arabic text"
                enabled={settings.showTranslation !== false}
                onChange={(val) => updateSetting('showTranslation', val)}
              />
            </div>
          </SectionCard>

          <SectionCard
            title="Audio Preferences"
            description="Configure audio recitation settings"
            icon={FiVolume2}
            onSave={() => handleSave('Audio')}
            saving={saving['Audio']}
          >
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Default Qari</label>
                <Select
                  options={qariOptions}
                  value={settings.defaultQari || QARI_LIST[0]?.id}
                  onChange={(val) => updateSetting('defaultQari', val)}
                  searchable
                  placeholder="Select Qari"
                />
              </div>
              <ToggleSwitch
                label="Auto-play Audio"
                description="Automatically play audio when opening a surah"
                enabled={settings.autoPlay || false}
                onChange={(val) => updateSetting('autoPlay', val)}
              />
            </div>
          </SectionCard>

          <SectionCard
            title="Notifications"
            description="Manage your notification preferences"
            icon={FiBell}
            onSave={() => handleSave('Notifications')}
            saving={saving['Notifications']}
          >
            <div className="space-y-1">
              <ToggleSwitch
                label="Prayer Reminders"
                description="Get notified for prayer times"
                enabled={settings.prayerReminders || false}
                onChange={(val) => updateSetting('prayerReminders', val)}
              />
              <ToggleSwitch
                label="Revision Reminders"
                description="Daily reminders for hifz revision"
                enabled={settings.revisionReminders || false}
                onChange={(val) => updateSetting('revisionReminders', val)}
              />
              <ToggleSwitch
                label="Daily Ayah"
                description="Receive a daily ayah notification"
                enabled={settings.dailyAyah || false}
                onChange={(val) => updateSetting('dailyAyah', val)}
              />
            </div>
          </SectionCard>

          <SectionCard
            title="Privacy"
            description="Control your privacy settings"
            icon={FiShield}
            onSave={() => handleSave('Privacy')}
            saving={saving['Privacy']}
          >
            <div className="space-y-1">
              <ToggleSwitch
                label="Public Activity"
                description="Show your reading activity to other users"
                enabled={settings.publicActivity || false}
                onChange={(val) => updateSetting('publicActivity', val)}
              />
            </div>
          </SectionCard>
        </motion.div>
      </div>
    </div>
  );
}
