import type { JobRepository, RecruitingRepository } from "@perch/db";
import { applicationReceipt, createApplication, createCandidate, publishableJob } from "@perch/shared";

export class CareersService {
  constructor(private readonly jobs: JobRepository, private readonly recruiting: RecruitingRepository, private readonly id: () => string, private readonly now: () => string) {}
  async list(organizationId: string) { return (await this.jobs.list(organizationId)).flatMap((job) => { const published = publishableJob(job); return published ? [published] : []; }); }
  async apply(organizationId: string, jobId: string, input: { name: string; email: string; phone?: string; resumeText: string; source: string }) {
    const job = await this.jobs.findById(organizationId, jobId);
    const published = job ? publishableJob(job) : undefined;
    const firstStage = (await this.recruiting.stagesForJob(jobId))[0];
    if (!published || !firstStage) return undefined;
    const candidate = await this.recruiting.createCandidate(createCandidate({ organizationId, ...input }, this.id(), this.now()));
    const application = await this.recruiting.createApplication(createApplication({ organizationId, candidateId: candidate.id, jobId, currentStageId: firstStage.id }, this.id(), this.now()));
    const receipt = applicationReceipt(organizationId, candidate.email, application.id, this.id(), this.now());
    await this.recruiting.recordOutbound(receipt);
    return { applicationId: application.id, message: "Application received", receiptQueued: true };
  }
}
