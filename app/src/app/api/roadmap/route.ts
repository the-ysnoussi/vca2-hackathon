import { getSession } from "../../../lib/auth";
import { getRoadmapForUser } from "../../../lib/engine";

const headers = { "Cache-Control": "no-store" };
const fail = (status: number, error: string) => Response.json({ error }, { status, headers });

/** GET /api/roadmap: the session user's own roadmap (null when they have no role). */
export async function GET() {
  // Read the session outside try/catch: during the build's prerender, cookies() aborts and must not be swallowed.
  const session = await getSession();
  if (!session) return fail(401, "Connecte-toi pour voir ta carte.");
  try {
    return Response.json({ roadmap: await getRoadmapForUser(session.userId) }, { headers });
  } catch (error) {
    console.error("GET /api/roadmap failed", error);
    return fail(500, "Ta carte ne se charge pas pour le moment. Réessaie dans un instant.");
  }
}
