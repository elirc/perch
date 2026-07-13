import { createDemoRepositories } from "@perch/db/demo-seed";
import { randomUUID } from "node:crypto";
import { buildApi } from "./app.js";

const demo = await createDemoRepositories();
const app = buildApi(demo.jobs, demo.recruiting, demo.interviews, demo.auth, { id: randomUUID, token: randomUUID, now: () => new Date().toISOString() });
await app.listen({ host: "127.0.0.1", port: 3001 });
