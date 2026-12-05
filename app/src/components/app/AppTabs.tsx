"use client";
// placeholder: Lane A restyles
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/app/fil", label: "Le fil" },
  { href: "/app/carte", label: "Ma carte" },
  { href: "/app/tuteur", label: "Le tuteur" },
];

export function AppTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigation principale" className="flex gap-4 border-b px-4">
      {TABS.map((tab) => {
        const current = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={current ? "page" : undefined}
            className={current ? "border-b-2 py-3 font-semibold" : "py-3"}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
