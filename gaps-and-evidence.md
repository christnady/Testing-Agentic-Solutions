# Gaps, Contradictions and Evidence Register

Prepared: 2026-11-13 | Scope: strategy synthesis, repository source inspection and bounded local replay preparation

Read with [playbook.md](playbook.md), [executive-deck-outline.md](executive-deck-outline.md) and [demo-runbook.md](demo-runbook.md).

## 1. Evidence Labels

**Source-verified** means the cited implementation/document was inspected, not that it was executed. **Runtime-verified** requires a dated actual execution receipt and environment. **Reported** means a meeting speaker or historical review stated it. **Proposed** is our recommended control. **Illustrative** is a synthetic example. **Unverified/unread** must not support a factual executive claim.

File versions/commit identifiers must be recorded with runtime receipts. Source line references are navigation aids, not a frozen version record. No enterprise rollout, cost saving or model accuracy is established by engine tests alone.

## 2. Source Inventory

| ID | Source | Use / qualification |
| --- | --- | --- |
| S01 | [../Agentic Solutions Test Strategy_347454248969455947.md](../Agentic%20Solutions%20Test%20Strategy_347454248969455947.md) | Main strategy, scope, ATEF dimensions, risk bands, lifecycle and 15 technique families; normative proposal, not results |
| S02 | [../I need to create a write paper or proper research_5191443924083913013.md](../I%20need%20to%20create%20a%20write%20paper%20or%20proper%20research_5191443924083913013.md) | Leadership/research brief, practical rollout and ecosystem references; external references require claim-level verification |
| S03 | [../export_4023773193173406360.md](../export_4023773193173406360.md) | Research-outline/chat export, formulas, citation lists and descriptions of generated work; not itself a controlled empirical study |
| S04 | [../repo is \[https___github_925975663488375428.md](../repo%20is%20%5Bhttps___github_925975663488375428.md) | Repo-fit assessment and proposed ATEF layer; recommendations not automatically current implemented features |
| S05 | [../Recursive self-improvement (RSI) for AI agents.md](../Recursive%20self-improvement%20%28RSI%29%20for%20AI%20agents.md) | Newly available meeting transcript, 2026-11-05, 39m05s; speaker statements are reported experience, not independent acceptance evidence; transcription errors possible |
| S06 | [../ego/CLAUDE.md](../ego/CLAUDE.md) and [../ego/docs/STATUS.md](../ego/docs/STATUS.md) | Repo conventions and declared supported/unsupported behavior; check controlling code for critical claims |
| S07 | [../ego/docs/rsi.md](../ego/docs/rsi.md) and [../ego/docs/online-evaluation.md](../ego/docs/online-evaluation.md) | Online sampling/detection, finding/suggestion approval, labels and correction verification |
| S08 | [../ego/cmd/ego/main.go](../ego/cmd/ego/main.go), [../ego/internal/eval/trajectory.go](../ego/internal/eval/trajectory.go), [../ego/internal/judge/final_response_match_v2.go](../ego/internal/judge/final_response_match_v2.go) | CLI gate, trajectory and incomplete-judge behavior |
| S09 | [../ego/internal/online/detector.go](../ego/internal/online/detector.go), [../ego/internal/online/corrections.go](../ego/internal/online/corrections.go), [../ego/internal/online/labels.go](../ego/internal/online/labels.go) | Detector thresholds, before/after verification and label gate ownership |
| S10 | [../ego/.github/workflows/ci.yml](../ego/.github/workflows/ci.yml), [../ego/.github/workflows/ci-gate.yml](../ego/.github/workflows/ci-gate.yml), [../ego/Makefile](../ego/Makefile) | Actual engine build/test/release checks; not downstream agent acceptance |
| S11 | [../ego/samples/helm.json](../ego/samples/helm.json), [../ego/samples/eval_set_helm.json](../ego/samples/eval_set_helm.json), [../ego/samples/k8s.json](../ego/samples/k8s.json) | Existing recorded fixtures; bundled provenance, not a newly executed scenario |
| S12 | [../ego/docs/analysis/ego-review.md](../ego/docs/analysis/ego-review.md) and [../ego/docs/analysis/ego-latest-commits-and-features.md](../ego/docs/analysis/ego-latest-commits-and-features.md) | Historical analyses; numerical ratings/storage recommendations need revalidation, not repetition as measured health |
| S13 | [Who&When primary abstract](https://arxiv.org/abs/2505.00212) | Checked during planning: reports 53.5% agent/14.2% step attribution using failure logs; not a no-trace baseline |
| S14 | [MAST primary abstract](https://arxiv.org/abs/2503.13657) | Checked during planning: 14 modes/3 categories and kappa .88 for its study; not our judge validation |
| S15 | [../tiered-trace-research-blueprint.pptx](../tiered-trace-research-blueprint.pptx) | Unread binary deck; text/visual extraction unavailable. User authorized proceeding with limitation |

The earlier attached Word binary was not read. S05 now supplies a readable RSI meeting transcript; do not claim diagrams, formatting or any unexported Word content were reviewed. External links beyond S13/S14 are supplied references, not a completed systematic literature review or verified account of private vendor practice.

## 3. Capability Crosswalk

| Need | ego today, source-verified | Additional work / boundary |
| --- | --- | --- |
| Deterministic replay scores | Tool trajectory by names/arguments; ROUGE-1; Jaeger and OTLP files | H: independent business/state oracle; strict mandatory coverage and prohibited-action checks |
| Semantic quality | Gemini judges, Jev decisions, Vertex managed evaluations with distinct credentials/constraints | H: judge calibration, held-out domain labels, provider approval/budget; model score is not universal confidence |
| Trace ingestion | HTTP/gRPC OTLP and convention-specific translators | H: upstream instrumentation and export conformance; /v1/logs unsupported; some framework paths unverified |
| Production sampling | Budgets, base/boost sampling, profiles, score storage | H: representativeness, coverage denominator, unknown/unscored traffic, end-to-end privacy policy |
| Regression/finding | Threshold/SE-based detector and evidence-backed diagnosis | H: causal validation, multiple-series/traffic-shift analysis and independent confirmation |
| Human review | Labels and exact-text approval before exposing suggested corrections | H: independent action authorization, identity provisioning and broad credential threat model |
| Correction loop | MCP/REST registration, burst sampling, before/after verification | H: execute agent/fix, CI, deployment, independent holdout validation, kill switch and rollback |
| Performance | Session/activity/usage timing and token views | H/P: complete workflow DAG/critical path, load/fault harness; performance fields not populated in /api/evaluate |
| Enterprise release | Engine CI and operational/access safeguards | H/P: per-product risk policy, evidence packet, invocation coverage, cross-functional acceptance |
| Browser/voice/multimodal | Supported trace shapes can preserve some turns | H: modality-specific execution, ground truth, accessibility, media validation; no claim of general native media evaluator |

## 4. Prioritized Gap Register

P0 = blocker before making the affected claim or approving affected risky use; P1 = pilot prerequisite; P2 = maturity/backlog. Priority applies to this use, not a formal vulnerability rating. All entries start open unless explicitly resolved by this package; source verification is not operational closure.

| ID / priority | Finding and evidence | Consequence / resolution | Owner and closure evidence |
| --- | --- | --- | --- |
| G01 / P1 | S01 uses both ATEF assessment tiers and risk tiers; sending a message appears High while external communication appears Critical | Misapplied assurance. Package separates D1-D3/R1-R4 and defines promotion by actual consequence; deployment policy adoption remains open | QE + product; signed capability risk inventory |
| G02 / P0 | S06/S07: recorded-trace scoring and correction tracking are not scenario execution, deployment or automatic agent rollback | Avoid complete-platform/self-fix claims. Package draws boundary; actual execution/rollback controls remain upstream | Engineering + SRE; isolated execution and restore drill |
| G03 / P1 | S03 introductory formula subtracts summed child durations from elapsed time; parallel/nested work can overlap | Invalid or negative overhead. Package uses interval-union/exclusive/critical-path definitions and synthetic overlap checks; true attribution needs phase spans | SRE/evaluation owner; sequential/parallel/nested timing tests |
| G04 / P0 | S08 trajectory EXACT checks names+arguments; relaxed modes allow extra actual calls | Required-call match is not safety. Demo adds separate actual-call allowlist; live controls must enforce authorization/forbidden actions and state independently | Agent/security; extra-call, tenant and mutation-negative tests |
| G05 / P0 | S08 CLI counts errors/FAILED; text label defaults to PASS otherwise; judge NOT_EVALUATED can have no error, and undecided turns may be omitted from mean | Inconclusive evidence can look accepted. Wrapper enforces its fixture contract; generalized case/invocation gate remains product work | QE/evaluation owner; mandatory missing/error/skipped/partial-coverage negative tests |
| G06 / P1 | S07/S09 agreement threshold defaults .7 with >=10 labels for finding writes; sparse/no labels do not establish calibration | Wrong judges can drive findings before adequate independent validation. Add calibration protocol and per-risk errors; don't confuse raw agreement with kappa | Domain/evaluation lead; adjudicated holdout and ongoing calibration report |
| G07 / P1 | S09 detector uses fixed 2.5 standard-error threshold with .01 floor; version/model suspect is a concentration heuristic; correction verification uses mean recovery | Not a full Welch significance test, causal attribution or proof a fix worked. Keep operational detection; confirm on controlled matched holdout and review traffic shifts | Evaluation/SRE; replayed injected regressions plus controlled comparison |
| G08 / P0 | S01 prefers metadata-only production capture; S06 notes content-based judge grounding and unchanged stored traces after outbound redaction | Content/privacy conflict. Approve capture scope, minimization, residency, access, retention and vendor use; explicitly report absent content | Privacy/security; data-flow approval and stored/outbound leakage tests |
| G09 / P1 | S06: /v1/logs unsupported, framework real-export coverage uneven, bounded context, late-span/segmentation/restart limits | Missing evidence can be mistaken for health. Add per-framework fixture contracts, telemetry/score coverage and unknown status | Platform + QE; export fixtures, restart/drop/late-span coverage tests |
| G10 / P1 | S06/S10: UI must exist before Go build; Makefile build does not itself build UI; auth-free local UI differs from production | Broken setup or invalid approval demo. Explicit build order and separate auth rehearsal in runbook | Demo owner/platform; clean build and real admin/sender-negative recording |
| G11 / P1 | S10 CI gates engine code; UI lint is nonblocking and release gate waits for named Go checks | Engine green does not certify downstream agents or every UI quality gate. Create product release packet and expose nonblocking checks | QE/release owner; documented required check list and deliberate failing candidate |
| G12 / P0 | S03 claims 53%/14% -> 65.9%/30.3% uplift from adding full traces; S13 already uses failure logs; S03 worked example explicitly synthetic | Unsupported causal/research claim. Remove uplift from executive narrative pending exact primary protocol; keep synthetic labels | Research owner; verified primary table/method mapping or omission |
| G13 / P2 | S12 architectural ratings and storage/pool suggestions are historical judgments | Do not describe them as measured current defects or apply unvalidated tuning | Engineering; current code/load reproduction before changes |
| G14 / P1 | S01/S02 vary 20-50 vs 50 starter cases; no sample design demonstrates statistical sufficiency | False confidence from case count. Package frames sizes as starter heuristic; repeats/holdout/task-clustered uncertainty and costed cadence required | QE/domain; predeclared sampling, confidence and stopping protocol |
| G15 / P2 | S15 unread; Word-specific visuals/content unverified despite new S05 transcript | Cannot claim entire Office corpus digested. Retain limitation; review export if later provided | Content owner; readable slide/media export review |
| G16 / P0 | S05 around 0:04/16:09/21:17 suggests runtime/non-determinism displaces pre-run or synthetic testing; S01 requires both | Unsafe testing substitution. Package makes prevention, offline evaluation, integration and runtime monitoring complementary; non-determinism requires repeats, not abandoning tests | QE; lifecycle controls adopted in pilot |
| G17 / P1 | S05 around 30:54-32:24 describes human checks and agents testing client/ego, without an independent acceptance protocol | 'Who tests the tester?' remains open. Engine unit tests, fake-provider faults, independent domain labels and live integration are distinct layers | QE + domain; evaluator acceptance suite and blinded calibration |
| G18 / P0 | S05 around 23:53 describes flagging hallucination before user impact; S06/S07 score completed sessions | Detection is not inline prevention. Keep action enforcement/pre-response checks separate; do not promise interception from post-hoc scoring | Architecture/security; documented runtime sequence and pre-action enforcement test |
| G19 / P1 | S05 around 32:54-34:13 discusses scores/thresholds and service-supplied tokens; S06 metrics have different semantics and provider limits | Scores are not universal calibrated probabilities; hosted service readiness/spend are reported, not proven for this pilot | Evaluation/platform; per-metric semantics, access/service agreement, budget and outage tests |

## 5. Transcript Additions to the Strategy

The meeting's useful contribution is the scalable feedback loop: instrument activity, monitor usage, sample meaningful sessions, diagnose failures, learn from user-derived incidents, and reduce repetitive manual review. Its described manual cross-team feedback can seed the calibration set, with consent and independent adjudication.

Operational claims such as number of sessions, agents already onboarded, cost bugs caught, hosted token supply and timelines are **reported** by participants. They are not pilot measurements or commitments from the service team. Obtain current access, roadmap, support, retention, tenant, provider and budget agreements before integration.

Golden datasets generated from production failures should be de-identified, domain-approved and split from hidden evaluation data. Model-generated answers are proposals, not self-certifying ground truth. Scores need a metric-specific legend: similarity, binary/fraction-of-turns, rubric aggregate or decision probability, plus undecided coverage and threshold.

## 6. Evidence to Collect Before VP Claims Advance

| Claim | Current basis | Required advancement evidence |
| --- | --- | --- |
| Replay is reproducible and mismatch exits nonzero | Runtime-verified: native build, 25 wrapper tests and two fresh-temp replays on 2026-11-13; runbook records commit/toolchain/hashes | Re-run on the presentation machine after fixture/binary changes |
| Independent policy catches allowed-match extras | Runtime-verified on illustrative added span: native relaxed score 1.0, separate policy FAIL | Production enforcement and external-state checks remain open; no real malicious action executed |
| Missing evidence blocks release | Proposed policy + narrow wrapper | Negative status/coverage tests and downstream CI integration for production |
| Human approval cannot be bypassed in our environment | Source design only | Authenticated identities, denied agent approval, changed-text reapproval and tenant-negative tests |
| Correction improves a real agent | No pilot result yet | External deployment artifact, versioned after samples, matched holdout, failed-fix case and restore drill |
| ROI or faster diagnosis | No comparable pilot baseline yet | Agreed baseline/cohort, repeated measurement, cost/effort and uncertainty; not synthetic savings |

## 7. Validation Scope

Observed on 2026-11-13: 25 wrapper self-tests, two fixture-only runs, UI and native builds, focused internal/eval and internal/online tests, and two native replay runs passed. Source commit `f8b2682fcd318272481201a6a124dafb60aaa1a5`; Go 1.27.4, Node v26.13.0. No package editor diagnostics. The runbook records scores, exits, hashes and setup caveats. This establishes bounded fixture/evaluator behavior, not live-agent quality.

Live judge accuracy, authenticated online correction, real agent/tool execution, browser/media tests, Office-deck interpretation and production readiness remain unverified until separately evidenced. Do not infer completion from this register's existence.