import { describe, expect, it } from "vitest";
import { decideOffer, draftOffer, submitOffer, transitionOffer } from "./offers.js";

function newOffer() {
  return draftOffer(
    {
      organizationId: "o",
      applicationId: "a",
      salaryCents: 100_000_00,
      currency: "USD",
      approverIds: ["manager", "finance"],
    },
    "offer",
    "t1",
  );
}

describe("offer lifecycle", () => {
  it("requires ordered immutable approval decisions", () => {
    let offer = submitOffer(newOffer(), "t2");

    expect(() => decideOffer(offer, "finance", "approved", "ok", "t3")).toThrow("out of order");

    offer = decideOffer(offer, "manager", "approved", "scope", "t3");
    offer = decideOffer(offer, "finance", "approved", "budget", "t4");
    expect(transitionOffer(offer, "sent", "t5").status).toBe("sent");
  });

  it("starts a fresh approval round when a rejected offer is resubmitted", () => {
    const pending = submitOffer(newOffer(), "t2");
    const rejected = decideOffer(pending, "manager", "rejected", "Revise compensation", "t3");

    const resubmitted = submitOffer(rejected, "t4");

    expect(resubmitted.status).toBe("pending_approval");
    expect(resubmitted.decisions).toEqual([]);
  });

  it("rejects an acceptance before the approved offer is sent", () => {
    let offer = submitOffer(newOffer(), "t2");
    offer = decideOffer(offer, "manager", "approved", "scope", "t3");
    offer = decideOffer(offer, "finance", "approved", "budget", "t4");

    expect(() => transitionOffer(offer, "accepted", "t5")).toThrow("approved -> accepted");
  });
});
