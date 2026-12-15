# STEM lessons in the studio

Teachers, admins and root admins can open **Studio → STEM templates** at `/studio/stem`. Choose a content language and age band, check the materials and create an editable draft. A teacher sees their own copies in the studio. Admins can review all authors' drafts. Changing the portal language leaves the lesson text in its original language.

Each copy has eight steps. Learners gather materials, predict an outcome, identify a fair test, follow the procedure, record observations, interpret sample data, explain a result and test an improvement. The two scored questions cover the test design and a supplied example. The learner's own results may differ from that example.

| Ages  | Investigation    | Evidence to look for during adult review                                                                                                                            |
| ----- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4–6   | Paper bridges    | With a grown-up, keep the gap fixed, compare flat and folded paper, count supported blocks and show the result with fingers or dots. Accept a tie.                  |
| 7–9   | Rolling distance | Hold the car, ramp and release point constant. Compare three runs per surface in centimetres. Ask what could explain variation between runs.                        |
| 10–12 | Precision stop   | Alternate two starting points. Measure absolute errors from 50 cm, check **every** run against the 5 cm tolerance and compare means. Choose and test a third start. |
| 4–6   | Block towers     | Count how many blocks stand for three seconds when the base changes. Keep the floor and blocks fixed.                                                               |
| 7–9   | Shadow theatre   | Measure three shadow heights at each position. Keep the screen and torch fixed. Explain how a fuzzy edge affects measurement.                                       |
| 10–12 | Paper spinner    | Change the blade angle and alternate three timed drops per design. Compare means and ranges, then discuss timing uncertainty.                                       |

These are adaptations of engineering practices for mixed ages. The references are [NGSS K–2 comparison of designs](https://www.nextgenscience.org/sites/default/files/evidence_statement/black_white/K-2%20ETS1%20Evidence%20Statements%20June%202015%20asterisks.pdf#page=3), [3–5 fair tests](https://www.nextgenscience.org/search-standards?keys=3-5-ETS1-3) and [middle school evaluation of design data](https://www.nextgenscience.org/sites/default/files/evidence_statement/black_white/MS-ETS1-3%20Evidence%20Statements%20June%202015%20asterisks.pdf). They do not establish formal standards alignment or local curriculum approval.

## Before publishing

1. Try the materials with an adult. Check the paper span, make room for the car and adjust the ramp if the target is unreachable. Use large, lightweight pieces with young children.
2. Use the numbered outline to jump to a step. Preview the step and check the wording, measurement units and answer choices. Duplicating a choice creates new identifiers for the step and its options. Review its correct answer after editing.
3. On a reflection step, choose a count, centimetres, seconds or millilitres. You can also switch measurements off. The default enables a unitless chart in Creative workshop. Ages 4–6 get one entry per row. Older learners get three trials. Ages 10–12 can compare means and ranges. Preview values stay local.
4. Have a fluent adult check each language version and the two worked examples. Save changes as a draft until the review is complete. Publishing is a separate editorial decision for each copy.

## Saving experiments

Learners can use **Save measurements** to keep a partial table or confirm the step to save and advance. **Saved results** shows earlier readings in the same lesson revision. Each reflection has its own table. Use **Clear measurements**, then save, to remove the values. Unsaved entries disappear on reload. A conflict means another tab has saved newer numbers. Copy any unsaved readings before reloading.

The server creates copies from `src/lib/server/stem.ts` through the existing authenticated `save_lesson` function. Template updates leave existing lessons unchanged. The gallery sends summaries and materials only. Correct option identifiers are stored separately from learner blocks.
