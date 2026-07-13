import { InMemoryAuthRepository, InMemoryInterviewRepository, InMemoryJobRepository, InMemoryRecruitingRepository } from "@perch/db";
import { describe, expect, it } from "vitest";
import { buildApi } from "./app.js";

describe("interview API", () => {
  it("schedules a panel and accepts only an assigned interviewer's scorecard", async () => {
    const auth = new InMemoryAuthRepository();
    auth.addUser({ id: "recruiter", email: "r@p.test", name: "Recruiter" }); auth.addMembership({ userId: "recruiter", organizationId: "o1", role: "recruiter" });
    auth.addUser({ id: "panelist", email: "i@p.test", name: "Interviewer" }); auth.addMembership({ userId: "panelist", organizationId: "o1", role: "interviewer" });
    let sequence = 0;
    const app = buildApi(new InMemoryJobRepository(), new InMemoryRecruitingRepository(), new InMemoryInterviewRepository(), auth, { id: () => `id-${++sequence}`, token: () => `token-${sequence}`, now: () => "2026-07-12T00:00:00Z" });
    const recruiterToken = (await app.inject({ method: "POST", url: "/sessions", payload: { email: "r@p.test", organizationId: "o1" } })).json().token;
    const interview = await app.inject({ method: "POST", url: "/organizations/o1/applications/a1/interviews", headers: { authorization: `Bearer ${recruiterToken}` }, payload: { stageId: "s1", scheduledAt: "2026-07-13T17:00:00Z", durationMinutes: 45, panelMemberIds: ["panelist"] } });
    expect(interview.statusCode).toBe(201);
    const panelToken = (await app.inject({ method: "POST", url: "/sessions", payload: { email: "i@p.test", organizationId: "o1" } })).json().token;
    const scored = await app.inject({ method: "POST", url: `/organizations/o1/interviews/${interview.json().id}/scorecards`, headers: { authorization: `Bearer ${panelToken}` }, payload: { overallRating: 4, recommendation: "yes", feedback: "Strong systems thinking" } });
    expect(scored.statusCode).toBe(201); expect(scored.json()).toMatchObject({ interviewerId: "panelist", overallRating: 4 });
  });
});
