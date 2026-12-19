export default function StatCard({ icon: Icon, value, label, iconBg }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-soft ${iconBg}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-ink-heading dark:text-slate-100">
          {value}
        </p>
        <p className="text-xs font-medium text-ink-muted dark:text-slate-400">
          {label}
        </p>
      </div>
    </div>
  );
}
