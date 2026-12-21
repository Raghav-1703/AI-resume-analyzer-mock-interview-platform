import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileText,
  MessageSquareCode,
  TrendingUp,
} from 'lucide-react';
import usePageTitle from '../hooks/usePageTitle.js';
import { useAuth } from '../context/AuthContext.jsx';

const features = [
  {
    icon: FileText,
    iconBg: 'bg-feature-blue',
    title: 'Resume Analyzer',
    description:
      'Upload your PDF resume to uncover missing keywords, formatting gaps, and clear edits tailored to your target role.',
  },
  {
    icon: MessageSquareCode,
    iconBg: 'bg-feature-cyan',
    title: 'AI Mock Interviews',
    description:
      'Practice technical and behavioral questions built around your actual skills and experience before the real call.',
  },
  {
    icon: TrendingUp,
    iconBg: 'bg-feature-green',
    title: 'Personalized Feedback',
    description:
      'Get actionable scores and concrete rewrites after every session so you know exactly what to improve next.',
  },
];

export default function Landing() {
  usePageTitle('');
  const { user } = useAuth();

  return (
    <div className="relative overflow-x-clip">
      {/* Subtle background gradient blob */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 -z-10 h-96 w-96 rounded-full bg-hero-blob blur-3xl dark:bg-primary-blue/15"
      />

      {/* Hero section */}
      <main>
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-20 text-center sm:px-6 md:pb-24 md:pt-28">
          <div className="inline-flex items-center gap-2 rounded-full bg-badge-bg px-4 py-1.5 text-xs font-medium text-badge-text shadow-sm dark:bg-primary-blue/20 dark:text-primary-cyan">
            Built for job seekers and campus placements
          </div>

          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-bold tracking-tight text-ink-heading dark:text-slate-100 sm:text-5xl md:text-6xl">
            Sharpen your resume and{' '}
            <span className="bg-primary-gradient bg-clip-text text-transparent">
              walk into every interview ready
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-body dark:text-slate-300 sm:text-lg">
            Smart Career Assistant reviews your resume against the roles you
            want, runs realistic AI mock interviews, and gives specific feedback
            you can act on right away.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-gradient px-6 py-3 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90 sm:w-auto"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-gradient px-6 py-3 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90 sm:w-auto"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200/60 bg-white px-6 py-3 text-sm font-semibold text-ink-heading shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 sm:w-auto"
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Features section */}
        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-ink-heading dark:text-slate-100 sm:text-3xl">
              Everything you need to prep smarter
            </h2>
            <p className="mt-3 text-sm text-ink-muted dark:text-slate-400 sm:text-base">
              Three focused tools designed to turn guesswork into steady
              progress.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map(({ icon: Icon, iconBg, title, description }) => (
              <div
                key={title}
                className="card p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-soft ${iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted dark:text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/60 py-8 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-sm text-ink-muted dark:text-slate-400 sm:flex-row sm:px-6">
          <p>&copy; {new Date().getFullYear()} Smart Career Assistant</p>
          <p>AI-powered resume reviews &amp; mock interviews</p>
        </div>
      </footer>
    </div>
  );
}
