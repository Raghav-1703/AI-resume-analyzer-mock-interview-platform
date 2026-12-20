export default function QuickActionCard({
  icon: Icon,
  iconBg,
  title,
  description,
  buttonLabel,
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
          onClick={onClick}
          className="rounded-xl bg-primary-gradient px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}
