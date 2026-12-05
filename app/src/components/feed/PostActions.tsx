import { BookmarkIcon, StarIcon } from "./icons";
import { colleaguesLabel } from "./format";
import styles from "./feed.module.css";

interface Props {
  starred: boolean;
  saved: boolean;
  starCount: number;
  onStar: () => void;
  onSave: () => void;
}

export function PostActions({ starred, saved, starCount, onStar, onSave }: Props) {
  return (
    <>
      <button type="button" aria-pressed={starred} onClick={onStar} className={styles.act}>
        <span key={String(starred)} className={starred ? styles.pop : undefined} style={{ display: "inline-flex" }}>
          <StarIcon filled={starred} width={17} height={17} />
        </span>
        Utile
        {starCount > 0 ? <small>· {colleaguesLabel(starCount)}</small> : null}
      </button>
      <button type="button" aria-pressed={saved} onClick={onSave} className={styles.act}>
        <BookmarkIcon filled={saved} width={17} height={17} />
        {saved ? "Enregistré" : "Enregistrer"}
      </button>
    </>
  );
}
