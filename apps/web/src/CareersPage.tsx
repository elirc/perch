import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef, useState, type FormEvent } from "react";
import { listPublicJobs, publicJobHeading, submitApplication } from "./careers";

export function CareersPage() {
  const jobs = useQuery({ queryKey: ["careers", "demo"], queryFn: listPublicJobs }); const [jobId, setJobId] = useState("");
  const submissionKey = useRef(crypto.randomUUID());
  const apply = useMutation({ mutationFn: (input: Parameters<typeof submitApplication>[1]) => submitApplication(jobId, input) });
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = new FormData(event.currentTarget); apply.mutate({ name: String(form.get("name")), email: String(form.get("email")), resumeText: String(form.get("resumeText")), idempotencyKey: submissionKey.current }); };
  return <section><h1>Careers at Perch Demo</h1>{jobs.data?.length === 0 ? <p>No open roles today.</p> : null}
    <ul>{jobs.data?.map((job) => <li key={job.id}><h2>{publicJobHeading(job)}</h2><p>{job.description}</p><button onClick={() => setJobId(job.id)}>Apply</button></li>)}</ul>
    {jobId ? <form onSubmit={submit}><h2>Apply</h2><label>Name<input name="name" required /></label><label>Email<input name="email" type="email" required /></label><label>Resume text<textarea name="resumeText" /></label><button disabled={apply.isPending}>Submit application</button></form> : null}
    {apply.data ? <p role="status">{apply.data.message}. Receipt queued.</p> : null}{apply.isError ? <p role="alert">{apply.error.message}</p> : null}
  </section>;
}
