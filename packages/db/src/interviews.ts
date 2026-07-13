import type { Interview, Scorecard } from "@perch/shared";
export interface InterviewRepository { createInterview(interview: Interview): Promise<Interview>; findInterview(organizationId: string, id: string): Promise<Interview | undefined>; interviewsForApplication(organizationId: string, applicationId: string): Promise<readonly Interview[]>; createScorecard(scorecard: Scorecard): Promise<Scorecard>; scorecards(interviewId: string): Promise<readonly Scorecard[]>; }
export class InMemoryInterviewRepository implements InterviewRepository {
  readonly #interviews = new Map<string, Interview>(); readonly #scorecards = new Map<string, Scorecard>();
  async createInterview(interview: Interview) { this.#interviews.set(interview.id, interview); return interview; }
  async findInterview(organizationId: string, id: string) { const value = this.#interviews.get(id); return value?.organizationId === organizationId ? value : undefined; }
  async interviewsForApplication(organizationId: string, applicationId: string) { return [...this.#interviews.values()].filter((row) => row.organizationId === organizationId && row.applicationId === applicationId); }
  async createScorecard(scorecard: Scorecard) { if ([...this.#scorecards.values()].some((row) => row.interviewId === scorecard.interviewId && row.interviewerId === scorecard.interviewerId)) throw new Error("Scorecard already submitted"); this.#scorecards.set(scorecard.id, scorecard); return scorecard; }
  async scorecards(interviewId: string) { return [...this.#scorecards.values()].filter((row) => row.interviewId === interviewId); }
}
