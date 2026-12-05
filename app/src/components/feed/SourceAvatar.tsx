import { monogram } from "./format";
import styles from "./feed.module.css";

/** A source's initial on a small diamond, like the firm's seal. */
export function SourceAvatar({ name }: { name: string; size?: number }) {
  return (
    <span aria-hidden="true" className={styles.mono}>
      {monogram(name).slice(0, 1)}
    </span>
  );
}
