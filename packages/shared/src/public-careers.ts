import type { Job } from "./job.js";

export type PublicJob = Pick<Job, "id" | "title" | "department" | "location" | "description">;
export type OutboundMessage = Readonly<{ id: string; organizationId: string; kind: "application_receipt"; to: string; applicationId: string; createdAt: string }>;

export function publishableJob(job: Job): PublicJob | undefined {
  if (job.status !== "open") return undefined;
  const { id, title, department, location, description } = job;
  return { id, title, department, location, description };
}

export function applicationReceipt(organizationId: string, email: string, applicationId: string, id: string, now: string): OutboundMessage {
  return { id, organizationId, kind: "application_receipt", to: email.trim().toLowerCase(), applicationId, createdAt: now };
}
