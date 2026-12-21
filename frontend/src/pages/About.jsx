import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileText,
  Info,
  Map as MapIcon,
  MessageSquareCode,
  Sparkles,
  Upload,
} from 'lucide-react';
import usePageTitle from '../hooks/usePageTitle.js';
import { useAuth } from '../context/AuthContext.jsx';

const techStack = [
  'React (Vite)',
  'React Router',
  'Tailwind CSS',
  'Axios',
  'React Hook Form',
  'Node.js',
  'Express.js',
  'PostgreSQL (Neon)',
  'JWT & bcryptjs',
  'Zod',
  'Multer & pdf-parse',
  'Google Gemini API',
];

const steps = [
  {
    icon: Upload,
    title: '1. Upload your resume',
    description:
      'Drop in a PDF resume. We extract the text cleanly in memory and store it securely under your account.',
  },
  {
    icon: FileText,
    title: '2. Get an AI review',
    description:
      'Receive a structured score, summary, strengths, weaknesses, actionable suggestions, and ATS feedback.',
  },
  {
    icon: MessageSquareCode,
    title: '3. Practice interviews',
    description:
      'Answer tailored technical, project, and behavioral questions at your chosen difficulty and get graded.',
  },
  {
    icon: MapIcon,
    title: '4. Follow your skill roadmap',
    description:
      'Turn verified skill gaps into a phased study checklist and focused portfolio project ideas.',
  },
];

export default function About() {
  usePageTitle('About');
  const { user } = useAuth();

  return (
    <main className="mx-auto max-w-4xl space-y-10 px-4 py-14 sm:px-6">
      {/* Intro */}
      <section className="space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-badge-bg px-3.5 py-1 text-xs font-medium text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
          <Sparkles className="h-3.5 w-3.5" />
          About This Project
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-ink-heading dark:text-slate-100 sm:text-4xl">
          Honest interview prep, built to turn feedback into action
        </h1>
        <p className="text-base leading-relaxed text-ink-body dark:text-slate-300">
          I built Smart Career Assistant to fix a gap I kept running into during
          job and placement prep: getting vague advice without a clear next
          step. Everything here lives in one calm workspace—upload a resume,
          spot what&apos;s missing against your target role, rehearse realistic
          interview questions, and follow a practical roadmap you can actually
          check off.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {user ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200/60 bg-white px-5 py-2.5 text-sm font-semibold text-ink-heading shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                Login
              </Link>
            </>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-ink-heading dark:text-slate-100">
          How It Works
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {steps.map(({ icon: Icon, title, description }) => (
            <div key={title} className="card p-6">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-gradient text-white shadow-soft">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-ink-heading dark:text-slate-100">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted dark:text-slate-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech stack */}
      <section className="card p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
          Tech Stack
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {techStack.map((item) => (
            <span
              key={item}
              className="rounded-full bg-badge-bg px-3 py-1 text-xs font-medium text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan"
            >
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* Honest AI note */}
      <section className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
        <Info className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="leading-relaxed">
          <strong>A quick note on AI feedback:</strong> Scores, reviews, and
          roadmaps are generated with Google Gemini to serve as a helpful guide,
          not a guarantee of hiring decisions or interview outcomes. Always use
          your own judgment and keep refining with real practice.
        </p>
      </section>

      {/* Built by */}
      <section className="card p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
          Built By
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-body dark:text-slate-300">
          Hi, I&apos;m Raghav Agarwal. I built Smart Career Assistant to
          practice full-stack development with AI integration, using AI coding
          tools for speed while reviewing, testing and fixing the code myself.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium">
          <a
            href="https://github.com/Raghav-1703"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-slate-200/60 bg-white px-4 py-2 text-ink-heading transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/raghav-agarwal-a25136313/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-slate-200/60 bg-white px-4 py-2 text-ink-heading transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            LinkedIn
          </a>
        </div>
      </section>
    </main>
  );
}
