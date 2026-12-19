export default function SkillChips({ skills }) {
  const skillList = (skills || '')
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);

  if (skillList.length === 0) {
    return (
      <p className="text-sm text-ink-muted dark:text-slate-400">
        No skills added yet.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {skillList.map((skill, index) => (
        <span
          key={`${skill}-${index}`}
          className="rounded-full bg-badge-bg px-3 py-1 text-xs font-medium text-badge-text dark:bg-primary-blue/20 dark:text-primary-cyan"
        >
          {skill}
        </span>
      ))}
    </div>
  );
}
