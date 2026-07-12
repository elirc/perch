export type WebSession = Readonly<{ token: string; expiresAt: string; user: { id: string; email: string; name: string; role: string } }>;

export async function signIn(email: string, organizationId: string): Promise<WebSession> {
  const response = await fetch("/api/sessions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, organizationId }) });
  if (!response.ok) throw new Error("Sign-in failed");
  return response.json() as Promise<WebSession>;
}
