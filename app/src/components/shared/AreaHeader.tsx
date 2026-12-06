// The header of every signed-in area: the same brand line as the onboarding (double hairline, Fell caps),
// an optional navigation in the middle, and the person on the right with a small account menu.
import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/lib/auth/actions";
import { Brand } from "@/components/shared/Brand";
import { ModeSwitch } from "@/components/shared/ModeSwitch";
import styles from "./area.module.css";

export function AreaHeader({
  title,
  userName,
  meta,
  homeHref = "/",
  nav,
}: {
  title: string;
  userName?: string;
  /** a short line under the name, e.g. "La Marketeuse · Niveau III" */
  meta?: string;
  homeHref?: string;
  nav?: ReactNode;
  /** @deprecated kept for older callers */
  backHref?: string;
}) {
  return (
    <header className={styles.header}>
      <Link
        href={homeHref}
        className={styles.brand}
        aria-label="Pretia, accueil"
      >
        <Brand
          client={
            title === "Espace compétences"
              ? undefined
              : `Halden & Rocher · ${title}`
          }
        />
      </Link>
      {nav ? <div className={styles.nav}>{nav}</div> : <span />}
      <div className={styles.right}>
        <ModeSwitch />
        {userName ? (
          <details className={styles.who}>
            <summary>
              <span className={styles.name}>
                {userName}
                {meta ? <small>{meta}</small> : null}
              </span>
              <span className={styles.avatar} aria-hidden>
                {userName[0]}
              </span>
            </summary>
            <form action={signOut} className={styles.menu}>
              <button type="submit">Se déconnecter</button>
            </form>
          </details>
        ) : null}
      </div>
    </header>
  );
}
