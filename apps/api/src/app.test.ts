import { InMemoryAuthRepository, InMemoryInterviewRepository, InMemoryJobRepository, InMemoryRecruitingRepository } from "@perch/db";
import { afterEach, describe, expect, it } from "vitest";
import { buildApi } from "./app.js";

describe("Job REST API", () => {
  const auth = new InMemoryAuthRepository();
  auth.addUser({ id: "user-1", email: "recruiter@perch.test", name: "Riley Recruiter" });
  auth.addMembership({ userId: "user-1", organizationId: "org-1", role: "recruiter" });
  const app = buildApi(new InMemoryJobRepository(), new InMemoryRecruitingRepository(), new InMemoryInterviewRepository(), auth, { id: () => "job-1", token: () => "session-token", now: () => "2026-07-12T00:00:00Z" });
  afterEach(() => app.ready());
  const authorized = { authorization: "Bearer session-token" };

  it("signs in an organization member", async () => {
    const response = await app.inject({ method: "POST", url: "/sessions", payload: { email: "recruiter@perch.test", organizationId: "org-1" } });
    expect(response.json()).toMatchObject({ token: "session-token", user: { role: "recruiter" } });
  });

  it("creates, opens, and lists a validated job", async () => {
    await app.inject({ method: "POST", url: "/sessions", payload: { email: "recruiter@perch.test", organizationId: "org-1" } });
    const created = await app.inject({ method: "POST", url: "/organizations/org-1/jobs", headers: authorized, payload: { title: "Engineer", department: "Engineering", location: "Remote", description: "Build Perch" } });
    expect(created.statusCode).toBe(201);
    const opened = await app.inject({ method: "PATCH", url: "/organizations/org-1/jobs/job-1", headers: authorized, payload: { status: "open" } });
    expect(opened.json()).toMatchObject({ id: "job-1", status: "open" });
    const listed = await app.inject({ method: "GET", url: "/organizations/org-1/jobs", headers: authorized });
    expect(listed.json()).toHaveLength(1);
  });

  it("rejects an empty title at the boundary", async () => {
    const response = await app.inject({ method: "POST", url: "/organizations/org-1/jobs", headers: authorized, payload: { title: "", department: "Engineering", location: "Remote", description: "Build" } });
    expect(response.statusCode).toBe(400);
  });
  it("denies job reads without a session", async () => {
    expect((await app.inject({ method: "GET", url: "/organizations/org-1/jobs" })).statusCode).toBe(403);
  });
});
