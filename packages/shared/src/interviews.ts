export type Interview = Readonly<{ id: string; organizationId: string; applicationId: string; stageId: string; scheduledAt: string; durationMinutes: number; panelMemberIds: readonly string[] }>;
export type Scorecard = Readonly<{ id: string; interviewId: string; interviewerId: string; overallRating: 1 | 2 | 3 | 4 | 5; recommendation: "strong_no" | "no" | "yes" | "strong_yes"; feedback: string; submittedAt: string }>;

export function scheduleInterview(input: Omit<Interview, "id" | "panelMemberIds"> & { panelMemberIds: readonly string[] }, id: string): Interview {
  const panelMemberIds = [...new Set(input.panelMemberIds)];
  if (!panelMemberIds.length || input.durationMinutes < 15) throw new Error("Interview needs a panel and valid duration");
  return { ...input, id, panelMemberIds };
}
export function submitScorecard(input: Omit<Scorecard, "id" | "submittedAt">, id: string, now: string): Scorecard {
  if (!input.feedback.trim()) throw new Error("Scorecard feedback is required");
  return { ...input, id, feedback: input.feedback.trim(), submittedAt: now };
}
