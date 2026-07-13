import { InMemoryCollaborationRepository, InMemoryOfferRepository, type AuthRepository, type CollaborationRepository, type InterviewRepository, type JobRepository, type OfferRepository, type RecruitingRepository } from "@perch/db";
import { can, canReadApplicationObject, canReadCandidateObject, createComment, decideOffer, defaultPipeline, draftOffer, exportCandidateCsv, funnelReport, mentionNotifications, normalizeCandidateQuery, parseCandidateCsv, searchCandidates, submitOffer, transitionOffer, validateBulkCommand, type BulkItemResult, type Capability, type Interview, type MentionIdentity, type SavedView, type SessionPrincipal } from "@perch/shared";
import Fastify from "fastify";
import { z } from "zod";
import { JobService } from "./jobs.js";
import { SessionService } from "./sessions.js";
import { RecruitingService } from "./recruiting.js";
import { CareersService } from "./careers.js";
import { InterviewService } from "./interviews.js";

const jobBody = z.object({
  title: z.string().trim().min(1).max(160),
  department: z.string().trim().min(1).max(100),
  location: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(20_000),
});
const jobPatch = jobBody.partial().extend({ status: z.enum(["draft", "open", "closed"]).optional() });
const signInBody = z.object({ email: z.string().email(), organizationId: z.string().min(1) });
const candidateBody = z.object({ name: z.string().trim().min(1), email: z.string().email(), phone: z.string().optional(), resumeText: z.string().default(""), source: z.string().min(1), tags: z.array(z.string()).default([]) });
const applicationBody = z.object({ candidateId: z.string().min(1) });
const moveBody = z.object({ destinationStageId: z.string().min(1), reason: z.string().max(1000).default("") });
const reorderBody = z.object({ movingStageId: z.string().min(1), beforeStageId: z.string().optional() });
const publicApplicationBody = z.object({ name: z.string().trim().min(1).max(160), email: z.string().email(), phone: z.string().max(50).optional(), resumeText: z.string().max(100_000).default(""), source: z.string().max(100).default("careers"), idempotencyKey: z.string().min(8).max(200) });
const interviewBody = z.object({ stageId: z.string().min(1), scheduledAt: z.string().datetime(), durationMinutes: z.number().int().min(15).max(480), panelMemberIds: z.array(z.string().min(1)).min(1) });
const scorecardBody = z.object({ overallRating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]), recommendation: z.enum(["strong_no", "no", "yes", "strong_yes"]), feedback: z.string().trim().min(1).max(10_000) });
const commentBody = z.object({ body: z.string().trim().min(1).max(10_000), directory: z.array(z.object({ userId: z.string().min(1), handle: z.string().min(1) })).default([]) });
const readBody = z.object({ ids: z.array(z.string().min(1)).max(100) });
const savedViewBody = z.object({ name: z.string().trim().min(1).max(100), text: z.string().optional(), source: z.string().optional(), tags: z.array(z.string()).optional(), limit: z.number().int().optional() });
const bulkMoveBody = z.object({ idempotencyKey: z.string().min(1).max(200), applicationIds: z.array(z.string().min(1)).min(1).max(100), destinationStageId: z.string().min(1), reason: z.string().max(1000).default("") });
const csvBody = z.object({ csv: z.string().max(1_000_000) });
const offerBody = z.object({ salaryCents: z.number().int().positive(), currency: z.string().length(3), approverIds: z.array(z.string().min(1)).min(1) });
const decisionBody = z.object({ decision: z.enum(["approved", "rejected"]), reason: z.string().trim().min(1).max(1000) });
const offerTransitionBody = z.object({ target: z.enum(["sent", "accepted", "declined"]) });

