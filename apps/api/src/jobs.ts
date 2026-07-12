import type { JobRepository } from "@perch/db";
import { createJob, reviseJob, transitionJob, type JobDraft, type JobStatus } from "@perch/shared";

export class JobService {
  constructor(private readonly jobs: JobRepository, private readonly id: () => string, private readonly now: () => string) {}

  async create(input: JobDraft) {
    return this.jobs.create(createJob(input, this.id(), this.now()));
  }
  list(organizationId: string) { return this.jobs.list(organizationId); }
  async update(organizationId: string, jobId: string, changes: Partial<Pick<JobDraft, "title" | "department" | "location" | "description">> & { status?: JobStatus }) {
    const existing = await this.jobs.findById(organizationId, jobId);
    if (!existing) return undefined;
    const revised = reviseJob(existing, changes, this.now());
    const transitioned = changes.status ? transitionJob(revised, changes.status, this.now()) : revised;
    return this.jobs.update(transitioned);
  }
}
