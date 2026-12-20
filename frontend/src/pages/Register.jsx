import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import usePageTitle from '../hooks/usePageTitle.js';

const inputBase =
  'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink-heading placeholder:text-ink-muted/70 transition-colors focus:outline-none focus:ring-2 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

const inputState = (hasError) =>
  hasError
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
    : 'border-slate-200 focus:border-badge-text focus:ring-badge-text/20 dark:border-slate-700 dark:focus:border-primary-cyan dark:focus:ring-primary-cyan/20';

export default function Register() {
  usePageTitle('Register');
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      full_name: '',
      email: '',
      password: '',
      target_role: '',
      skills: '',
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerUser({
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        password: values.password,
        target_role: values.target_role.trim(),
        skills: values.skills.trim(),
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const data = err.response?.data;
      const message =
        data?.details?.[0]?.message ||
        data?.error ||
        'Could not create your account. Please try again.';
      setServerError(message);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start analyzing resumes and practicing interviews in minutes."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="full_name"
            className="block text-sm font-medium text-ink-heading dark:text-slate-200"
          >
            Full Name
          </label>
          <input
            id="full_name"
            type="text"
            autoComplete="name"
            placeholder="Ada Lovelace"
            className={`${inputBase} ${inputState(Boolean(errors.full_name))}`}
            {...register('full_name', {
              required: 'Full name is required',
              validate: (v) =>
                v.trim().length > 0 || 'Full name cannot be blank',
            })}
          />
          {errors.full_name && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.full_name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-ink-heading dark:text-slate-200"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={`${inputBase} ${inputState(Boolean(errors.email))}`}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please enter a valid email address',
              },
            })}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-ink-heading dark:text-slate-200"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className={`${inputBase} pr-10 ${inputState(Boolean(errors.password))}`}
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters',
                },
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-ink-muted transition-colors hover:text-ink-heading dark:text-slate-400 dark:hover:text-slate-200"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="target_role"
            className="block text-sm font-medium text-ink-heading dark:text-slate-200"
          >
            Target Role
          </label>
          <input
            id="target_role"
            type="text"
            placeholder="e.g. Full-Stack Developer"
            className={`${inputBase} ${inputState(Boolean(errors.target_role))}`}
            {...register('target_role', {
              required: 'Target role is required',
              validate: (v) =>
                v.trim().length > 0 || 'Target role cannot be blank',
            })}
          />
          {errors.target_role && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.target_role.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="skills"
            className="block text-sm font-medium text-ink-heading dark:text-slate-200"
          >
            Skills
          </label>
          <textarea
            id="skills"
            rows={3}
            placeholder="React, Node.js, PostgreSQL, SQL"
            className={`${inputBase} resize-none ${inputState(Boolean(errors.skills))}`}
            {...register('skills', {
              required: 'Please list at least one skill',
              validate: (v) =>
                v.trim().length > 0 || 'Please list at least one skill',
            })}
          />
          <p className="mt-1 text-xs text-ink-muted dark:text-slate-400">
            Separate skills with commas
          </p>
          {errors.skills && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {errors.skills.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-gradient px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            'Create Account'
          )}
        </button>

        <p className="pt-2 text-center text-sm text-ink-muted dark:text-slate-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-badge-text hover:underline dark:text-primary-cyan"
          >
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
