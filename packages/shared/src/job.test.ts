import { describe, expect, it } from "vitest";
import { createJob, reviseJob, transitionJob } from "./job.js";

describe("job lifecycle", () => {
  const draft = createJob({ organizationId: "org-1", title: "  Platform Engineer ", department: "Engineering", location: "Remote", description: "Build systems" }, "job-1", "2026-07-12T00:00:00Z");

  it("creates a normalized draft", () => {
    expect(draft).toMatchObject({ title: "Platform Engineer", status: "draft" });
  });

  it("opens, closes, and reopens through explicit transitions", () => {
    const open = transitionJob(draft, "open", "2026-07-12T01:00:00Z");
    const closed = transitionJob(open, "closed", "2026-07-12T02:00:00Z");
    expect(transitionJob(closed, "open", "2026-07-12T03:00:00Z").status).toBe("open");
  });

  it("rejects blank revisions", () => {
    expect(() => reviseJob(draft, { title: "  " }, "later")).toThrow("required");
  });
});
