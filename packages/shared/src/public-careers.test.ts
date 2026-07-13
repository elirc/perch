import { createJob, transitionJob } from "./job.js";
import { describe, expect, it } from "vitest";
import { applicationReceipt, publishableJob } from "./public-careers.js";

describe("public careers projection", () => {
  const draft = createJob({ organizationId: "o1", title: "Engineer", department: "Engineering", location: "Remote", description: "Build" }, "j1", "now");
  it("exposes only open job fields", () => {
    expect(publishableJob(draft)).toBeUndefined();
    expect(publishableJob(transitionJob(draft, "open", "later"))).toEqual({ id: "j1", title: "Engineer", department: "Engineering", location: "Remote", description: "Build" });
  });
  it("records fake outbound intent without sending email", () => {
    expect(applicationReceipt("o1", "ADA@EXAMPLE.COM", "a1", "m1", "now").to).toBe("ada@example.com");
  });
});
