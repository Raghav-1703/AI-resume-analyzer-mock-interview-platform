import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Calendar,
  FileCheck2,
  FileText,
  Mail,
  MessageSquareCode,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getResumes } from '../services/resumeService.js';
import StatCard from '../components/dashboard/StatCard.jsx';
import QuickActionCard from '../components/dashboard/QuickActionCard.jsx';
import EmptyState from '../components/dashboard/EmptyState.jsx';
import SkillChips from '../components/dashboard/SkillChips.jsx';
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton.jsx';

// Static placeholders for features not built yet (scores & interviews)
const DASHBOARD_PLACEHOLDERS = {
  latestResumeScore: '--',
  interviewsTaken: 0,
  averageInterviewScore: '--',
  recentInterviews: [],
};

function getInitials(fullName) {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [resumes, setResumes] = useState([]);
  const [loadingResumes, setLoadingResumes] = useState(true);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;

    async function fetchResumes() {
      try {
        const data = await getResumes();
        if (isMounted) {
          setResumes(data.resumes || []);
        }
      } catch {
        if (isMounted) {
          setResumes([]);
        }
      } finally {
        if (isMounted) {
          setLoadingResumes(false);
        }
      }
    }

    fetchResumes();
    return () => {
      isMounted = false;
    };
  }, [user]);

  if (loading || !user) {
    return <DashboardSkeleton />;
  }

  const firstName = user.full_name?.trim().split(/\s+/)[0] || 'there';
  const targetRole = user.target_role?.trim() || 'Role not set yet';
  const initials = getInitials(user.full_name);
  const latestResume = resumes[0] || null;

  const stats = [
    {
      label: 'Resumes Uploaded',
      value: loadingResumes ? '...' : resumes.length,
      icon: FileText,
      iconBg: 'bg-feature-blue',
    },
    {
      label: 'Latest Resume Score',
      value: DASHBOARD_PLACEHOLDERS.latestResumeScore,
      icon: TrendingUp,
      iconBg: 'bg-feature-green',
    },
    {
      label: 'Interviews Taken',
      value: DASHBOARD_PLACEHOLDERS.interviewsTaken,
      icon: MessageSquareCode,
      iconBg: 'bg-feature-cyan',
    },
    {
      label: 'Average Interview Score',
      value: DASHBOARD_PLACEHOLDERS.averageInterviewScore,
      icon: Award,
      iconBg: 'bg-primary-gradient',
    },
  ];

  const quickActions = [
    {
      title: 'Upload Resume',
      description:
        'Upload a PDF resume to get ATS checks and role-specific edits.',
      buttonLabel: 'Upload',
      icon: Upload,
      iconBg: 'bg-feature-blue',
      disabled: false,
      onClick: () => navigate('/resumes'),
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
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* Welcome header */}
      <section>
        <h2 className="text-3xl font-bold tracking-tight text-ink-heading dark:text-slate-100">
          Welcome back, {firstName}
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400 sm:text-base">
          Target role:{' '}
          <span className="font-medium text-ink-body dark:text-slate-200">
            {targetRole}
          </span>
        </p>
      </section>

      {/* Profile summary card (top, wide) */}
      <section className="card p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 sm:items-center">
            <div
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-gradient text-lg font-bold text-white shadow-soft"
            >
              {initials}
            </div>

            <div className="min-w-0 space-y-1">
              <h3 className="truncate text-lg font-semibold text-ink-heading dark:text-slate-100">
                {user.full_name || '—'}
              </h3>
              <div className="flex flex-col gap-1 text-sm text-ink-body dark:text-slate-300 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Mail className="h-4 w-4 shrink-0 text-ink-muted dark:text-slate-400" />
                  <span className="truncate">{user.email || '—'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Briefcase className="h-4 w-4 shrink-0 text-ink-muted dark:text-slate-400" />
                  <span className="truncate">{targetRole}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200/60 pt-4 dark:border-slate-700/60 lg:max-w-md lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-muted dark:text-slate-400">
              Skills
            </p>
            <SkillChips skills={user.skills} />
          </div>
        </div>
      </section>

      {/* Row of 4 stat cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </section>

      {/* Quick Actions */}
      <section>
        <h3 className="mb-4 text-lg font-semibold text-ink-heading dark:text-slate-100">
          Quick Actions
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => (
            <QuickActionCard key={action.title} {...action} />
          ))}
        </div>
      </section>

      {/* Two side-by-side panels */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Latest Resume Review
          </h3>
          {loadingResumes ? (
            <div className="mt-4 h-36 animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-700/60" />
          ) : latestResume ? (
            <div className="mt-4 rounded-xl border border-slate-200/60 bg-slate-50/60 p-5 dark:border-slate-700/60 dark:bg-slate-900/40">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-heading dark:text-slate-100">
                    {latestResume.file_name}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-ink-muted dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    Uploaded {formatDate(latestResume.created_at)}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs text-ink-muted dark:text-slate-400">
                AI resume analysis is coming in the next update.
              </p>
              <Link
                to="/resumes"
                className="mt-4 inline-flex items-center justify-center rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
              >
                Manage Resumes
              </Link>
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="No resume reviewed yet"
              description="Upload your first PDF resume to see a breakdown of strengths, keyword gaps, and suggested improvements."
              buttonLabel="Upload Resume"
              onClick={() => navigate('/resumes')}
            />
          )}
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Recent Interviews
          </h3>
          {DASHBOARD_PLACEHOLDERS.recentInterviews.length === 0 && (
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
    </main>
  );
}
