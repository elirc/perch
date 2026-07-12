export type JobStatus = "draft" | "open" | "closed";

export type Job = Readonly<{
  id: string;
  organizationId: string;
  title: string;
  department: string;
  location: string;
  description: string;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
}>;

export type JobDraft = Pick<Job, "organizationId" | "title" | "department" | "location" | "description">;

const transitions: Readonly<Record<JobStatus, readonly JobStatus[]>> = {
  draft: ["open", "closed"],
  open: ["closed"],
  closed: ["open"],
};

export function createJob(input: JobDraft, id: string, now: string): Job {
  const title = input.title.trim();
  if (!title) throw new Error("Job title is required");
  // LEARN: The domain normalizes invariants even though HTTP will also validate.
  // This keeps imports, scripts, and future queues from bypassing the same rule.
  return { ...input, title, id, status: "draft", createdAt: now, updatedAt: now };
}

export function transitionJob(job: Job, status: JobStatus, now: string): Job {
  if (status === job.status) return job;
  if (!transitions[job.status].includes(status)) throw new Error(`Illegal job transition: ${job.status} -> ${status}`);
  return { ...job, status, updatedAt: now };
}

export function reviseJob(job: Job, changes: Partial<Pick<Job, "title" | "department" | "location" | "description">>, now: string): Job {
  const revised = { ...job, ...changes, updatedAt: now };
  if (!revised.title.trim()) throw new Error("Job title is required");
  return { ...revised, title: revised.title.trim() };
}
