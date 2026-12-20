import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Loader2,
  MessageSquareCode,
  Play,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import EmptyState from '../components/dashboard/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import { getResumes } from '../services/resumeService.js';
import {
  createInterview,
  deleteInterview,
  getInterviews,
} from '../services/interviewService.js';

const DIFFICULTIES = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

const QUESTION_COUNTS = [3, 4, 5, 6, 7, 8, 9, 10];

function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getDifficultyBadgeClass(difficulty) {
  if (difficulty === 'easy') {
    return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
  }
  if (difficulty === 'hard') {
    return 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300';
  }
  return 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300';
}

function getScoreBadgeClass(score) {
  if (score < 50) {
    return 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300';
  }
  if (score < 75) {
    return 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300';
  }
  return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
}

export default function Interviews() {
  usePageTitle('Mock Interviews');
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [resumes, setResumes] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  const [resumeId, setResumeId] = useState('');
  const [targetRole, setTargetRole] = useState(user?.target_role || '');
  const [difficulty, setDifficulty] = useState('medium');
  const [questionCount, setQuestionCount] = useState(5);

  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const [interviewToDelete, setInterviewToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user?.target_role && !targetRole) {
      setTargetRole(user.target_role);
    }
  }, [user?.target_role, targetRole]);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [resumesData, interviewsData] = await Promise.all([
          getResumes().catch(() => ({ resumes: [] })),
          getInterviews(),
        ]);
        if (isMounted) {
          setResumes(resumesData.resumes || []);
          setInterviews(interviewsData.interviews || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.error || 'Failed to load your mock interviews.'
          );
        }
      } finally {
        if (isMounted) {
          setLoadingList(false);
        }
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) {
        setInterviewToDelete(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleting]);

  const handleStart = async (event) => {
    event.preventDefault();
    setError('');

    const cleanRole = targetRole.trim();
    if (!cleanRole) {
      setError('Please enter a target role before starting.');
      return;
    }

    setStarting(true);
    try {
      const data = await createInterview({
        resume_id: resumeId ? Number(resumeId) : undefined,
        target_role: cleanRole,
        difficulty,
        question_count: Number(questionCount),
      });
      navigate(`/interviews/${data.interview.id}`);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Failed to generate interview questions. Please try again.'
      );
    } finally {
      setStarting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!interviewToDelete) return;
    setError('');
    setDeleting(true);
    try {
      await deleteInterview(interviewToDelete.id);
      setInterviews((prev) =>
        prev.filter((item) => item.id !== interviewToDelete.id)
      );
      showToast('Interview deleted');
      setInterviewToDelete(null);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        'Failed to delete interview. Please try again.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <section>
        <h2 className="text-3xl font-bold tracking-tight text-ink-heading dark:text-slate-100">
          AI Mock Interviews
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400 sm:text-base">
          Practice tailored technical, project, and behavioral questions and get
          structured feedback on every answer.
        </p>
      </section>

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <span className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Dismiss error"
            className="text-red-500 hover:text-red-700 dark:hover:text-red-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Setup card */}
      <section className="card p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-gradient text-white shadow-soft">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
              Start a New Mock Interview
            </h3>
            <p className="text-xs text-ink-muted dark:text-slate-400">
              Pick a resume for personalized project questions, or practice
              without one.
            </p>
          </div>
        </div>

        <form onSubmit={handleStart} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="target_role"
                className="block text-sm font-medium text-ink-heading dark:text-slate-200"
              >
                Target Role
              </label>
              <input
                id="target_role"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Full-Stack Developer"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink-heading placeholder:text-ink-muted/70 focus:border-badge-text focus:outline-none focus:ring-2 focus:ring-badge-text/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-primary-cyan dark:focus:ring-primary-cyan/20"
              />
            </div>

            <div>
              <label
                htmlFor="resume_id"
                className="block text-sm font-medium text-ink-heading dark:text-slate-200"
              >
                Resume (optional)
              </label>
              <select
                id="resume_id"
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink-heading focus:border-badge-text focus:outline-none focus:ring-2 focus:ring-badge-text/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-primary-cyan dark:focus:ring-primary-cyan/20"
              >
                <option value="">No resume (role &amp; skills only)</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.file_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <span className="block text-sm font-medium text-ink-heading dark:text-slate-200">
                Difficulty
              </span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {DIFFICULTIES.map(({ value, label }) => {
                  const active = difficulty === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setDifficulty(value)}
                      className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                        active
                          ? 'bg-primary-gradient text-white shadow-soft'
                          : 'border border-slate-200/60 bg-white text-ink-body hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="question_count"
                className="block text-sm font-medium text-ink-heading dark:text-slate-200"
              >
                Number of Questions
              </label>
              <select
                id="question_count"
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink-heading focus:border-badge-text focus:outline-none focus:ring-2 focus:ring-badge-text/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-primary-cyan dark:focus:ring-primary-cyan/20"
              >
                {QUESTION_COUNTS.map((count) => (
                  <option key={count} value={count}>
                    {count} questions
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={starting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-gradient px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {starting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating questions...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Start Interview
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Interview history */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Interview History
          </h3>
          <span className="text-sm text-ink-muted dark:text-slate-400">
            {interviews.length}{' '}
            {interviews.length === 1 ? 'session' : 'sessions'}
          </span>
        </div>

        {loadingList ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2].map((item) => (
              <div key={item} className="card animate-pulse space-y-3 p-6">
                <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="flex gap-2 pt-2">
                  <div className="h-9 w-28 rounded-xl bg-slate-200 dark:bg-slate-700" />
                  <div className="h-9 w-20 rounded-xl bg-slate-200 dark:bg-slate-700" />
                </div>
              </div>
            ))}
          </div>
        ) : interviews.length === 0 ? (
          <div className="card p-6">
            <EmptyState
              icon={MessageSquareCode}
              title="No mock interviews yet"
              description="Configure your role, difficulty, and question count above to start your first AI mock interview."
            />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {interviews.map((item) => {
              const isCompleted = item.status === 'completed';
              const targetPath = isCompleted
                ? `/interviews/${item.id}/report`
                : `/interviews/${item.id}`;

              return (
                <article
                  key={item.id}
                  className="card flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="truncate text-base font-semibold text-ink-heading dark:text-slate-100">
                        {item.target_role}
                      </h4>
                      {isCompleted && item.overall_score != null ? (
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${getScoreBadgeClass(
                            item.overall_score
                          )}`}
                        >
                          {item.overall_score}/100
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full bg-badge-bg px-2.5 py-0.5 text-xs font-semibold text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                          In progress
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-muted dark:text-slate-400">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-medium capitalize ${getDifficultyBadgeClass(
                          item.difficulty
                        )}`}
                      >
                        {item.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(item.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-200/60 pt-4 dark:border-slate-700/60">
                    <Link
                      to={targetPath}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary-gradient px-3.5 py-2 text-xs font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
                    >
                      {isCompleted ? 'View Report' : 'Continue'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => setInterviewToDelete(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/50 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Delete confirmation modal */}
      {interviewToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-interview-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            aria-hidden="true"
            onClick={() => !deleting && setInterviewToDelete(null)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
          />

          <div className="card relative z-10 w-full max-w-md p-6">
            <h3
              id="delete-interview-title"
              className="text-lg font-semibold text-ink-heading dark:text-slate-100"
            >
              Delete interview?
            </h3>
            <p className="mt-2 text-sm text-ink-muted dark:text-slate-400">
              Are you sure you want to delete your{' '}
              <span className="font-medium text-ink-heading dark:text-slate-100">
                {interviewToDelete.target_role}
              </span>{' '}
              mock interview? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setInterviewToDelete(null)}
                className="rounded-xl border border-slate-200/60 bg-white px-4 py-2 text-sm font-medium text-ink-body transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