export function buildApi(repository: JobRepository, recruitingRepository: RecruitingRepository, interviewRepository: InterviewRepository, auth: AuthRepository, dependencies: { id: () => string; token: () => string; now: () => string }, collaborationRepository: CollaborationRepository = new InMemoryCollaborationRepository(), offerRepository: OfferRepository = new InMemoryOfferRepository()) {
  const app = Fastify({ logger: false });
  const service = new JobService(repository, dependencies.id, dependencies.now);
  const sessions = new SessionService(auth, dependencies.id, dependencies.token, dependencies.now);
  const recruiting = new RecruitingService(recruitingRepository, dependencies.id, dependencies.now);
  const careers = new CareersService(repository, recruitingRepository, dependencies.id, dependencies.now);
  const interviews = new InterviewService(interviewRepository, dependencies.id, dependencies.now);
  const savedViews = new Map<string, SavedView>();

  async function authorize(header: string | undefined, organizationId: string, capability: Capability): Promise<SessionPrincipal | undefined> {
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    if (!token) return undefined;
    const principal = await auth.principalForToken(token, dependencies.now());
    return principal?.organizationId === organizationId && can(principal, capability) ? principal : undefined;
  }
  async function allInterviews(organizationId: string) { const applications = await recruitingRepository.listApplications(organizationId); const groups = await Promise.all(applications.map((row) => interviewRepository.interviewsForApplication(organizationId, row.id))); return groups.flat() as readonly Interview[]; }
  async function candidateVisible(principal: SessionPrincipal, candidateId: string) { return canReadCandidateObject(principal, candidateId, await recruitingRepository.listApplications(principal.organizationId), await allInterviews(principal.organizationId)); }
  async function applicationVisible(principal: SessionPrincipal, applicationId: string) { return canReadApplicationObject(principal, applicationId, await interviewRepository.interviewsForApplication(principal.organizationId, applicationId)); }

  app.get("/health", async () => ({ status: "ok" }));
  app.get<{ Params: { organizationId: string } }>("/careers/:organizationId/jobs", (request) => careers.list(request.params.organizationId));
  app.post<{ Params: { organizationId: string; jobId: string } }>("/careers/:organizationId/jobs/:jobId/applications", async (request, reply) => {
    const parsed = publicApplicationBody.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid application", issues: parsed.error.flatten().fieldErrors });
    const data = parsed.data;
    const result = await careers.apply(request.params.organizationId, request.params.jobId, { name: data.name, email: data.email, ...(data.phone !== undefined ? { phone: data.phone } : {}), resumeText: data.resumeText, source: data.source, idempotencyKey: data.idempotencyKey });
    return result ? reply.code(201).send(result) : reply.code(404).send({ error: "Open job not found" });
  });
  app.post("/sessions", async (request, reply) => {
    const parsed = signInBody.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid sign-in" });
    const session = await sessions.signIn(parsed.data.email, parsed.data.organizationId);
    return session ?? reply.code(401).send({ error: "Invalid credentials or organization" });
  });
  app.get<{ Params: { organizationId: string } }>("/organizations/:organizationId/jobs", async (request, reply) => {
    if (!(await authorize(request.headers.authorization, request.params.organizationId, "job:read"))) return reply.code(403).send({ error: "Forbidden" });
    return service.list(request.params.organizationId);
  });
  app.post<{ Params: { organizationId: string } }>("/organizations/:organizationId/jobs", async (request, reply) => {
    if (!(await authorize(request.headers.authorization, request.params.organizationId, "job:manage"))) return reply.code(403).send({ error: "Forbidden" });
    const parsed = jobBody.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid job", issues: parsed.error.flatten().fieldErrors });
    // LEARN: Organization identity comes from the trusted route/session context,
    // never from a client body that could write into another tenant.
    const job = await service.create({ ...parsed.data, organizationId: request.params.organizationId });
    let stageIndex = 0;
    await recruitingRepository.createStages(defaultPipeline(job.id, () => `${job.id}:stage:${++stageIndex}`));
    return reply.code(201).send(job);
  });
  app.patch<{ Params: { organizationId: string; jobId: string } }>("/organizations/:organizationId/jobs/:jobId", async (request, reply) => {
    if (!(await authorize(request.headers.authorization, request.params.organizationId, "job:manage"))) return reply.code(403).send({ error: "Forbidden" });
    const parsed = jobPatch.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid job", issues: parsed.error.flatten().fieldErrors });
    const data = parsed.data;
    // GOTCHA: exactOptionalPropertyTypes distinguishes an absent field from an
    // explicitly undefined field; only forward fields the client supplied.
    const changes = {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.department !== undefined ? { department: data.department } : {}),
      ...(data.location !== undefined ? { location: data.location } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
    };
    const updated = await service.update(request.params.organizationId, request.params.jobId, changes);
    return updated ?? reply.code(404).send({ error: "Job not found" });
  });
  app.get<{ Params: { organizationId: string }; Querystring: { text?: string; source?: string; tags?: string; cursor?: string; offset?: string; limit?: string } }>("/organizations/:organizationId/candidates", async (request, reply) => {
    const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" });
    const query = normalizeCandidateQuery({ ...(request.query.text ? { text: request.query.text } : {}), ...(request.query.source ? { source: request.query.source } : {}), ...(request.query.tags ? { tags: request.query.tags.split(",").filter(Boolean) } : {}), ...(request.query.cursor ? { cursor: request.query.cursor } : {}), offset: Number(request.query.offset ?? 0), limit: Number(request.query.limit ?? 25) });
    const candidates = await recruiting.listCandidates(request.params.organizationId); const visible = principal.role === "interviewer" ? (await Promise.all(candidates.map(async (row) => await candidateVisible(principal, row.id) ? row : undefined))).filter((row) => row !== undefined) : candidates;
    return searchCandidates(visible, query);
  });
  app.get<{ Params: { organizationId: string; candidateId: string } }>("/organizations/:organizationId/candidates/:candidateId", async (request, reply) => {
    const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" });
    if (!(await candidateVisible(principal, request.params.candidateId))) return reply.code(404).send({ error: "Candidate not found" });
    return (await recruitingRepository.findCandidate(request.params.organizationId, request.params.candidateId)) ?? reply.code(404).send({ error: "Candidate not found" });
  });
  app.post<{ Params: { organizationId: string } }>("/organizations/:organizationId/candidates", async (request, reply) => {
    if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage"))) return reply.code(403).send({ error: "Forbidden" });
    const parsed = candidateBody.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid candidate", issues: parsed.error.flatten().fieldErrors });
    const data = parsed.data;
    return reply.code(201).send(await recruiting.createCandidate({ organizationId: request.params.organizationId, name: data.name, email: data.email, ...(data.phone !== undefined ? { phone: data.phone } : {}), resumeText: data.resumeText, source: data.source, tags: data.tags }));
  });
  app.post<{ Params: { organizationId: string; jobId: string } }>("/organizations/:organizationId/jobs/:jobId/applications", async (request, reply) => {
    if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage"))) return reply.code(403).send({ error: "Forbidden" });
    const parsed = applicationBody.safeParse(request.body);
    if (!parsed.success) return reply.code(400).send({ error: "Invalid application" });
    const application = await recruiting.apply(request.params.organizationId, parsed.data.candidateId, request.params.jobId);
    return application ? reply.code(201).send(application) : reply.code(404).send({ error: "Candidate, job, or pipeline not found" });
  });
  app.get<{ Params: { organizationId: string }; Querystring: { jobId?: string } }>("/organizations/:organizationId/applications", async (request, reply) => {
    const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" });
    const applications = await recruiting.listApplications(request.params.organizationId, request.query.jobId); return principal.role === "interviewer" ? (await Promise.all(applications.map(async (row) => await applicationVisible(principal, row.id) ? row : undefined))).filter((row) => row !== undefined) : applications;
  });
  app.get<{ Params: { organizationId: string; jobId: string } }>("/organizations/:organizationId/jobs/:jobId/stages", async (request, reply) => {
    if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"))) return reply.code(403).send({ error: "Forbidden" });
    return recruiting.stages(request.params.jobId);
  });
  app.patch<{ Params: { organizationId: string; jobId: string } }>("/organizations/:organizationId/jobs/:jobId/stages/order", async (request, reply) => {
    if (!(await authorize(request.headers.authorization, request.params.organizationId, "job:manage"))) return reply.code(403).send({ error: "Forbidden" });
    const parsed = reorderBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid reorder" });
    return recruiting.reorder(request.params.jobId, parsed.data.movingStageId, parsed.data.beforeStageId);
  });
  app.patch<{ Params: { organizationId: string; applicationId: string } }>("/organizations/:organizationId/applications/:applicationId/stage", async (request, reply) => {
    const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage");
    if (!principal) return reply.code(403).send({ error: "Forbidden" });
    const parsed = moveBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid move" });
    const transition = await recruiting.move(request.params.organizationId, request.params.applicationId, parsed.data.destinationStageId, principal.userId, parsed.data.reason);
    return transition ?? reply.code(404).send({ error: "Application or stage not found" });
  });
  app.get<{ Params: { organizationId: string; applicationId: string } }>("/organizations/:organizationId/applications/:applicationId/activity", async (request, reply) => {
    const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" }); if (!(await applicationVisible(principal, request.params.applicationId))) return reply.code(404).send({ error: "Application not found" });
    return recruiting.activity(request.params.organizationId, request.params.applicationId);
  });
  app.post<{ Params: { organizationId: string; applicationId: string } }>("/organizations/:organizationId/applications/:applicationId/interviews", async (request, reply) => {
    if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage"))) return reply.code(403).send({ error: "Forbidden" });
    const parsed = interviewBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid interview" });
    return reply.code(201).send(await interviews.schedule({ organizationId: request.params.organizationId, applicationId: request.params.applicationId, ...parsed.data }));
  });
  app.get<{ Params: { organizationId: string; applicationId: string } }>("/organizations/:organizationId/applications/:applicationId/interviews", async (request, reply) => {
    const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" }); if (!(await applicationVisible(principal, request.params.applicationId))) return reply.code(404).send({ error: "Application not found" });
    return interviews.list(request.params.organizationId, request.params.applicationId);
  });
  app.post<{ Params: { organizationId: string; interviewId: string } }>("/organizations/:organizationId/interviews/:interviewId/scorecards", async (request, reply) => {
    const principal = await authorize(request.headers.authorization, request.params.organizationId, "interview:score");
    if (!principal) return reply.code(403).send({ error: "Forbidden" });
    const parsed = scorecardBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid scorecard" });
    const scorecard = await interviews.score(request.params.organizationId, request.params.interviewId, principal.userId, parsed.data);
    return scorecard ? reply.code(201).send(scorecard) : reply.code(403).send({ error: "Not assigned to this interview" });
  });
  app.get<{ Params: { organizationId: string; candidateId: string } }>("/organizations/:organizationId/candidates/:candidateId/comments", async (request, reply) => {
    const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" }); if (!(await candidateVisible(principal, request.params.candidateId))) return reply.code(404).send({ error: "Candidate not found" });
    return collaborationRepository.comments(request.params.organizationId, request.params.candidateId);
  });
  app.post<{ Params: { organizationId: string; candidateId: string } }>("/organizations/:organizationId/candidates/:candidateId/comments", async (request, reply) => {
    const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" });
    if (!(await candidateVisible(principal, request.params.candidateId))) return reply.code(404).send({ error: "Candidate not found" });
    const parsed = commentBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid comment" });
    const comment = createComment({ organizationId: request.params.organizationId, candidateId: request.params.candidateId, authorId: principal.userId, body: parsed.data.body, directory: parsed.data.directory as MentionIdentity[] }, dependencies.id(), dependencies.now());
    return reply.code(201).send(await collaborationRepository.addComment(comment, mentionNotifications(comment, dependencies.id)));
  });
  app.get<{ Params: { organizationId: string } }>("/organizations/:organizationId/notifications", async (request, reply) => { const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" }); return collaborationRepository.notifications(request.params.organizationId, principal.userId); });
  app.patch<{ Params: { organizationId: string } }>("/organizations/:organizationId/notifications/read", async (request, reply) => { const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" }); const parsed = readBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid notification page" }); return { updated: await collaborationRepository.markRead(request.params.organizationId, principal.userId, parsed.data.ids, dependencies.now()) }; });
  app.get<{ Params: { organizationId: string } }>("/organizations/:organizationId/saved-views", async (request, reply) => { const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" }); return [...savedViews.values()].filter((view) => view.organizationId === request.params.organizationId && view.ownerId === principal.userId); });
  app.post<{ Params: { organizationId: string } }>("/organizations/:organizationId/saved-views", async (request, reply) => { const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"); if (!principal) return reply.code(403).send({ error: "Forbidden" }); const parsed = savedViewBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid saved view" }); const data = parsed.data; const view: SavedView = { id: dependencies.id(), organizationId: request.params.organizationId, ownerId: principal.userId, name: data.name, query: normalizeCandidateQuery({ ...(data.text ? { text: data.text } : {}), ...(data.source ? { source: data.source } : {}), ...(data.tags ? { tags: data.tags } : {}), ...(data.limit ? { limit: data.limit } : {}) }) }; savedViews.set(view.id, view); return reply.code(201).send(view); });
  app.post<{ Params: { organizationId: string } }>("/organizations/:organizationId/applications/bulk-stage", async (request, reply) => { const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage"); if (!principal) return reply.code(403).send({ error: "Forbidden" }); const parsed = bulkMoveBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid bulk command" }); const command = validateBulkCommand(parsed.data); const results: BulkItemResult[] = []; for (const applicationId of command.applicationIds) { const moved = await recruiting.move(request.params.organizationId, applicationId, command.destinationStageId, principal.userId, command.reason); results.push(moved ? { applicationId, status: "succeeded" } : { applicationId, status: "failed", error: "Application or stage not found" }); } return { idempotencyKey: command.idempotencyKey, results }; });
  app.post<{ Params: { organizationId: string } }>("/organizations/:organizationId/candidates/import-csv", async (request, reply) => { if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage"))) return reply.code(403).send({ error: "Forbidden" }); const parsed = csvBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid CSV payload" }); const rows = parseCandidateCsv(parsed.data.csv); return { rows: rows.map((row, index) => row.name && row.email ? { row: index + 2, status: "accepted", value: row } : { row: index + 2, status: "rejected", error: "name and email are required" }) }; });
  app.get<{ Params: { organizationId: string } }>("/organizations/:organizationId/candidates/export.csv", async (request, reply) => { if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"))) return reply.code(403).send({ error: "Forbidden" }); const rows = await recruiting.listCandidates(request.params.organizationId); return reply.type("text/csv").send(exportCandidateCsv(rows.map((row) => ({ name: row.name, email: row.email, source: row.source, tags: row.tags.join("|") })), ["name", "email", "source", "tags"])); });
  app.get<{ Params: { organizationId: string; applicationId: string } }>("/organizations/:organizationId/applications/:applicationId/offers", async (request, reply) => { if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:read"))) return reply.code(403).send({ error: "Forbidden" }); return offerRepository.forApplication(request.params.organizationId, request.params.applicationId); });
  app.post<{ Params: { organizationId: string; applicationId: string } }>("/organizations/:organizationId/applications/:applicationId/offers", async (request, reply) => { if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage"))) return reply.code(403).send({ error: "Forbidden" }); const parsed = offerBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid offer" }); return reply.code(201).send(await offerRepository.save(draftOffer({ organizationId: request.params.organizationId, applicationId: request.params.applicationId, ...parsed.data }, dependencies.id(), dependencies.now()))); });
  app.post<{ Params: { organizationId: string; offerId: string } }>("/organizations/:organizationId/offers/:offerId/submit", async (request, reply) => { if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage"))) return reply.code(403).send({ error: "Forbidden" }); const offer = await offerRepository.find(request.params.organizationId, request.params.offerId); return offer ? offerRepository.save(submitOffer(offer, dependencies.now())) : reply.code(404).send({ error: "Offer not found" }); });
  app.post<{ Params: { organizationId: string; offerId: string } }>("/organizations/:organizationId/offers/:offerId/decisions", async (request, reply) => { const principal = await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage"); if (!principal) return reply.code(403).send({ error: "Forbidden" }); const parsed = decisionBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid decision" }); const offer = await offerRepository.find(request.params.organizationId, request.params.offerId); if (!offer) return reply.code(404).send({ error: "Offer not found" }); try { return await offerRepository.save(decideOffer(offer, principal.userId, parsed.data.decision, parsed.data.reason, dependencies.now())); } catch (error) { return reply.code(409).send({ error: error instanceof Error ? error.message : "Illegal decision" }); } });
  app.post<{ Params: { organizationId: string; offerId: string } }>("/organizations/:organizationId/offers/:offerId/transition", async (request, reply) => { if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage"))) return reply.code(403).send({ error: "Forbidden" }); const parsed = offerTransitionBody.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: "Invalid transition" }); const offer = await offerRepository.find(request.params.organizationId, request.params.offerId); if (!offer) return reply.code(404).send({ error: "Offer not found" }); try { return await offerRepository.save(transitionOffer(offer, parsed.data.target, dependencies.now())); } catch (error) { return reply.code(409).send({ error: error instanceof Error ? error.message : "Illegal transition" }); } });
  app.get<{ Params: { organizationId: string }; Querystring: { jobId: string } }>("/organizations/:organizationId/reports/funnel", async (request, reply) => { if (!(await authorize(request.headers.authorization, request.params.organizationId, "candidate:manage"))) return reply.code(403).send({ error: "Forbidden" }); if (!request.query.jobId) return reply.code(400).send({ error: "jobId is required" }); const [applications, stages] = await Promise.all([recruitingRepository.listApplications(request.params.organizationId, request.query.jobId), recruitingRepository.stagesForJob(request.query.jobId)]); return { cohort: applications.length, stages: funnelReport(applications, stages), evidence: { queryCount: 2, scope: "in-memory teaching repository", productionClaim: false } }; });
  return app;
}
