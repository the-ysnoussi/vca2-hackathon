import styles from "./feed.module.css";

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
      className={styles.follow}
    >
      {followed ? "Suivi" : "Suivre"}
    </button>
  );
}
