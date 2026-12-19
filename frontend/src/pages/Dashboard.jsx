import {
  Award,
  Briefcase,
  FileCheck2,
  FileText,
  Mail,
  MessageSquareCode,
  TrendingUp,
  Upload,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();

  const firstName = user?.full_name?.trim().split(/\s+/)[0] || 'there';
  const targetRole = user?.target_role?.trim() || 'Role not set yet';
  const skillList = (user?.skills || '')
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      {/* Welcome header */}
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-ink-heading dark:text-slate-100">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400 sm:text-base">
          Target role:{' '}
          <span className="font-medium text-ink-body dark:text-slate-200">
            {targetRole}
          </span>
        </p>
      </section>

      {/* Row of 4 stat cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-feature-blue text-white shadow-soft">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink-heading dark:text-slate-100">
              0
            </p>
            <p className="text-xs font-medium text-ink-muted dark:text-slate-400">
              Resumes Uploaded
            </p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-feature-green text-white shadow-soft">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink-heading dark:text-slate-100">
              --
            </p>
            <p className="text-xs font-medium text-ink-muted dark:text-slate-400">
              Latest Resume Score
            </p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-feature-cyan text-white shadow-soft">
            <MessageSquareCode className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink-heading dark:text-slate-100">
              0
            </p>
            <p className="text-xs font-medium text-ink-muted dark:text-slate-400">
              Interviews Taken
            </p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-gradient text-white shadow-soft">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink-heading dark:text-slate-100">
              --
            </p>
            <p className="text-xs font-medium text-ink-muted dark:text-slate-400">
              Average Interview Score
            </p>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-ink-heading dark:text-slate-100">
          Quick Actions
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card flex flex-col justify-between p-6">
            <div>
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-feature-blue text-white shadow-soft">
                <Upload className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-ink-heading dark:text-slate-100">
                Upload Resume
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400">
                Upload a PDF resume to get ATS checks and role-specific edits.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                disabled
                className="rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white opacity-50 disabled:cursor-not-allowed"
              >
                Upload
              </button>
              <span className="rounded-full bg-badge-bg px-2.5 py-0.5 text-xs font-medium text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                Coming soon
              </span>
            </div>
          </div>

          <div className="card flex flex-col justify-between p-6">
            <div>
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-feature-cyan text-white shadow-soft">
                <MessageSquareCode className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-ink-heading dark:text-slate-100">
                Start Mock Interview
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400">
                Practice technical and behavioral questions tailored to you.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                disabled
                className="rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white opacity-50 disabled:cursor-not-allowed"
              >
                Start Session
              </button>
              <span className="rounded-full bg-badge-bg px-2.5 py-0.5 text-xs font-medium text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                Coming soon
              </span>
            </div>
          </div>

          <div className="card flex flex-col justify-between p-6">
            <div>
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-feature-green text-white shadow-soft">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-ink-heading dark:text-slate-100">
                View Resume Review
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400">
                Revisit keyword gaps, scores, and rewrite suggestions.
              </p>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                disabled
                className="rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white opacity-50 disabled:cursor-not-allowed"
              >
                View Review
              </button>
              <span className="rounded-full bg-badge-bg px-2.5 py-0.5 text-xs font-medium text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                Coming soon
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Two side-by-side panels */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Latest Resume Review
          </h2>
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center dark:border-slate-700">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
              <FileText className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-ink-heading dark:text-slate-100">
              No resume reviewed yet
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted dark:text-slate-400">
              Upload your first PDF resume to see a breakdown of strengths,
              keyword gaps, and suggested improvements.
            </p>
            <button
              type="button"
              disabled
              className="mt-4 rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white opacity-50 disabled:cursor-not-allowed"
            >
              Upload Resume (Coming soon)
            </button>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Recent Interviews
          </h2>
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center dark:border-slate-700">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
              <MessageSquareCode className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-ink-heading dark:text-slate-100">
              No mock interviews yet
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted dark:text-slate-400">
              Complete a mock interview session and your scores and feedback
              will appear here.
            </p>
            <button
              type="button"
              disabled
              className="mt-4 rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white opacity-50 disabled:cursor-not-allowed"
            >
              Start Mock Interview (Coming soon)
            </button>
          </div>
        </div>
      </section>

      {/* Profile summary card */}
      <section className="card p-6">
        <h2 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
          Profile Summary
        </h2>

        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 text-ink-body dark:text-slate-300">
              <User className="h-4 w-4 shrink-0 text-ink-muted dark:text-slate-400" />
              <span className="font-medium text-ink-heading dark:text-slate-100">
                {user?.full_name || '—'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-ink-body dark:text-slate-300">
              <Mail className="h-4 w-4 shrink-0 text-ink-muted dark:text-slate-400" />
              <span>{user?.email || '—'}</span>
            </div>
            <div className="flex items-center gap-3 text-ink-body dark:text-slate-300">
              <Briefcase className="h-4 w-4 shrink-0 text-ink-muted dark:text-slate-400" />
              <span>{targetRole}</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted dark:text-slate-400">
              Skills
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {skillList.length > 0 ? (
                skillList.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-badge-bg px-3 py-1 text-xs font-medium text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-sm text-ink-muted dark:text-slate-400">
                  No skills added yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
