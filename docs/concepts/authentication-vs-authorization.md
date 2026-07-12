# Authentication Is Not Authorization

Authentication answers “which session/user is this?” Organization membership adds
tenant context. Capability authorization answers “may this role perform this class
of action?” Object authorization later answers “may this actor access this exact
candidate?” All layers are required.

A senior reviewer starts at the repository query and walks outward: is tenant scope
inside the load, does the route require the right capability, can the client choose
tenant identity, and do failure responses leak which accounts or objects exist?

Try changing the demo membership to interviewer: list remains readable, while job
creation becomes forbidden without changing the UI role label logic.
