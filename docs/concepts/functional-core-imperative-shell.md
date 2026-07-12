# Functional Core, Imperative Shell

The functional core answers “given this value and command, what is legal and what
new value results?” It does not know HTTP, Prisma, clocks, UUIDs, React, or logging.
The imperative shell obtains time/identity, validates untrusted input, loads state,
calls the core, persists the result, and translates failures for the caller.

In Sprint 01, `createJob`, `reviseJob`, and `transitionJob` are the core. `JobService`,
Fastify routes, repository adapters, and the React mutation are shells at different
boundaries. A senior reviewer reads from invariant outward: pure test → repository
scope → route validation → UI invalidation.

Try deleting the Zod title check: the domain test still protects non-HTTP callers.
Then delete the domain check: observe why boundary-only validation is incomplete.
