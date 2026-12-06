import { z } from "zod";
import { AiUnavailableError, getAiProvider, type AiMessage } from "@/lib/ai";
import { getSession } from "@/lib/auth";
import { getStore } from "@/lib/data";
import { getAgentSpec } from "@/lib/agents/registry";
import { modelForTier } from "@/lib/agents/run";
import { buildTutorSystem, fallbackAnswer, loadTutorContext } from "@/lib/engine/tutor";
import { checkRateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  message: z.string().trim().min(1).max(2000),
  stepId: z.string().trim().min(1).max(100).optional(),
  stationId: z.string().trim().min(1).max(100).optional(),
});
const HISTORY_LIMIT = 20;

const textHeaders = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" };
const plain = (message: string, status: number, extra?: Record<string, string>) =>
  new Response(message, { status, headers: { ...textHeaders, ...extra } });

export async function POST(request: Request): Promise<Response> {
  const session = await getSession().catch(() => null);
  if (!session) return plain("Ta session a expiré. Reconnecte-toi pour continuer.", 401);
  if (session.access !== "employee" && session.access !== "admin") {
    return plain("Le tuteur est réservé aux employés.", 403);
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return plain("Écris ta question (2000 caractères maximum).", 400);
  const { message, stepId, stationId } = parsed.data;

  const limit = checkRateLimit(session.userId);
  if (!limit.allowed) {
    return plain("Tu poses beaucoup de questions d'un coup. Laisse-moi quelques minutes et reviens.", 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  const store = getStore();
  let context;
  let history;
  try {
    [context, history] = await Promise.all([
      loadTutorContext(session.userId),
      store.listTutorMessages(session.userId, { limit: HISTORY_LIMIT }),
    ]);
  } catch (error) {
    console.error("[tutor] failed to load context", error);
    return plain("Je n'arrive pas à charger ton parcours pour le moment. Réessaie dans un instant.", 503);
  }
  if (!context) return plain("Termine d'abord ton accueil pour que je connaisse ton poste.", 409);

  const messages: AiMessage[] = [...history.map((m) => ({ role: m.role, content: m.content })), { role: "user", content: message }];
  await store.addTutorMessage({ userId: session.userId, role: "user", content: message }).catch((error) => {
    console.error("[tutor] failed to save user message", error);
  });

  // Built before streaming starts: context, KB passages and the active lesson are all resolved here (v2).
  const system = await buildTutorSystem(session, message, context, { stepId, stationId }).catch((error) => {
    console.error("[tutor] failed to build the prompt", error);
    return null;
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let answer = "";
      const send = (text: string) => {
        answer += text;
        controller.enqueue(encoder.encode(text));
      };
      try {
        try {
          if (!system) throw new AiUnavailableError("Tutor prompt unavailable");
          const provider = getAiProvider();
          for await (const chunk of provider.chat(messages, {
            system,
            maxTokens: getAgentSpec("tutor").maxTokens,
            // Tier models are Claude ids: an OpenAI-compatible / local model keeps its own.
            model: provider.name === "openai-compatible" ? undefined : modelForTier("smart"),
            signal: request.signal,
          })) {
            send(chunk);
          }
          if (!answer.trim()) throw new AiUnavailableError("Empty answer from provider");
        } catch (error) {
          if (request.signal.aborted) return;
          console.error("[tutor] AI unavailable, using fallback", error);
          // Keep what was already streamed: only append the fallback when nothing reached the user.
          if (!answer) send(fallbackAnswer(message, context));
        }
        if (answer.trim()) {
          await store
            .addTutorMessage({ userId: session.userId, role: "assistant", content: answer })
            .catch((error) => console.error("[tutor] failed to save answer", error));
        }
      } finally {
        try {
          controller.close();
        } catch {
          // already closed or cancelled by the client
        }
      }
    },
  });

  return new Response(stream, { headers: textHeaders });
}
