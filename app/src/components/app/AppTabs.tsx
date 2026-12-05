"use client";
// The employee's three windows, each named by its painted object.
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./shell.module.css";

const TABS = [
  { href: "/app/fil", label: "Le fil", icon: "tab-fil" },
  { href: "/app/carte", label: "Ma carte", icon: "tab-carte" },
  { href: "/app/tuteur", label: "Le tuteur", icon: "tab-tuteur" },
];

export function AppTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Navigation principale" className={styles.tabs}>
      {TABS.map((tab) => {
        const current = pathname.startsWith(tab.href);
        return (
          <Link key={tab.href} href={tab.href} aria-current={current ? "page" : undefined} className={styles.tab}>
            {/* eslint-disable-next-line @next/next/no-img-element -- painted icon */}
            <img src={`/icons/${tab.icon}.webp`} alt="" width={34} height={34} />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
