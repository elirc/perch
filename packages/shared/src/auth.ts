export type Role = "admin" | "recruiter" | "hiring_manager" | "interviewer";
export type Capability = "job:read" | "job:manage" | "candidate:read" | "candidate:manage" | "interview:score" | "organization:manage";

export type SessionPrincipal = Readonly<{ userId: string; organizationId: string; role: Role; sessionId: string }>;

const capabilities: Readonly<Record<Role, readonly Capability[]>> = {
  admin: ["job:read", "job:manage", "candidate:read", "candidate:manage", "interview:score", "organization:manage"],
  recruiter: ["job:read", "job:manage", "candidate:read", "candidate:manage", "interview:score"],
  hiring_manager: ["job:read", "job:manage", "candidate:read", "candidate:manage", "interview:score"],
  interviewer: ["job:read", "candidate:read", "interview:score"],
};

export function can(principal: SessionPrincipal, capability: Capability) {
  // LEARN: Roles are labels; capability checks are the stable authorization API.
  return capabilities[principal.role].includes(capability);
}

export function requireCapability(principal: SessionPrincipal, capability: Capability) {
  if (!can(principal, capability)) throw new Error(`Forbidden: ${capability}`);
}
