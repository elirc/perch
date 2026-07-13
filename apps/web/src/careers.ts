import type { PublicJob } from "@perch/shared";

export async function listPublicJobs(): Promise<PublicJob[]> { const response = await fetch("/api/careers/demo/jobs"); if (!response.ok) throw new Error("Could not load careers"); return response.json() as Promise<PublicJob[]>; }
export async function submitApplication(jobId: string, input: { name: string; email: string; resumeText: string; idempotencyKey: string }) { const response = await fetch(`/api/careers/demo/jobs/${jobId}/applications`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) }); if (!response.ok) throw new Error("Could not submit application"); return response.json() as Promise<{ applicationId: string; message: string; receiptQueued: boolean }>; }
export const publicJobHeading = (job: Pick<PublicJob, "title" | "department" | "location">) => `${job.title} — ${job.department} · ${job.location}`;
