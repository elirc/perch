import { createDemoRepositories } from "./demo-seed.js";
const seeded = await createDemoRepositories(); console.log(`Perch demo seed verified: ${JSON.stringify(seeded.summary)}`);
