'use client';
// The HR home of the demo: the firm's roles as the deck's cards; a card opens the people of that role in training,
// with the skills they have and the skills left. One page, animated, no reload.
import { useState, type CSSProperties } from 'react';
import { RoleCard } from '@/components/card/RoleCard';
import { ROLES } from '@/components/flow/content';
import type { HrRole } from '@/components/flow/hr-data';
import styles from './hr.module.css';

/** The heading of one role's page: the job family, not a person. */
const TEAM_NAME: Record<string, string> = {
  marketing: 'Le marketing',
  dev: 'Le développement',
  conseil: 'Le conseil',
  commercial: 'Le commercial',
  ops: 'La gestion de projet',
};

const pct = (done: number, total: number) => (total ? Math.round((done / total) * 100) : 0);
const ago = (iso: string | null) => {
  if (!iso) return '';
  const days = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000));
  return days === 0 ? 'aujourd’hui' : days === 1 ? 'hier' : `il y a ${days} jours`;
};

export function HrBoard({ firm, teams }: { firm: string; teams: HrRole[] }) {
  const [open, setOpenState] = useState<string | null>(null);
  const setOpen = (id: string | null) => {
    setOpenState(id);
    scrollTo({ top: 0, behavior: 'smooth' });
  };
  const team = teams.find((t) => t.roleId === open);
  const role = ROLES.find((r) => r.id === open);
  const total = teams.reduce((n, t) => n + t.people.length, 0);

  if (team && role) {
    const avg = Math.round(team.people.reduce((n, p) => n + pct(p.done, p.total), 0) / (team.people.length || 1));
    return (
      <section key={team.roleId} className={styles.team}>
        <button className={styles.back} onClick={() => setOpen(null)}>
          ← Tous les métiers
        </button>
        <header className={styles.teamHead}>
          <span className={styles.miniCard}>
            <RoleCard role={role} gender="F" />
          </span>
          <div>
            <div className="eyebrow">Espace RH · {firm}</div>
            <h1 className="h-fell">{TEAM_NAME[team.roleId] ?? role.name.F}</h1>
            <p className={styles.lede}>
              <b>{team.people.length} {team.people.length > 1 ? 'personnes' : 'personne'} en formation</b> · {avg} % du
              parcours fait en moyenne
            </p>
          </div>
        </header>

        {team.people.length === 0 ? (
          <p className={styles.empty}>Personne n’est encore en formation sur ce métier.</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Employé</th>
                <th scope="col">Formation en cours</th>
                <th scope="col" className={styles.num}>Acquises</th>
                <th scope="col" className={styles.num}>Restantes</th>
                <th scope="col">Parcours</th>
              </tr>
            </thead>
            <tbody>
              {team.people.map((p, i) => (
                <tr key={p.id} style={{ '--i': i } as CSSProperties}>
                  <td>
                    <span className={styles.who}>
                      <i aria-hidden>{p.name[0]}</i>
                      <span>
                        <b>{p.name}</b>
                        <small>{p.title}</small>
                      </span>
                    </span>
                  </td>
                  <td>
                    {p.current ? <span className={styles.current}>{p.current}</span> : <span className={styles.muted}>—</span>}
                    <small className={styles.muted}>{p.last ? `Dernière activité ${ago(p.last)}` : 'Pas encore commencé'}</small>
                  </td>
                  <td className={styles.num}>
                    <b className={styles.done}>{p.done}</b>
                    <small className={styles.numLabel}>acquises</small>
                  </td>
                  <td className={styles.num}>
                    <b>{p.total - p.done}</b>
                    <small className={styles.numLabel}>restantes</small>
                  </td>
                  <td>
                    <span className={styles.bar} aria-label={`${pct(p.done, p.total)} % du parcours`}>
                      <span style={{ '--w': `${pct(p.done, p.total)}%` } as CSSProperties} />
                    </span>
                    <small className={styles.muted}>
                      {p.done} sur {p.total} compétences
                    </small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    );
  }

  return (
    <section className={styles.home}>
      <div className={styles.hero}>
        <div className="eyebrow">Espace RH · {firm}</div>
        <h1 className="h-fell">Les métiers du cabinet</h1>
        <p className="lede">
          {total} personnes en formation. Choisis un métier pour voir où en est chacun.
        </p>
      </div>
      <div className={styles.deck}>
        {teams.map((t, i) => {
          const r = ROLES.find((x) => x.id === t.roleId);
          if (!r) return null;
          const avg = Math.round(t.people.reduce((n, p) => n + pct(p.done, p.total), 0) / (t.people.length || 1));
          return (
            <button key={t.roleId} className={styles.slot} style={{ '--i': i } as CSSProperties} onClick={() => setOpen(t.roleId)}
              aria-label={`${r.name.F} : ${t.people.length} personnes en formation`}>
              <span className={styles.lift}>
                <RoleCard role={r} gender="F" />
              </span>
              <span className={styles.caption}>
                <b>{t.people.length} en formation</b>
                <span className={styles.bar}>
                  <span style={{ '--w': `${avg}%` } as CSSProperties} />
                </span>
                <small>{avg} % du parcours en moyenne</small>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
