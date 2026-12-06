"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logout, resetProgress, useSession } from "@/components/flow/session";
import { Brand } from "@/components/shared/Brand";
import { ModeSwitch } from "@/components/shared/ModeSwitch";
import { IS_MVP } from "@/lib/base";
import { signOut } from "@/lib/auth/actions";
import styles from "./shell.module.css";

// the MVP has no role to pick: it comes with the account
const STEPS = [
  ...(IS_MVP ? [] : [{ key: "/cartes", label: "Ton rôle" }]),
  { key: "/quiz", label: "Ton quiz" },
  { key: "/analyse", label: "L’analyse" },
  { key: "/parcours", label: "Ton parcours" },
  { key: "/pret", label: "Ta formation" },
];

/** `account`: the MVP's signed-in employee (from the server). The demo reads its own session from the browser instead. */
export function Header({
  account = null,
}: {
  account?: { name: string } | null;
}) {
  const path = usePathname();
  const router = useRouter();
  const session = useSession();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) =>
      !menuRef.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  const current = STEPS.findIndex((s) => path.startsWith(s.key));
  // The front door belongs to nobody: the name appears only once a code is entered.
  const atDoor = path === "/" || path.startsWith("/connexion");
  const person = atDoor
    ? undefined
    : IS_MVP
      ? account
        ? { name: account.name, hr: false }
        : undefined
      : session?.person;

  return (
    <>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Pretia, accueil">
          <Brand />
        </Link>
        <div className={styles.right}>
          <ModeSwitch />
          <div className={styles.who} data-on={!!person} ref={menuRef}>
            {person && (
              <>
                <span className={styles.whoName}>{person.name}</span>
                <button
                  className={styles.avatar}
                  onClick={() => setMenu((m) => !m)}
                  aria-expanded={menu}
                  aria-label="Mon compte"
                >
                  {person.name[0]}
                </button>
                {menu && (
                  <div className={styles.menu} role="menu">
                    {!person.hr && !IS_MVP && (
                      <button
                        role="menuitem"
                        onClick={() => {
                          resetProgress();
                          setMenu(false);
                          router.push("/cartes");
                        }}
                      >
                        Recommencer l’accueil
                      </button>
                    )}
                    <button
                      role="menuitem"
                      onClick={() => {
                        setMenu(false);
                        if (IS_MVP) void signOut();
                        else {
                          logout();
                          router.push("/");
                        }
                      }}
                    >
                      Se déconnecter
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </header>
      {current >= 0 && (
        <nav className={styles.trail} aria-label="Étapes">
          {STEPS.map((s, i) => (
            <span
              key={s.key}
              className={
                i < current
                  ? styles.done
                  : i === current
                    ? styles.on
                    : undefined
              }
            >
              {i > 0 && <em aria-hidden />}
              <span className={styles.step}>{s.label}</span>
            </span>
          ))}
        </nav>
      )}
    </>
  );
}
