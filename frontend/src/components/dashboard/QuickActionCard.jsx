export default function QuickActionCard({
  icon: Icon,
  iconBg,
  title,
  description,
  buttonLabel,
  disabled = false,
  onClick,
}) {
  return (
    <div className="card flex flex-col justify-between p-6">
      <div>
        <div
          className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-soft ${iconBg}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-base font-semibold text-ink-heading dark:text-slate-100">
          {title}
        </h3>
        <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400">
          {description}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={onClick}
          className="rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {buttonLabel}
        </button>
        {disabled && (
          <span className="rounded-full bg-badge-bg px-2.5 py-0.5 text-xs font-medium text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan">
            Coming soon
          </span>
        )}
      </div>
    </div>
  );
}
