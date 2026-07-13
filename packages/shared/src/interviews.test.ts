import { describe, expect, it } from "vitest";
import { scheduleInterview, submitScorecard } from "./interviews.js";

describe("interviews", () => {
  it("deduplicates panel members and requires written scorecard evidence", () => {
    expect(scheduleInterview({ organizationId: "o", applicationId: "a", stageId: "s", scheduledAt: "2026-07-13", durationMinutes: 45, panelMemberIds: ["u1", "u1"] }, "i").panelMemberIds).toEqual(["u1"]);
    expect(() => submitScorecard({ interviewId: "i", interviewerId: "u1", overallRating: 4, recommendation: "yes", feedback: " " }, "sc", "now")).toThrow("required");
  });
});
