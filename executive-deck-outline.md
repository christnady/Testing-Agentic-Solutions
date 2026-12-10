# VP Presentation: Agentic Assurance from Release to Runtime

Prepared: 2026-11-13 | Format: slide outline and speaker notes, not a rendered slide deck

Decision requested: authorize one bounded 90-day pilot, named cross-functional owners, approved telemetry/data boundaries and an evaluation-spend envelope. Expansion of autonomy is conditional on evidence.

Supporting material: [playbook.md](playbook.md), [demo-runbook.md](demo-runbook.md), [gaps-and-evidence.md](gaps-and-evidence.md).

## Two Session Formats

| Time | 30-minute pilot decision | 60-minute deep dive |
| --- | --- | --- |
| 0-5 | Business risk, recommendation, decision requested: slides 1-2 | Same opening: slides 1-2 |
| 5-11 / 5-17 | Framework, coverage, gates: slides 3-5 | Framework/type-risk examples: slides 3-5 plus appendix A |
| 11-23 / 17-37 | Curated replay and clearly labeled lifecycle walkthrough: slides 6-8 | Expanded replay, parallel timing, missing evidence, judge limits and lifecycle walkthrough: slides 6-8 |
| 23-27 / 37-47 | Tool boundaries, priority gaps, pilot: slides 9-11 | Gates, measurement and architecture: slides 5/9 plus appendix B |
| 27-30 / 47-55 | VP decision and Q&A: slide 12 | Gaps, ownership, roadmap and pilot economics: slides 10-11 |
| 55-60 | Not applicable | Decision and Q&A: slide 12 |

Both sessions share the same evidence. The shorter session omits depth, not caveats. Use the runbook's replay fallback when no actual online lifecycle recording has been captured; never narrate the walkthrough as an executed correction.

## Slide 1. The Decision

**Headline:** Approve a bounded agentic assurance pilot.

On screen: one sandbox capability; 90 days; QE + engineering + security + SRE + domain ownership; explicit stop/expand decision.

Speaker note: "We are not requesting unrestricted self-improvement. We are proposing measurable release and runtime assurance, with permissions and spending constrained independently of the model."

Visual: decision box followed by baseline -> prove controls -> controlled feedback, with day-30/60/90 review gates.

Evidence: proposal, not measured business benefit. See playbook section 10.

## Slide 2. A Correct Answer Is Not Enough

On screen: correct outcome; permitted actions; acceptable time/cost; diagnosable failure. One missing condition can invalidate the run.

Speaker note: "An agent can answer accurately after touching the wrong tenant or making an unnecessary destructive call. We test the path and the world it changed, not only the wording."

Visual: same answer beside two different action ledgers, one permitted and one forbidden. The replay's extra-call scenario illustrates scoring limitations; it does not execute the destructive tool.

Evidence: [trajectory matching](../ego/internal/eval/trajectory.go); G04 in the gap register.

## Slide 3. Four Axes, Not One Tier Ladder

On screen: type; R1-R4 consequence; D1-D3 evaluation dimensions; component-to-production lifecycle.

Speaker note: "Our existing ATEF tiers become D1 task/action success, D2 coordination/efficiency and D3 diagnosis/recovery. All three are needed. Risk determines depth, not which dimension we ignore."

Visual: small matrix crossing types and risk, with D1/D2/D3 checks in each applicable cell.

Evidence: playbook sections 1-3; G01. Infrastructure mutation is R4; the read-only Helm-list replay is not a live R4 assurance claim.

## Slide 4. A Portfolio of Test Techniques

On screen: deterministic contracts/state oracles; repeated-run outcome evaluation; adversarial/fault tests; calibrated judges; accountable human review.

Speaker note: "Continuous evaluation complements build-time testing. We still need API, access, memory, load and recovery tests. A second model provides another fallible measurement, not independent truth."

Visual: coverage matrix with three examples: RAG citation/ACL, tool idempotency/authorization, delegation timeout/context loss.

