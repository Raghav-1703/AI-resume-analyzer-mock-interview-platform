import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  getInterview,
  submitInterview,
} from '../services/interviewService.js';
import usePageTitle from '../hooks/usePageTitle.js';

function getCategoryBadgeClass(category) {
  if (category === 'behavioral') {
    return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
  }
  if (category === 'project') {
    return 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300';
  }
  return 'bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan';
}

export default function InterviewSession() {
  usePageTitle('Interview Session');
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadInterview() {
      try {
        const data = await getInterview(id);
        if (!isMounted) return;

        if (data.interview?.status === 'completed') {
          navigate(`/interviews/${id}/report`, { replace: true });
          return;
        }

        const qs = data.questions || [];
        const initialAnswers = {};
        for (const q of qs) {
          initialAnswers[q.id] = q.answer || '';
        }

        setInterview(data.interview);
        setQuestions(qs);
        setAnswers(initialAnswers);
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.error || 'Could not load this interview session.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadInterview();
    return () => {
      isMounted = false;
    };
  }, [id, navigate]);

  const handleConfirmSubmit = async () => {
    setShowConfirmModal(false);
    setError('');
    setSubmitting(true);

    try {
      const payload = questions.map((q) => ({
        question_id: q.id,
        answer: answers[q.id] || '',
      }));
      await submitInterview(id, payload);
      navigate(`/interviews/${id}/report`, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Failed to evaluate your answers. Your answers are safe—please try submitting again.'
      );
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-badge-text dark:text-primary-cyan" />
        <p className="mt-3 text-sm text-ink-muted dark:text-slate-400">
          Loading interview session...
        </p>
      </main>
    );
  }

  if (submitting) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="card mx-auto flex max-w-lg flex-col items-center p-10 text-center">
          <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-gradient text-white shadow-soft">
            <Sparkles className="h-8 w-8 animate-pulse" />
            <span className="absolute -inset-2 -z-10 animate-ping rounded-2xl bg-primary-blue/20" />
          </div>
          <h2 className="text-xl font-bold text-ink-heading dark:text-slate-100">
            Evaluating your answers...
          </h2>
          <p className="mt-2 text-sm text-ink-muted dark:text-slate-400">
            Grading all responses together for accuracy, depth, clarity, and
            structure. This usually takes 10–20 seconds.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs font-medium text-badge-text dark:text-primary-cyan">
            <Loader2 className="h-4 w-4 animate-spin" />
            Building your personalized report
          </div>
        </div>
      </main>
    );
  }

  if (error && !interview) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <AlertCircle className="mx-auto mb-3 h-8 w-8 text-red-500" />
          <p className="text-sm text-ink-muted dark:text-slate-400">{error}</p>
          <Link
            to="/interviews"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Interviews
          </Link>
        </div>
      </main>
    );
  }

  const total = questions.length;
  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] || '' : '';
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === total - 1;
  const progressPct = total > 0 ? ((currentIndex + 1) / total) * 100 : 0;
  const answeredCount = questions.filter(
    (q) => (answers[q.id] || '').trim().length > 0
  ).length;

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      {/* Top navigation & context */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/interviews"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-badge-text hover:underline dark:text-primary-cyan"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Interviews
        </Link>

        <div className="flex items-center gap-2 text-xs text-ink-muted dark:text-slate-400">
          <span className="font-medium text-ink-heading dark:text-slate-200">
            {interview?.target_role}
          </span>
          <span>•</span>
          <span className="capitalize">{interview?.difficulty}</span>
        </div>
      </div>

      {/* Inline error alert */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Progress bar */}
      <div className="card p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-ink-heading dark:text-slate-100">
            Question {currentIndex + 1} of {total}
          </span>
          <span className="text-xs text-ink-muted dark:text-slate-400">
            {answeredCount}/{total} answered
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full rounded-full bg-primary-gradient transition-all duration-300"
          />
        </div>
      </div>

      {/* Active question card */}
      {currentQuestion && (
        <section className="card space-y-5 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getCategoryBadgeClass(
                currentQuestion.category
              )}`}
            >
              {currentQuestion.category}
            </span>
          </div>

          <h2 className="text-lg font-semibold leading-relaxed text-ink-heading dark:text-slate-100 sm:text-xl">
            {currentQuestion.question}
          </h2>

          <div>
            <label
              htmlFor="interview-answer"
              className="mb-2 block text-xs font-medium uppercase tracking-wide text-ink-muted dark:text-slate-400"
            >
              Your Answer
            </label>
            <textarea
              id="interview-answer"
              rows={8}
              value={currentAnswer}
              onChange={(e) =>
                setAnswers((prev) => ({
                  ...prev,
                  [currentQuestion.id]: e.target.value,
                }))
              }
              placeholder="Write your response clearly. For behavioral questions, try the STAR method (Situation, Task, Action, Result)."
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-ink-heading placeholder:text-ink-muted/70 focus:border-badge-text focus:outline-none focus:ring-2 focus:ring-badge-text/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-primary-cyan dark:focus:ring-primary-cyan/20"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-ink-muted dark:text-slate-400">
              <span>Answers are kept in memory until you submit.</span>
              <span>{currentAnswer.length} characters</span>
            </div>
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between gap-3 border-t border-slate-200/60 pt-5 dark:border-slate-700/60">
            <button
              type="button"
              disabled={isFirst}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/60 bg-white px-4 py-2.5 text-sm font-medium text-ink-body transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
              >
                <Send className="h-4 w-4" />
                Submit Interview
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) => Math.min(total - 1, prev + 1))
                }
                className="inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* Submit confirmation modal */}
      {showConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-interview-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            aria-hidden="true"
            onClick={() => setShowConfirmModal(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
          />

          <div className="card relative z-10 w-full max-w-md p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3
              id="submit-interview-title"
              className="text-lg font-semibold text-ink-heading dark:text-slate-100"
            >
              Submit mock interview?
            </h3>
            <p className="mt-2 text-sm text-ink-muted dark:text-slate-400">
              You&apos;ve answered{' '}
              <span className="font-semibold text-ink-heading dark:text-slate-100">
                {answeredCount} of {total}
              </span>{' '}
              questions. Once submitted, your answers will be graded together
              and you won&apos;t be able to edit them.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border border-slate-200/60 bg-white px-4 py-2 text-sm font-medium text-ink-body transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
              >
                <Send className="h-4 w-4" />
                Submit &amp; Grade
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
