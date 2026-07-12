import { InMemoryJobRepository } from "@perch/db";
import { afterEach, describe, expect, it } from "vitest";
import { buildApi } from "./app.js";

describe("Job REST API", () => {
  const app = buildApi(new InMemoryJobRepository(), { id: () => "job-1", now: () => "2026-07-12T00:00:00Z" });
  afterEach(() => app.ready());

  it("creates, opens, and lists a validated job", async () => {
    const created = await app.inject({ method: "POST", url: "/organizations/org-1/jobs", payload: { title: "Engineer", department: "Engineering", location: "Remote", description: "Build Perch" } });
    expect(created.statusCode).toBe(201);
    const opened = await app.inject({ method: "PATCH", url: "/organizations/org-1/jobs/job-1", payload: { status: "open" } });
    expect(opened.json()).toMatchObject({ id: "job-1", status: "open" });
    const listed = await app.inject({ method: "GET", url: "/organizations/org-1/jobs" });
    expect(listed.json()).toHaveLength(1);
  });

  it("rejects an empty title at the boundary", async () => {
    const response = await app.inject({ method: "POST", url: "/organizations/org-1/jobs", payload: { title: "", department: "Engineering", location: "Remote", description: "Build" } });
    expect(response.statusCode).toBe(400);
  });
});
