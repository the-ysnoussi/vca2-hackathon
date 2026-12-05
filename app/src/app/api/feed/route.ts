import { getSession } from "../../../lib/auth";
import { getStore } from "../../../lib/data";
import { getFeedForUser } from "../../../lib/engine";
import { apiQuerySchema } from "../../../lib/engine/validation";

const headers = { "Cache-Control": "no-store" };
const fail = (status: number, error: string) => Response.json({ error }, { status, headers });

/** GET /api/feed: the session user's field feed. `?field=` is only honoured for supplier and admin. */
export async function GET(request: Request) {
  // Read the session outside try/catch: during the build's prerender, cookies() aborts and must not be swallowed.
  const session = await getSession();
  if (!session) return fail(401, "Connecte-toi pour voir le fil.");
  try {

    const query = apiQuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    if (!query.success) return fail(400, "Cette demande n'est pas valide.");
    const { field, limit } = query.data;

    if (session.access === "supplier" || session.access === "admin") {
      if (!field) return fail(400, "Indique le métier à afficher.");
      return Response.json({ items: await getStore().listFeed(field, { limit }) }, { headers });
    }
    return Response.json({ items: await getFeedForUser(session.userId, { limit }) }, { headers });
  } catch (error) {
    console.error("GET /api/feed failed", error);
    return fail(500, "Le fil ne se charge pas pour le moment. Réessaie dans un instant.");
  }
}
