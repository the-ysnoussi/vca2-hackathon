import type { CSSProperties, ReactNode } from 'react';
import { ROMAN, type Gender, type Role } from '@/components/flow/content';
import styles from './card.module.css';

type Props = {
  role: Role;
  gender: Gender;
  /** 1-based level, shown as a Roman numeral. */
  level?: number;
  /** Skills mastered: each one lights a gem on the frame's corners (0–4). */
  lit?: number;
  /** Highlight the numeral (level just went up). */
  levelUp?: boolean;
  /** Back face: when given, the card can flip. */
  back?: ReactNode;
  flipped?: boolean;
  className?: string;
};

export const roleVars = (role: Role) => ({ '--c': role.color, '--t': role.tint }) as CSSProperties;

/** A role as a tarot card: faceted character in a hairline frame drawn in code (style guide §2). */
export function RoleCard({ role, gender, level = 1, lit = 0, levelUp, back, flipped, className }: Props) {
  return (
    <div className={`${styles.card} ${flipped ? styles.flipped : ''} ${className ?? ''}`} style={roleVars(role)}>
      <div className={styles.face}>
        {[0, 1, 2, 3].map((i) => (
          <b key={i} className={`${styles.gem} ${i < lit ? styles.lit : ''}`} />
        ))}
        <div className={`${styles.num} ${levelUp ? styles.up : ''}`}>{ROMAN[level - 1]}</div>
        <div className={styles.arch} />
        {/* eslint-disable-next-line @next/next/no-img-element -- composited with multiply over the arch */}
        <img className={styles.art} src={role.image[gender]} alt="" draggable={false} />
        <div className={styles.name}>{role.name[gender]}</div>
      </div>
      {back && <div className={`${styles.face} ${styles.back}`}>{back}</div>}
    </div>
  );
}
