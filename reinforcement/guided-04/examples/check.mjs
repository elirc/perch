import test from 'node:test';
import assert from 'node:assert/strict';
import { rankCandidates as subject } from '../../interview-03/_interviewer/reference.mjs';
const examples=[
  {
    "label": "Duplicates versus two distinct matches",
    "args": [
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
    ],
    "expected": [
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
  },
  {
    "label": "Normalized empty requirements",
    "args": [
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
    ],
    "expected": [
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
  },
  {
    "label": "Missing required skill",
    "args": [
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
    ],
    "expected": [
      {
        "id": "A",
        "score": 0,
        "matched": [],
        "missing": [
          "ts"
        ]
      }
    ]
  }
];
function freeze(value) {
  if(value && typeof value==='object') {
    for(const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}
for(const example of examples) {
  test(example.label,()=>{
    const args=structuredClone(example.args);
    const before=structuredClone(args);
    freeze(args);
    assert.deepEqual(subject(...args),example.expected);
    assert.deepEqual(args,before);
  });
}
