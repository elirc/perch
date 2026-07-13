import fc from "fast-check"; import { describe, expect, it } from "vitest"; import { exportCandidateCsv, parseCandidateCsv, validateBulkCommand } from "./bulk.js";
describe("bulk and CSV", () => {
  it("deduplicates a bounded batch", () => { expect(validateBulkCommand({ idempotencyKey: "retry-1", applicationIds: ["a", "a"], destinationStageId: "s", reason: "cohort" }).applicationIds).toEqual(["a"]); });
  it("round trips simple CSV fields", () => { fc.assert(fc.property(fc.stringMatching(/^[a-z][a-z ]*$/), (name) => { const csv = exportCandidateCsv([{ name }], ["name"]); expect(parseCandidateCsv(csv)).toEqual([{ name: name.trim() }]); })); });
  it("round trips quoted commas, quotes, and embedded newlines", () => { const row = { name: "Lovelace, Ada", note: "Wrote \"notes\"\nacross lines" }; expect(parseCandidateCsv(exportCandidateCsv([row], ["name", "note"]))).toEqual([row]); });
});
