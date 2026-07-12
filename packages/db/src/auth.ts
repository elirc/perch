import type { Role, SessionPrincipal } from "@perch/shared";

export type UserRecord = Readonly<{ id: string; email: string; name: string }>;
export type MembershipRecord = Readonly<{ userId: string; organizationId: string; role: Role }>;
export type SessionRecord = Readonly<{ id: string; token: string; userId: string; organizationId: string; expiresAt: string }>;

export interface AuthRepository {
  findUserByEmail(email: string): Promise<UserRecord | undefined>;
  membership(userId: string, organizationId: string): Promise<MembershipRecord | undefined>;
  createSession(session: SessionRecord): Promise<void>;
  principalForToken(token: string, now: string): Promise<SessionPrincipal | undefined>;
}

export class InMemoryAuthRepository implements AuthRepository {
  readonly #users = new Map<string, UserRecord>();
  readonly #memberships = new Map<string, MembershipRecord>();
  readonly #sessions = new Map<string, SessionRecord>();
  addUser(user: UserRecord) { this.#users.set(user.id, user); }
  addMembership(membership: MembershipRecord) { this.#memberships.set(`${membership.userId}:${membership.organizationId}`, membership); }
  async findUserByEmail(email: string) { return [...this.#users.values()].find((user) => user.email.toLowerCase() === email.toLowerCase()); }
  async membership(userId: string, organizationId: string) { return this.#memberships.get(`${userId}:${organizationId}`); }
  async createSession(session: SessionRecord) { this.#sessions.set(session.token, session); }
  async principalForToken(token: string, now: string) {
    const session = this.#sessions.get(token);
    if (!session || session.expiresAt <= now) return undefined;
    const membership = await this.membership(session.userId, session.organizationId);
    return membership ? { userId: session.userId, organizationId: session.organizationId, role: membership.role, sessionId: session.id } : undefined;
  }
}
