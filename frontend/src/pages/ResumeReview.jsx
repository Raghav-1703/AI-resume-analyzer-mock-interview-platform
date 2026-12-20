import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import { generateReview, getReview } from '../services/reviewService.js';
import usePageTitle from '../hooks/usePageTitle.js';

function getScoreMeta(score) {
  if (score < 50) {
    return {
      color: '#EF4444',
      textClass: 'text-red-600 dark:text-red-400',
      badgeClass:
        'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300',
      label: 'Needs Work',
    };
  }
  if (score < 75) {
    return {
      color: '#F59E0B',
      textClass: 'text-amber-600 dark:text-amber-400',
      badgeClass:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
      label: 'Good Progress',
    };
  }
  return {
    color: '#00BC7D',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    badgeClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    label: 'Strong Resume',
  };
}

function ScoreGauge({ score }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 58;
  const stroke = 10;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (safeScore / 100) * circumference;
  const meta = getScoreMeta(safeScore);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative h-36 w-36">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            strokeWidth={stroke}
            className="stroke-slate-200 dark:stroke-slate-700"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={meta.color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold ${meta.textClass}`}>
            {safeScore}
          </span>
          <span className="text-xs font-medium text-ink-muted dark:text-slate-400">
            out of 100
          </span>
        </div>
      </div>

      <span
        className={`mt-3 rounded-full px-3 py-1 text-xs font-semibold ${meta.badgeClass}`}
      >
        {meta.label}
      </span>
    </div>
  );
}

function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function ResumeReview() {
  usePageTitle('Resume Review');
  const { id } = useParams();
  const startedForIdRef = useRef(null);

  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [error, setError] = useState('');

  const loadOrGenerateReview = useCallback(async () => {
    setError('');
    setLoading(true);

    try {
      const existing = await getReview(id);
      setReview(existing.review);
    } catch (err) {
      if (err.response?.status === 404) {
        try {
          const generated = await generateReview(id);
          setReview(generated.review);
        } catch (genErr) {
          setError(
            genErr.response?.data?.error ||
              'Could not analyze this resume right now. Please try again.'
          );
        }
      } else {
        setError(
          err.response?.data?.error ||
            'Could not load resume review. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // Prevent duplicate Gemini API calls under React StrictMode in dev
    if (startedForIdRef.current === id) return;
    startedForIdRef.current = id;
    loadOrGenerateReview();
  }, [id, loadOrGenerateReview]);

  const handleRegenerate = async () => {
    setError('');
    setRegenerating(true);
    try {
      const data = await generateReview(id, { regenerate: true });
      setReview(data.review);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Failed to regenerate review. Please try again.'
      );
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="card mx-auto flex max-w-lg flex-col items-center p-10 text-center">
          <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-gradient text-white shadow-soft">
            <Sparkles className="h-8 w-8 animate-pulse" />
            <span className="absolute -inset-2 -z-10 animate-ping rounded-2xl bg-primary-blue/20" />
          </div>
          <h2 className="text-xl font-bold text-ink-heading dark:text-slate-100">
            Analyzing your resume...
          </h2>
          <p className="mt-2 text-sm text-ink-muted dark:text-slate-400">
            Checking formatting, ATS keywords, measurable impact, and fit for
            your target role. This usually takes 5–15 seconds.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs font-medium text-badge-text dark:text-primary-cyan">
            <Loader2 className="h-4 w-4 animate-spin" />
            Running Gemini AI review
          </div>
        </div>
      </main>
    );
  }

  if (error && !review) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Unable to generate review
          </h2>
          <p className="mt-2 text-sm text-ink-muted dark:text-slate-400">
            {error}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={loadOrGenerateReview}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
            <Link
              to="/resumes"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/60 bg-white px-5 py-2.5 text-sm font-medium text-ink-body transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Resumes
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const strengths = Array.isArray(review?.strengths) ? review.strengths : [];
  const weaknesses = Array.isArray(review?.weaknesses) ? review.weaknesses : [];
  const suggestions = Array.isArray(review?.suggestions)
    ? review.suggestions
    : [];

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/resumes"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-badge-text hover:underline dark:text-primary-cyan"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Resumes
          </Link>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink-heading dark:text-slate-100 sm:text-3xl">
            {review.file_name || 'Resume Review'}
          </h2>
          {review.created_at && (
            <p className="mt-1 text-xs text-ink-muted dark:text-slate-400">
              Reviewed on {formatDate(review.created_at)}
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={regenerating}
          onClick={handleRegenerate}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/60 bg-white px-4 py-2.5 text-sm font-semibold text-ink-heading shadow-sm transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <RefreshCw
            className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`}
          />
          {regenerating ? 'Regenerating...' : 'Regenerate'}
        </button>
      </div>

      {/* Inline error banner during regenerate */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Score Gauge + Summary */}
      <section className="card grid gap-8 p-6 md:grid-cols-[220px_1fr] md:items-center md:p-8">
        <ScoreGauge score={review.score} />
        <div>
          <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Overall Summary
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-body dark:text-slate-300 sm:text-base">
            {review.summary}
          </p>
        </div>
      </section>

      {/* Strengths and Weaknesses side by side */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
              Strengths
            </h3>
          </div>
          {strengths.length > 0 ? (
            <ul className="space-y-3">
              {strengths.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-body dark:text-slate-300"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-feature-green" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm italic text-ink-muted dark:text-slate-400">
              No clear strengths yet. Adding specific projects and measurable
              outcomes will help here.
            </p>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              <TrendingDown className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
              Weaknesses
            </h3>
          </div>
          <ul className="space-y-3">
            {weaknesses.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-body dark:text-slate-300"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Numbered Suggestions */}
      <section className="card p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
            <Lightbulb className="h-5 w-5" />
          </span>
          <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Actionable Suggestions
          </h3>
        </div>
        <ol className="space-y-3">
          {suggestions.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-slate-200/60 bg-slate-50/60 p-4 text-sm leading-relaxed text-ink-body dark:border-slate-700/60 dark:bg-slate-900/40 dark:text-slate-300"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-gradient text-xs font-bold text-white">
                {idx + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* ATS Feedback */}
      <section className="card p-6">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-feature-blue/10 text-feature-blue dark:bg-primary-cyan/15 dark:text-primary-cyan">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            ATS Feedback
          </h3>
        </div>
        <p className="text-sm leading-relaxed text-ink-body dark:text-slate-300">
          {review.ats_feedback}
        </p>
      </section>
    </main>
  );
}
