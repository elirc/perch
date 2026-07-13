import { InMemoryAuthRepository, InMemoryInterviewRepository, InMemoryJobRepository, InMemoryRecruitingRepository } from "@perch/db";
import { createCandidate } from "@perch/shared";
import { describe, expect, it } from "vitest";
import { buildApi } from "./app.js";

describe("object-level candidate authorization", () => {
  it("hides an unassigned candidate from an interviewer who guesses the ID", async () => {
    const recruiting = new InMemoryRecruitingRepository();
    await recruiting.createCandidate(createCandidate({ organizationId: "o1", name: "Private Candidate", email: "private@example.com", resumeText: "secret", source: "referral" }, "candidate-secret", "2026-07-12T00:00:00Z"));
    const auth = new InMemoryAuthRepository(); auth.addUser({ id: "interviewer", email: "i@p.test", name: "Interviewer" }); auth.addMembership({ userId: "interviewer", organizationId: "o1", role: "interviewer" });
    const app = buildApi(new InMemoryJobRepository(), recruiting, new InMemoryInterviewRepository(), auth, { id: () => "id", token: () => "token", now: () => "2026-07-12T00:00:00Z" });
    await app.inject({ method: "POST", url: "/sessions", payload: { email: "i@p.test", organizationId: "o1" } });
    const response = await app.inject({ method: "GET", url: "/organizations/o1/candidates/candidate-secret", headers: { authorization: "Bearer token" } });
    expect(response.statusCode).toBe(404);
  });
});
