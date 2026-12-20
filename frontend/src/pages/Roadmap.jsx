import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  FolderGit2,
  Loader2,
  Map as MapIcon,
  RefreshCw,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import EmptyState from '../components/dashboard/EmptyState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import { getResumes } from '../services/resumeService.js';
import {
  generateRoadmap,
  getLatestRoadmap,
} from '../services/roadmapService.js';

function getScoreMeta(score) {
  if (score < 50) {
    return {
      color: '#EF4444',
      textClass: 'text-red-600 dark:text-red-400',
      badgeClass:
        'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300',
      label: 'Early Foundation',
    };
  }
  if (score < 75) {
    return {
      color: '#F59E0B',
      textClass: 'text-amber-600 dark:text-amber-400',
      badgeClass:
        'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
      label: 'Getting Close',
    };
  }
  return {
    color: '#00BC7D',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    badgeClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    label: 'Strong Readiness',
  };
}

function ReadinessGauge({ score }) {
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
            {safeScore}%
          </span>
          <span className="text-xs font-medium text-ink-muted dark:text-slate-400">
            readiness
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

function getStorageKey(roadmapId) {
  return `roadmap-progress-${roadmapId}`;
}

function loadProgress(roadmapId) {
  if (!roadmapId) return {};
  try {
    const raw = localStorage.getItem(getStorageKey(roadmapId));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const SKILL_GROUPS = [
  {
    key: 'have',
    label: 'Have',
    dotClass: 'bg-feature-green',
    headerClass: 'text-emerald-700 dark:text-emerald-300',
    chipClass:
      'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200',
    emptyText: 'No skills are clearly proven by the resume yet.',
  },
  {
    key: 'partial',
    label: 'Partial',
    dotClass: 'bg-amber-500',
    headerClass: 'text-amber-700 dark:text-amber-300',
    chipClass:
      'border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200',
    emptyText: 'No partially demonstrated skills identified.',
  },
  {
    key: 'missing',
    label: 'Missing',
    dotClass: 'bg-red-500',
    headerClass: 'text-red-700 dark:text-red-300',
    chipClass:
      'border-red-200 bg-red-50/70 text-red-900 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200',
    emptyText: 'No missing skills found for this role!',
  },
];

export default function Roadmap() {
  usePageTitle('Skill Roadmap');
  const { user } = useAuth();
  const { showToast } = useToast();

  const [resumes, setResumes] = useState([]);
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  const [resumeId, setResumeId] = useState('');
  const [targetRole, setTargetRole] = useState(user?.target_role || '');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const [completedTasks, setCompletedTasks] = useState({});

  useEffect(() => {
    if (user?.target_role && !targetRole) {
      setTargetRole(user.target_role);
    }
  }, [user?.target_role, targetRole]);

  const loadInitialData = async () => {
    setLoading(true);
    setError('');
    try {
      const [resumesData, latestData] = await Promise.all([
        getResumes().catch(() => ({ resumes: [] })),
        getLatestRoadmap().catch((err) => {
          if (err.response?.status === 404) return null;
          throw err;
        }),
      ]);

      const resumeList = resumesData.resumes || [];
      setResumes(resumeList);

      if (latestData?.roadmap) {
        setRoadmap(latestData.roadmap);
        setResumeId(String(latestData.roadmap.resume_id));
        setTargetRole(latestData.roadmap.target_role);
        setCompletedTasks(loadProgress(latestData.roadmap.id));
      } else if (resumeList.length > 0) {
        setResumeId(String(resumeList[0].id));
      }
    } catch (err) {
      setError(
        err.response?.data?.error || 'Could not load your skill roadmap.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleTask = (taskKey) => {
    if (!roadmap) return;
    setCompletedTasks((prev) => {
      const next = { ...prev, [taskKey]: !prev[taskKey] };
      try {
        localStorage.setItem(getStorageKey(roadmap.id), JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const handleGenerate = async (regenerate = false) => {
    setError('');

    const chosenResumeId = resumeId || (roadmap ? String(roadmap.resume_id) : '');
    if (!chosenResumeId) {
      setError('Please upload and select a resume first.');
      return;
    }

    const cleanRole = (targetRole || roadmap?.target_role || '').trim();
    if (!cleanRole) {
      setError('Please enter a target role.');
      return;
    }

    setGenerating(true);
    try {
      const data = await generateRoadmap({
        resume_id: Number(chosenResumeId),
        target_role: cleanRole,
        regenerate,
      });
      setRoadmap(data.roadmap);
      setResumeId(String(data.roadmap.resume_id));
      setTargetRole(data.roadmap.target_role);
      const nextProgress = regenerate ? {} : loadProgress(data.roadmap.id);
      if (regenerate) {
        try {
          localStorage.removeItem(getStorageKey(data.roadmap.id));
        } catch {
          // Ignore storage errors
        }
      }
      setCompletedTasks(nextProgress);
      showToast(
        data.cached
          ? 'Loaded your saved roadmap'
          : regenerate
            ? 'Roadmap regenerated'
            : 'Skill roadmap generated'
      );
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        'Failed to build your roadmap. Please try again.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleGenerate(false);
  };

  const skills = Array.isArray(roadmap?.skills) ? roadmap.skills : [];
  const phases = Array.isArray(roadmap?.roadmap) ? roadmap.roadmap : [];
  const projectIdeas = Array.isArray(roadmap?.project_ideas)
    ? roadmap.project_ideas
    : [];

  // Compute overall practice-task progress
  let totalTasks = 0;
  let doneTasks = 0;
  phases.forEach((phase, pIdx) => {
    const tasks = Array.isArray(phase.practice_tasks)
      ? phase.practice_tasks
      : [];
    tasks.forEach((_, tIdx) => {
      totalTasks += 1;
      if (completedTasks[`${pIdx}-${tIdx}`]) {
        doneTasks += 1;
      }
    });
  });
  const progressPct =
    totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-badge-text dark:text-primary-cyan" />
        <p className="mt-3 text-sm text-ink-muted dark:text-slate-400">
          Loading your skill roadmap...
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-ink-heading dark:text-slate-100">
            Skill Gap Roadmap
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400 sm:text-base">
            Compare your resume against your target role and follow a step-by-step
            learning plan.
          </p>
        </div>

        {roadmap && !generating && (
          <button
            type="button"
            onClick={() => handleGenerate(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/60 bg-white px-4 py-2.5 text-sm font-semibold text-ink-heading shadow-sm transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <RefreshCw className="h-4 w-4" />
            Regenerate
          </button>
        )}
      </section>

      {/* Error alert with retry */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          <span className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                roadmap ? handleGenerate(false) : loadInitialData()
              }
              className="rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Dismiss error"
              className="text-red-500 hover:text-red-700 dark:hover:text-red-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Setup card */}
      <section className="card p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="roadmap-resume"
                className="block text-sm font-medium text-ink-heading dark:text-slate-200"
              >
                Resume
              </label>
              <select
                id="roadmap-resume"
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                disabled={resumes.length === 0 || generating}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink-heading focus:border-badge-text focus:outline-none focus:ring-2 focus:ring-badge-text/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-primary-cyan dark:focus:ring-primary-cyan/20"
              >
                {resumes.length === 0 ? (
                  <option value="">No resumes uploaded yet</option>
                ) : (
                  resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.file_name}
                    </option>
                  ))
                )}
              </select>
              {resumes.length === 0 && (
                <p className="mt-1 text-xs text-ink-muted dark:text-slate-400">
                  <Link
                    to="/resumes"
                    className="font-medium text-badge-text hover:underline dark:text-primary-cyan"
                  >
                    Upload a resume
                  </Link>{' '}
                  first to generate a personalized roadmap.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="roadmap-role"
                className="block text-sm font-medium text-ink-heading dark:text-slate-200"
              >
                Target Role
              </label>
              <input
                id="roadmap-role"
                type="text"
                value={targetRole}
                disabled={generating}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Full-Stack Developer"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink-heading placeholder:text-ink-muted/70 focus:border-badge-text focus:outline-none focus:ring-2 focus:ring-badge-text/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-primary-cyan dark:focus:ring-primary-cyan/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={generating || resumes.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-gradient px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Building your roadmap...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Roadmap
              </>
            )}
          </button>
        </form>
      </section>

      {/* Generating animation card */}
      {generating && (
        <div className="card mx-auto flex max-w-lg flex-col items-center p-10 text-center">
          <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-gradient text-white shadow-soft">
            <MapIcon className="h-8 w-8 animate-pulse" />
            <span className="absolute -inset-2 -z-10 animate-ping rounded-2xl bg-primary-blue/20" />
          </div>
          <h3 className="text-xl font-bold text-ink-heading dark:text-slate-100">
            Building your roadmap...
          </h3>
          <p className="mt-2 text-sm text-ink-muted dark:text-slate-400">
            Mapping your verified resume skills, spotting gaps, and sequencing
            realistic learning phases. This usually takes 10–20 seconds.
          </p>
        </div>
      )}

      {/* Empty state */}
      {!generating && !roadmap && (
        <div className="card p-6">
          <EmptyState
            icon={MapIcon}
            title="No skill roadmap yet"
            description="Select one of your uploaded resumes and a target role above to generate a personalized readiness score and learning roadmap."
          />
        </div>
      )}

      {/* Active roadmap content */}
      {!generating && roadmap && (
        <div className="space-y-8">
          {/* Readiness Gauge + Summary */}
          <section className="card grid gap-8 p-6 md:grid-cols-[220px_1fr] md:items-center md:p-8">
            <ReadinessGauge score={roadmap.readiness_score} />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted dark:text-slate-400">
                <span className="rounded-full bg-badge-bg px-2.5 py-0.5 font-semibold text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                  {roadmap.target_role}
                </span>
                {roadmap.file_name && <span>• {roadmap.file_name}</span>}
                {roadmap.created_at && (
                  <span>• {formatDate(roadmap.created_at)}</span>
                )}
              </div>
              <h3 className="mt-3 text-lg font-semibold text-ink-heading dark:text-slate-100">
                Readiness Summary
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-body dark:text-slate-300 sm:text-base">
                {roadmap.summary}
              </p>
            </div>
          </section>

          {/* Skills Gap section */}
          <section className="card p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                <Target className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
                  Skills Gap Analysis
                </h3>
                <p className="text-xs text-ink-muted dark:text-slate-400">
                  Grouped by verified resume evidence. Must-have skills carry 3×
                  weight in your readiness score.
                </p>
              </div>
            </div>

            {skills.length === 0 ? (
              <p className="text-sm italic text-ink-muted dark:text-slate-400">
                No skills were returned for this roadmap. Try regenerating.
              </p>
            ) : (
              <div className="grid gap-6 lg:grid-cols-3">
                {SKILL_GROUPS.map((group) => {
                  const groupSkills = skills.filter(
                    (s) => s.status === group.key
                  );
                  return (
                    <div
                      key={group.key}
                      className="rounded-xl border border-slate-200/60 bg-slate-50/50 p-4 dark:border-slate-700/60 dark:bg-slate-900/30"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <h4
                          className={`flex items-center gap-2 text-sm font-semibold ${group.headerClass}`}
                        >
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${group.dotClass}`}
                          />
                          {group.label}
                        </h4>
                        <span className="text-xs font-medium text-ink-muted dark:text-slate-400">
                          {groupSkills.length}
                        </span>
                      </div>

                      {groupSkills.length === 0 ? (
                        <p className="text-xs italic text-ink-muted dark:text-slate-400">
                          {group.emptyText}
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {groupSkills.map((skill, idx) => (
                            <div
                              key={`${skill.name}-${idx}`}
                              className={`rounded-xl border px-3 py-2.5 ${group.chipClass}`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="text-sm font-medium">
                                  {skill.name}
                                </span>
                                {skill.importance === 'must_have' && (
                                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
                                    Must have
                                  </span>
                                )}
                              </div>
                              {group.key === 'have' && skill.evidence && (
                                <p className="mt-1 text-xs opacity-80">
                                  Evidence: &ldquo;{skill.evidence}&rdquo;
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Learning Roadmap Timeline */}
          <section className="space-y-5">
            <div className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-feature-blue text-white shadow-soft">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
                      Learning Roadmap
                    </h3>
                    <p className="text-xs text-ink-muted dark:text-slate-400">
                      Track your progress across practice tasks (saved locally)
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-ink-heading dark:text-slate-100">
                  {totalTasks > 0
                    ? `${doneTasks}/${totalTasks} tasks (${progressPct}%)`
                    : 'No checklist tasks'}
                </span>
              </div>

              {totalTasks > 0 && (
                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    style={{ width: `${progressPct}%` }}
                    className="h-full rounded-full bg-primary-gradient transition-all duration-300"
                  />
                </div>
              )}
            </div>

            {phases.length === 0 ? (
              <div className="card p-6 text-sm italic text-ink-muted dark:text-slate-400">
                No learning phases were generated for this roadmap.
              </div>
            ) : (
              <div className="relative space-y-6 border-l-2 border-slate-200 pl-6 dark:border-slate-700 sm:pl-8">
                {phases.map((phase, pIdx) => {
                  const goals = Array.isArray(phase.goals) ? phase.goals : [];
                  const topics = Array.isArray(phase.topics)
                    ? phase.topics
                    : [];
                  const tasks = Array.isArray(phase.practice_tasks)
                    ? phase.practice_tasks
                    : [];

                  return (
                    <article
                      key={`${phase.title}-${pIdx}`}
                      className="card relative p-6"
                    >
                      {/* Timeline node */}
                      <span
                        aria-hidden="true"
                        className="absolute -left-[35px] top-6 flex h-7 w-7 items-center justify-center rounded-full bg-primary-gradient text-xs font-bold text-white shadow-soft sm:-left-[43px]"
                      >
                        {pIdx + 1}
                      </span>

                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h4 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
                          {phase.title}
                        </h4>
                        <span className="inline-flex items-center gap-1 rounded-full bg-badge-bg px-3 py-1 text-xs font-semibold text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
                          <Clock className="h-3.5 w-3.5" />
                          {phase.duration_weeks}{' '}
                          {phase.duration_weeks === 1 ? 'week' : 'weeks'}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-5 md:grid-cols-2">
                        <div>
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-slate-400">
                            Goals
                          </p>
                          {goals.length > 0 ? (
                            <ul className="space-y-1.5 text-sm text-ink-body dark:text-slate-300">
                              {goals.map((goal, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2"
                                >
                                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-feature-blue" />
                                  <span>{goal}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs italic text-ink-muted dark:text-slate-400">
                              No specific goals listed for this phase.
                            </p>
                          )}
                        </div>

                        <div>
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-slate-400">
                            Topics to Study
                          </p>
                          {topics.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {topics.map((topic, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-lg border border-slate-200/70 bg-slate-50 px-2.5 py-1 text-xs font-medium text-ink-body dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
                                >
                                  {topic}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs italic text-ink-muted dark:text-slate-400">
                              No topics listed for this phase.
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 border-t border-slate-200/60 pt-4 dark:border-slate-700/60">
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-muted dark:text-slate-400">
                          Practice Tasks
                        </p>
                        {tasks.length > 0 ? (
                          <ul className="space-y-2.5">
                            {tasks.map((task, tIdx) => {
                              const taskKey = `${pIdx}-${tIdx}`;
                              const checked = Boolean(completedTasks[taskKey]);
                              return (
                                <li key={taskKey}>
                                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200/60 bg-slate-50/50 px-3.5 py-2.5 transition-colors hover:bg-slate-100/80 dark:border-slate-700/60 dark:bg-slate-900/30 dark:hover:bg-slate-800/60">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => handleToggleTask(taskKey)}
                                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-primary-blue focus:ring-primary-blue"
                                    />
                                    <span
                                      className={`text-sm leading-relaxed ${
                                        checked
                                          ? 'text-ink-muted line-through dark:text-slate-500'
                                          : 'text-ink-body dark:text-slate-300'
                                      }`}
                                    >
                                      {task}
                                    </span>
                                  </label>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="text-xs italic text-ink-muted dark:text-slate-400">
                            No practice tasks listed for this phase.
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Project Ideas */}
          <section className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-feature-green text-white shadow-soft">
                <FolderGit2 className="h-5 w-5" />
              </span>
              <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
                Portfolio Project Ideas
              </h3>
            </div>

            {projectIdeas.length === 0 ? (
              <div className="card p-6 text-sm italic text-ink-muted dark:text-slate-400">
                No project ideas were generated for this roadmap.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                {projectIdeas.map((project, idx) => {
                  const practiced = Array.isArray(project.skills_practiced)
                    ? project.skills_practiced
                    : [];
                  return (
                    <article
                      key={`${project.title}-${idx}`}
                      className="card flex flex-col justify-between p-6"
                    >
                      <div>
                        <h4 className="text-base font-semibold text-ink-heading dark:text-slate-100">
                          {project.title}
                        </h4>
                        <p className="mt-2 text-sm leading-relaxed text-ink-muted dark:text-slate-400">
                          {project.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3">
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-muted dark:text-slate-400">
                          Skills Practiced
                        </p>
                        {practiced.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {practiced.map((skill, sIdx) => (
                              <span
                                key={`${skill}-${sIdx}`}
                                className="rounded-full bg-badge-bg px-2.5 py-0.5 text-xs font-medium text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs italic text-ink-muted dark:text-slate-400">
                            General role skills
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Subtle check footer */}
          <p className="flex items-center gap-1.5 text-xs text-ink-muted dark:text-slate-400">
            <CheckCircle2 className="h-3.5 w-3.5 text-feature-green" />
            Readiness score is computed directly from verified skill coverage
            and importance weights.
          </p>
        </div>
      )}
    </main>
  );
}
