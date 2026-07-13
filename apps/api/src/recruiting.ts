import type { RecruitingRepository } from "@perch/db";
import { createApplication, createCandidate, type Candidate } from "@perch/shared";

export class RecruitingService {
  constructor(private readonly repository: RecruitingRepository, private readonly id: () => string, private readonly now: () => string) {}
  createCandidate(input: Omit<Candidate, "id" | "createdAt" | "tags"> & { tags?: readonly string[] }) {
    return this.repository.createCandidate(createCandidate(input, this.id(), this.now()));
  }
  listCandidates(organizationId: string) { return this.repository.listCandidates(organizationId); }
  async apply(organizationId: string, candidateId: string, jobId: string) {
    const [candidate, stages] = await Promise.all([this.repository.findCandidate(organizationId, candidateId), this.repository.stagesForJob(jobId)]);
    if (!candidate || !stages[0]) return undefined;
    return this.repository.createApplication(createApplication({ organizationId, candidateId, jobId, currentStageId: stages[0].id }, this.id(), this.now()));
  }
  listApplications(organizationId: string, jobId?: string) { return this.repository.listApplications(organizationId, jobId); }
}
