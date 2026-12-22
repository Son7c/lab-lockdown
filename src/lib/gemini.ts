import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

export function getGeminiConfig(): { apiKey: string; model: string } | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return null;
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  return { apiKey, model };
}

export async function generateStructuredJson(params: {
  apiKey: string;
  model: string;
  systemInstruction: string;
  userPrompt: string;
  responseJsonSchema: Record<string, unknown>;
  timeoutMs: number;
}): Promise<unknown> {
  const ai = new GoogleGenAI({ apiKey: params.apiKey });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const response = await ai.models.generateContent({
      model: params.model,
      contents: [
        {
          role: "user",
          parts: [{ text: params.userPrompt }],
        },
      ],
      config: {
        systemInstruction: params.systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseJsonSchema: params.responseJsonSchema,
        abortSignal: controller.signal,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new Error("Empty model response");
    }

    return JSON.parse(rawText) as unknown;
  } finally {
    clearTimeout(timer);
  }
}
