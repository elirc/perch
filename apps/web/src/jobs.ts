import type { Job } from "@perch/shared";

const endpoint = "/api/organizations/demo/jobs";

const headers = (token: string) => ({ authorization: `Bearer ${token}`, "content-type": "application/json" });

export async function listJobs(token: string): Promise<Job[]> {
  const response = await fetch(endpoint, { headers: headers(token) });
  if (!response.ok) throw new Error("Could not load jobs");
  return response.json() as Promise<Job[]>;
}

export async function createJob(input: Pick<Job, "title" | "department" | "location" | "description">, token: string): Promise<Job> {
  const response = await fetch(endpoint, { method: "POST", headers: headers(token), body: JSON.stringify(input) });
  if (!response.ok) throw new Error("Could not create job");
  return response.json() as Promise<Job>;
}

export async function setJobStatus(jobId: string, status: Job["status"], token: string): Promise<Job> {
  const response = await fetch(`${endpoint}/${jobId}`, { method: "PATCH", headers: headers(token), body: JSON.stringify({ status }) });
  if (!response.ok) throw new Error("Could not update job");
  return response.json() as Promise<Job>;
}

export const jobStatusAction = (status: Job["status"]) => status === "draft" ? "Open" : status === "open" ? "Close" : "Reopen";
