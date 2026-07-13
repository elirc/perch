import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { signIn, type WebSession } from "./auth";
import { CandidateWorkspace } from "./CandidateWorkspace";
import { PipelineBoard } from "./PipelineBoard";
import { CareersPage } from "./CareersPage";
import { InterviewWorkspace } from "./InterviewWorkspace";
import { CollaborationPanel } from "./CollaborationPanel";
import { CandidateSearch } from "./CandidateSearch";
import { BulkWorkspace } from "./BulkWorkspace";
import { OfferWorkspace } from "./OfferWorkspace";
import { ReportingWorkspace } from "./ReportingWorkspace";
import { createJob, jobStatusAction, listJobs, setJobStatus } from "./jobs";

function JobWorkspace({ session }: { session: WebSession }) {
  const queryClient = useQueryClient();
  const jobs = useQuery({ queryKey: ["jobs", "demo"], queryFn: () => listJobs(session.token) });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["jobs", "demo"] });
  const create = useMutation({ mutationFn: (input: Parameters<typeof createJob>[0]) => createJob(input, session.token), onSuccess: refresh });
  const transition = useMutation({ mutationFn: ({ id, status }: { id: string; status: "open" | "closed" }) => setJobStatus(id, status, session.token), onSuccess: refresh });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    create.mutate({ title: String(form.get("title")), department: String(form.get("department")), location: String(form.get("location")), description: String(form.get("description")) });
    event.currentTarget.reset();
  };

  return <>
    <p>Signed in as <strong>{session.user.name}</strong> · {session.user.role}</p>
    <h1>Jobs</h1>
    <form onSubmit={submit}>
      <label>Title<input name="title" required /></label>
      <label>Department<input name="department" required /></label>
      <label>Location<input name="location" required /></label>
      <label>Description<textarea name="description" required /></label>
      <button disabled={create.isPending} type="submit">{create.isPending ? "Creating…" : "Create draft"}</button>
    </form>
    {jobs.isLoading ? <p>Loading jobs…</p> : null}
    {jobs.isError ? <p role="alert">{jobs.error.message}</p> : null}
    <ul>{jobs.data?.map((job) => <li key={job.id}>
      <h2>{job.title}</h2><p>{job.department} · {job.location} · {job.status}</p>
      <button onClick={() => transition.mutate({ id: job.id, status: job.status === "open" ? "closed" : "open" })}>{jobStatusAction(job.status)}</button>
    </li>)}</ul>
    <CandidateWorkspace session={session} />
    <PipelineBoard session={session} />
    <InterviewWorkspace session={session} />
    <CollaborationPanel session={session} />
    <CandidateSearch session={session} />
    <BulkWorkspace session={session} />
    <OfferWorkspace session={session} />
    <ReportingWorkspace session={session} />
  </>;
}

export function App() {
  const [session, setSession] = useState<WebSession>();
  const [error, setError] = useState<string>();
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(undefined);
    const form = new FormData(event.currentTarget);
    try { setSession(await signIn(String(form.get("email")), String(form.get("organizationId")))); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Sign-in failed"); }
  };
  return <><a className="skip-link" href="#main-content">Skip to main content</a><header className="app-header"><strong>Perch</strong><p>A humane applicant tracking system—and an inspectable engineering course.</p></header><main id="main-content" tabIndex={-1}><CareersPage />{session ? <JobWorkspace session={session} /> : <section><h1>Sign in to Perch</h1><form onSubmit={(event) => void submit(event)}>
    <label>Email<input defaultValue="recruiter@perch.test" name="email" type="email" required /></label>
    <label>Organization<input defaultValue="demo" name="organizationId" required /></label>
    <button type="submit">Sign in</button>
  </form>{error ? <p role="alert">{error}</p> : null}</section>}</main></>;
}
