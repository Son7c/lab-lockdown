import { NextResponse } from "next/server";
import { z } from "zod";
import { getFallbackDirectorResponse } from "@/lib/fallback-cases";
import { generateStructuredJson, getGeminiConfig } from "@/lib/gemini";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  DirectorRequestSchema,
  DirectorResponseSchema,
  InspectionCaseSchema,
  TargetZoneEnum,
} from "@/lib/schemas";

export const runtime = "nodejs";

const DIRECTOR_TIMEOUT_MS = 8000;

const DirectorModelPayloadSchema = z.object({
  directiveNote: z.string().trim().min(1).max(220),
  targetZone: TargetZoneEnum,
  cases: z.array(InspectionCaseSchema).min(5).max(8),
});

const DIRECTOR_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["directiveNote", "targetZone", "cases"],
  properties: {
    directiveNote: {
      type: "string",
      description: "One concise tactical line explaining wave adaptation.",
    },
    targetZone: {
      type: "string",
      enum: ["LEFT", "RIGHT", "BACK", "ANY"],
    },
    cases: {
      type: "array",
      minItems: 5,
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "id",
          "seatLabel",
          "studentHandle",
          "windowTitle",
          "urlOrProcess",
          "codeSnippet",
          "excuse",
          "trueType",
          "reason",
        ],
        properties: {
          id: { type: "string" },
          seatLabel: { type: "string" },
          studentHandle: { type: "string" },
          windowTitle: { type: "string" },
          urlOrProcess: { type: "string" },
          codeSnippet: { type: "string" },
          excuse: { type: "string" },
          trueType: {
            type: "string",
            enum: ["AI_CHEAT", "FALSE_ALARM", "BROKEN_FILTER"],
          },
          reason: { type: "string" },
        },
      },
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

  const parsedRequest = DirectorRequestSchema.safeParse(body);
  if (!parsedRequest.success) {
    return NextResponse.json(
      { error: "Invalid director request payload" },
      { status: 400 },
    );
  }

  const { wave, blindLocks, missedCheats, neglectedZone } = parsedRequest.data;
  const fallback = getFallbackDirectorResponse(wave, neglectedZone);

  const clientIp = getClientIp(request.headers);
  const rateLimit = checkRateLimit(`director:${clientIp}`);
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
    "You are the AI Wave Director for LAB LOCKDOWN, a college 16-PC coding contest proctoring game.",
    "Generate realistic, concise inspection cases in a 4x4 lab grid (seats A1-A4 front, B1-B4 left/mid, C1-C4 right/mid, D1-D4 back).",
    "Balance the 5 cases across AI_CHEAT (hidden proxies, local LLM ports, pasted conversational comments, disguised overlays),",
    "FALSE_ALARM (legitimate VS Code, local g++, offline STL docs, official codeforces problemset),",
    "and BROKEN_FILTER (Safe Exam Browser blocking /submit, local g++, www redirect loop, or localhost IDE bridge).",
    "Keep every field plain ASCII text with zero emojis.",
  ].join(" ");

  const userPrompt = [
    `Generate exactly 5 fresh inspection cases for Wave ${wave} of 3.`,
    `Player telemetry: blindLocks=${blindLocks}, missedCheats=${missedCheats}, neglectedZone=${neglectedZone}.`,
    neglectedZone !== "NONE"
      ? `Bias stealth AI_CHEAT cases toward the ${neglectedZone} zone (e.g. D1-D4 for BACK, A1/B1/C1/D1 for LEFT, A4/B4/C4/D4 for RIGHT).`
      : "Spread cases across the 16-PC lab.",
    blindLocks > 0
      ? "Because the player made blind lock mistakes, include realistic FALSE_ALARM and BROKEN_FILTER lookalikes to reward careful inspection."
      : "Maintain crisp signal clues in urlOrProcess and codeSnippet.",
    "Set targetZone to match where pressure is concentrated and write a single-line directiveNote.",
  ].join("\n");

  try {
    const rawJson = await generateStructuredJson({
      apiKey: gemini.apiKey,
      model: gemini.model,
      systemInstruction,
      userPrompt,
      responseJsonSchema: DIRECTOR_JSON_SCHEMA,
      timeoutMs: DIRECTOR_TIMEOUT_MS,
    });

    const modelPayload = DirectorModelPayloadSchema.safeParse(rawJson);
    if (!modelPayload.success) {
      console.warn("[director] schema validation failed; serving fallback");
      return NextResponse.json(fallback, { status: 200 });
    }

    const validatedResponse = DirectorResponseSchema.safeParse({
      aiPowered: true,
      directiveNote: modelPayload.data.directiveNote,
      targetZone: modelPayload.data.targetZone,
      cases: modelPayload.data.cases.slice(0, 5),
    });

    if (!validatedResponse.success) {
      console.warn("[director] response assembly failed; serving fallback");
      return NextResponse.json(fallback, { status: 200 });
    }

    return NextResponse.json(validatedResponse.data, { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.name : "unknown_error";
    console.warn(`[director] Gemini request failed (${message}); serving fallback`);
    return NextResponse.json(fallback, { status: 200 });
  }
}
