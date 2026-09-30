# Runnable worked notebook: Build a match explanation from normalized sets

This notebook adds three solved examples around the existing `rankCandidates` teaching reference. It preserves the earlier unfinished starter. Reading or running these solved examples is study, not an independent completion of that exercise.

## Contract and owner

Inputs are validated arrays of strings and candidate records {id,skills} with unique opaque string IDs. Normalize skill tokens with trim and lowercase; discard empty tokens and deduplicate. Preserve normalized required-skill order. Return new records {id,score,matched,missing}; matched/missing follow required order and score is matched.length. Sort score descending then ID in code-unit ascending order. Empty required skills gives every candidate score zero. Do not mutate inputs. The score is a toy set-intersection exercise, not a measure of hiring quality.

The [original coding exercise](../interview-03/coding/README.md) contains the complete practice workflow. The [reference source](../interview-03/_interviewer/reference.mjs) is deliberately separate from the starter. The new runner imports that reference and checks the literal expected values printed below; it does not call the live application.

## A slow walk through the main example

Normalize the requirements to react and ts. Candidate A has one distinct normalized skill even though its input repeats react. Candidate B has both required skills, so its score is2. The score sort puts B before A. The matched and missing arrays are then readable explanations of the count, preserving required-skill order.

**The distinction to retain:** The score counts distinct required matches, not the number of raw tokens and not the quality of a person.

Before looking at code, draw the state after each meaningful step. If the operation maintains an index or a set, write what enters it and what its key means. If it makes a transition decision, write the branch order and the first branch that accepts or rejects the input. These two ways of tracing make hidden assumptions more visible than jumping straight from input to final output.

Do not change the expected result merely to match an implementation. When there is a disagreement, return to the written contract. Decide whether the input violates a stated precondition, the expectation misreads a policy, or the implementation fails the rule. Each possibility leads to different corrective work.

## Example 1: Duplicates versus two distinct matches

Arguments, in parameter order:

```json
[
  [
    "React",
    "TS"
  ],
  [
    {
      "id": "A",
      "skills": [
        "react",
        " React ",
        "react"
      ]
    },
    {
      "id": "B",
      "skills": [
        "ts",
        "react"
      ]
    }
  ]
]
```

Expected returned value:

```json
[
  {
    "id": "B",
    "score": 2,
    "matched": [
      "react",
      "ts"
    ],
    "missing": []
  },
  {
    "id": "A",
    "score": 1,
    "matched": [
      "react"
    ],
    "missing": [
      "ts"
    ]
  }
]
```

Read the arguments before the result. Identify the entity identity, meaningful order, and boundary values. Then compare every result field, including preserved values and empty collections. A partial assertion can miss the exact distinction the example was chosen to expose.


## Example 2: Normalized empty requirements

Arguments, in parameter order:

```json
[
  [
    " ",
    ""
  ],
  [
    {
      "id": "B",
      "skills": []
    },
    {
      "id": "A",
      "skills": [
        "react"
      ]
    }
  ]
]
```

Expected returned value:

```json
[
  {
    "id": "A",
    "score": 0,
    "matched": [],
    "missing": []
  },
  {
    "id": "B",
    "score": 0,
    "matched": [],
    "missing": []
  }
]
```

Read the arguments before the result. Identify the entity identity, meaningful order, and boundary values. Then compare every result field, including preserved values and empty collections. A partial assertion can miss the exact distinction the example was chosen to expose.


## Example 3: Missing required skill

Arguments, in parameter order:

```json
[
  [
    "ts"
  ],
  [
    {
      "id": "A",
      "skills": [
        "react"
      ]
    }
  ]
]
```

Expected returned value:

```json
[
  {
    "id": "A",
    "score": 0,
    "matched": [],
    "missing": [
      "ts"
    ]
  }
]
```

Read the arguments before the result. Identify the entity identity, meaningful order, and boundary values. Then compare every result field, including preserved values and empty collections. A partial assertion can miss the exact distinction the example was chosen to expose.

## Run the worked examples

From this guided block's `examples` directory:

```powershell
node --test check.mjs
```

Three named checks compare complete returned values and confirm that the supplied argument values remain unchanged. The runner freezes input structures recursively, so accidental mutation is also exposed in these fixtures. It uses Node's built-in test and assertion modules and needs no install, server, database, account, or network call.

The reference function is imported from the preceding interview block. If you move this folder independently, preserve that relative relationship or update the import deliberately. The source link and import target are included in the local navigation checks. This runner does not alter or mark your earlier starter as solved.

## Read the implementation after the trace

Normalize each token once per input list and use sets to remove repeats. Keep the required list as the ordering authority for the two output lists. With r required skills, total candidate skill tokens s, and n candidates, work is O(s+n*r+n log n), plus normalization costs in string length. Empty requirements do not imply a perfect percentage; this contract returns a count of zero. Ask how a changed normalization or ranking policy would change both fixtures and user expectations.

Now connect the explanation to actual lines in the reference. Mark input validation or assumed preconditions, identity construction, the main decision, output construction, and preservation of caller-owned state. Not every helper has every category. If a category is absent because the contract delegates it to the caller, write that rather than imagining hidden validation.

Compare the first example with each variation. Identify the changed dimension before looking at the new result. The empty or boundary case is not an afterthought: it reveals what the function means when ordinary work is absent or when a threshold is exactly reached. A deterministic tie or scope check can be decisive even when most fields look identical.

## From solved reading to independent practice

Close the reference and reconstruct the main decision in a separate practice file. Keep your first attempt, including its mistakes. Add a fourth fixture that rejects a plausible wrong implementation. Write the expected result before execution and explain why it follows from the contract.

If your code differs from the reference, compare behavior rather than spelling. Another loop, data structure, or decomposition can be valid. State its time and space costs and its effect on clarity. Do not add a framework or dependency merely to make the exercise look more advanced.

## Connect the model back to Perch

The project boundary to inspect is the form/API adapter and authorized server operation. The model can explain a policy while omitting authorization, persistence, browser interaction, or concurrent execution. Locate the real caller and name the missing guarantee before proposing an application change.

An accurate learning journal can say that the three solved examples ran and matched their expected values. It cannot turn that result into a claim that the application was built, deployed, browser-tested, or verified against an external provider. Record your own source trace and integration evidence separately when you perform them.

## Explain it without the code

Use this speaking sequence: the user wants __; the input identifies __; the function preserves __; the surprising branch is __; the result is __; the real application still needs __. Then have a listener change one input. If you can predict the changed result and identify the decisive step, you have evidence of understanding beyond recognizing the reference.
