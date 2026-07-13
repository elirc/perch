import type { Job, JobStatus } from "@perch/shared";

export interface JobRepository {
  create(job: Job): Promise<Job>;
  update(job: Job): Promise<Job>;
  findById(organizationId: string, id: string): Promise<Job | undefined>;
  list(organizationId: string): Promise<readonly Job[]>;
}

export class InMemoryJobRepository implements JobRepository {
  readonly #jobs = new Map<string, Job>();

  async create(job: Job) {
    if (this.#jobs.has(job.id)) throw new Error(`Job already exists: ${job.id}`);
    this.#jobs.set(job.id, structuredClone(job));
    return structuredClone(job);
  }
  async update(job: Job) {
    const existing = this.#jobs.get(job.id);
    if (!existing || existing.organizationId !== job.organizationId) throw new Error("Job not found");
    this.#jobs.set(job.id, structuredClone(job));
    return structuredClone(job);
  }
  async findById(organizationId: string, id: string) {
    const job = this.#jobs.get(id);
    return job?.organizationId === organizationId ? structuredClone(job) : undefined;
  }
  async list(organizationId: string) {
    return [...this.#jobs.values()].filter((job) => job.organizationId === organizationId).map((job) => structuredClone(job));
  }
}

type PrismaJobRecord = Omit<Job, "status" | "createdAt" | "updatedAt"> & { status: string; createdAt: Date; updatedAt: Date };
type PrismaJobData = Omit<PrismaJobRecord, "createdAt" | "updatedAt"> & { createdAt: Date; updatedAt: Date };

export interface PrismaJobClient {
  job: {
    create(input: { data: PrismaJobData }): Promise<PrismaJobRecord>;
    update(input: { where: { id: string }; data: PrismaJobData }): Promise<PrismaJobRecord>;
    findFirst(input: { where: { id: string; organizationId: string } }): Promise<PrismaJobRecord | null>;
    findMany(input: { where: { organizationId: string }; orderBy: { createdAt: "desc" } }): Promise<PrismaJobRecord[]>;
  };
}

const statuses = new Set<JobStatus>(["draft", "open", "closed"]);
function toDomain(record: PrismaJobRecord): Job {
  if (!statuses.has(record.status as JobStatus)) throw new Error(`Unknown persisted job status: ${record.status}`);
  return { ...record, status: record.status as JobStatus, createdAt: record.createdAt.toISOString(), updatedAt: record.updatedAt.toISOString() };
}
function toData(job: Job): PrismaJobData {
  return { ...job, createdAt: new Date(job.createdAt), updatedAt: new Date(job.updatedAt) };
}

export class PrismaJobRepository implements JobRepository {
  constructor(private readonly prisma: PrismaJobClient) {}
  async create(job: Job) { return toDomain(await this.prisma.job.create({ data: toData(job) })); }
  async update(job: Job) { return toDomain(await this.prisma.job.update({ where: { id: job.id }, data: toData(job) })); }
  async findById(organizationId: string, id: string) {
    const record = await this.prisma.job.findFirst({ where: { id, organizationId } });
    return record ? toDomain(record) : undefined;
  }
  async list(organizationId: string) { return Promise.all((await this.prisma.job.findMany({ where: { organizationId }, orderBy: { createdAt: "desc" } })).map(toDomain)); }
}

export { InMemoryAuthRepository, type AuthRepository, type MembershipRecord, type SessionRecord, type UserRecord } from "./auth.js";
export { InMemoryRecruitingRepository, type RecruitingRepository } from "./recruiting.js";
export { InMemoryInterviewRepository, type InterviewRepository } from "./interviews.js";
export { InMemoryCollaborationRepository, type CollaborationRepository } from "./collaboration.js";
export { InMemoryOfferRepository, type OfferRepository } from "./offers.js";
