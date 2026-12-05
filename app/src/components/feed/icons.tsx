import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Base(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={18}
      height={18}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    />
  );
}

export function StarIcon({ filled, ...rest }: IconProps & { filled?: boolean }) {
  return (
    <Base {...rest} fill={filled ? "currentColor" : "none"}>
      <path d="M10 2.8l2.2 4.5 4.9.7-3.6 3.5.9 4.9L10 13.9l-4.4 2.3.9-4.9L2.9 8l4.9-.7L10 2.8z" />
    </Base>
  );
}

export function BookmarkIcon({ filled, ...rest }: IconProps & { filled?: boolean }) {
  return (
    <Base {...rest} fill={filled ? "currentColor" : "none"}>
      <path d="M5.5 3h9a.5.5 0 01.5.5V17l-5-3.4L5 17V3.5a.5.5 0 01.5-.5z" />
    </Base>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M6 14L14 6M7.5 6H14v6.5" />
    </Base>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="7" y="7" width="9" height="9" rx="1.5" />
      <path d="M13 7V4.5A1.5 1.5 0 0011.5 3h-7A1.5 1.5 0 003 4.5v7A1.5 1.5 0 004.5 13H7" />
    </Base>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </Base>
  );
}
