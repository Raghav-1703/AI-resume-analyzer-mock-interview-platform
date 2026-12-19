import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Moon, Sparkles, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const publicLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/about', label: 'About' },
  { to: '/login', label: 'Login' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? 'text-badge-text dark:text-primary-cyan'
        : 'text-ink-body hover:text-ink-heading dark:text-slate-300 dark:hover:text-slate-100'
    }`;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5 text-base font-semibold text-ink-heading dark:text-slate-100"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-gradient text-white shadow-soft">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="whitespace-nowrap">Smart Career Assistant</span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-6 md:flex">
          {!user &&
            publicLinks.map(({ to, label }) => (
              <NavLink key={to} to={to} className={linkClass}>
                {label}
              </NavLink>
            ))}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/60 text-ink-body transition-colors hover:bg-slate-100 hover:text-ink-heading dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {user ? (
            <Link
              to="/dashboard"
              className="rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              to="/register"
              className="rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
            >
              Register
            </Link>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/60 text-ink-body transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/60 text-ink-body transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="border-t border-slate-200/60 bg-white/95 px-4 pb-4 pt-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden">
          <div className="flex flex-col gap-3">
            {!user &&
              publicLinks.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-badge-bg text-badge-text dark:bg-primary-cyan/15 dark:text-primary-cyan'
                        : 'text-ink-body hover:bg-slate-100 hover:text-ink-heading dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}

            {user ? (
              <Link
                to="/dashboard"
                onClick={closeMenu}
                className="mt-1 rounded-xl bg-primary-gradient px-4 py-2.5 text-center text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                to="/register"
                onClick={closeMenu}
                className="mt-1 rounded-xl bg-primary-gradient px-4 py-2.5 text-center text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90"
              >
                Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
