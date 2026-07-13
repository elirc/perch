import { InMemoryAuthRepository, InMemoryInterviewRepository, InMemoryJobRepository, InMemoryRecruitingRepository } from "@perch/db";
import { describe, expect, it } from "vitest";
import { buildApi } from "./app.js";

describe("candidate and application API", () => {
  it("creates one candidate and a job-specific application", async () => {
    const auth = new InMemoryAuthRepository(); auth.addUser({ id: "u1", email: "r@p.test", name: "Recruiter" }); auth.addMembership({ userId: "u1", organizationId: "o1", role: "recruiter" });
    let sequence = 0;
    const app = buildApi(new InMemoryJobRepository(), new InMemoryRecruitingRepository(), new InMemoryInterviewRepository(), auth, { id: () => `id-${++sequence}`, token: () => "token", now: () => "2026-07-12T00:00:00Z" });
    await app.inject({ method: "POST", url: "/sessions", payload: { email: "r@p.test", organizationId: "o1" } });
    const headers = { authorization: "Bearer token" };
    const job = (await app.inject({ method: "POST", url: "/organizations/o1/jobs", headers, payload: { title: "Engineer", department: "Engineering", location: "Remote", description: "Build" } })).json();
    const candidate = (await app.inject({ method: "POST", url: "/organizations/o1/candidates", headers, payload: { name: "Ada", email: "ada@example.com", source: "referral" } })).json();
    expect((await app.inject({ method: "GET", url: "/organizations/o1/candidates?text=ada&source=referral&limit=10", headers })).json()).toMatchObject({ total: 1, items: [{ id: candidate.id }] });
    const application = await app.inject({ method: "POST", url: `/organizations/o1/jobs/${job.id}/applications`, headers, payload: { candidateId: candidate.id } });
    expect(application.statusCode).toBe(201);
    expect(application.json()).toMatchObject({ candidateId: candidate.id, jobId: job.id });
    const stages = (await app.inject({ method: "GET", url: `/organizations/o1/jobs/${job.id}/stages`, headers })).json();
    const moved = await app.inject({ method: "PATCH", url: `/organizations/o1/applications/${application.json().id}/stage`, headers, payload: { destinationStageId: stages[1].id, reason: "Pass screen" } });
    expect(moved.json().application).toMatchObject({ currentStageId: stages[1].id, version: 1 });
    const activity = await app.inject({ method: "GET", url: `/organizations/o1/applications/${application.json().id}/activity`, headers });
    expect(activity.json()).toMatchObject([{ actorId: "u1", reason: "Pass screen" }]);
  });
});
