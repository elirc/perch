import type { JobRepository } from "@perch/db";
import Fastify from "fastify";
import { z } from "zod";
import { JobService } from "./jobs.js";

const jobBody = z.object({
  title: z.string().trim().min(1).max(160),
  department: z.string().trim().min(1).max(100),
  location: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(20_000),
});
const jobPatch = jobBody.partial().extend({ status: z.enum(["draft", "open", "closed"]).optional() });

export function buildApi(repository: JobRepository, dependencies: { id: () => string; now: () => string }) {
  const app = Fastify({ logger: false });
  const service = new JobService(repository, dependencies.id, dependencies.now);

  app.get("/health", async () => ({ status: "ok" }));
  app.get<{ Params: { organizationId: string } }>("/organizations/:organizationId/jobs", (request) => service.list(request.params.organizationId));
  app.post<{ Params: { organizationId: string } }>("/organizations/:organizationId/jobs", async (request, reply) => {
    const parsed = jobBody.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid job", issues: parsed.error.flatten().fieldErrors });
    // LEARN: Organization identity comes from the trusted route/session context,
    // never from a client body that could write into another tenant.
    return reply.code(201).send(await service.create({ ...parsed.data, organizationId: request.params.organizationId }));
  });
  app.patch<{ Params: { organizationId: string; jobId: string } }>("/organizations/:organizationId/jobs/:jobId", async (request, reply) => {
    const parsed = jobPatch.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid job", issues: parsed.error.flatten().fieldErrors });
    const data = parsed.data;
    // GOTCHA: exactOptionalPropertyTypes distinguishes an absent field from an
    // explicitly undefined field; only forward fields the client supplied.
    const changes = {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.department !== undefined ? { department: data.department } : {}),
      ...(data.location !== undefined ? { location: data.location } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
    };
    const updated = await service.update(request.params.organizationId, request.params.jobId, changes);
    return updated ?? reply.code(404).send({ error: "Job not found" });
  });
  return app;
}
