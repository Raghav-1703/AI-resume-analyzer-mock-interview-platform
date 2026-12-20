import { NavLink, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Map,
  MessageSquareCode,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/resumes', label: 'Resumes', icon: FileText },
  {
    to: '/interviews',
    label: 'Interviews',
    icon: MessageSquareCode,
  },
  {
    to: '/roadmap',
    label: 'Skill Roadmap',
    icon: Map,
  },
  {
    to: '/jobs',
    label: 'Job Matches',
    icon: Briefcase,
    disabled: true,
  },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onCloseMobile?.();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile backdrop overlay */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200/60 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:z-30 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'lg:w-[72px]' : 'lg:w-64'}`}
      >
        {/* Circular collapse toggle button (desktop edge) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3.5 top-7 hidden h-7 w-7 items-center justify-center rounded-full border border-slate-200/80 bg-white text-ink-body shadow-sm transition-colors hover:bg-slate-100 hover:text-ink-heading dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-slate-100 lg:flex"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>

        {/* Brand header */}
        <div
          className={`flex items-center justify-between border-b border-slate-200/60 px-4 py-5 dark:border-slate-800 ${
            collapsed ? 'lg:justify-center lg:px-2' : ''
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              title={collapsed ? 'Smart Career Assistant' : undefined}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-gradient text-sm font-bold text-white shadow-soft"
            >
              SC
            </div>
            <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <p className="truncate text-sm font-bold text-ink-heading dark:text-slate-100">
                Smart Career Assistant
              </p>
              <p className="truncate text-xs text-ink-muted dark:text-slate-400">
                Career Prep Platform
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-slate-100 hover:text-ink-heading dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
          {navItems.map(({ to, label, icon: Icon, disabled }) => {
            if (disabled) {
              return (
                <div
                  key={to}
                  aria-disabled="true"
                  title={collapsed ? `${label} (Soon)` : undefined}
                  className={`flex cursor-not-allowed items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted/70 dark:text-slate-500 ${
                    collapsed ? 'lg:justify-center lg:px-0' : ''
                  }`}
                >
                  <span className="flex items-center gap-3 truncate">
                    <Icon className="h-5 w-5 shrink-0" />
                    <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                      {label}
                    </span>
                  </span>
                  <span
                    className={`rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-muted dark:bg-slate-800 dark:text-slate-400 ${
                      collapsed ? 'lg:hidden' : ''
                    }`}
                  >
                    Soon
                  </span>
                </div>
              );
            }

            return (
              <NavLink
                key={to}
                to={to}
                onClick={onCloseMobile}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    collapsed ? 'lg:justify-center lg:px-0' : ''
                  } ${
                    isActive
                      ? 'bg-primary-gradient text-white shadow-soft'
                      : 'text-ink-body hover:bg-slate-100 hover:text-ink-heading dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                  {label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom logout button */}
        <div className="border-t border-slate-200/60 p-3 dark:border-slate-800">
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 ${
              collapsed ? 'lg:justify-center lg:px-0' : ''
            }`}
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
              Logout
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
