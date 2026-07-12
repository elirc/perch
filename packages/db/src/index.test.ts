import { createJob } from "@perch/shared";
import { describe, expect, it } from "vitest";
import { InMemoryJobRepository } from "./index.js";

describe("job repository contract", () => {
  it("keeps tenant reads scoped even when an id exists", async () => {
    const repository = new InMemoryJobRepository();
    const job = createJob({ organizationId: "org-a", title: "Engineer", department: "Engineering", location: "Remote", description: "Build" }, "job-1", "2026-07-12T00:00:00Z");
    await repository.create(job);
    await expect(repository.findById("org-a", job.id)).resolves.toEqual(job);
    await expect(repository.findById("org-b", job.id)).resolves.toBeUndefined();
  });
});
