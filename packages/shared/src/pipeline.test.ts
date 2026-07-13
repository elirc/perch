import { describe, expect, it } from "vitest";
import { moveApplication } from "./pipeline.js";

describe("application stage movement", () => {
  it("returns the next version and append-only activity intent together", () => {
    const stages = [{ id: "applied", jobId: "j1", name: "Applied", position: 1, terminal: false }, { id: "screen", jobId: "j1", name: "Screen", position: 2, terminal: false }];
    const result = moveApplication({ id: "a1", organizationId: "o1", candidateId: "c1", jobId: "j1", currentStageId: "applied", version: 0, createdAt: "then" }, stages[1]!, stages, "u1", "Qualified", "event-1", "now");
    expect(result.application).toMatchObject({ currentStageId: "screen", version: 1 });
    expect(result.activity).toMatchObject({ fromStageId: "applied", toStageId: "screen", actorId: "u1" });
  });
});
