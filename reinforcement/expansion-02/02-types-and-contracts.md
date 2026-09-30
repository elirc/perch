# Types, runtime values, and compatibility

Sketch DraftState as pristine, editing, saving, conflicted, and saved variants. Decide which variants contain a baseline version, local values, and field conflicts. Prevent saved from being constructed only because a request promise settled; it should require the expected server acknowledgement.

For retry policy, separate RequestMethod, AttemptNumber, and DelayMs. The model accepts validated numeric inputs, but a Retry-After header is an untrusted string that may represent seconds or a date. Describe a parsing boundary without pretending the model implements HTTP header parsing.

Write a PATCH contract for untouched fields, explicitly cleared fields, and invalid empty fields. Compare that to an HTML form serialized by FormData. A missing control, a disabled control, and a present empty string need not have the same meaning.

## Contract worksheet

Write five concrete examples before coding: valid input, missing input, explicitly empty input, wrong primitive type, and a value valid yesterday but stale now. Record whether each is rejected, normalized, ignored, or accepted with a distinct outcome. “TypeScript catches it” is insufficient for JSON, browser storage, events, or a database row returned through an unchecked cast.

Use a discriminated union for outcomes that require different UI behavior. In a TypeScript practice file, make a consumer switch exhaustive and demonstrate which new variant should force a review. In GitJira, use its JSDoc and schema conventions rather than converting the project. Keep proposed type snippets in your practice work until you have verified the actual application contract.

Choose one backwards-compatibility risk: an old caller omits a new field, a saved object has an older shape, or an older client interprets a new outcome as success. Describe a migration or fallback and a test using an old fixture. A renamed property is a contract change even when all currently compiled callers are updated.
