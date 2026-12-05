// Painted hourglass while a page loads.
export function LoadingPanel() {
  return (
    <div role="status" style={{ display: "grid", justifyItems: "center", gap: 8, padding: "90px 0" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- painted hourglass */}
      <img src="/icons/loading.webp" alt="" width={100} height={100} />
      <p style={{ font: "italic 400 20px var(--font-fell)", margin: 0 }}>Un instant…</p>
    </div>
  );
}
