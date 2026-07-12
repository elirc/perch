import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { createJob, jobStatusAction, listJobs, setJobStatus } from "./jobs";

export function App() {
  const queryClient = useQueryClient();
  const jobs = useQuery({ queryKey: ["jobs", "demo"], queryFn: listJobs });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["jobs", "demo"] });
  const create = useMutation({ mutationFn: createJob, onSuccess: refresh });
  const transition = useMutation({ mutationFn: ({ id, status }: { id: string; status: "open" | "closed" }) => setJobStatus(id, status), onSuccess: refresh });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    create.mutate({ title: String(form.get("title")), department: String(form.get("department")), location: String(form.get("location")), description: String(form.get("description")) });
    event.currentTarget.reset();
  };

  return <main>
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
  </main>;
}
