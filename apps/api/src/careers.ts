import type { JobRepository, RecruitingRepository } from "@perch/db";
import { applicationReceipt, createApplication, createCandidate, publishableJob } from "@perch/shared";
type PublicApplicationResult = Readonly<{ applicationId: string; message: string; receiptQueued: true }>;

export class CareersService {
  readonly #attempts = new Map<string, Promise<PublicApplicationResult | undefined>>();
  constructor(private readonly jobs: JobRepository, private readonly recruiting: RecruitingRepository, private readonly id: () => string, private readonly now: () => string) {}
  async list(organizationId: string) { return (await this.jobs.list(organizationId)).flatMap((job) => { const published = publishableJob(job); return published ? [published] : []; }); }
  apply(organizationId: string, jobId: string, input: { name: string; email: string; phone?: string; resumeText: string; source: string; idempotencyKey: string }) {
    const key = `${organizationId}:${jobId}:${input.idempotencyKey}`; const existing = this.#attempts.get(key); if (existing) return existing;
    const { idempotencyKey: _, ...candidateInput } = input; void _;
    const attempt = this.applyOnce(organizationId, jobId, candidateInput); this.#attempts.set(key, attempt); attempt.catch(() => this.#attempts.delete(key)); return attempt;
  }
  private async applyOnce(organizationId: string, jobId: string, input: { name: string; email: string; phone?: string; resumeText: string; source: string }): Promise<PublicApplicationResult | undefined> {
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
