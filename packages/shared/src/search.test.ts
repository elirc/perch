import { describe, expect, it } from "vitest"; import { searchCandidates } from "./search.js";
const candidate = (id: string, source: string, tags: string[]) => ({ id, organizationId: "o1", name: `Candidate ${id}`, email: `${id}@example.com`, resumeText: "TypeScript", source, tags, createdAt: id });
describe("candidate search", () => { it("composes text, source, and tag filters", () => { const page = searchCandidates([candidate("1", "referral", ["staff"]), candidate("2", "careers", ["junior"])], { text: "candidate", source: "referral", tags: ["staff"], offset: 0, limit: 25 }); expect(page.items.map((row) => row.id)).toEqual(["1"]); }); });

it("continues after the last seen candidate when a newer candidate is inserted", () => {
  const first = searchCandidates([candidate("3", "referral", []), candidate("2", "referral", []), candidate("1", "referral", [])], { offset: 0, limit: 2 });
  const second = searchCandidates([candidate("4", "referral", []), candidate("3", "referral", []), candidate("2", "referral", []), candidate("1", "referral", [])], { offset: 0, limit: 2, cursor: `${first.items[1]?.createdAt}|${first.items[1]?.id}` } as Parameters<typeof searchCandidates>[1]);
  expect(second.items.map((row) => row.id)).toEqual(["1"]);
});
