import { InMemoryJobRepository } from "@perch/db";
import { randomUUID } from "node:crypto";
import { buildApi } from "./app.js";

const app = buildApi(new InMemoryJobRepository(), { id: randomUUID, now: () => new Date().toISOString() });
await app.listen({ host: "127.0.0.1", port: 3001 });
