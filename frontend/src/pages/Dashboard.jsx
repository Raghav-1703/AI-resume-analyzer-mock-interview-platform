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
import StatCard from '../components/dashboard/StatCard.jsx';
import QuickActionCard from '../components/dashboard/QuickActionCard.jsx';
import EmptyState from '../components/dashboard/EmptyState.jsx';
import SkillChips from '../components/dashboard/SkillChips.jsx';
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton.jsx';

// Replace with real API data once resumes & interviews endpoints are ready
const DASHBOARD_DATA = {
  stats: [
    {
      label: 'Resumes Uploaded',
      value: 0,
      icon: FileText,
      iconBg: 'bg-feature-blue',
    },
    {
      label: 'Latest Resume Score',
      value: '--',
      icon: TrendingUp,
      iconBg: 'bg-feature-green',
    },
    {
      label: 'Interviews Taken',
      value: 0,
      icon: MessageSquareCode,
      iconBg: 'bg-feature-cyan',
    },
    {
      label: 'Average Interview Score',
      value: '--',
      icon: Award,
      iconBg: 'bg-primary-gradient',
    },
  ],
  quickActions: [
    {
      title: 'Upload Resume',
      description:
        'Upload a PDF resume to get ATS checks and role-specific edits.',
      buttonLabel: 'Upload',
      icon: Upload,
      iconBg: 'bg-feature-blue',
      disabled: true,
    },
    {
      title: 'Start Mock Interview',
      description:
        'Practice technical and behavioral questions tailored to you.',
      buttonLabel: 'Start Session',
      icon: MessageSquareCode,
      iconBg: 'bg-feature-cyan',
      disabled: true,
    },
    {
      title: 'View Resume Review',
      description: 'Revisit keyword gaps, scores, and rewrite suggestions.',
      buttonLabel: 'View Review',
      icon: FileCheck2,
      iconBg: 'bg-feature-green',
      disabled: true,
    },
  ],
  latestResumeReview: null,
  recentInterviews: [],
};

export default function Dashboard() {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return <DashboardSkeleton />;
  }

  const firstName = user.full_name?.trim().split(/\s+/)[0] || 'there';
  const targetRole = user.target_role?.trim() || 'Role not set yet';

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
        {DASHBOARD_DATA.stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-ink-heading dark:text-slate-100">
          Quick Actions
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {DASHBOARD_DATA.quickActions.map((action) => (
            <QuickActionCard key={action.title} {...action} />
          ))}
        </div>
      </section>

      {/* Two side-by-side panels */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Latest Resume Review
          </h2>
          {!DASHBOARD_DATA.latestResumeReview && (
            <EmptyState
              icon={FileText}
              title="No resume reviewed yet"
              description="Upload your first PDF resume to see a breakdown of strengths, keyword gaps, and suggested improvements."
              buttonLabel="Upload Resume (Coming soon)"
              disabled
            />
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Recent Interviews
          </h2>
          {DASHBOARD_DATA.recentInterviews.length === 0 && (
            <EmptyState
              icon={MessageSquareCode}
              title="No mock interviews yet"
              description="Complete a mock interview session and your scores and feedback will appear here."
              buttonLabel="Start Mock Interview (Coming soon)"
              disabled
            />
          )}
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
            <p className="mb-2.5 text-xs font-medium uppercase tracking-wide text-ink-muted dark:text-slate-400">
              Skills
            </p>
            <SkillChips skills={user?.skills} />
          </div>
        </div>
      </section>
    </main>
  );
}
