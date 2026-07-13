import type { RecruitingRepository } from "@perch/db";
import { createApplication, createCandidate, moveApplication, reorderStage, type Candidate } from "@perch/shared";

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
  stages(jobId: string) { return this.repository.stagesForJob(jobId); }
  async reorder(jobId: string, movingId: string, beforeId?: string) {
    const stages = reorderStage(await this.repository.stagesForJob(jobId), movingId, beforeId);
    await this.repository.replaceStages(jobId, stages); return stages;
  }
  async move(organizationId: string, applicationId: string, destinationId: string, actorId: string, reason: string) {
    const application = await this.repository.findApplication(organizationId, applicationId);
    if (!application) return undefined;
    const stages = await this.repository.stagesForJob(application.jobId);
    const destination = stages.find((stage) => stage.id === destinationId);
    if (!destination) return undefined;
    const transition = moveApplication(application, destination, stages, actorId, reason, this.id(), this.now());
    await this.repository.saveTransition(transition.application, transition.activity);
    return transition;
  }
  activity(organizationId: string, applicationId: string) { return this.repository.activityForApplication(organizationId, applicationId); }
}