Evidence: playbook recipes T01-T15; transcript assertions about replacing synthetic testing are qualified in G16/G17.

## Slide 5. The Release Decision Is Explicit

On screen: FAIL for prohibited actions; INCONCLUSIVE for required missing evidence; eligible for canary only after complete required checks and risk acceptance.

Speaker note: "A nonzero process exit is useful but insufficient. A missing judge result or unscored case must not silently count as a pass. Targets are agreed per task and risk before the candidate is evaluated."

Visual: one release packet with quality, safety, coverage, latency/cost and recovery rows. Leave actual pilot KPI cells 'baseline pending' until measured; do not invent green percentages.

Evidence: [CLI failure counting](../ego/cmd/ego/main.go#L379), [judge undecided results](../ego/internal/judge/final_response_match_v2.go); G05.

## Slide 6. Demo: Baseline, Then a Controlled Failure

On screen: existing Helm fixture -> expected calls -> wrong-argument golden variant -> observed result/exit.

Speaker note: "This is scoring of recorded repository data. No Kubernetes command, tool or model is executed by the replay runner. The controlled mismatch tests the evaluator; it is not evidence that a real agent made this error."

Action: follow runbook scenes 1-2; show actual generated JSON/console output, not sample numerical claims.

Evidence: [Helm sample](../ego/samples/helm.json), [golden set](../ego/samples/eval_set_helm.json), replay receipt when generated.

## Slide 7. Demo: Catch What an Average Can Hide

On screen: extra actual tool call; relaxed matching can still pass; independent no-mutation policy rejects. Then missing metric -> INCONCLUSIVE.

Speaker note: "We add a clearly labelled synthetic uninstall span to the recorded trace while retaining the original required list call. Relaxed native matching can pass despite the extra call. Our separate read-only policy flags it. No uninstall executes: this is a fixture transformation, not a live security incident."

Action: scenes 3-4. In the 60-minute format add overlapping-worker timing: union time differs from summed work; uncovered parent time is not automatically overhead.

Evidence: G04/G05/G03. The wrapper validates only the known fixture contract; production safety enforcement must sit at the action boundary.

## Slide 8. Demo: Diagnose, Review, Correct, Verify

On screen: completed session -> sampled score -> evidence-backed finding -> admin suggestion review -> externally controlled fix/deployment -> versioned correction -> verification.

Speaker note: "ego supplies the evaluation feedback workflow. It does not deploy or roll back the agent. Approval to reveal a suggested fix is not authorization for the fix's actions. Before/after score recovery is operational evidence, not proof of causation."

Action: scene 6 is an architecture walkthrough unless an authenticated, provenance-labelled recording has actually been captured. Optional live judging needs approved credentials and synthetic/approved data. Show failed verification and external rollback responsibility as well as success.

Evidence: [RSI workflow](../ego/docs/rsi.md), [correction verifier](../ego/internal/online/corrections.go); G02/G06/G07/G18.

## Slide 9. Where ego Fits

On screen: **ego** traces, scores, evidence, sampling, findings, labels, correction tracking; **upstream assurance** execution, independent state, action authorization, load/faults, deployment and rollback.

Speaker note: "This is a useful component of the assurance architecture. Engine CI and a security passport are not a completed evaluation of our agents or our deployment. We validate both the evaluator and the product."

Visual: unframed pipeline: agent harness -> isolated tools/state oracle -> telemetry -> ego -> reviewed evidence -> release/deployment authority. Separate the telemetry feedback path from the safety enforcement path.

Evidence: [STATUS](../ego/docs/STATUS.md), [CI](../ego/.github/workflows/ci.yml); G02/G11/G17.

## Slide 10. Gaps We Will Not Hide

On screen: incomplete-result gate; parallel timing; judge calibration; privacy/content capture; sampled/unsupported telemetry; live approval/rollback rehearsal.

Speaker note: "These are specific work items with owners. Some are strategy contradictions, some are integration work, some are product limitations. We will not disguise missing coverage by adding an overall green score."

Evidence: G01-G19 in the gap register. Do not repeat the unverified 65.9%/30.3% research uplift or treat synthetic worked examples as measured production savings.

## Slide 11. The 90-Day Pilot and Economics

On screen: 30 baseline; 60 prove controls; 90 controlled feedback and expand/stop decision. Named accountable roles, budget ceiling and data boundary.

Speaker note: "We measure task success/reliability, critical regression catches, confirmed diagnosis time, cost per successful task, evaluation overhead and evidence completeness. We need baseline data before claiming ROI."

Pilot economics worksheet: cases x execution repeats x agent cost, plus traces x judging samples x judge cost, plus human calibration and engineering/on-call effort. Include failed attempts, tool costs, infrastructure, storage/egress and replay maintenance. Set approved volume/rate/token caps; forecasts are not a spending control by themselves.

Evidence: proposal and playbook section 10. Staffing allocation and numerical targets are decisions for the sponsor and accountable leads, not assumed commitments.

## Slide 12. Approve, Bound, Measure

On screen: approve pilot scope; assign owners; approve data/spend boundaries; review at days 30/60/90; expand only with complete evidence.

Speaker note: "The first decision is whether to run this controlled pilot. The next decision is whether its measured evidence justifies broader use. Neither decision requires believing that a judge or an agent is infallible."

Close with the required approval record: sponsor, capability, allowed autonomy, budget, owners, success/stop rules, review dates and unresolved exceptions.

## Appendix A. Questions for the 60-Minute Discussion

| Expected question | Answer |
| --- | --- |
| Why not test only at runtime? | Runtime sampling is incomplete and often after the action. Offline and integration checks prevent known failures; online checks detect drift and new cases. |
| Can this stop a bad answer before the user sees it? | Not by post-completion scoring alone. Inline authorization/validation and pre-action guardrails require separate implementation. |
| Who tests the evaluator? | Deterministic unit/property tests, scripted provider faults, independent domain-labeled holdouts, drift anchors and access/approval integration tests. Agents checking agents are not sufficient independence. |
| Is score 0.8 an 80% chance of being correct? | Not generally. It may be similarity, a fraction of evaluated turns, rubric aggregation or model probability; interpretation and calibration are metric-specific. |
| Can an agent author its own golden answers? | It can propose cases. Independent oracle/reviewer approval and hidden holdouts are required before using them to accept its own release. |
| Can we capture all production conversations? | Only under approved data policy, access, residency, retention and vendor terms. Metadata-only telemetry limits content-based evaluation. |
| What does no alert mean? | Possibly healthy, but also low traffic, no supported content, sampling skips or exhausted budget. Display coverage and unknown states. |

## Appendix B. Measurement Detail

Use matched task cohorts, repeated agent runs, independently approved postconditions, predeclared thresholds and task-clustered uncertainty. Separate pass@k from pass^k. For parallel execution use interval unions and dependency-aware critical paths, not summed child spans subtracted from elapsed time. Calibrate semantic judges on risk-stratified domain labels; simple agree/disagree is not a universal validity statistic.

Research framing: [Who&When](https://arxiv.org/abs/2505.00212) reports difficult failure attribution even with failure logs; its benchmark is not this pilot. [MAST](https://arxiv.org/abs/2503.13657) offers a failure taxonomy, not proof our diagnoses are accurate. Benchmarks and vendor guidance are context, not evidence of our production effectiveness.

## Presenter Readiness

- Verify replay receipts and links before presenting; disclose the current validation level from the runbook.
- Keep synthetic transformations, repository fixtures, live outputs and recordings labelled throughout.
- Have a local no-network fallback; no secrets or real customer conversations on screen.
- Do not imply the slide deck binary or an online correction recording exists merely because this outline describes it.