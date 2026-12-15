# STEM lessons in the studio

Teachers, admins and root admins can open **Studio → STEM templates** at `/studio/stem`. Choose a content language and age band, check the materials and create an editable draft. A teacher sees their own copies in the studio. Admins can review all authors' drafts. Changing the portal language leaves the lesson text in its original language.

Each copy has eight steps. Learners gather materials, predict an outcome, identify a fair test, follow the procedure, record observations, interpret sample data, explain a result and test an improvement. The two scored questions cover the test design and a supplied example. The learner's own results may differ from that example.

| Ages  | Investigation    | Evidence to look for during adult review                                                                                                                            |
| ----- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4–6   | Paper bridges    | With a grown-up, keep the gap fixed, compare flat and folded paper, count supported blocks and show the result with fingers or dots. Accept a tie.                  |
| 7–9   | Rolling distance | Hold the car, ramp and release point constant. Compare three runs per surface in centimetres. Ask what could explain variation between runs.                        |
| 10–12 | Precision stop   | Alternate two starting points. Measure absolute errors from 50 cm, check **every** run against the 5 cm tolerance and compare means. Choose and test a third start. |

These are adaptations of engineering practices for mixed ages. The references are [NGSS K–2 comparison of designs](https://www.nextgenscience.org/sites/default/files/evidence_statement/black_white/K-2%20ETS1%20Evidence%20Statements%20June%202015%20asterisks.pdf#page=3), [3–5 fair tests](https://www.nextgenscience.org/search-standards?keys=3-5-ETS1-3) and [middle school evaluation of design data](https://www.nextgenscience.org/sites/default/files/evidence_statement/black_white/MS-ETS1-3%20Evidence%20Statements%20June%202015%20asterisks.pdf). They do not establish formal standards alignment or local curriculum approval.

## Before publishing

1. Try the materials with an adult. Check the paper span, make room for the car and adjust the ramp if the target is unreachable. Use large, lightweight pieces with young children.
2. Use the numbered outline to jump to a step. Preview the step and check the wording, measurement units and answer choices. Duplicating a choice creates new identifiers for the step and its options. Review its correct answer after editing.
3. Use the optional comparison tool on **Creative workshop** reflection steps. Enter the same unit in both rows. Ages 4–6 get one count per row, older groups get three trials, and ages 10–12 see means for complete rows. The bars share a scale. Numbers stay in the open player only. Record results on paper before leaving or reloading, including the third design used for the final comparison.
4. Have a fluent adult check each language version and the two worked examples. Save changes as a draft until the review is complete. Publishing is a separate editorial decision for each copy.

The server creates copies from `src/lib/server/stem.ts` through the existing authenticated `save_lesson` function. Template updates leave existing lessons unchanged. The gallery sends summaries and materials only. Correct option identifiers are stored separately from learner blocks.
