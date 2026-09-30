"""Educational model, NOT a test of the TypeScript service or repositories."""
import asyncio
import json

class Store:
    def __init__(self):
        self.open = True
        self.gate = asyncio.Event()
        self.gate.set()
        self.calls = 0
        self.candidates = []
        self.applications = []
        self.outbound = []
        self.fail_outbound = False

    async def create(self, payload):
        self.calls += 1
        await self.gate.wait()
        if not self.open:
            return None
        candidate = {"id": f"C{len(self.candidates)+1}", "email": payload["email"].strip().lower()}
        self.candidates.append(candidate)
        application = {"id": f"A{len(self.applications)+1}", "candidate": candidate["id"]}
        self.applications.append(application)
        if self.fail_outbound:
            raise RuntimeError("outbound failed before write")
        self.outbound.append({"application": application["id"], "email": candidate["email"]})
        return application["id"]

class Attempts:
    def __init__(self, store):
        self.store = store
        self.entries = {}

    def apply(self, organization, job, key, payload):
        composite = (organization, job, key)
        if composite in self.entries:
            return self.entries[composite]
        task = asyncio.create_task(self.store.create(payload))
        self.entries[composite] = task
        def cleanup(done):
            if done.cancelled() or done.exception() is not None:
                self.entries.pop(composite, None)
        task.add_done_callback(cleanup)
        return task

async def main():
    checks = 0
    def check(value, label):
        nonlocal checks
        checks += 1
        if not value:
            raise AssertionError(label)
    payload = {"email": " First@Example.test "}
    store = Store(); attempts = Attempts(store); store.gate.clear()
    one = attempts.apply("o", "j", "k", payload)
    two = attempts.apply("o", "j", "k", {"email": "changed@example.test"})
    check(one is two, "same key shares pending task")
    await asyncio.sleep(0)
    check(store.calls == 1, "one underlying call before gate")
    store.gate.set(); result = await one
    check(result == "A1", "first application result")
    check(attempts.apply("o", "j", "k", payload) is one, "fulfilled result retained")
    check(store.candidates[0]["email"] == "first@example.test", "changed replay payload not applied")
    await attempts.apply("o", "other-job", "k", payload)
    check(store.calls == 2, "different job separates attempts")
    absent = Store(); absent.open = False; cache = Attempts(absent)
    missing = cache.apply("o", "j", "k", payload)
    check(await missing is None, "closed job fulfills absence")
    absent.open = True
    check(cache.apply("o", "j", "k", payload) is missing, "absence retained after open")
    check(await cache.apply("o", "j", "fresh", payload) == "A1", "fresh key retries eligibility")
    failed = Store(); failed.fail_outbound = True; cache = Attempts(failed)
    old = cache.apply("o", "j", "k", payload)
    try:
        await old
    except RuntimeError:
        pass
    else:
        raise AssertionError("expected failure")
    await asyncio.sleep(0)
    check(not cache.entries, "rejection cleanup permits retry")
    check((len(failed.candidates),len(failed.applications),len(failed.outbound)) == (1,1,0), "partial writes remain")
    failed.fail_outbound = False
    new = cache.apply("o", "j", "k", payload)
    check(new is not old, "retry gets a new task")
    check(await new == "A2", "retry creates another application")
    check((len(failed.candidates),len(failed.applications),len(failed.outbound)) == (2,2,1), "cross-collection retry state")
    check(failed.outbound[0]["application"] == "A2", "receipt references second application")
    print(json.dumps({"scope": "Python educational model; no TypeScript executed", "assertions": checks, "passed": True, "retry_state": {"candidates": failed.candidates, "applications": failed.applications, "outbound": failed.outbound}}, indent=2))

if __name__ == "__main__":
    asyncio.run(main())
