import { describe, expect, it } from "vitest";
import { interviewSummary } from "./interviews";
describe("interview presentation", () => { it("summarizes panel logistics", () => { expect(interviewSummary({ scheduledAt: "2026-07-13T17:00:00Z", durationMinutes: 45, panelMemberIds: ["a", "b"] })).toContain("2 panelists"); }); });
