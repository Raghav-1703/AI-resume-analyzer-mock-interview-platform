import { NavLink, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquareCode,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/resumes', label: 'Resumes', icon: FileText },
  {
    to: '/interviews',
    label: 'Interviews',
    icon: MessageSquareCode,
    disabled: true,
  },
  {
    to: '/jobs',
    label: 'Job Matches',
    icon: Briefcase,
    disabled: true,
  },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-slate-200/60 bg-white dark:border-slate-800 dark:bg-slate-900">
      {/* Brand header */}
      <div className="flex items-center gap-3 border-b border-slate-200/60 px-4 py-5 dark:border-slate-800">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-gradient text-sm font-bold text-white shadow-soft">
          SC
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink-heading dark:text-slate-100">
            Smart Career Assistant
          </p>
          <p className="truncate text-xs text-ink-muted dark:text-slate-400">
            Career Prep Platform
          </p>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
        {navItems.map(({ to, label, icon: Icon, disabled }) => {
          if (disabled) {
            return (
              <div
                key={to}
                aria-disabled="true"
                className="flex cursor-not-allowed items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted/70 dark:text-slate-500"
              >
                <span className="flex items-center gap-3 truncate">
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-muted dark:bg-slate-800 dark:text-slate-400">
                  Soon
                </span>
              </div>
            );
          }

          return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-primary-gradient text-white shadow-soft'
                    : 'text-ink-body hover:bg-slate-100 hover:text-ink-heading dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom logout button */}
      <div className="border-t border-slate-200/60 p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span className="truncate">Logout</span>
        </button>
      </div>
    </aside>
  );
}
