import { InMemoryAuthRepository, InMemoryInterviewRepository, InMemoryJobRepository, InMemoryRecruitingRepository } from "@perch/db";
import { createJob, defaultPipeline, transitionJob } from "@perch/shared";
import { describe, expect, it } from "vitest";
import { buildApi } from "./app.js";

describe("public careers API", () => {
  it("lists only open jobs and accepts a validated application", async () => {
    const jobs = new InMemoryJobRepository(); const recruiting = new InMemoryRecruitingRepository(); let sequence = 0;
    const draft = createJob({ organizationId: "o1", title: "Engineer", department: "Engineering", location: "Remote", description: "Build" }, "j1", "now");
    await jobs.create(transitionJob(draft, "open", "later")); await jobs.create(createJob({ organizationId: "o1", title: "Secret", department: "Ops", location: "HQ", description: "Draft" }, "j2", "now"));
    await recruiting.createStages(defaultPipeline("j1", () => `stage-${++sequence}`));
    const app = buildApi(jobs, recruiting, new InMemoryInterviewRepository(), new InMemoryAuthRepository(), { id: () => `id-${++sequence}`, token: () => "token", now: () => "2026-07-12T00:00:00Z" });
    expect((await app.inject({ method: "GET", url: "/careers/o1/jobs" })).json()).toHaveLength(1);
    const response = await app.inject({ method: "POST", url: "/careers/o1/jobs/j1/applications", payload: { name: "Ada", email: "ada@example.com", resumeText: "Analytical engines", idempotencyKey: "browser-submit-0" } });
    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ message: "Application received", receiptQueued: true });
    const replay = await app.inject({ method: "POST", url: "/careers/o1/jobs/j1/applications", payload: { name: "Ada", email: "ada@example.com", resumeText: "Analytical engines", idempotencyKey: "browser-submit-1" } });
    const original = await app.inject({ method: "POST", url: "/careers/o1/jobs/j1/applications", payload: { name: "Grace", email: "grace@example.com", resumeText: "Compilers", idempotencyKey: "browser-submit-2" } });
    const duplicate = await app.inject({ method: "POST", url: "/careers/o1/jobs/j1/applications", payload: { name: "Grace", email: "grace@example.com", resumeText: "Compilers", idempotencyKey: "browser-submit-2" } });
    expect(replay.statusCode).toBe(201);
    expect(duplicate.json().applicationId).toBe(original.json().applicationId);
  });
});
