import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Play,
  TrendingUp,
} from 'lucide-react';
import { getInterview } from '../services/interviewService.js';
import usePageTitle from '../hooks/usePageTitle.js';

function getScoreMeta(score) {
  if (score < 50) {
    return {
      color: '#EF4444',
      textClass: 'text-red-600 dark:text-red-400',
      badgeClass:
        'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300',
      label: 'Needs Practice',
    };
  }
  if (score < 75) {
    return {
      color: '#F59E0B',
      textClass: 'text-amber-600 dark:text-amber-400',
      badgeClass:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
      label: 'Solid Progress',
    };
  }
  return {
    color: '#00BC7D',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    badgeClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    label: 'Strong Performance',
  };
}

function getQuestionScoreBadgeClass(score) {
  if (score < 5) {
    return 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300';
  }
  if (score < 8) {
    return 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300';
  }
  return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
}

function getCategoryBadgeClass(category) {
  if (category === 'behavioral') {
    return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
  }
  if (category === 'project') {
    return 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300';
  }
  return 'bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan';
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

export default function InterviewReport() {
  usePageTitle('Interview Report');
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadReport() {
      try {
        const data = await getInterview(id);
        if (!isMounted) return;

        if (data.interview?.status !== 'completed') {
          navigate(`/interviews/${id}`, { replace: true });
          return;
        }

        setInterview(data.interview);
        setQuestions(data.questions || []);
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.error || 'Could not load interview report.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadReport();
    return () => {
      isMounted = false;
    };
  }, [id, navigate]);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-badge-text dark:text-primary-cyan" />
        <p className="mt-3 text-sm text-ink-muted dark:text-slate-400">
          Loading interview report...
        </p>
      </main>
    );
  }

  if (error || !interview) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <AlertCircle className="mx-auto mb-3 h-8 w-8 text-red-500" />
          <p className="text-sm text-ink-muted dark:text-slate-400">
            {error || 'Report not found.'}
          </p>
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

  const strengths = Array.isArray(interview.strengths)
    ? interview.strengths
    : [];
  const improvements = Array.isArray(interview.improvements)
    ? interview.improvements
    : [];

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/interviews"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-badge-text hover:underline dark:text-primary-cyan"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Interviews
          </Link>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink-heading dark:text-slate-100 sm:text-3xl">
            {interview.target_role}
          </h2>
          <p className="mt-1 text-xs text-ink-muted dark:text-slate-400">
            <span className="capitalize">{interview.difficulty}</span> difficulty
            {interview.completed_at
              ? ` • Completed ${formatDate(interview.completed_at)}`
              : ''}
          </p>
        </div>

        <Link
          to="/interviews"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
        >
          <Play className="h-4 w-4" />
          Start New Interview
        </Link>
      </div>

      {/* Overall Score + Summary */}
      <section className="card grid gap-8 p-6 md:grid-cols-[220px_1fr] md:items-center md:p-8">
        <ScoreGauge score={interview.overall_score} />
        <div>
          <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Performance Summary
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-body dark:text-slate-300 sm:text-base">
            {interview.summary}
          </p>
        </div>
      </section>

      {/* Strengths and Improvements side by side */}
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
              No clear strengths yet. Detailed answers will help here.
            </p>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              <TrendingUp className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
              Areas to Improve
            </h3>
          </div>
          <ul className="space-y-3">
            {improvements.map((item, idx) => (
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

      {/* Question-by-question breakdown */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
          Question-by-Question Breakdown
        </h3>

        <div className="space-y-4">
          {questions.map((q) => (
            <article key={q.id} className="card space-y-4 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-ink-muted dark:text-slate-400">
                    Q{q.position}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getCategoryBadgeClass(
                      q.category
                    )}`}
                  >
                    {q.category}
                  </span>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${getQuestionScoreBadgeClass(
                    q.score ?? 0
                  )}`}
                >
                  {q.score ?? 0}/10
                </span>
              </div>

              <h4 className="text-base font-semibold text-ink-heading dark:text-slate-100">
                {q.question}
              </h4>

              <div className="rounded-xl border border-slate-200/60 bg-slate-50/70 p-4 dark:border-slate-700/60 dark:bg-slate-900/40">
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-muted dark:text-slate-400">
                  Your Answer
                </p>
                {q.answer?.trim() ? (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-body dark:text-slate-300">
                    {q.answer}
                  </p>
                ) : (
                  <p className="text-sm italic text-ink-muted dark:text-slate-400">
                    No answer provided
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-slate-400">
                    Feedback
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-body dark:text-slate-300">
                    {q.feedback}
                  </p>
                </div>

                <div className="rounded-xl border border-primary-blue/15 bg-badge-bg/50 p-4 dark:border-primary-cyan/20 dark:bg-primary-cyan/10">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-badge-text dark:text-primary-cyan">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Ideal Answer Hint
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-body dark:text-slate-200">
                    {q.ideal_answer_hint}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
