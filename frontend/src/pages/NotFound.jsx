import { Link } from 'react-router-dom';
import { Home, LayoutDashboard } from 'lucide-react';
import usePageTitle from '../hooks/usePageTitle.js';

export default function NotFound() {
  usePageTitle('Page Not Found');

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-16">
      <div className="card max-w-md p-10 text-center">
        <p className="bg-primary-gradient bg-clip-text text-7xl font-bold text-transparent">
          404
        </p>
        <h1 className="mt-4 text-2xl font-bold text-ink-heading dark:text-slate-100">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-ink-muted dark:text-slate-400">
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/60 bg-white px-5 py-2.5 text-sm font-semibold text-ink-heading transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
