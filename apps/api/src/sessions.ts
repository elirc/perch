import type { AuthRepository } from "@perch/db";

export class SessionService {
  constructor(private readonly auth: AuthRepository, private readonly id: () => string, private readonly token: () => string, private readonly now: () => string) {}

  async signIn(email: string, organizationId: string) {
    const user = await this.auth.findUserByEmail(email);
    if (!user) return undefined;
    const membership = await this.auth.membership(user.id, organizationId);
    if (!membership) return undefined;
    const startedAt = new Date(this.now());
    const session = { id: this.id(), token: this.token(), userId: user.id, organizationId, expiresAt: new Date(startedAt.getTime() + 8 * 60 * 60 * 1000).toISOString() };
    await this.auth.createSession(session);
    return { token: session.token, expiresAt: session.expiresAt, user: { id: user.id, email: user.email, name: user.name, role: membership.role } };
  }
}
