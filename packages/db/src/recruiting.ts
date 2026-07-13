import type { Application, Candidate, OutboundMessage, PipelineStage, StageActivity } from "@perch/shared";

export interface RecruitingRepository {
  createCandidate(candidate: Candidate): Promise<Candidate>;
  findCandidate(organizationId: string, candidateId: string): Promise<Candidate | undefined>;
  listCandidates(organizationId: string): Promise<readonly Candidate[]>;
  createStages(stages: readonly PipelineStage[]): Promise<void>;
  replaceStages(jobId: string, stages: readonly PipelineStage[]): Promise<void>;
  stagesForJob(jobId: string): Promise<readonly PipelineStage[]>;
  createApplication(application: Application): Promise<Application>;
  findApplication(organizationId: string, applicationId: string): Promise<Application | undefined>;
  saveTransition(application: Application, activity: StageActivity): Promise<Application>;
  activityForApplication(organizationId: string, applicationId: string): Promise<readonly StageActivity[]>;
  recordOutbound(message: OutboundMessage): Promise<void>;
  listApplications(organizationId: string, jobId?: string): Promise<readonly Application[]>;
}

export class InMemoryRecruitingRepository implements RecruitingRepository {
  readonly #candidates = new Map<string, Candidate>();
  readonly #stages = new Map<string, PipelineStage[]>();
  readonly #applications = new Map<string, Application>();
  readonly #activity: StageActivity[] = [];
  readonly #outbound: OutboundMessage[] = [];
  async createCandidate(candidate: Candidate) { this.#candidates.set(candidate.id, candidate); return candidate; }
  async findCandidate(organizationId: string, candidateId: string) { const candidate = this.#candidates.get(candidateId); return candidate?.organizationId === organizationId ? candidate : undefined; }
  async listCandidates(organizationId: string) { return [...this.#candidates.values()].filter((candidate) => candidate.organizationId === organizationId); }
  async createStages(stages: readonly PipelineStage[]) { for (const stage of stages) this.#stages.set(stage.jobId, [...(this.#stages.get(stage.jobId) ?? []), stage]); }
  async replaceStages(jobId: string, stages: readonly PipelineStage[]) { this.#stages.set(jobId, [...stages]); }
  async stagesForJob(jobId: string) { return [...(this.#stages.get(jobId) ?? [])].sort((left, right) => left.position - right.position); }
  async createApplication(application: Application) {
    if ([...this.#applications.values()].some((existing) => existing.organizationId === application.organizationId && existing.candidateId === application.candidateId && existing.jobId === application.jobId)) throw new Error("Candidate already applied to this job");
    this.#applications.set(application.id, application); return application;
  }
  async findApplication(organizationId: string, applicationId: string) { const application = this.#applications.get(applicationId); return application?.organizationId === organizationId ? application : undefined; }
  async saveTransition(application: Application, activity: StageActivity) { const current = this.#applications.get(application.id); if (!current || current.version !== application.version - 1) throw new Error("Application version conflict"); this.#applications.set(application.id, application); this.#activity.push(activity); return application; }
  async activityForApplication(organizationId: string, applicationId: string) { return this.#activity.filter((activity) => activity.organizationId === organizationId && activity.applicationId === applicationId); }
  async recordOutbound(message: OutboundMessage) { this.#outbound.push(message); }
  async listApplications(organizationId: string, jobId?: string) { return [...this.#applications.values()].filter((application) => application.organizationId === organizationId && (!jobId || application.jobId === jobId)); }
}
