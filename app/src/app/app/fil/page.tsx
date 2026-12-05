import { Suspense } from "react";
import { FeedList } from "@/components/app/FeedList";
import { requireAccess } from "@/lib/auth";
import { getFeedForUser } from "@/lib/engine";

export const metadata = { title: "Le fil" };

async function Feed() {
  const session = await requireAccess(["employee"]);
  const items = await getFeedForUser(session.userId);
  return <FeedList items={items} />;
}

export default function FeedPage() {
  return (
    <main>
      <h1 className="mb-4 text-xl font-semibold">Le fil</h1>
      <Suspense fallback={<p role="status">Chargement du fil…</p>}>
        <Feed />
      </Suspense>
    </main>
  );
}
