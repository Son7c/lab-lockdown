import { z } from "zod";

export const CaseTypeEnum = z.enum([
  "AI_CHEAT",
  "FALSE_ALARM",
  "BROKEN_FILTER",
]);
export type CaseType = z.infer<typeof CaseTypeEnum>;

export const InspectionCaseSchema = z.object({
  id: z.string().trim().min(1).max(64),
  seatLabel: z.string().trim().min(1).max(16),
  studentHandle: z.string().trim().min(1).max(40),
  windowTitle: z.string().trim().min(1).max(120),
  urlOrProcess: z.string().trim().min(1).max(160),
  codeSnippet: z.string().trim().min(1).max(600),
  excuse: z.string().trim().min(1).max(240),
  trueType: CaseTypeEnum,
  reason: z.string().trim().min(1).max(280),
});
export type InspectionCase = z.infer<typeof InspectionCaseSchema>;

export const NeglectedZoneEnum = z.enum(["LEFT", "RIGHT", "BACK", "NONE"]);
export type NeglectedZone = z.infer<typeof NeglectedZoneEnum>;

export const TargetZoneEnum = z.enum(["LEFT", "RIGHT", "BACK", "ANY"]);
export type TargetZone = z.infer<typeof TargetZoneEnum>;

export const DirectorRequestSchema = z.object({
  wave: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  blindLocks: z.number().int().min(0).max(500),
  missedCheats: z.number().int().min(0).max(500),
  neglectedZone: NeglectedZoneEnum,
});
export type DirectorRequest = z.infer<typeof DirectorRequestSchema>;

export const DirectorResponseSchema = z.object({
  aiPowered: z.boolean(),
  directiveNote: z.string().trim().min(1).max(220),
  targetZone: TargetZoneEnum,
  cases: z.array(InspectionCaseSchema).min(1).max(8),
});
export type DirectorResponse = z.infer<typeof DirectorResponseSchema>;

export const DebriefRequestSchema = z.object({
  won: z.boolean(),
  score: z.number().int().min(0).max(1_000_000),
  integrityLeft: z.number().min(0).max(100),
  trustLeft: z.number().min(0).max(100),
  cheatsCaught: z.number().int().min(0).max(500),
  falseAlarmsCleared: z.number().int().min(0).max(500),
  blindLockMistakes: z.number().int().min(0).max(500),
  routersFixed: z.number().int().min(0).max(500),
  filtersFixed: z.number().int().min(0).max(500),
  durationSec: z.number().min(0).max(7200),
});
export type DebriefRequest = z.infer<typeof DebriefRequestSchema>;

export const DebriefResponseSchema = z.object({
  aiPowered: z.boolean(),
  rankTitle: z.string().trim().min(1).max(80),
  headline: z.string().trim().min(1).max(220),
  realLifeTakeaways: z.array(z.string().trim().min(1).max(240)).min(1).max(6),
});
export type DebriefResponse = z.infer<typeof DebriefResponseSchema>;
