import type { InterviewRepository } from "@perch/db";
import { scheduleInterview, submitScorecard, type Interview, type Scorecard } from "@perch/shared";

export class InterviewService {
  constructor(private readonly repository: InterviewRepository, private readonly id: () => string, private readonly now: () => string) {}
  schedule(input: Omit<Interview, "id" | "panelMemberIds"> & { panelMemberIds: readonly string[] }) { return this.repository.createInterview(scheduleInterview(input, this.id())); }
  list(organizationId: string, applicationId: string) { return this.repository.interviewsForApplication(organizationId, applicationId); }
  async score(organizationId: string, interviewId: string, interviewerId: string, input: Pick<Scorecard, "overallRating" | "recommendation" | "feedback">) {
    const interview = await this.repository.findInterview(organizationId, interviewId);
    if (!interview?.panelMemberIds.includes(interviewerId)) return undefined;
    return this.repository.createScorecard(submitScorecard({ interviewId, interviewerId, ...input }, this.id(), this.now()));
  }
  scorecards(interviewId: string) { return this.repository.scorecards(interviewId); }
}
