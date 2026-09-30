# 28. Notification outbox and delivery reconciliation

This proposed studio builds on [mentionNotifications](../../packages/shared/src/collaboration.ts), [collaboration persistence](../../packages/db/src/collaboration.ts), and [applicationReceipt](../../packages/shared/src/public-careers.ts). The current source records notification or outbound data locally. It does not demonstrate a durable email delivery system. The goal is to design one clear local-to-external boundary using synthetic delivery collaborators.

## Separate notification meaning from transport

A mention notification is an in-app record for a recipient. An application receipt is an outbound message record. Email, push, and in-app display are possible delivery channels, but they have different acknowledgments and failure modes. Do not collapse them into one delivered boolean.

The product can consider a comment successfully created when its durable record and notification intent commit, even if an email channel is delayed. A public application can likewise be accepted while receipt delivery is pending. The user-facing response should describe the boundary it actually controls.

A proposed delivery record should identify the originating event, recipient, channel, payload version, and current delivery state. It should avoid duplicating sensitive content unnecessarily and should support a clear retention policy. The course uses synthetic messages and does not contact real recipients.

## Commit intent with the business event

For comments, a transaction can append the comment and notification intents together. For public applications, it can append candidate/application state and receipt intent with the accepted attempt outcome. This prevents the local business action from committing without any record that delivery remains necessary.

A worker later claims intents and performs the external delivery. This is an outbox pattern proposal, not an existing feature inferred from a method named recordOutbound. The actual storage implementation and transaction boundary must be tested when introduced.

A fault injection between business write and intent write should roll back both under the proposed atomic contract. If the design intentionally permits a gap, it needs a reconciliation scan that can identify missing intents deterministically. Vague eventual retry is not enough without a durable fact to retry.

## Delivery identity supports safe repetition

Give each delivery intent a stable identifier that remains the same across retries. If the external provider supports idempotent submission with that identity, the worker can avoid duplicate effects under the provider's declared contract. If it does not, an unknown outcome may require reconciliation or a duplicate-tolerant user experience.

Do not claim exactly-once email delivery from a local unique constraint. A provider can accept a message before the network response is lost, and a retry can submit it again. The local system needs a way to query or correlate provider state, or it must acknowledge the uncertainty.

A synthetic provider double can model both behaviors: one version replays by operation ID, another can accept and then throw. Comparing them teaches which guarantee depends on provider semantics rather than on the outbox alone.

## Claiming and retrying work

A proposed worker claims pending intents with an atomic state transition or lease generation. It records attempt start, then delivery outcome. Transient failures can schedule a later attempt, permanent recipient rejection can stop automatic retries, and unknown outcomes can enter a separate reconciliation state.

The retry schedule should be bounded and observable. A tight loop can overload a dependency and make debugging harder. A maximum-attempt or elapsed-time policy can escalate unresolved work for review, while preserving the business event's accepted state.

Use an injected clock and controlled provider gates in a model. Tests should advance time explicitly rather than sleep for minutes. A stale claim owner must not overwrite a newer attempt's outcome after its lease expired; generation checks or equivalent fencing should protect that update.

## Read state is not delivery state

The in-memory notification repository's readAt records a recipient marking an in-app notification read. It does not prove email delivery, and an email provider acknowledgment does not prove the user read the in-app notification. These states can evolve independently.

A user might read a notification before its email retry succeeds, or receive email without opening the app. A dashboard should not subtract unread count based solely on email delivery. The current markRead operation's first-timestamp behavior remains a useful local contract, but a broader delivery system needs separate fields.

A test matrix should include delivered-unread, read-with-email-failed, in-app-only, and unknown external outcome. Each row should have a clear user and operator interpretation. Avoid a single status enum that forces unrelated dimensions into misleading mutually exclusive states.

## Recipient authorization can change

Between comment creation and delivery, a user's organization membership or access to the candidate can change. The design should decide whether to recheck authorization before sending sensitive content or send only a generic notification that requires authenticated access to view details.

This is a proposed policy choice. The current mention resolver accepts a supplied directory and does not establish ongoing membership. A durable system should not assume the original handle resolution remains sufficient forever without considering the content being delivered.

A synthetic test can remove membership after intent creation and before provider execution. The expected outcome might be canceled delivery, redacted notification, or another reviewed rule. State it explicitly and retain an audit reason without exposing the original sensitive text in logs.

## Reconciliation needs independent facts

An operator should be able to identify an intent, its business event, attempts, provider correlation, and final state. If a delivery is stuck, the system should distinguish not claimed, currently claimed, retry scheduled, permanently rejected, and unknown outcome.

A reconciliation job can compare accepted business events with expected intents, and intents with provider acknowledgments where available. It should be idempotent and should not create a new message identity on every scan. Otherwise the recovery mechanism can become a source of duplicates.

A report should include counts and ages by state, but no invented delivery rates or latency numbers. Instrumentation and a controlled workload are required before making performance claims. The design studio supplies the state and evidence model first.

## Independent exercises

Exercise PC28-A: define separate business acceptance, in-app notification, external delivery, and read-state contracts. Give one valid combination for each independent dimension.

Exercise PC28-B: design a transactional intent write and a provider-unknown-outcome fixture. Explain which guarantee depends on provider idempotency and which remains local.

Exercise PC28-C: specify lease recovery, recipient-access change, and reconciliation behavior with synthetic data. Include an operator-visible unresolved state instead of silently retrying forever.
