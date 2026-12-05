import { monogram } from "./format";

export function SourceAvatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-[color:var(--line)] bg-[#FBF5E4] font-[family-name:var(--f-head)] font-bold tracking-wide text-[color:var(--ink)]"
    >
      {monogram(name)}
    </span>
  );
}
