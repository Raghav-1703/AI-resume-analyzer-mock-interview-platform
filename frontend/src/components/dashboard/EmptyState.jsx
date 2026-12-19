export default function EmptyState({
  icon: Icon,
  title,
  description,
  buttonLabel,
  disabled = false,
  onClick,
}) {
  return (
    <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center dark:border-slate-700">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-badge-bg text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-ink-heading dark:text-slate-100">
        {title}
      </p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted dark:text-slate-400">
        {description}
      </p>
      {buttonLabel && (
        <button
          type="button"
          disabled={disabled}
          onClick={onClick}
          className="mt-4 rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {buttonLabel}
        </button>
      )}
    </div>
  );
}
