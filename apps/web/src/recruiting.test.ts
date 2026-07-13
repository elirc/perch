import { describe, expect, it } from "vitest";
import { candidateSummary } from "./recruiting.js";

describe("candidate presentation", () => {
  it("keeps source visible in dense recruiter lists", () => {
    expect(candidateSummary({ name: "Ada", email: "ada@example.com", source: "referral" })).toContain("referral");
  });
});
