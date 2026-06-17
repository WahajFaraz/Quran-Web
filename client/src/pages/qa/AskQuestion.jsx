import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSend, FiEye, FiEdit3, FiAlertCircle, FiList, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../../hooks/useAuth';
import { qaService } from '../../services/qaService';
import { QA_CATEGORIES } from '../../utils/constants';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import toast from 'react-hot-toast';

const guidelines = [
  'Be clear and specific in your question',
  'Provide context when necessary',
  'Cite sources if referencing specific scholars',
  'Respectful language is required',
  'No hate speech or offensive content',
  'Stay on topic - Islamic knowledge only',
  'Duplicate questions will be removed',
  'Medical or legal advice should be sought from professionals',
];

export default function AskQuestion() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: '',
    tags: '',
    content: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useMemo(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/qa/ask');
    }
  }, [isAuthenticated, navigate]);

  const categoryOptions = QA_CATEGORIES.map(c => ({
    value: c.slug,
    label: `${c.icon || '📋'} ${c.name}`,
  }));

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    else if (form.title.trim().length < 10) errs.title = 'Title must be at least 10 characters';
    else if (form.title.trim().length > 200) errs.title = 'Title must be less than 200 characters';

    if (!form.category) errs.category = 'Please select a category';

    if (!form.content.trim()) errs.content = 'Content is required';
    else if (form.content.trim().length < 20) errs.content = 'Content must be at least 20 characters';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = {
        title: form.title.trim(),
        category: form.category,
        content: form.content.trim(),
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };

      const result = await qaService.createQuestion(data);
      toast.success('Question submitted successfully!');
      navigate(`/qa/question/${result._id || result.id || result.question?._id || result.question?.id}`);
    } catch (err) {
      toast.error(err.message || 'Failed to submit question');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Ask a Question</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">Get answers from verified Islamic scholars</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <Card>
                <div className="space-y-5">
                  <Input
                    label="Question Title"
                    name="title"
                    placeholder="e.g. What is the ruling on praying in a non-carpeted area?"
                    value={form.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    error={errors.title}
                    required
                    maxLength={200}
                    helperText={`${form.title.length}/200 characters`}
                  />

                  <Select
                    label="Category"
                    placeholder="Select a category"
                    options={categoryOptions}
                    value={form.category}
                    onChange={(v) => updateField('category', v)}
                    error={errors.category}
                    required
                    searchable
                  />

                  <Input
                    label="Tags"
                    name="tags"
                    placeholder="fiqh, prayer, purification (comma separated)"
                    value={form.tags}
                    onChange={(e) => updateField('tags', e.target.value)}
                    helperText="Add keywords to help others find your question"
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Question Details <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={form.content}
                      onChange={(e) => updateField('content', e.target.value)}
                      rows={8}
                      placeholder="Provide detailed context for your question. Include relevant background, what you've researched, and any specific aspects you'd like addressed..."
                      className={`w-full px-4 py-3 bg-white dark:bg-gray-800/80 border-2 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none transition-all resize-none ${
                        errors.content
                          ? 'border-red-300 dark:border-red-700 focus:border-red-500 focus:ring-2 focus:ring-red-500/30'
                          : 'border-gray-200 dark:border-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30'
                      }`}
                      required
                    />
                    {errors.content && (
                      <p className="mt-1.5 text-xs text-red-500">{errors.content}</p>
                    )}
                    <p className="mt-1.5 text-xs text-gray-400 dark:text-gray-500">
                      {form.content.length} characters (min. 20)
                    </p>
                  </div>
                </div>
              </Card>

              <div className="flex items-center gap-3">
                <Button
                  type="submit"
                  icon={FiSend}
                  loading={submitting}
                  disabled={submitting}
                  size="lg"
                >
                  Submit Question
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  icon={showPreview ? FiEdit3 : FiEye}
                  onClick={() => setShowPreview(!showPreview)}
                >
                  {showPreview ? 'Edit' : 'Preview'}
                </Button>
              </div>
            </motion.form>

            {showPreview && form.content && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6"
              >
                <Card>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">
                    {form.title || 'Untitled Question'}
                  </h3>
                  {form.category && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 mb-3">
                      {QA_CATEGORIES.find(c => c.slug === form.category)?.name || form.category}
                    </span>
                  )}
                  <div className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {form.content}
                  </div>
                </Card>
              </motion.div>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <FiAlertCircle className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">Guidelines</h3>
              </div>
              <ul className="space-y-2.5">
                {guidelines.map((g, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <FiCheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    {g}
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <div className="flex items-center gap-2 mb-3">
                <FiList className="w-5 h-5 text-emerald-500" />
                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">Tips</h3>
              </div>
              <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                <p>• Search before asking to avoid duplicates</p>
                <p>• Be specific in your title</p>
                <p>• Include relevant Quranic verses or hadith</p>
                <p>• Mention the school of thought if applicable</p>
                <p>• Check back regularly for answers</p>
              </div>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
