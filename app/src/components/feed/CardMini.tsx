import type { FeedMe } from "./types";
import { FAMILY_COLORS, toRoman } from "./format";

/** The one memorable element: the learner's role card as a small antique frame. */
export function CardMini({ me }: { me: FeedMe }) {
  const colors = FAMILY_COLORS[me.family ?? "creatifs"];
  const corner =
    "absolute h-[11px] w-[11px] rotate-45 border border-[color:var(--ink)] bg-[color:var(--mist)]";
  return (
    <section
      aria-label="Ma carte"
      className="relative border border-[color:var(--ink)] bg-[#FBF8F1] p-[6px]"
    >
      <span aria-hidden="true" className={`${corner} -left-[7px] -top-[7px]`} />
      <span aria-hidden="true" className={`${corner} -right-[7px] -top-[7px]`} />
      <span aria-hidden="true" className={`${corner} -bottom-[7px] -left-[7px]`} />
      <span aria-hidden="true" className={`${corner} -bottom-[7px] -right-[7px]`} />
      <div className="border border-[color:var(--ink)] px-4 pb-4 pt-3 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[color:var(--ink-soft)]">
          Niveau
        </p>
        <p
          className="mt-0.5 font-[family-name:var(--f-card)] text-[44px] leading-none text-[color:var(--ink)]"
          aria-label={`Niveau ${me.level}`}
        >
          {toRoman(me.level)}
        </p>
        <span
          aria-hidden="true"
          className="mx-auto mt-3 block h-[3px] w-10 rounded-full"
          style={{ background: colors.accent }}
        />
        <p className="mt-3 font-[family-name:var(--f-card)] text-[22px] leading-tight text-[color:var(--ink)]">
          {me.cardTitle ?? me.roleTitle ?? "Ta carte"}
        </p>
        <div className="mt-3 border-t border-[color:var(--line)] pt-3">
          <p className="font-[family-name:var(--f-head)] text-[15px] font-bold text-[color:var(--ink)]">
            {me.name}
          </p>
          {me.roleTitle ? (
            <p className="mt-0.5 text-[13px] text-[color:var(--ink-soft)]">{me.roleTitle}</p>
          ) : null}
          {me.companyName ? (
            <p className="text-[13px] text-[color:var(--ink-soft)]">{me.companyName}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
