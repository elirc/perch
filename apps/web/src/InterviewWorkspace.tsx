import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import type { WebSession } from "./auth";
import { interviewSummary, listInterviews, schedule, submitScorecard } from "./interviews";

export function InterviewWorkspace({ session }: { session: WebSession }) {
  const client = useQueryClient(); const [applicationId, setApplicationId] = useState("");
  const interviews = useQuery({ queryKey: ["interviews", applicationId], queryFn: () => listInterviews(applicationId, session.token), enabled: Boolean(applicationId) });
  const create = useMutation({ mutationFn: (input: Parameters<typeof schedule>[1]) => schedule(applicationId, input, session.token), onSuccess: () => client.invalidateQueries({ queryKey: ["interviews", applicationId] }) });
  const score = useMutation({ mutationFn: ({ id, feedback }: { id: string; feedback: string }) => submitScorecard(id, { overallRating: 4, recommendation: "yes", feedback }, session.token) });
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); create.mutate({ stageId: String(form.get("stageId")), scheduledAt: new Date(String(form.get("scheduledAt"))).toISOString(), durationMinutes: Number(form.get("durationMinutes")), panelMemberIds: String(form.get("panelMemberIds")).split(",").map((value) => value.trim()).filter(Boolean) }); };
  return <section><h2>Interviews</h2><label>Application ID<input value={applicationId} onChange={(event) => setApplicationId(event.target.value)} /></label>
    <form onSubmit={submit}><label>Stage ID<input name="stageId" required /></label><label>When<input name="scheduledAt" type="datetime-local" required /></label><label>Minutes<input name="durationMinutes" type="number" min="15" defaultValue="45" required /></label><label>Panel user IDs<input name="panelMemberIds" required /></label><button>Schedule panel</button></form>
    <ul>{interviews.data?.map((interview) => <li key={interview.id}>{interviewSummary(interview)} <button onClick={() => { const feedback = window.prompt("Private feedback"); if (feedback) score.mutate({ id: interview.id, feedback }); }}>Submit scorecard</button></li>)}</ul>
  </section>;
}
