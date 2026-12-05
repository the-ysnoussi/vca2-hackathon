import { Suspense } from "react";
import { TutorChat } from "@/components/app/TutorChat";
import { requireAccess } from "@/lib/auth";
import { getStore } from "@/lib/data";

export const metadata = { title: "Le tuteur" };

async function Tutor() {
  const session = await requireAccess(["employee"]);
  const history = await getStore().listTutorMessages(session.userId, { limit: 50 });
  return <TutorChat history={history} />;
}

export default function TutorPage() {
  return (
    <main>
      <Suspense fallback={<p role="status">Chargement…</p>}>
        <Tutor />
      </Suspense>
    </main>
  );
}
