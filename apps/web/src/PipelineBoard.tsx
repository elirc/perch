import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { WebSession } from "./auth";
import { listJobs } from "./jobs";
import { listApplications } from "./recruiting";
import { groupApplications, listStages, moveApplication, reorderPipeline } from "./pipeline";

export function PipelineBoard({ session }: { session: WebSession }) {
  const client = useQueryClient(); const [jobId, setJobId] = useState("");
  const jobs = useQuery({ queryKey: ["jobs", "demo"], queryFn: () => listJobs(session.token) });
  const stages = useQuery({ queryKey: ["stages", jobId], queryFn: () => listStages(jobId, session.token), enabled: Boolean(jobId) });
  const applications = useQuery({ queryKey: ["applications", "demo"], queryFn: () => listApplications(session.token) });
  const refresh = () => Promise.all([client.invalidateQueries({ queryKey: ["stages", jobId] }), client.invalidateQueries({ queryKey: ["applications", "demo"] })]);
  const move = useMutation({ mutationFn: ({ applicationId, stageId }: { applicationId: string; stageId: string }) => moveApplication(applicationId, stageId, session.token), onSuccess: refresh });
  const reorder = useMutation({ mutationFn: ({ movingId, beforeId }: { movingId: string; beforeId?: string }) => reorderPipeline(jobId, movingId, beforeId, session.token), onSuccess: refresh });
  const columns = groupApplications(stages.data ?? [], (applications.data ?? []).filter((application) => application.jobId === jobId));
  return <section><h2>Pipeline board</h2><label>Job<select value={jobId} onChange={(event) => setJobId(event.target.value)}><option value="">Choose a job</option>{jobs.data?.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}</select></label>
    <div>{columns.map(({ stage, applications: rows }, index) => <section key={stage.id}><h3>{stage.name} ({rows.length})</h3>
      {index > 0 ? <button onClick={() => reorder.mutate({ movingId: stage.id, beforeId: columns[index - 1]!.stage.id })}>Move stage left</button> : null}
      <ul>{rows.map((application) => <li key={application.id}>{application.candidateId}{columns[index + 1] ? <button onClick={() => move.mutate({ applicationId: application.id, stageId: columns[index + 1]!.stage.id })}>Move to {columns[index + 1]!.stage.name}</button> : null}</li>)}</ul>
    </section>)}</div></section>;
}
