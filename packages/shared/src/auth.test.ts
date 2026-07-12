import { describe, expect, it } from "vitest";
import { can, type Role, type SessionPrincipal } from "./auth.js";

const principal = (role: Role): SessionPrincipal => ({ userId: "u1", organizationId: "o1", sessionId: "s1", role });

describe("role capabilities", () => {
  it("lets recruiters manage jobs and keeps interviewers read-only", () => {
    expect(can(principal("recruiter"), "job:manage")).toBe(true);
    expect(can(principal("interviewer"), "job:manage")).toBe(false);
    expect(can(principal("interviewer"), "interview:score")).toBe(true);
  });
});
