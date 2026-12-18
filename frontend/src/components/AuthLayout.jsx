import { FileText, MessageSquareCode, TrendingUp } from 'lucide-react';

const highlights = [
  {
    icon: FileText,
    title: 'Instant resume checks',
    description:
      'Spot missing keywords and structure issues tailored to your target role.',
  },
  {
    icon: MessageSquareCode,
    title: 'Role-specific mock interviews',
    description:
      'Rehearse realistic questions shaped around your actual projects and skills.',
  },
  {
    icon: TrendingUp,
    title: 'Clear next steps',
    description:
      'Track strengths and focus your prep with concise, practical feedback.',
  },
];

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* Left gradient branding panel (hidden on mobile) */}
      <aside className="relative hidden flex-col justify-center overflow-hidden bg-primary-gradient p-12 text-white lg:flex xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-cyan-200/15 blur-3xl"
        />

        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center rounded-full bg-white/20 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            Your AI career prep workspace
          </span>

          <h2 className="mt-6 text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Prep with clarity, not guesswork.
          </h2>

          <p className="mt-4 text-base leading-relaxed text-white/85">
            Build a sharper resume, rehearse realistic interviews, and turn
            every practice session into measurable progress.
          </p>

          <ul className="mt-10 space-y-5">
            {highlights.map(({ icon: Icon, title: itemTitle, description }) => (
              <li key={itemTitle} className="flex items-start gap-4">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                  <Icon className="h-5 w-5 text-white" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {itemTitle}
                  </h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-white/80">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Right form panel */}
      <main className="flex items-center justify-center px-4 py-12 sm:px-6 lg:px-10">
        <div className="card w-full max-w-md p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-ink-heading dark:text-slate-100">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}
