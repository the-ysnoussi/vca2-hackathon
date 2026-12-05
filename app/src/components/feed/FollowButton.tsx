const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]";

export function FollowButton({
  name,
  followed,
  onToggle,
}: {
  name: string;
  followed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={followed}
      aria-label={`${followed ? "Ne plus suivre" : "Suivre"} ${name}`}
      onClick={onToggle}
      className={`rounded px-1 text-sm font-medium underline-offset-4 transition-colors duration-[250ms] hover:underline ${FOCUS} ${
        followed ? "text-[color:var(--ink-soft)]" : "text-[color:var(--ink)]"
      }`}
    >
      {followed ? "Suivi" : "Suivre"}
    </button>
  );
}
