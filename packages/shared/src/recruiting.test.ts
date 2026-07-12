import { describe, expect, it } from "vitest";
import { createApplication, createCandidate, defaultPipeline } from "./recruiting.js";

describe("candidate/application identity", () => {
  it("normalizes one candidate and allows independent applications per job", () => {
    const candidate = createCandidate({ organizationId: "o1", name: " Ada Lovelace ", email: "ADA@EXAMPLE.COM", resumeText: "Analytical engines", source: "referral", tags: ["staff", "staff"] }, "c1", "now");
    const first = defaultPipeline("j1", () => crypto.randomUUID())[0]!;
    const second = defaultPipeline("j2", () => crypto.randomUUID())[0]!;
    expect(candidate).toMatchObject({ email: "ada@example.com", tags: ["staff"] });
    expect(createApplication({ organizationId: "o1", candidateId: candidate.id, jobId: "j1", currentStageId: first.id }, "a1", "now").jobId).not.toBe(
      createApplication({ organizationId: "o1", candidateId: candidate.id, jobId: "j2", currentStageId: second.id }, "a2", "now").jobId,
    );
  });
});
