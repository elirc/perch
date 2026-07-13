import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { positionBetween, reorderStage } from "./ordering.js";

describe("fractional stage ordering", () => {
  it("always creates a strict midpoint for increasing finite bounds", () => {
    fc.assert(fc.property(fc.double({ min: -1e9, max: 1e9, noNaN: true, noDefaultInfinity: true }), fc.double({ min: 0.001, max: 1e6, noNaN: true, noDefaultInfinity: true }), (left, gap) => {
      const right = left + gap; const position = positionBetween(left, right);
      return left < position && position < right;
    }));
  });
  it("moves a stage without renumbering its siblings", () => {
    const stages = ["a", "b", "c"].map((id, index) => ({ id, jobId: "j", name: id, position: (index + 1) * 1000, terminal: false }));
    const moved = reorderStage(stages, "c", "b");
    expect(moved.map(({ id }) => id)).toEqual(["a", "c", "b"]);
    expect(moved.find(({ id }) => id === "a")?.position).toBe(1000);
  });
});
