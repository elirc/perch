import { describe, expect, it } from "vitest";
import { publicJobHeading } from "./careers.js";

describe("careers presentation", () => {
  it("keeps department and location visible before application", () => {
    expect(publicJobHeading({ title: "Engineer", department: "Engineering", location: "Remote" })).toBe("Engineer — Engineering · Remote");
  });
});
