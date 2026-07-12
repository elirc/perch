import { describe, expect, it } from "vitest";
import { jobStatusAction } from "./jobs.js";

describe("recruiter job controls", () => {
  it("names the next legal status action", () => {
    expect(jobStatusAction("draft")).toBe("Open");
    expect(jobStatusAction("open")).toBe("Close");
    expect(jobStatusAction("closed")).toBe("Reopen");
  });
});
