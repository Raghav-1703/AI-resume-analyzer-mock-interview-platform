import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Loader2,
  Map as MapIcon,
  MessageSquareCode,
  Save,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';
import {
  changePassword,
  deleteAccount,
  getStats,
  updateProfile,
} from '../services/authService.js';

const inputBase =
  'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink-heading placeholder:text-ink-muted/70 transition-colors focus:outline-none focus:ring-2 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

const inputState = (hasError) =>
  hasError
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
    : 'border-slate-200 focus:border-badge-text focus:ring-badge-text/20 dark:border-slate-700 dark:focus:border-primary-cyan dark:focus:ring-primary-cyan/20';

function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function Profile() {
  usePageTitle('Profile');
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors, isSubmitting: savingProfile },
  } = useForm({
    defaultValues: {
      full_name: user?.full_name || '',
      target_role: user?.target_role || '',
      skills: user?.skills || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    watch: watchPassword,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: savingPassword },
  } = useForm({
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
  });

  useEffect(() => {
    if (user) {
      resetProfile({
        full_name: user.full_name || '',
        target_role: user.target_role || '',
        skills: user.skills || '',
      });
    }
  }, [user, resetProfile]);

  useEffect(() => {
    let isMounted = true;
    async function loadStats() {
      try {
        const data = await getStats();
        if (isMounted) setStats(data.stats);
      } catch {
        // Keep null silently
      } finally {
        if (isMounted) setLoadingStats(false);
      }
    }
    loadStats();
    return () => {
      isMounted = false;
    };
  }, []);

  const onSaveProfile = async (values) => {
    setProfileError('');
    try {
      const data = await updateProfile({
        full_name: values.full_name.trim(),
        target_role: values.target_role.trim(),
        skills: values.skills.trim(),
      });
      setUser(data.user);
      showToast('Profile updated successfully');
    } catch (err) {
      const message =
        err.response?.data?.details?.[0]?.message ||
        err.response?.data?.error ||
        'Could not update profile.';
      setProfileError(message);
      showToast(message, 'error');
    }
  };

  const onSavePassword = async (values) => {
    setPasswordError('');
    setPasswordSuccess('');
    try {
      await changePassword({
        current_password: values.current_password,
        new_password: values.new_password,
      });
      resetPassword();
      setPasswordSuccess('Your password has been updated.');
      showToast('Password updated successfully');
    } catch (err) {
      const message =
        err.response?.data?.details?.[0]?.message ||
        err.response?.data?.error ||
        'Could not update password.';
      setPasswordError(message);
      showToast(message, 'error');
    }
  };

  const handleConfirmDeleteAccount = async (event) => {
    event.preventDefault();
    setDeleteError('');
    if (!deletePassword) {
      setDeleteError('Please enter your password to confirm.');
      return;
    }

    setDeletingAccount(true);
    try {
      await deleteAccount(deletePassword);
      logout();
      showToast('Your account has been deleted');
      navigate('/', { replace: true });
    } catch (err) {
      const message =
        err.response?.data?.error || 'Could not delete your account.';
      setDeleteError(message);
      showToast(message, 'error');
    } finally {
      setDeletingAccount(false);
    }
  };

  const statItems = [
    {
      label: 'Resumes',
      value: loadingStats ? '...' : (stats?.resumes_count ?? 0),
      icon: FileText,
    },
    {
      label: 'Completed Interviews',
      value: loadingStats ? '...' : (stats?.completed_interviews_count ?? 0),
      icon: MessageSquareCode,
    },
    {
      label: 'Roadmaps',
      value: loadingStats ? '...' : (stats?.roadmaps_count ?? 0),
      icon: MapIcon,
    },
    {
      label: 'Member Since',
      value: loadingStats
        ? '...'
        : formatDate(stats?.member_since || user?.created_at),
      icon: Calendar,
    },
  ];

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <section>
        <h2 className="text-3xl font-bold tracking-tight text-ink-heading dark:text-slate-100">
          Profile &amp; Account
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400">
          Update your career details, manage your password, or review your
          activity summary.
        </p>
      </section>

      {/* Stats row */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statItems.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card flex items-center gap-3 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-ink-heading dark:text-slate-100">
                {value}
              </p>
              <p className="truncate text-xs text-ink-muted dark:text-slate-400">
                {label}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Account details card */}
      <section className="card p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-gradient text-white shadow-soft">
            <User className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
              Account Details
            </h3>
            <p className="text-xs text-ink-muted dark:text-slate-400">
              Changes reflect immediately across your Dashboard and sidebar.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleProfileSubmit(onSaveProfile)}
          noValidate
          className="space-y-4"
        >
          {profileError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile_full_name"
                className="block text-sm font-medium text-ink-heading dark:text-slate-200"
              >
                Full Name
              </label>
              <input
                id="profile_full_name"
                type="text"
                className={`${inputBase} ${inputState(
                  Boolean(profileErrors.full_name)
                )}`}
                {...registerProfile('full_name', {
                  required: 'Full name is required',
                  validate: (v) =>
                    v.trim().length > 0 || 'Full name cannot be blank',
                })}
              />
              {profileErrors.full_name && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {profileErrors.full_name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile_email"
                className="block text-sm font-medium text-ink-heading dark:text-slate-200"
              >
                Email
              </label>
              <input
                id="profile_email"
                type="email"
                value={user?.email || ''}
                readOnly
                className={`${inputBase} cursor-not-allowed border-slate-200 bg-slate-100 text-ink-muted dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-400`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile_target_role"
              className="block text-sm font-medium text-ink-heading dark:text-slate-200"
            >
              Target Role
            </label>
            <input
              id="profile_target_role"
              type="text"
              placeholder="e.g. Full-Stack Developer"
              className={`${inputBase} ${inputState(
                Boolean(profileErrors.target_role)
              )}`}
              {...registerProfile('target_role', {
                maxLength: { value: 255, message: 'Target role is too long' },
              })}
            />
            {profileErrors.target_role && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {profileErrors.target_role.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile_skills"
              className="block text-sm font-medium text-ink-heading dark:text-slate-200"
            >
              Skills
            </label>
            <textarea
              id="profile_skills"
              rows={3}
              placeholder="React, Node.js, PostgreSQL, SQL"
              className={`${inputBase} resize-none ${inputState(
                Boolean(profileErrors.skills)
              )}`}
              {...registerProfile('skills')}
            />
            <p className="mt-1 text-xs text-ink-muted dark:text-slate-400">
              Separate skills with commas
            </p>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {savingProfile ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </button>
        </form>
      </section>

      {/* Change password card */}
      <section className="card p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-feature-blue text-white shadow-soft">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-ink-heading dark:text-slate-100">
              Change Password
            </h3>
            <p className="text-xs text-ink-muted dark:text-slate-400">
              Use at least 8 characters and avoid reusing your current password.
            </p>
          </div>
        </div>

        <form
          onSubmit={handlePasswordSubmit(onSavePassword)}
          noValidate
          className="space-y-4"
        >
          {passwordError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              {passwordSuccess}
            </div>
          )}

          <div>
            <label
              htmlFor="current_password"
              className="block text-sm font-medium text-ink-heading dark:text-slate-200"
            >
              Current Password
            </label>
            <div className="relative">
              <input
                id="current_password"
                type={showCurrent ? 'text' : 'password'}
                autoComplete="current-password"
                className={`${inputBase} pr-10 ${inputState(
                  Boolean(passwordErrors.current_password)
                )}`}
                {...registerPassword('current_password', {
                  required: 'Current password is required',
                })}
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={showCurrent ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-ink-muted hover:text-ink-heading dark:text-slate-400"
              >
                {showCurrent ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {passwordErrors.current_password && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {passwordErrors.current_password.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new_password"
                className="block text-sm font-medium text-ink-heading dark:text-slate-200"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="new_password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`${inputBase} pr-10 ${inputState(
                    Boolean(passwordErrors.new_password)
                  )}`}
                  {...registerPassword('new_password', {
                    required: 'New password is required',
                    minLength: {
                      value: 8,
                      message: 'Must be at least 8 characters',
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-ink-muted hover:text-ink-heading dark:text-slate-400"
                >
                  {showNew ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {passwordErrors.new_password && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {passwordErrors.new_password.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm_password"
                className="block text-sm font-medium text-ink-heading dark:text-slate-200"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="confirm_password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`${inputBase} pr-10 ${inputState(
                    Boolean(passwordErrors.confirm_password)
                  )}`}
                  {...registerPassword('confirm_password', {
                    required: 'Please confirm your new password',
                    validate: (val) =>
                      val === watchPassword('new_password') ||
                      'Passwords do not match',
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-ink-muted hover:text-ink-heading dark:text-slate-400"
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {passwordErrors.confirm_password && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {passwordErrors.confirm_password.message}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Password
          </button>
        </form>
      </section>

      {/* Danger zone card */}
      <section className="card border-red-200/80 p-6 dark:border-red-900/50 sm:p-8">
        <h3 className="text-lg font-semibold text-red-600 dark:text-red-400">
          Danger Zone
        </h3>
        <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400">
          Deleting your account permanently removes your profile, uploaded
          resumes, AI reviews, mock interviews, and skill roadmaps.
        </p>
        <button
          type="button"
          onClick={() => {
            setDeletePassword('');
            setDeleteError('');
            setShowDeleteModal(true);
          }}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
        >
          <Trash2 className="h-4 w-4" />
          Delete account
        </button>
      </section>

      {/* Delete account confirmation modal */}
      {showDeleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            aria-hidden="true"
            onClick={() => !deletingAccount && setShowDeleteModal(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
          />

          <form
            onSubmit={handleConfirmDeleteAccount}
            className="card relative z-10 w-full max-w-md space-y-4 p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                id="delete-account-title"
                className="text-lg font-semibold text-ink-heading dark:text-slate-100"
              >
                Confirm account deletion
              </h3>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setShowDeleteModal(false)}
                aria-label="Close modal"
                className="text-ink-muted hover:text-ink-heading dark:text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm text-ink-muted dark:text-slate-400">
              This cannot be undone. Enter your password to permanently delete
              your account and all saved data.
            </p>

            {deleteError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
              >
                {deleteError}
              </div>
            )}

            <div>
              <label
                htmlFor="delete_account_password"
                className="block text-sm font-medium text-ink-heading dark:text-slate-200"
              >
                Password
              </label>
              <input
                id="delete_account_password"
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Enter your password"
                className={`${inputBase} ${inputState(Boolean(deleteError))}`}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setShowDeleteModal(false)}
                className="rounded-xl border border-slate-200/60 bg-white px-4 py-2 text-sm font-medium text-ink-body hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={deletingAccount}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deletingAccount && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Delete Forever
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
