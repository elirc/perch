export type Candidate = Readonly<{ id: string; organizationId: string; name: string; email: string; phone?: string; resumeText: string; source: string; tags: readonly string[]; createdAt: string }>;
export type PipelineStage = Readonly<{ id: string; jobId: string; name: string; position: number; terminal: boolean }>;
export type Application = Readonly<{ id: string; organizationId: string; candidateId: string; jobId: string; currentStageId: string; version: number; createdAt: string }>;

export function createCandidate(input: Omit<Candidate, "id" | "createdAt" | "email" | "tags"> & { email: string; tags?: readonly string[] }, id: string, now: string): Candidate {
  const email = input.email.trim().toLowerCase();
  if (!email.includes("@") || !input.name.trim()) throw new Error("Candidate name and email are required");
  return { ...input, id, name: input.name.trim(), email, tags: [...new Set(input.tags ?? [])].sort(), createdAt: now };
}

export function defaultPipeline(jobId: string, id: () => string): PipelineStage[] {
  return ["Applied", "Screen", "Interview", "Offer", "Hired", "Rejected"].map((name, index, stages) => ({ id: id(), jobId, name, position: (index + 1) * 1000, terminal: index >= stages.length - 2 }));
}

export function createApplication(input: Omit<Application, "id" | "createdAt" | "version">, id: string, now: string): Application {
  if (!input.currentStageId) throw new Error("Application requires an initial stage");
  return { ...input, id, version: 0, createdAt: now };
}
