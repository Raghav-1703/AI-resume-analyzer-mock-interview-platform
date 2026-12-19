export default function DashboardSkeleton() {
  return (
    <main
      aria-label="Loading dashboard"
      className="mx-auto max-w-6xl animate-pulse space-y-8 px-4 py-8 sm:px-6"
    >
      {/* Header skeleton */}
      <div className="space-y-2.5">
        <div className="h-8 w-64 rounded-lg bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-48 rounded-lg bg-slate-200 dark:bg-slate-700" />
      </div>

      {/* Profile summary skeleton (top, wide) */}
      <div className="card p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 shrink-0 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="space-y-2">
              <div className="h-5 w-40 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="flex flex-wrap gap-3">
                <div className="h-4 w-44 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 lg:max-w-md lg:pl-6">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-6 w-20 rounded-full bg-slate-200 dark:bg-slate-700"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Stat cards skeleton */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="card flex items-center gap-4 p-5">
            <div className="h-12 w-12 shrink-0 rounded-xl bg-slate-200 dark:bg-slate-700" />
            <div className="flex-1 space-y-2">
              <div className="h-6 w-14 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions skeleton */}
      <div>
        <div className="mb-4 h-5 w-32 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="card space-y-4 p-6">
              <div className="h-11 w-11 rounded-xl bg-slate-200 dark:bg-slate-700" />
              <div className="space-y-2">
                <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-700" />
              </div>
              <div className="h-9 w-28 rounded-xl bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      </div>

      {/* Side-by-side panels skeleton */}
      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2].map((item) => (
          <div key={item} className="card space-y-4 p-6">
            <div className="h-5 w-44 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="h-40 rounded-xl bg-slate-200/70 dark:bg-slate-700/60" />
          </div>
        ))}
      </div>
    </main>
  );
}
