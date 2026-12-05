// Pretia's lockup: the faceted peak with the path that climbs it, the name, and the client firm in small caps.
import styles from './brand.module.css';

export function Brand({ client = 'Halden & Rocher' }: { client?: string }) {
  return (
    <span className={styles.brand}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the brand mark, a tiny SVG */}
      <img src="/brand/pretia-mark.svg" alt="" width={30} height={30} />
      <b>pretia</b>
      {client && <small>{client}</small>}
    </span>
  );
}
