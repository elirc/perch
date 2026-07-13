import { InMemoryAuthRepository, InMemoryInterviewRepository, InMemoryJobRepository, InMemoryRecruitingRepository } from "@perch/db";
import { randomUUID } from "node:crypto";
import { buildApi } from "./app.js";

const auth = new InMemoryAuthRepository();
auth.addUser({ id: "demo-recruiter", email: "recruiter@perch.test", name: "Riley Recruiter" });
auth.addMembership({ userId: "demo-recruiter", organizationId: "demo", role: "recruiter" });
const app = buildApi(new InMemoryJobRepository(), new InMemoryRecruitingRepository(), new InMemoryInterviewRepository(), auth, { id: randomUUID, token: randomUUID, now: () => new Date().toISOString() });
await app.listen({ host: "127.0.0.1", port: 3001 });
