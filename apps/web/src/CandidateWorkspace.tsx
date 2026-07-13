import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import type { WebSession } from "./auth";
import { listJobs } from "./jobs";
import { applyCandidate, candidateSummary, createCandidate, listApplications, listCandidates } from "./recruiting";

export function CandidateWorkspace({ session }: { session: WebSession }) {
  const client = useQueryClient(); const [jobId, setJobId] = useState("");
  const candidates = useQuery({ queryKey: ["candidates", "demo"], queryFn: () => listCandidates(session.token) });
  const jobs = useQuery({ queryKey: ["jobs", "demo"], queryFn: () => listJobs(session.token) });
  const applications = useQuery({ queryKey: ["applications", "demo"], queryFn: () => listApplications(session.token) });
  const create = useMutation({ mutationFn: (input: Parameters<typeof createCandidate>[0]) => createCandidate(input, session.token), onSuccess: () => client.invalidateQueries({ queryKey: ["candidates", "demo"] }) });
  const apply = useMutation({ mutationFn: (candidateId: string) => applyCandidate(candidateId, jobId, session.token), onSuccess: () => client.invalidateQueries({ queryKey: ["applications", "demo"] }) });
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); create.mutate({ name: String(form.get("name")), email: String(form.get("email")), resumeText: String(form.get("resumeText")), source: String(form.get("source")) }); event.currentTarget.reset(); };
  return <section><h2>Candidates</h2><form onSubmit={submit}>
    <label>Name<input name="name" required /></label><label>Email<input name="email" type="email" required /></label>
    <label>Source<input name="source" required /></label><label>Resume text<textarea name="resumeText" /></label><button>Create candidate</button>
  </form><label>Application job<select onChange={(event) => setJobId(event.target.value)} value={jobId}><option value="">Choose a job</option>{jobs.data?.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}</select></label>
  <ul>{candidates.data?.map((candidate) => <li key={candidate.id}>{candidateSummary(candidate)} <button disabled={!jobId} onClick={() => apply.mutate(candidate.id)}>Apply to selected job</button></li>)}</ul>
  <p>{applications.data?.length ?? 0} applications</p></section>;
}
