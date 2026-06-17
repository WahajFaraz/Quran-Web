import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiTrash2, FiSave, FiX } from 'react-icons/fi';
import { useAddHifzRecord } from '../../hooks/useHifz';
import { SURAH_NAMES } from '../../utils/constants';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Select from '../../components/common/Select';

const recordTypes = [
  { value: 'new', label: 'New Memorization 📖' },
  { value: 'revision', label: 'Revision 🔄' },
  { value: 'test', label: 'Test 📝' },
];

export default function HifzAddRecord() {
  const navigate = useNavigate();
  const addRecord = useAddHifzRecord();

  const [form, setForm] = useState({
    surah: '',
    fromAyah: '',
    toAyah: '',
    date: new Date().toISOString().slice(0, 10),
    type: 'new',
    score: 5,
    notes: '',
    mistakes: [],
  });
  const [errors, setErrors] = useState({});
  const [newMistake, setNewMistake] = useState('');

  const surahOptions = SURAH_NAMES.map((name, idx) => ({
    value: idx + 1,
    label: `${idx + 1}. ${name}`,
  }));

  const validate = () => {
    const errs = {};
    if (!form.surah) errs.surah = 'Please select a surah';
    if (!form.fromAyah || parseInt(form.fromAyah) < 1) errs.fromAyah = 'Valid starting ayah required';
    if (!form.toAyah || parseInt(form.toAyah) < 1) errs.toAyah = 'Valid ending ayah required';
    if (form.fromAyah && form.toAyah && parseInt(form.fromAyah) > parseInt(form.toAyah)) {
      errs.toAyah = 'Ending ayah must be greater than or equal to starting ayah';
    }
    if (!form.date) errs.date = 'Date is required';
    if (form.type === 'test' && (!form.score || form.score < 1 || form.score > 10)) {
      errs.score = 'Score must be between 1 and 10';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const addMistake = () => {
    const m = newMistake.trim();
    if (m && !form.mistakes.includes(m)) {
      setForm(prev => ({ ...prev, mistakes: [...prev.mistakes, m] }));
      setNewMistake('');
    }
  };

  const removeMistake = (idx) => {
    setForm(prev => ({
      ...prev,
      mistakes: prev.mistakes.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const data = {
      surah: parseInt(form.surah),
      surahName: SURAH_NAMES[parseInt(form.surah) - 1],
      fromAyah: parseInt(form.fromAyah),
      toAyah: parseInt(form.toAyah),
      date: form.date,
      type: form.type,
      notes: form.notes,
      mistakes: form.mistakes,
    };

    if (form.type === 'test') {
      data.score = parseInt(form.score);
    }

    addRecord.mutate(data, {
      onSuccess: () => {
        setForm({
          surah: '',
          fromAyah: '',
          toAyah: '',
          date: new Date().toISOString().slice(0, 10),
          type: 'new',
          score: 5,
          notes: '',
          mistakes: [],
        });
        setErrors({});
        navigate('/hifz');
      },
    });
  };

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">Add Memorization Record</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Log your hifz progress</p>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <Card>
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Surah"
                placeholder="Select surah"
                options={surahOptions}
                value={form.surah}
                onChange={(v) => updateField('surah', v)}
                error={errors.surah}
                searchable
                required
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-800/80 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 outline-none transition-all"
                  required
                />
                {errors.date && <p className="mt-1.5 text-xs text-red-500">{errors.date}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="From Ayah"
                name="fromAyah"
                type="number"
                placeholder="e.g. 1"
                value={form.fromAyah}
                onChange={(e) => updateField('fromAyah', e.target.value)}
                error={errors.fromAyah}
                required
                min={1}
              />
              <Input
                label="To Ayah"
                name="toAyah"
                type="number"
                placeholder="e.g. 10"
                value={form.toAyah}
                onChange={(e) => updateField('toAyah', e.target.value)}
                error={errors.toAyah}
                required
                min={1}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {recordTypes.map(rt => (
                  <motion.button
                    key={rt.value}
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => updateField('type', rt.value)}
                    className={`px-4 py-3 rounded-xl text-sm font-medium border-2 transition-all ${
                      form.type === rt.value
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    {rt.label}
                  </motion.button>
                ))}
              </div>
            </div>

            <AnimatePresence>
              {form.type === 'test' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Score (1-10) <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={form.score}
                      onChange={(e) => updateField('score', e.target.value)}
                      className="flex-1 accent-emerald-500"
                      aria-label="Score slider"
                    />
                    <span className="text-xl font-bold text-gray-900 dark:text-gray-100 min-w-[2rem] text-center">
                      {form.score}
                    </span>
                    <span className="text-lg">
                      {form.score <= 3 ? '😢' : form.score <= 5 ? '😐' : form.score <= 7 ? '🙂' : form.score <= 9 ? '😊' : '🌟'}
                    </span>
                  </div>
                  {errors.score && <p className="mt-1.5 text-xs text-red-500">{errors.score}</p>}
                </motion.div>
              )}
            </AnimatePresence>

            <Textarea
              label="Notes"
              name="notes"
              placeholder="Any notes about this session..."
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              rows={3}
              maxLength={500}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Mistakes Tracker
              </label>
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="text"
                  value={newMistake}
                  onChange={(e) => setNewMistake(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMistake())}
                  placeholder="Add a mistake..."
                  className="flex-1 px-4 py-2.5 bg-white dark:bg-gray-800/80 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 outline-none transition-all"
                />
                <Button type="button" size="sm" icon={FiPlus} onClick={addMistake} disabled={!newMistake.trim()}>Add</Button>
              </div>
              {form.mistakes.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.mistakes.map((m, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm rounded-lg border border-red-200 dark:border-red-700/50"
                    >
                      {m}
                      <button
                        type="button"
                        onClick={() => removeMistake(idx)}
                        className="hover:text-red-800 dark:hover:text-red-200 transition-colors"
                        aria-label="Remove mistake"
                      >
                        <FiX className="w-3.5 h-3.5" />
                      </button>
                    </motion.span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>

        <div className="flex items-center gap-3">
          <Button
            type="submit"
            icon={FiSave}
            loading={addRecord.isPending}
            disabled={addRecord.isPending}
            size="lg"
          >
            Save Record
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={() => navigate('/hifz')}
          >
            Cancel
          </Button>
        </div>
      </motion.form>
    </div>
  );
}
