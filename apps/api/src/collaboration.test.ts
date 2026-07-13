import { InMemoryAuthRepository, InMemoryCollaborationRepository, InMemoryInterviewRepository, InMemoryJobRepository, InMemoryRecruitingRepository } from "@perch/db";
import { describe, expect, it } from "vitest";
import { buildApi } from "./app.js";
describe("collaboration API", () => { it("creates mention notifications", async () => {
  const auth = new InMemoryAuthRepository(); auth.addUser({ id: "u1", email: "a@p.test", name: "Author" }); auth.addMembership({ userId: "u1", organizationId: "o1", role: "recruiter" }); let n = 0;
  const app = buildApi(new InMemoryJobRepository(), new InMemoryRecruitingRepository(), new InMemoryInterviewRepository(), auth, { id: () => `id-${++n}`, token: () => "token", now: () => "2026-07-12T00:00:00Z" }, new InMemoryCollaborationRepository());
  await app.inject({ method: "POST", url: "/sessions", payload: { email: "a@p.test", organizationId: "o1" } });
  const response = await app.inject({ method: "POST", url: "/organizations/o1/candidates/c1/comments", headers: { authorization: "Bearer token" }, payload: { body: "Hello @ada", directory: [{ userId: "u2", handle: "ada" }] } });
  expect(response.statusCode).toBe(201); expect(response.json().mentionedUserIds).toEqual(["u2"]);
}); });
