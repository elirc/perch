import { describe, expect, it } from "vitest";
import { completedStageDurations, funnelReport } from "./reporting.js";

describe("funnel reporting", () => {
  it("uses the starting cohort as an explicit denominator", () => {
    const stages = [
      { id: "applied", jobId: "j", name: "Applied", position: 1, terminal: false },
      { id: "screen", jobId: "j", name: "Screen", position: 2, terminal: false },
    ];
    const applications = [
      { id: "a", organizationId: "o", candidateId: "c", jobId: "j", currentStageId: "screen", version: 1, createdAt: "now" },
      { id: "b", organizationId: "o", candidateId: "d", jobId: "j", currentStageId: "applied", version: 0, createdAt: "now" },
    ];

    expect(funnelReport(applications, stages)).toMatchObject([
      { reached: 2, conversionFromStart: 1 },
      { reached: 1, conversionFromStart: 0.5 },
    ]);
  });

  it("measures only completed stage intervals and leaves the current stage open", () => {
    const activities = [
      { id: "2", organizationId: "o", applicationId: "a", actorId: "u", type: "stage_moved" as const, fromStageId: "applied", toStageId: "screen", reason: "reviewed", occurredAt: "2026-07-12T11:00:00.000Z" },
      { id: "1", organizationId: "o", applicationId: "a", actorId: "u", type: "stage_moved" as const, fromStageId: "inbox", toStageId: "applied", reason: "received", occurredAt: "2026-07-12T10:00:00.000Z" },
      { id: "3", organizationId: "o", applicationId: "a", actorId: "u", type: "stage_moved" as const, fromStageId: "screen", toStageId: "interview", reason: "advanced", occurredAt: "2026-07-12T13:30:00.000Z" },
    ];

    expect(completedStageDurations(activities)).toEqual({
      applied: [60 * 60 * 1000],
      screen: [2.5 * 60 * 60 * 1000],
    });
  });
});
