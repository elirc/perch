import { describe, expect, it } from "vitest";
import { canReadApplicationObject, canReadCandidateObject } from "./object-policy.js";

const interviewer = { userId: "i", organizationId: "o", role: "interviewer" as const, sessionId: "s" };
const applications = [{ id: "a", organizationId: "o", candidateId: "c", jobId: "j", currentStageId: "s", version: 0, createdAt: "now" }];
const assignedInterview = { id: "iv", organizationId: "o", applicationId: "a", stageId: "s", scheduledAt: "now", durationMinutes: 30, panelMemberIds: ["i"] };

describe("object policy", () => {
  it("denies interviewers unless a panel assignment reaches the candidate", () => {
    expect(canReadCandidateObject(interviewer, "c", applications, [])).toBe(false);
    expect(canReadCandidateObject(interviewer, "c", applications, [assignedInterview])).toBe(true);
  });

  it("applies the same deny-by-default rule to direct application reads", () => {
    expect(canReadApplicationObject(interviewer, "a", [])).toBe(false);
    expect(canReadApplicationObject(interviewer, "a", [assignedInterview])).toBe(true);
  });
});
