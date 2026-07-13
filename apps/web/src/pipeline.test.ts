import { describe, expect, it } from "vitest";
import { groupApplications } from "./pipeline.js";

describe("pipeline board projection", () => {
  it("puts each application in its current stage column", () => {
    const stages = [{ id: "a", jobId: "j", name: "Applied", position: 1, terminal: false }, { id: "s", jobId: "j", name: "Screen", position: 2, terminal: false }];
    const applications = [{ id: "x", organizationId: "o", candidateId: "c", jobId: "j", currentStageId: "s", version: 1, createdAt: "now" }];
    expect(groupApplications(stages, applications).map(({ applications: rows }) => rows.length)).toEqual([0, 1]);
  });
});
