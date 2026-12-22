import { NextResponse } from "next/server";
import { z } from "zod";
import { getFallbackDebrief } from "@/lib/fallback-cases";
import { generateStructuredJson, getGeminiConfig } from "@/lib/gemini";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { DebriefRequestSchema, DebriefResponseSchema } from "@/lib/schemas";

export const runtime = "nodejs";

const DEBRIEF_TIMEOUT_MS = 7000;

const DebriefModelPayloadSchema = z.object({
  rankTitle: z.string().trim().min(1).max(80),
  headline: z.string().trim().min(1).max(220),
  realLifeTakeaways: z.array(z.string().trim().min(1).max(240)).min(2).max(5),
});

const DEBRIEF_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["rankTitle", "headline", "realLifeTakeaways"],
  properties: {
    rankTitle: {
      type: "string",
      description: "Short proctor rank title based on performance.",
    },
    headline: {
      type: "string",
      description: "One-sentence verdict summarizing the contest shift.",
    },
    realLifeTakeaways: {
      type: "array",
      minItems: 3,
      maxItems: 4,
      items: { type: "string" },
      description:
        "Actionable takeaways connecting game decisions to real college lab proctoring and SEB setup.",
    },
  },
};

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 },
    );
  }

  const parsedRequest = DebriefRequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json(
      { error: "Invalid debrief request payload" },
      { status: 400 },
    );
  }

  const stats = parsedRequest.data;
  const fallback = getFallbackDebrief(stats);

  const clientIp = getClientIp(request.headers);
  const rateLimit = checkRateLimit(`debrief:${clientIp}`);
  if (!rateLimit.allowed) {
    return NextResponse.json(fallback, {
      status: 200,
      headers: {
        "X-RateLimit-Remaining": "0",
        "Retry-After": String(rateLimit.retryAfterSec),
      },
    });
  }

  const gemini = getGeminiConfig();
  if (!gemini) {
    return NextResponse.json(fallback, { status: 200 });
  }

  const systemInstruction = [
    "You are a senior contest systems coach debriefing a college lab proctor after a LAB LOCKDOWN shift.",
    "Map the player's in-game metrics directly to real-world offline coding contest ops:",
    "avoiding blind locks on honest students, pre-testing Safe Exam Browser URL/compiler rules, and keeping Wi-Fi/offline mirrors resilient.",
    "Be concise, tactical, and plain ASCII with zero emojis.",
  ].join(" ");

  const userPrompt = [
    `Run outcome: won=${stats.won}, score=${stats.score}, durationSec=${Math.round(stats.durationSec)}.`,
    `Meters left: integrity=${Math.round(stats.integrityLeft)}%, trust=${Math.round(stats.trustLeft)}%.`,
    `Actions: cheatsCaught=${stats.cheatsCaught}, falseAlarmsCleared=${stats.falseAlarmsCleared}, blindLockMistakes=${stats.blindLockMistakes}, routersFixed=${stats.routersFixed}, filtersFixed=${stats.filtersFixed}.`,
    "Return rankTitle, headline, and 3 concrete realLifeTakeaways.",
  ].join("\n");

  try {
    const rawJson = await generateStructuredJson({
      apiKey: gemini.apiKey,
      model: gemini.model,
      systemInstruction,
      userPrompt,
      responseJsonSchema: DEBRIEF_JSON_SCHEMA,
      timeoutMs: DEBRIEF_TIMEOUT_MS,
    });

    const modelPayload = DebriefModelPayloadSchema.safeParse(rawJson);
    if (!modelPayload.success) {
      console.warn("[debrief] schema validation failed; serving fallback");
      return NextResponse.json(fallback, { status: 200 });
    }

    const validatedResponse = DebriefResponseSchema.safeParse({
      aiPowered: true,
      rankTitle: modelPayload.data.rankTitle,
      headline: modelPayload.data.headline,
      realLifeTakeaways: modelPayload.data.realLifeTakeaways,
    });

    if (!validatedResponse.success) {
      console.warn("[debrief] response assembly failed; serving fallback");
      return NextResponse.json(fallback, { status: 200 });
    }

    return NextResponse.json(validatedResponse.data, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.name : "unknown_error";
    console.warn(`[debrief] Gemini request failed (${message}); serving fallback`);
    return NextResponse.json(fallback, { status: 200 });
  }
}
