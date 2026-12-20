import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  FileCheck2,
  FileText,
  Mail,
  Map as MapIcon,
  MessageSquareCode,
  Sparkles,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import { getResumes } from '../services/resumeService.js';
import { getInterviews } from '../services/interviewService.js';
import { getLatestRoadmap } from '../services/roadmapService.js';
import StatCard from '../components/dashboard/StatCard.jsx';
import QuickActionCard from '../components/dashboard/QuickActionCard.jsx';
import EmptyState from '../components/dashboard/EmptyState.jsx';
import SkillChips from '../components/dashboard/SkillChips.jsx';
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton.jsx';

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

function getScoreBadgeClass(score) {
  if (score < 50) {
    return 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300';
  }
  if (score < 75) {
    return 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300';
  }
  return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
}

export default function Dashboard() {
  usePageTitle('Dashboard');
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [resumes, setResumes] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [latestRoadmap, setLatestRoadmap] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;

    async function fetchDashboardData() {
      try {
        const [resumesData, interviewsData, roadmapData] = await Promise.all([
          getResumes().catch(() => ({ resumes: [] })),
          getInterviews().catch(() => ({ interviews: [] })),
          getLatestRoadmap().catch(() => null),
        ]);
        if (isMounted) {
          setResumes(resumesData.resumes || []);
          setInterviews(interviewsData.interviews || []);
          setLatestRoadmap(roadmapData?.roadmap || null);
        }
      } finally {
        if (isMounted) {
          setLoadingData(false);
        }
      }
    }

    fetchDashboardData();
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
  const latestScore =
    latestResume?.has_review && latestResume.review_score != null
      ? latestResume.review_score
      : '--';

  const completedInterviews = interviews.filter(
    (item) => item.status === 'completed' && item.overall_score != null
  );
  const averageInterviewScore =
    completedInterviews.length > 0
      ? Math.round(
          completedInterviews.reduce(
            (sum, item) => sum + Number(item.overall_score),
            0
          ) / completedInterviews.length
        )
      : '--';
  const recentInterviews = interviews.slice(0, 3);

  const stats = [
    {
      label: 'Resumes Uploaded',
      value: loadingData ? '...' : resumes.length,
      icon: FileText,
      iconBg: 'bg-feature-blue',
    },
    {
      label: 'Latest Resume Score',
      value: loadingData ? '...' : latestScore,
      icon: TrendingUp,
      iconBg: 'bg-feature-green',
    },
    {
      label: 'Interviews Taken',
      value: loadingData ? '...' : completedInterviews.length,
      icon: MessageSquareCode,
      iconBg: 'bg-feature-cyan',
    },
    {
      label: 'Average Interview Score',
      value: loadingData ? '...' : averageInterviewScore,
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
      disabled: false,
      onClick: () => navigate('/interviews'),
    },
    {
      title: 'View Resume Review',
      description: 'Revisit keyword gaps, scores, and rewrite suggestions.',
      buttonLabel: 'View Review',
      icon: FileCheck2,
      iconBg: 'bg-feature-green',
      disabled: false,
      onClick: () =>
        navigate(
          latestResume ? `/resumes/${latestResume.id}/review` : '/resumes'
        ),
    },
    {
      title: 'Skill Roadmap',
      description:
        'See missing role skills and follow a personalized learning plan.',
      buttonLabel: latestRoadmap ? 'Open Roadmap' : 'Build Roadmap',
      icon: MapIcon,
      iconBg: 'bg-primary-gradient',
      disabled: false,
      onClick: () => navigate('/roadmap'),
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <QuickActionCard key={action.title} {...action} />
          ))}
        </div>
      </section>

      {/* Latest Skill Roadmap readiness banner */}
      {!loadingData && latestRoadmap && (
        <section className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4 sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-gradient text-white shadow-soft">
              <MapIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-ink-heading dark:text-slate-100">
                  Skill Gap Readiness: {latestRoadmap.target_role}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${getScoreBadgeClass(
                    latestRoadmap.readiness_score
                  )}`}
                >
                  {latestRoadmap.readiness_score}%
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-ink-muted dark:text-slate-400">
                {latestRoadmap.summary}
              </p>
            </div>
          </div>

          <Link
            to="/roadmap"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
          >
            View Roadmap
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      )}

      {/* Two side-by-side panels */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
            Latest Resume Review
          </h3>
          {loadingData ? (
            <div className="mt-4 h-36 animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-700/60" />
          ) : latestResume ? (
            latestResume.has_review ? (
              <div className="mt-4 rounded-xl border border-slate-200/60 bg-slate-50/60 p-5 dark:border-slate-700/60 dark:bg-slate-900/40">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-heading dark:text-slate-100">
                      {latestResume.file_name}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-ink-muted dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      Reviewed {formatDate(latestResume.review_created_at)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${getScoreBadgeClass(
                      latestResume.review_score
                    )}`}
                  >
                    {latestResume.review_score}/100
                  </span>
                </div>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-body dark:text-slate-300">
                  {latestResume.review_summary}
                </p>

                <Link
                  to={`/resumes/${latestResume.id}/review`}
                  className="mt-4 inline-flex items-center justify-center rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
                >
                  View Full Review
                </Link>
              </div>
            ) : (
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
                  Ready for AI analysis against your target role.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    to={`/resumes/${latestResume.id}/review`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
                  >
                    <Sparkles className="h-4 w-4" />
                    Analyze with AI
                  </Link>
                  <Link
                    to="/resumes"
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200/60 bg-white px-4 py-2 text-sm font-medium text-ink-heading transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Manage Resumes
                  </Link>
                </div>
              </div>
            )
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
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
              Recent Interviews
            </h3>
            {recentInterviews.length > 0 && (
              <Link
                to="/interviews"
                className="text-xs font-medium text-badge-text hover:underline dark:text-primary-cyan"
              >
                View all
              </Link>
            )}
          </div>

          {loadingData ? (
            <div className="mt-4 space-y-3">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-700/60"
                />
              ))}
            </div>
          ) : recentInterviews.length > 0 ? (
            <div className="mt-4 space-y-3">
              {recentInterviews.map((item) => {
                const isCompleted = item.status === 'completed';
                const targetPath = isCompleted
                  ? `/interviews/${item.id}/report`
                  : `/interviews/${item.id}`;

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/60 bg-slate-50/60 p-4 dark:border-slate-700/60 dark:bg-slate-900/40"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-heading dark:text-slate-100">
                        {item.target_role}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted dark:text-slate-400">
                        <span className="capitalize">{item.difficulty}</span>
                        <span>•</span>
                        <span>{formatDate(item.created_at)}</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      {isCompleted && item.overall_score != null ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${getScoreBadgeClass(
                            item.overall_score
                          )}`}
                        >
                          {item.overall_score}/100
                        </span>
                      ) : (
                        <span className="rounded-full bg-badge-bg px-2.5 py-0.5 text-xs font-semibold text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                          In progress
                        </span>
                      )}

                      <Link
                        to={targetPath}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200/60 bg-white px-2.5 py-1.5 text-xs font-medium text-ink-heading transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        {isCompleted ? 'View' : 'Continue'}
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={MessageSquareCode}
              title="No mock interviews yet"
              description="Complete a mock interview session and your scores and feedback will appear here."
              buttonLabel="Start Mock Interview"
              onClick={() => navigate('/interviews')}
            />
          )}
        </div>
      </section>
    </main>
  );
}
