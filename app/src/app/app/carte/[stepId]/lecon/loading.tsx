import styles from "@/components/lesson/lesson.module.css";

export default function LessonLoading() {
  return (
    <main className={styles.waiting} role="status">
      {/* eslint-disable-next-line @next/next/no-img-element -- painted hourglass */}
      <img src="/icons/loading.webp" alt="" />
      <p>On ouvre ta leçon…</p>
    </main>
  );
}
