import type { Job } from "@perch/shared";

const endpoint = "/api/organizations/demo/jobs";

export async function listJobs(): Promise<Job[]> {
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error("Could not load jobs");
  return response.json() as Promise<Job[]>;
}

export async function createJob(input: Pick<Job, "title" | "department" | "location" | "description">): Promise<Job> {
  const response = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) });
  if (!response.ok) throw new Error("Could not create job");
  return response.json() as Promise<Job>;
}

export async function setJobStatus(jobId: string, status: Job["status"]): Promise<Job> {
  const response = await fetch(`${endpoint}/${jobId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status }) });
  if (!response.ok) throw new Error("Could not update job");
  return response.json() as Promise<Job>;
}

export const jobStatusAction = (status: Job["status"]) => status === "draft" ? "Open" : status === "open" ? "Close" : "Reopen";
