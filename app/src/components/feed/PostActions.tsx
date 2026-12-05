import { BookmarkIcon, StarIcon } from "./icons";
import { colleaguesLabel } from "./format";

interface Props {
  starred: boolean;
  saved: boolean;
  starCount: number;
  onStar: () => void;
  onSave: () => void;
}

const BTN =
  "inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors duration-[250ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:bg-[#F4F2EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ink)]";

export function PostActions({ starred, saved, starCount, onStar, onSave }: Props) {
  return (
    <div className="flex items-center gap-1 border-t border-[color:var(--line)] pt-2">
      <button
        type="button"
        aria-pressed={starred}
        onClick={onStar}
        className={`${BTN} ${starred ? "text-[#B07A12]" : "text-[color:var(--ink-soft)]"}`}
      >
        <span key={String(starred)} className={starred ? "feed-pop inline-flex" : "inline-flex"}>
          <StarIcon filled={starred} />
        </span>
        <span>Étoile</span>
        {starCount > 0 ? (
          <span className="font-normal text-[color:var(--ink-soft)]">· {colleaguesLabel(starCount)}</span>
        ) : null}
      </button>
      <button
        type="button"
        aria-pressed={saved}
        onClick={onSave}
        className={`${BTN} ${saved ? "text-[color:var(--ink)]" : "text-[color:var(--ink-soft)]"}`}
      >
        <BookmarkIcon filled={saved} />
        <span>{saved ? "Enregistré" : "Enregistrer"}</span>
      </button>
    </div>
  );
}
