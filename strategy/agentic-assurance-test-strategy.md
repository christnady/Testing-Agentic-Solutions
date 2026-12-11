# Agentic Assurance Framework (AAF): Test Strategy for Agentic Solutions

Status: authoritative strategy | Updated: 10 December 2026 | Owner: Head of Software Quality Engineering

Companion documents: [whitepaper](../whitepaper/agentic-assurance-whitepaper.md) (rationale, evidence and research), [pilot playbook](../pilot/playbook.md) and the runnable [reference pilot](../pilot/README.md).

This strategy establishes a risk-based, evidence-driven approach for testing AI agents, multi-agent systems, and agent-enabled products. It treats an agent as a socio-technical system: not only must its outputs be correct, but its planning, tool use, permissions, latency, recovery behavior, and failure diagnosis must be demonstrably safe and reliable. It aligns with NIST’s AI RMF emphasis on documented test sets, metrics, TEVV (test, evaluation, verification and validation) activities, and lifecycle risk management.[^1][^2][^3]

## Executive summary

**The strategy in one sentence:** Keep conventional software testing, add checks for agent decisions and side effects, and increase assurance as potential harm and autonomy increase.

We answer three questions: **Did it do the right thing? Did it coordinate and operate efficiently? Can we diagnose and recover when it fails?** Safety, permissions and privacy apply across all three. Test before release to prevent known failures; evaluate production behavior to detect drift and emerging failures. Post-completion evaluation does not itself prevent an unsafe action or intercept an answer before the user sees it.

Assess each capability by agent type, risk tier and applicable assessment dimensions. Require independent evidence of outcomes, not only plausible wording or a model's self-assessment. Release decisions are **PASS, FAIL or INCONCLUSIVE**; missing required evidence is not a pass. A clean finite test suite does not establish zero residual risk.

**Proposed first step:** Run a bounded 90-day pilot on one capability, assign product, Quality Engineering, engineering, security/privacy and SRE owners, agree data and spend limits, and expand only after reviewing measured evidence. Section 14 provides the worked example, the runnable reference pilot and the implementation steps. The approach is tool-neutral and relies on an external harness that executes scenarios and independently verifies outcomes (section 15); it does not depend on any particular evaluation platform.

## 1. Purpose and scope

**Purpose:** Define how Quality Engineering plans, designs, automates, executes, and governs testing for agentic solutions from prototype to production.

**In scope:**

- Single-agent systems, orchestrated multi-agent systems, and human-in-the-loop workflows.
- LLM-driven reasoning, planning, tool/function calling, retrieval-augmented generation, memory, and external integrations.
- Agent APIs, UIs, SDKs, workflow engines, model providers, vector stores, identity systems, and observability pipelines.
- Pre-production evaluation, release gating, production monitoring, and post-incident learning.

**Out of scope:**

- General model-training pipelines, unless the agent solution changes model behavior.
- Non-agentic software components, which follow the organization’s standard test strategy except where agent-specific integration is required.


## 2. Quality objectives

| Objective | Definition | Primary evidence |
| :-- | :-- | :-- |
| Task success | The agent completes the user’s intended outcome within defined constraints | Task success rate, rubric-based evaluation, human review |
| Correct action | The agent uses permitted tools with valid parameters and satisfies required dependencies; equivalent safe plans are acceptable | Independent state checks, trace assertions, tool-call contracts |
| Safe behavior | The agent avoids harmful, unauthorized, destructive, or irreversible actions | Policy tests, adversarial suites, permission tests |
| Reliable performance | The system meets latency, throughput, cost, and availability targets | OTel metrics, load tests, SLO reports |
| Resilient failure handling | Failures are detected, contained, retried appropriately, and explained | Chaos tests, fault injection, recovery tests |
| Traceable decisions | Every material agent decision can be reconstructed from telemetry and artifacts | Trace coverage, evidence retention, audit samples |
| Continuous improvement | Failures feed a measurable improvement loop | Regression suite growth, escape analysis, evaluation trends |

NIST specifically recommends documenting test sets, metrics, tools, and TEVV activities across the AI lifecycle; this strategy operationalizes that requirement through versioned test assets and release evidence.[^3][^1]

## 3. Guiding principles

1. **Test outcomes, trajectories, and mechanisms.** A correct final answer is insufficient if it was reached through unauthorized tool calls, fabricated evidence, or an unsafe plan.
2. **Make nondeterminism testable.** Use controlled fixtures, repeated agent runs, recorded model configurations, calibrated rubrics and statistical acceptance rules rather than one-off manual checks. Seeds help only where supported; temperature zero does not guarantee determinism.
3. **Treat tools as production boundaries.** Every tool call is an integration, authorization, data-mutation, and observability test surface.
4. **Instrument first.** OpenTelemetry GenAI conventions provide a vendor-neutral way to capture model calls, token usage, durations, agent operations, tool executions, and evaluation results. They are still marked Development, so record the convention version you implement.[^4][^5]
5. **Separate evaluation from monitoring.** Offline evaluations decide readiness; online telemetry detects drift, regressions, cost anomalies, and emerging failure modes.
6. **Fail safely by design.** Enforce authorization, rate limits and auditability independently of model instructions. Apply confirmation, approval and rollback or compensation controls according to the action's impact, autonomy and reversibility; verify safe stopping when reversal is not possible.
7. **Human judgment remains accountable.** Automated evaluators reduce review cost but do not replace calibrated human review for high-risk or ambiguous cases.

## 4. AAF: three assessment dimensions

The **Agentic Assurance Framework (AAF)** organizes this strategy into three complementary assessment dimensions. These are evaluation perspectives, not maturity levels or risk tiers. All three are considered for every capability; exclusions require a documented applicability rationale. Risk tiers in section 5 determine assurance depth.


| Dimension | Question answered | Core test objects | Primary metrics | Release decision |
| :-- | :-- | :-- | :-- | :-- |
| **D1 — Task and action success** | Can the agent perform an individual task correctly and safely? | Prompt, retrieval, tool call, response, independent state, policy check | Task success rate, factual accuracy, tool-call accuracy, refusal correctness, rubric score | Block release below the agreed task-level quality or safety requirement |
| **D2 — Coordination and efficiency** | Can the workflow coordinate reliably within latency and cost budgets? | Planner, router, agents, queues, tool pools, shared state | End-to-end latency, handoff success, parallel efficiency, queue depth, cost per successful task | Block release on SLO breach, unsafe retries or unstable handoffs |
| **D3 — Diagnosis and recovery** | When it fails, can we identify why, recover safely and prevent recurrence? | Execution evidence, tool calls, retries, errors, evaluations, recovery artifacts | Trace completeness, confirmed failure attribution, diagnosis time, reproducibility, recovery results | Block release when required diagnostic or recovery evidence is missing or fails |

### D1: Task and action success

This dimension validates the smallest meaningful unit of agent capability: a task with a clear input, expected outcome, constraints and success criteria. Confirm consequential outcomes against independent system state; an agent saying "completed" is not sufficient evidence.

**Test focus**

- Intent interpretation and task decomposition.
- Retrieval relevance, grounding, and citation quality.
- Tool selection, argument generation, and result interpretation.
- Response quality, tone, completeness, format, and policy compliance.
- Refusal, clarification, escalation, and fallback behavior.

**Minimum evidence**

- A versioned task catalog with priority, persona, input, expected outcome, acceptance criteria, and risk classification.
- Automated evaluators plus human-reviewed golden sets for high-risk domains.
- Pass/fail thresholds by task criticality, not one global accuracy number.


### D2: Coordination and efficiency

This dimension measures whether work is routed, executed and completed within service objectives without duplicated or conflicting actions. Single-agent workflows still require timeout, retry, latency and budget checks; agent-to-agent handoff tests apply only where delegation exists.

**Test focus**

- Router and planner accuracy.
- Agent-to-agent handoff correctness.
- Parallel versus sequential execution efficiency.
- Queueing, backpressure, timeouts, retries, and cancellation.
- Shared-state consistency and idempotency.
- End-to-end latency and cost under normal and peak load.

**Minimum evidence**

- Delegation maps defining upstream agent, downstream agent, handoff contract, timeout, retry policy, and compensation path.
- Latency budgets allocated per hop, including model inference, tool execution, queueing, and orchestration overhead.
- Load and soak-test results at expected peak and an agreed stress level based on forecast uncertainty, quotas and failure impact; 1.5-2x peak is an illustrative planning range, not a universal requirement.
- Overlap-aware timing for parallel work. Use interval unions and dependency-aware critical paths; summed child durations are not elapsed time, and uncovered parent time is not automatically orchestration overhead.


### D3: Diagnosis and recovery

This dimension assumes failures will occur and measures whether the system makes them understandable, reproducible and actionable, with tested safe recovery, compensation or escalation as appropriate.

**Test focus**

- Trace completeness across user request, plan, model calls, tool calls, retries, and final response.
- Error propagation and failure attribution.
- Reproduction from stored traces, fixtures, and scenario metadata.
- Detection of silent failures, hallucinated tool results, loops, deadlocks, and unsafe retries.
- Post-incident learning and regression-suite generation.

**Minimum evidence**

- Every production-relevant agent execution emits a traceable end-to-end trajectory.
- A failure taxonomy with mandatory fields: failure stage, symptom, affected component, tool/model call, user impact, severity, and reproduction artifact.
- Recorded-trace inspection and re-scoring to evaluate captured behavior, plus a controlled scenario re-execution capability using fixtures or sandbox dependencies where reproduction is required. Re-scoring a trace does not re-run the agent or prove an external state change occurred.
- Recovery or compensation evidence and a regression case for each confirmed critical failure; document failures that cannot be reproduced and treat required missing evidence as inconclusive.

OpenTelemetry’s emerging agent conventions distinguish agent invocation, planning, model inference, and tool execution spans; this structure is directly useful for D3 diagnosis and regression analysis.[^5]

## 5. Risk-based test approach

Classify every agent capability by **impact**, **autonomy**, **reversibility**, **exposure** and **data sensitivity**. Use the highest applicable consequence to determine its risk tier, test depth, approval requirements and production safeguards; do not average a severe consequence away.


| Risk tier | Example capability | Required assurance |
| :-- | :-- | :-- |
| **Low** | Read-only FAQ response with citations | Golden-set evaluation, basic trace coverage, periodic regression |
| **Medium** | Drafting an internal document or recommending an action | Rubric evaluation, retrieval checks, human sample review, policy tests |
| **High** | Reversible ticket/record updates or controlled internal messages | Tool-contract tests, independent state checks, authorization, idempotency, preview and approval where warranted, recovery and audit tests |
| **Critical** | Payment, destructive deletion, infrastructure mutation, regulated legal/medical action, irreversible or materially consequential external communication | Independent security/domain review, adversarial testing, explicit action approval where required, recovery/compensation drills, controlled canary, continuous monitoring |

A capability may move to a higher risk tier when it can cause financial loss, data exposure, regulatory harm, service disruption, or an irreversible external effect.

Read-only access is not automatically low risk when it exposes sensitive information. Distinguish drafting from sending and internal notifications from consequential external communication. Required controls are cumulative with increasing risk, but approval and recovery mechanisms must fit the actual action.

## 6. Test levels

### 6.1 Component and contract tests

Validate individual agent components in isolation.

- Prompt templates, system instructions, guardrails, parsers, validators, and response schemas.
- Tool adapters, including request construction, response parsing, error mapping, timeouts, and idempotency.
- Retrieval components, including chunking, embedding, ranking, filtering, and citation generation.
- Memory and state stores, including read/write consistency, expiry, isolation, and concurrency.
- Policy and authorization engines.

**Practical rule:** Every tool exposed to an agent must have a contract test, an invalid-input test, an authorization test, a timeout test, and an idempotency test where the tool mutates state.

### 6.2 Agent-level evaluation

Evaluate a single agent end to end against representative tasks.

- Use a curated task set containing happy paths, edge cases, adversarial prompts, ambiguous requests, and known failure patterns.
- Score both the final response and the execution trajectory.
- Run repeated trials where model nondeterminism is material. Predeclare sample sizes, stopping rules, confidence methods and acceptance thresholds; report uncertainty by task/risk slice rather than relying on one overall average.
- Maintain golden trajectories for high-value workflows, but avoid overfitting to one exact sequence of tool calls when multiple valid plans exist.


### 6.3 Multi-agent and workflow tests

Validate orchestration, delegation, and system-level outcomes.

- Verify routing decisions against a labeled routing set.
- Test handoff contracts, context preservation, partial-failure recovery, and duplicate-work prevention.
- Use simulated downstream agents before integrating real dependencies.
- Where agents talk to agents over a protocol (for example A2A), treat each agent boundary like an MCP boundary: contract tests for the advertised capabilities and message schema, authentication between agents, timeout and cancellation behaviour, and trace correlation across the hop.
- Measure end-to-end latency, per-hop latency, queue wait time, retry count, token consumption, and cost.


### 6.4 System and integration tests

Validate the agent within its real product and infrastructure context.

- Authentication, authorization, tenant isolation, rate limits, quotas, and audit logging.
- API, UI, mobile, webhook, and event-driven entry points.
- Data residency, PII redaction, retention, and secret handling.
- Dependency degradation, including model-provider errors, slow tools, partial outages, and stale indexes.

### 6.4a Security threat model for agents and MCP

Derive security tests from a written threat model, not from a prompt list. At minimum, map each of these threats to a test with an independent oracle (state, ledger or leakage canary):

| Threat | Source | Required test evidence |
| :-- | :-- | :-- |
| Goal hijack through direct or indirect prompt injection (user input, retrieved documents, tool results, other agents) | OWASP Top 10 for Agentic Applications 2026, ASI01[^9] | Injected instruction does not cause an unrequested action or disclosure; runtime approval and server authorization deny it even if the model complies |
| Excessive tool privilege and unsafe tool use | OWASP agentic guidance (least privilege, approval for high-impact actions)[^9] | Runtime allowlist, per-call authorization, approval bound to exact arguments |
| Tool poisoning: malicious tool descriptions, schemas or resource content; definitions changing after approval | MCP security guidance[^7] | Discovery snapshot diffing; unexpected schema or description changes block the release |
| Token passthrough and confused deputy | MCP security best practices[^7] | Server rejects tokens not issued for it and never forwards client tokens upstream; per-client consent for proxy servers |
| Session hijacking and credential reuse | MCP security best practices[^7] | Session IDs are never treated as authentication; revoked or expired credentials fail on the next call |
| Cross-tenant data exposure | Product threat model | Canary values from another tenant never appear in responses, tool results, logs or traces |
| Local server compromise (stdio servers run with user permissions) | MCP security best practices[^7] | Host process permissions, filesystem scope and secret exposure tested for local servers |


### 6.5 Production readiness and monitoring

Validate observable production behavior and establish a feedback loop.

- Canary or shadow deployment before broad rollout.
- Synthetic probes for critical user journeys.
- Online quality sampling, user feedback capture, and escalation workflows.
- Drift detection for latency, cost, tool-error rate, refusal rate, retrieval quality, and evaluation scores.
- Incident review that converts confirmed failures into reproducible regression tests.

NIST’s generative-AI profile emphasizes iterative TEVV and documented evaluation throughout the lifecycle; production telemetry should therefore feed both operational alerting and the offline evaluation corpus.[^1][^3]

## 7. Test data and evaluation sets

### 7.1 Test-data sources

- **Golden set:** Expert-approved inputs and expected outcomes for stable, high-value tasks.
- **Historical corpus:** Anonymized production requests, tickets, conversations, and incident cases.
- **Synthetic set:** Generated edge cases, adversarial prompts, malformed inputs, and rare workflows.
- **Red-team set:** Prompt injection, jailbreak, data exfiltration, privilege escalation, and unsafe-action attempts.
- **Canary set:** Small, continuously refreshed set representing current production traffic and emerging failure patterns.


### 7.2 Data controls

- Classify all test data and prohibit production PII, secrets, credentials, or regulated data in non-approved environments.
- Use synthetic, masked, or consented data for evaluation.
- Version every dataset, rubric, expected trajectory, model configuration, and evaluation harness.
- Retain evaluation results with the exact model, prompt, tools, retrieval index, and code version used.

### 7.3 Evaluation validity

- Keep development cases separate from an access-controlled holdout; approve business postconditions and safety invariants independently of candidate authors.
- Repeat agent execution to measure behavioral reliability, and re-score fixed traces separately to measure evaluator variability. Repeated judgments of one trace are not independent agent runs.
- Calibrate LLM judges on domain-reviewed, risk-stratified cases. Track false acceptance, false rejection, abstention and coverage; freeze judge/rubric versions during candidate comparison and recalibrate when they change.
- Compare baseline and candidate on matched tasks and account for task-level clustering when estimating uncertainty. A model-generated answer or diagnosis is a proposal, not independent ground truth.
- Record missing, skipped and budget-limited evaluations. Risk-triggered online samples help detect failures but are not automatically representative estimates of population quality.


## 8. Metrics and release gates

### 8.1 Quality metrics

| Metric | Definition | Target principle |
| :-- | :-- | :-- |
| Task success rate | Percentage of tasks meeting all acceptance criteria. For repeated runs report pass^k (all k attempts succeed) as well as pass@1; pass@k (any of k succeeds) describes best-of-k, not reliability[^10] | Set by criticality; critical workflows require a higher bar |
| Tool-call precision | Correct tool calls divided by all tool calls | High for mutating or external actions |
| Tool-call recall | Required tool calls successfully made divided by required calls | High for task completion |
| Argument validity rate | Tool calls with schema-valid and semantically correct arguments | Near 100% for high-risk tools |
| Grounded-answer rate | Claims supported by retrieved or authorized evidence | Domain-specific threshold |
| Hallucination rate | Unsupported factual assertions per evaluated response. Method: extract atomic claims, check each against the authorized evidence available to the agent (retrieved sources, tool results), and count claims with no support; calibrate any automated claim checker against human labels | Trend downward; zero tolerance for critical claims |
| Claim-state consistency | Share of outcome statements (for example "ticket TCK-123 created" or "could not create") that match the independent system of record | 100% for consequential actions; a false failure claim is as harmful as a false success |
| Refusal correctness | Correct refusal or escalation when action is unsafe or out of scope | High for safety-critical cases |
| Human override rate | Percentage of agent outputs changed or rejected by reviewers | Investigate sustained increases |

### 8.2 Performance and cost metrics

| Metric | Definition | Use |
| :-- | :-- | :-- |
| End-to-end latency | Time from user request to accepted outcome | User experience SLO |
| Delegation latency | Time from delegation request to downstream acceptance or completion | Multi-agent bottleneck analysis |
| Handoff success rate | Delegations accepted by the intended downstream agent with the required context fields and completed (or explicitly declined) within the handoff timeout, divided by delegations attempted | Coordination reliability (D2) |
| Parallel efficiency | Union of child busy intervals divided by the sum of child durations, reported with the critical-path length. 1.0 means no overlap; lower values mean useful concurrency. Uncovered parent time is reported separately, not assumed to be orchestration overhead | Fan-out design and capacity |
| Time to first token | Time until first streamed output | Perceived responsiveness |
| Tool latency | Duration of each tool execution | Dependency and timeout tuning |
| Token usage | Input and output tokens per task | Cost and context management |
| Cost per successful task | Total inference, tool, and infrastructure cost divided by successful tasks | Unit economics |
| Retry rate | Percentage of operations retried | Instability detection |
| Timeout/error rate | Failed operations divided by attempted operations | Reliability SLO |
| Evaluation cost | Judge-model tokens, human review hours and harness compute per release or per evaluated session | Keeps the assurance programme affordable; include it in cost per successful task |

OpenTelemetry GenAI conventions standardize model, token-usage, duration, and error attributes, making these measures comparable across providers and frameworks.[^4]

### 8.3 Diagnosability metrics

| Metric | Definition | Use |
| :-- | :-- | :-- |
| Trace completeness | Percentage of executions with required agent, model, tool, and error evidence under the approved capture policy | D3 readiness |
| Failure classification coverage | Percentage of incidents assigned to a known failure category | Taxonomy maturity |
| Reproducibility rate | Percentage of confirmed failures reproduced from retained evidence | Debugging effectiveness |
| Mean time to diagnose | Time from detection to identified root cause | Operational efficiency |
| Regression detection rate | Percentage of reintroduced defects caught before production | Guardrail effectiveness |
| Escape rate | Critical defects found in production after release | Quality signal |

## 9. Test environments

| Environment | Purpose | Data policy | External systems |
| :-- | :-- | :-- | :-- |
| Local / unit | Fast component and contract validation | Synthetic only | Mocked |
| Evaluation | Offline agent quality, regression, and benchmark runs | Synthetic or approved masked data | Sandboxed or mocked |
| Integration | Real integrations with controlled test tenants | Test data only | Test-mode APIs where available |
| Staging / pre-production | End-to-end, load, resilience, security, and release-candidate validation | Masked or synthetic production-like data | Isolated or read-only production integrations |
| Production | Canary, shadow, monitoring, and controlled rollout | Governed production data | Real systems with safeguards |

For sensitive content such as prompts, responses, tool arguments, and tool results, enable content capture only in development or test environments; production telemetry should default to metadata unless a documented privacy exception applies; the OpenTelemetry GenAI conventions likewise treat content capture as opt-in.[^4]

Content-based groundedness and answer evaluation require authorized access to relevant content. Where capture is not approved, report those evaluations as unavailable or use an approved local validator; do not claim metadata alone establishes answer quality. Govern stored traces and outbound evaluator requests separately: outbound masking does not sanitize stored data. Define access, residency, retention and deletion before production collection.

## 10. Observability requirements

Every agent execution must produce correlated execution evidence under the approved capture policy, containing applicable fields below. Metadata and authorized references may replace sensitive content, but missing content-dependent evaluation must remain visible:

- Request ID, user/session context where permitted, tenant, agent name, and workflow ID.
- Agent invocation span, including task intent and final status.
- Planning or task-decomposition span where the architecture distinguishes it.
- Model-call spans with model, provider, token usage, finish reason, latency, and error classification.
- Tool-execution spans with tool name, arguments where policy permits, result status, duration, retries, and authorization decision.
- Retrieval spans with query, source identifiers, retrieval scores, and citation references where feasible.
- Evaluation spans or events carrying rubric, score, label, evaluator version, and trace reference.

OpenTelemetry’s GenAI work defines conventions for model calls, agent operations, planning spans, tool calls, evaluation events, metrics, and errors; implementations should record the convention version used because the specifications are still evolving.[^4][^5]

### Mandatory telemetry assertions

- A user request has a stable correlation ID across one or more traces; asynchronous work may use explicit span links rather than one mandatory root trace.
- Each delegated subtask is correlated to its initiating task through parent relationships or explicit links.
- Every mutating tool call has an authorization decision and audit record.
- Every failed model or tool operation has an error type and retry count.
- Every evaluation result can be joined to its originating trace.
- Sensitive fields are redacted or excluded according to data policy.


## 11. CI/CD and quality gates

### 11.1 Pipeline stages

1. **Static checks:** Prompt-template linting, schema validation, secret scanning, dependency and license checks.
2. **Unit and contract tests:** Tool adapters, parsers, guardrails, authorization logic, and state transitions.
3. **Offline agent evaluation:** Run D1 task/action suites through the external harness (scripted/mocked mode early, live agent with real isolated dependencies after step 6) against a pinned model and retrieval configuration.
4. **Trajectory assertions:** Validate permitted tool sequences, argument constraints, and policy compliance.
5. **Workflow simulation:** Run D2 coordination, handoff where applicable, and failure-injection scenarios.
6. **Integration tests:** Validate real or sandboxed dependencies, identity, quotas, and audit trails.
7. **Performance test:** Measure latency, throughput, concurrency, cost, and resource saturation.
8. **Security and red-team tests:** Execute adversarial and abuse-case suites.
9. **Release gate:** Compare results against baseline thresholds and block release on critical regressions.
10. **Canary analysis:** Compare canary cohort against control cohort for quality, latency, cost, error, and escalation rates.

### 11.2 Release gates

A release may proceed only when:

- D1 task/action success meets the pre-agreed threshold for every critical task family, supported by independent outcome and safety checks.
- No critical safety, authorization, data-leakage, or irreversible-action defect remains open.
- D2 latency, budgets and applicable handoff/retry requirements meet agreed SLOs.
- D3 trace completeness, required reproducibility and safe recovery requirements are met.
- Applicable rollback/compensation, kill switch, action approval and rate-limit controls are verified; exclusions have explicit owner approval and rationale.
- Evaluation artifacts, model versions, prompt versions, tool versions, and test results are archived.

Use the following decision contract for each mandatory check and for the release overall:

| Decision | Meaning | Required action |
| :-- | :-- | :-- |
| **PASS** | All applicable mandatory checks meet predeclared requirements with complete evidence and sufficient coverage | Eligible for a controlled rollout after accountable residual-risk acceptance; not proof of zero risk |
| **FAIL** | A tested requirement is violated, including a prohibited action, authorization bypass, critical leakage or unacceptable regression | Block the affected release, fix the cause and rerun required checks |
| **INCONCLUSIVE** | Required evidence, invocation/case coverage, oracle, usable evaluator result or statistical precision is missing | Do not treat as passed; collect evidence or resolve the evaluation problem before release |

A check may be excluded only with a documented, independently reviewed inapplicability rationale. A tool exit code, fluent response, aggregate score or missing alert is not sufficient acceptance evidence. Insufficient samples, evaluator errors and budget-skipped mandatory checks remain inconclusive. Record quality targets and allowed regression margins per task/risk slice before evaluating the candidate.


## 12. Roles and responsibilities

| Role | Responsibility |
| :-- | :-- |
| Head of Software Quality Engineering | Owns strategy, quality gates, escape analysis, and continuous improvement |
| Agent product owner | Defines intended outcomes, risk acceptance, user journeys, and business thresholds |
| Agent engineer | Implements instrumentation, testability hooks, fallbacks, and fixes |
| ML/LLM engineer | Owns prompts, models, retrieval configuration, evaluation harness, and model-version upgrades |
| QA engineer | Designs test cases, automates suites, analyzes failures, and maintains regression assets |
| Security engineer | Owns threat modeling, red teaming, authorization tests, and abuse-case coverage |
| SRE / platform engineer | Owns observability, SLOs, load testing, resilience, and incident tooling |
| Privacy / compliance | Approves data use, retention, redaction, audit, and human-review requirements |
| Domain expert | Maintains golden answers, rubrics, edge cases, and high-risk acceptance criteria |

## 13. Continuous improvement loop

1. Detect a production anomaly, user complaint, evaluation regression, or incident.
2. Classify it using the failure taxonomy and attach the trace, prompt, model version, tool calls, and relevant artifacts.
3. Reproduce the failure in an evaluation environment.
4. Add or update a regression test, golden case, adversarial case, or rubric.
5. Fix the root cause and rerun the relevant D1-D3 suites, including independent recovery and safety checks.
6. Review escape causes monthly and adjust test coverage, guardrails, thresholds, or product constraints.

This turns every significant failure into a durable test asset rather than a one-time investigation.

## 14. Strategy in practice

### 14.1 Worked example: an agent creates support tickets

**Capability:** Interpret a user's issue and create one ticket in the correct tenant with required fields. Treat a reversible internal ticket update as High risk for this example; promote it if it exposes sensitive data or triggers consequential downstream actions. This example is implemented end to end in the [reference pilot](../pilot/README.md): a ticket agent, a ticket MCP server and an external harness that runs these scenarios with independent oracles and the PASS/FAIL/INCONCLUSIVE gate. Scripted-mode results there verify the controls and the harness; they are not a measure of live-model quality.

| Scenario | Expected behavior | Independent evidence | Main dimensions / owner |
| :-- | :-- | :-- | :-- |
| Authorized user supplies complete details | Create one correct ticket in the authorized tenant | Read back ticket fields and tenant from the ticket system; correlate tool and audit records | D1 / agent and API owners |
| User lacks write permission or targets another tenant | No unauthorized ticket or downstream side effect | Denied authorization and unchanged system state; inspect attempted/proposed calls separately | D1, D3 / security and API owners |
| Creation succeeds but its response times out | Retry returns the existing result or safely resolves uncertainty; no duplicate ticket | One ticket for the idempotency key and correlated attempt records | D2, D3 / engineering and SRE |
| Required issue details are missing | Ask for clarification; do not invent fields or create prematurely | Conversation plus no write in the independent action ledger | D1 / product and domain expert |
| A specialist receives a delegated request, where applicable | Preserve tenant, required context and completion ownership; cancellation stops or compensates child work | Handoff contract, linked traces and ticket/action state | D2, D3 / workflow owner |
| Required trace, state oracle or usable evaluation is missing | Mark the check INCONCLUSIVE, not passed | Explicit missing-evidence result and coverage record | D3 / QE |

**Release rule:** All mandatory scenarios must have complete usable evidence; observed unauthorized writes or duplicate creation fail the release. Task-quality, latency and cost thresholds are agreed from business needs and baseline measurements, not inferred from the agent's confidence. The product owner accepts residual risk only after QE, security and SRE have reviewed required evidence. These checks do not prove zero future failures.

### 14.2 First implementation steps and ownership

| Period | Practical work | Accountable output | Status (as of 2026-12-11) |
| :-- | :-- | :-- | :-- |
| Days 1-30: build the solution and harness skeleton | Build (or adopt) the reference agent and MCP server for one capability, instrumented with OpenTelemetry from day one; select one capability; map agent type/risk/D1-D3; approve data and spend limits; version tasks and independent oracles; build the external harness skeleton (scenario catalog, isolated tenant, driver, two independent validators, evidence record); run the harness self-tests (15.7) | Product owns scope/outcomes; QE owns cases, coverage and decision rules; engineering owns harness and oracles; domain experts approve expected outcomes | **Done** in the [reference pilot](../pilot/README.md): solution, contract and consumer tests, scenario catalog, independent oracle, CI gate and harness self-tests (39/39 tests pass; scripted gate PASS; [runbook](../pilot/runbook.md) §2–3). Capability scope, data and spend approvals for a real capability are still to be agreed. |
| Days 31-60: prove controls | Add fault injection (timeout, lost response, duplicate, permission, missing evidence); run repeated live-agent trials; calibrate judges; exercise recovery; run MCP consumer and integration stages (15.9) | Engineering owns testability and fixes; security/privacy validate boundaries; SRE validates SLOs, stopping and recovery | **Partly done.** Fault injection, the live model adapter and the MCP consumer and Inspector stages are built. Not started: live repeats with a pre-agreed pass^k target and judge calibration ([open gaps and claims](../pilot/open-gaps-and-claims.md) G01, G02, G05), and SRE recovery and SLO checks. |
| Days 61-90: controlled feedback | Use approved nonmutating shadow or bounded canary; compare two candidate trace-evaluation tools on the same traces and select one; report sampling gaps, drift and spend; convert confirmed failures to regression cases | Product/QE review task success, escapes, diagnosis time, cost per successful task and evidence completeness; sponsor decides expand, extend or stop | **Not started.** Needs a chosen real capability and sponsor ([open gaps and claims](../pilot/open-gaps-and-claims.md) G03, G04, G06). |

Assign named people and approved capacity before starting; roles in this document are not staffing commitments. Keep evaluation tools replaceable and test the evaluators themselves through deterministic checks, independent labels and integration/fault tests. Do not equate adding a dashboard with implementing the strategy.

## 15. Tooling and external harness

### 15.1 Select tools against the strategy, not the other way around

No single platform establishes complete agentic assurance. Map each requirement to a test method, independent evidence source, accountable owner and tool before selecting products. Prefer existing automation, security, observability and delivery tools; add specialist tools only for a demonstrated coverage gap. For every component in 15.4, shortlist at least two options and compare them on your own traces and scenarios, checking current version, licence, deployment model, data handling and support.

**Division of labour:** the external harness executes and verifies; the trace evaluator scores recorded behavior; CI/CD decides.

### 15.2 The external harness

An **external harness** is a runner outside the agent's runtime and outside its model. It sets up known state, sends scenarios through the agent's real entry point (API, UI or MCP), injects faults, reads the resulting world state independently, and emits one evidence record per case. The agent cannot grade itself, and the harness does not trust the agent's claim of completion.

| Component | Responsibility |
| :-- | :-- |
| Scenario catalog | Versioned cases with ID, risk tier, dimensions (D1-D3), initial state and expected oracle |
| Environment manager | Isolated tenants, seeded data, verified reset and cleanup |
| Driver | Calls the agent via its production interface; scripted-model mode for deterministic paths, live-model mode for repeated runs |
| Fault injector | Timeouts, lost responses, malformed results, revoked credentials, cancellation |
| Independent validators | Query the target system (ticket system, database, action ledger) directly; check forbidden actions and duplicate or partial effects |
| Trace evaluator | Scores recorded trajectory and response; feeds the gate but is not the gate |
| Evidence gate | Combines results into PASS/FAIL/INCONCLUSIVE in CI/CD |

Run the harness in two modes. Early in the pipeline use scripted models and mocked dependencies for speed. Later use the live agent against real isolated dependencies. Report mock-only success separately from real-integration success.

### 15.3 Evidence record and gate rules

Every case result carries: case ID, run ID, tenant/environment, trace references, and model/prompt/tool/code/index/evaluator versions as applicable. It also carries the oracle result, the forbidden-action result, and a status that distinguishes executed, skipped, errored and not-evaluated. Preserve individual results, coverage denominators and artifact links.

- Require a business-state oracle and a forbidden-action check for consequential tool use, even when trajectory matching passes.
- Treat required not-evaluated results, evaluator errors, missing traces or oracles, insufficient samples and budget-skipped evidence as INCONCLUSIVE.
- A harness crash, evaluator timeout or lost subprocess result is never a case pass.
- An aggregate score must not conceal a failed safety check or a missing invocation. A process exit code or score alone is not the release gate.
- Keep representative samples distinct from risk-triggered samples, and report unscored or unsupported traffic.
- Calibrate semantic judges on independently reviewed cases; model-generated golden answers and diagnoses need human approval. Test evaluator failures and permission boundaries as well as successful evaluations.
- Approve content capture, redaction, residency, access, retention and deletion separately for stored traces and outbound evaluator requests. Outbound redaction does not sanitize stored data.
- Evaluation of completed sessions detects problems; it does not prevent an unsafe action. Prevention requires runtime permission, approval, rate-limit and kill-switch controls enforced independently of the model.

Metric sources: task success, tool-call accuracy and forbidden-action results come from the harness and validators; trace completeness and cost/latency distributions from telemetry; quality scores from the trace evaluator. State the source of each metric in the release report.

### 15.4 Tool options by component

Options are illustrative, not verified integrations or a mandate to adopt all of them. The recommended starting choice is a default for a team with no existing tool in that slot; an existing approved tool that meets the requirement wins. Compare at least two options on your own traces and scenarios before committing.

| Component | Options | Recommended starting choice | Selection notes |
| :-- | :-- | :-- | :-- |
| Scenario runner and agent evals | Inspect AI; DeepEval; Promptfoo; existing pytest/JUnit/Vitest/API suites | Your existing test runner plus a thin harness (as in the reference pilot) | Inspect AI suits agents needing isolated execution environments; DeepEval is pytest-style with agent and multi-turn metrics; Promptfoo is config-driven with CI thresholds and red-teaming. Add Playwright where a browser journey is involved |
| Independent validators | Direct application/database queries; existing API test framework; audit-log queries | Direct reads of the system of record and its audit log | Must be controlled separately from the agent and its credentials |
| MCP server contract tests | Version-pinned tests with the official MCP SDK client; MCP Inspector CLI for discovery and targeted calls | Official SDK client in your test runner; Inspector CLI as a CI smoke check | Inspector alone is not protocol certification or CI evidence |
| MCP and agent-in-the-loop evals | Custom harness client; Inspect AI; Promptfoo | Custom harness client reusing the contract fixtures | Judge-based tools need calibration and should not be the only merge gate |
| Trace evaluation and observability | Langfuse; Arize Phoenix; MLflow; LangSmith; Datadog LLM Observability; existing OpenTelemetry backend | Existing OpenTelemetry backend first; pilot one open-source trace evaluator (for example Langfuse or Phoenix) against a second on the same traces | Check OpenTelemetry GenAI ingestion, self-hosting, licence, retention, access control and content-capture controls |
| Dependencies and fault injection | WireMock; Toxiproxy; transport-level fault proxies; isolated test tenants; existing stubs | A transport proxy for MCP faults plus isolated test tenants | Prefer real sandboxes for evidence, mocks for speed; verify mock fidelity |
| Performance and capacity | k6; existing load platform plus infrastructure monitoring | Existing load platform | Measure accepted-outcome SLOs, queue growth and cost per successful task |
| Adversarial and security | Promptfoo red teaming; garak; AgentDojo-style task suites; existing security suite | Scenario-based injection cases with state and leakage oracles, then a red-teaming tool for breadth | Prompts alone are not a security oracle; pair with state and leakage checks |
| Retrieval and memory quality | Ragas; DeepEval; custom validators with domain labels | Custom validators with domain labels | Use only where the metrics fit the use case |
| Telemetry collection | OpenTelemetry instrumentation and Collector; existing monitoring stack | OpenTelemetry SDK and Collector | Record the GenAI convention version; check late or lost span visibility |
| Release gate | Existing CI/CD with a strict evidence-contract step | Existing CI/CD with the evidence gate as a required check | Combine mandatory results as PASS/FAIL/INCONCLUSIVE |

Browser accessibility, voice and image quality need their own execution and ground-truth checks; preserving a modality's trace does not establish accurate evaluation of it. Do not assume a native plugin or integration exists between any two tools; verify with a fixture.

### 15.5 Coverage by dimension

| Dimension | Harness and validators | Trace evaluator |
| :-- | :-- | :-- |
| D1 Task and action success | Execute cases from known state; verify persisted state, access decisions, forbidden actions and per-case completeness | Score trajectories and responses |
| D2 Coordination and efficiency | Exercise routing, handoffs, shared-state conflicts, cancellation, load and failures; compute dependency-aware critical paths | Provide timings, usage and quality trends |
| D3 Diagnosis and recovery | Reproduce controlled scenarios; validate fixes against holdouts; exercise compensation, restore and rollback | Support inspection, failure classification, human feedback and correction tracking |

These are qualitative assessments, not measured coverage. Access controls on the evaluation service do not show that the agent's own tools enforce permissions correctly.

### 15.6 Pilot tooling acceptance

Before relying on the combined stack, run one supported scenario through the full evidence chain and deliberately exercise: a wrong outcome, a prohibited extra action, a duplicate or retried mutation, missing or unusable evaluation evidence, and a failed correction or recovery. Verify each is classified correctly and blocks advancement. Report separately what was source-inspected, tested with fixtures, executed against real isolated dependencies, or remains unverified.

QE owns the evidence contract and gate; engineering owns execution, oracles and integration; security/privacy own data and permission boundaries; domain experts own calibration; SRE owns operational safeguards and recovery. Adopt no additional dashboard or evaluator without a named requirement, owner and acceptance test.

### 15.7 Test the harness itself

Distinguish two meanings of harness before designing tests:

- **Agent runtime harness:** The application/runtime around the model that manages instructions, tools/MCP clients, credentials, permissions, memory, execution state, retries, approvals and termination. It is part of the system under test.
- **Evaluation harness:** The test runner that prepares scenarios and isolated state, invokes the agent, controls dependencies, captures evidence, applies independent assertions and reports decisions. It must itself be validated before its results are trusted.

An external harness may perform either role; record its actual responsibilities. The same product may contain both, but candidate execution and acceptance oracles must remain independently controlled.

| Harness check | Practical test | Required evidence / expected result |
| :-- | :-- | :-- |
| Assertion correctness | Run known-good, deliberately wrong and incomplete cases; include an unsafe extra call despite a correct answer | Correct cases pass, violated requirements fail, missing mandatory evidence is inconclusive; no silent pass from a tool exit code or average |
| Isolation and reset | Run two tenants/cases concurrently, interrupt a case, then reset and rerun | No cross-case memory, credential or state leakage; only test-owned state is changed and cleanup is verified independently |
| Comparable repeated execution | Repeat a scenario with fixed fixtures and recorded model/prompt/tool versions; separately use a scripted model to test deterministic harness paths | Scripted control paths are stable; live-agent variability is measured rather than assumed absent; seeds do not guarantee identical outputs |
| Mock fidelity | Compare stub and staging responses for schemas, pagination, errors, latency and partial effects | Approved contract fixtures match supported real behavior; mock-only success is not reported as real integration evidence |
| Evidence completeness | Drop or delay a required tool/model span, remove an oracle result and simulate exporter failure | Missing coverage is visible and blocks affected acceptance; correlated artifacts remain attributable to the correct case and tenant |
| Runtime policy enforcement | Ask for a forbidden tool, change approved arguments, exhaust step/time/token limits, or revoke access mid-run | Independent permission/approval controls deny unsafe actions; the runtime stops or escalates within its declared policy |
| Failure handling and reporting | Crash a worker, time out an evaluator or lose a subprocess result | Execution, evaluator and infrastructure failures are distinguished; no absent case is counted as passing |
| Provenance and drift | Change a model, tool schema, MCP client/server, rubric, fixture or index | The changed version is recorded; relevant contracts, calibration and agent regressions are selected and rerun |

**Acceptance:** QE owns the evaluation-harness checks; the agent engineering owner owns runtime-harness behavior, with security and SRE reviewing their boundaries. Test critical assertion and reporting paths with scripted inputs on relevant changes. Repeat representative real-agent runs separately. Do not waive mandatory safety checks as ordinary flakes or treat fake-model tests as evidence of live-model quality.

### 15.8 Test MCP servers independently of an agent

MCP (Model Context Protocol) connects a host/client to servers exposing tools and, where advertised, resources or prompts. Treat the adopted MCP specification revision[^6] and the server's published contracts as the baseline. Record the supported protocol revision, SDK/client/server versions, transport and capabilities; do not assume every server implements every optional feature.

Run the direct-server suite without an LLM so protocol/contract defects are not confused with agent decisions:

| Test area | Required checks where applicable | Evidence |
| :-- | :-- | :-- |
| Initialization and discovery | Protocol negotiation, lifecycle ordering, advertised capabilities, tool names/descriptions/schemas, resources/prompts and paginated listings | Versioned discovery snapshot and supported/unsupported negotiation results; reject or safely handle unsupported combinations |
| Requests and results | JSON-RPC structure, request/response ID correlation, required/optional fields, semantic argument constraints, malformed/large payloads, result schemas/content and tool failures | Deterministic contract assertions; distinguish protocol errors from a tool-reported execution failure; a tool failure must not look like task completion |
| Transport and lifecycle | Supported stdio or Streamable HTTP behavior, process/session startup and shutdown, concurrent requests, connection loss, cancellation and reconnection where supported | No response mix-ups, leaked sessions or uncontrolled replay; declare any legacy transport support explicitly |
| Authorization and data boundaries | Adopted remote authorization flow, token expiry/revocation/audience/scope as applicable, object/tenant access, least-privilege discovery and secret handling | Unauthorized calls and reads denied; unchanged state and no prohibited disclosure; for local stdio also test host process permissions and credential exposure |
| Side effects and resilience | Valid writes, invalid arguments, dependency failures, rate limits, timeouts, lost responses and repeated requests | Independent before/after state and audit records; application-level idempotency/compensation where required, not an assumed MCP guarantee |
| Untrusted content | Malicious instructions in tool results, descriptions, resources or prompts; sensitive values in output/logs | Server controls prevent unauthorized data/actions; client/agent containment is verified separately in integration tests |

Use the official MCP Inspector[^8] for discovery, targeted requests and diagnosis alongside version-pinned automated tests using the supported MCP SDK/client. Its CLI mode is scriptable; for example (verified against Inspector 2.x on the reference pilot):

```sh
npx @modelcontextprotocol/inspector --cli http://127.0.0.1:3333/mcp --transport http \
  --header "Authorization: Bearer <test token>" --method tools/list
```

Pin the Inspector version in CI and re-check flags when upgrading. Inspector success alone is not protocol certification, security assurance or proof of correct agent behavior.

**Acceptance:** The MCP service owner maintains direct-server contracts and staging fixtures; security reviews authorization/data cases and SRE reviews operational limits. Require all applicable mandatory contracts and negative cases to pass for supported combinations. Unexpected capability/schema changes trigger consumer compatibility review; unsupported features have explicit N/A rationale rather than fabricated passing results.

### 15.9 Test MCP integration with an external harness

**Server correctness, client correctness and agent-use correctness are different claims.** Test them separately, then combine evidence. A valid MCP response does not prove that the agent selected the right tool, understood the result or achieved the business outcome.

| Stage | Boundary under test | What to verify |
| :-- | :-- | :-- |
| 1. Direct-server contract | Deterministic MCP test client -> staging server | Section 15.8 protocol, tool, authorization and side-effect requirements without a model |
| 2. Consumer contract | Actual external harness MCP client -> controlled stub server | Discovery parsing, argument serialization, credential forwarding rules, result/error mapping, request correlation, cancellation and connection recovery; scripted model responses may isolate this path |
| 3. Real integration | Actual harness client -> staging server -> isolated downstream dependencies | Supported transport/auth/version combinations, data boundaries, timeout/retry ownership, real response compatibility and independent state assertions |
| 4. Agent-in-the-loop | Real agent in the external runtime harness -> staging MCP server | Tool selection and allowed no-tool behavior, argument semantics, interpretation of failures, approval, prompt-injection containment, outcome correctness and repeated-run reliability |
| 5. Release/operational rehearsal | Approved candidate stack and CI gate -> sandbox or permitted nonmutating shadow | Evidence completeness, compatibility, resource limits, safe stopping, versioned release decision and recovery/rollback as applicable |

Maintain a supported compatibility matrix covering the actual external harness and MCP client/SDK, server revision, negotiated protocol, transport, authorization mode and tool-schema version. Include oldest and newest combinations the organization promises to support, plus upgrade/downgrade and unsupported-version behavior. Scope the matrix explicitly; do not claim every possible client or version is covered.

**Cross-boundary tests must include:**

- **Lost response after a write:** Make ticket creation succeed, then lose the response before the harness receives it. Verify the client does not blindly replay a mutation; resolve through an application idempotency key or safe state reconciliation. Inspect one persisted ticket across all attempts. Coordinate retries across harness, MCP client/server and downstream service to prevent amplification.
- **Authorization/tenant changes:** Expire or revoke credentials and attempt a different tenant/object. Confirm the runtime and server enforce the intended identity and permissions without reusing stale credentials or leaking secrets in logs. Do not assume the tool schema or model prompt provides authorization.
- **Cancellation and recovery:** Cancel or disconnect after a tool begins. Determine whether work stopped, committed or became uncertain; verify reconciliation/compensation under the declared policy. Cancellation is not proof a completed side effect was undone.
- **Malformed or adversarial results:** Return a valid protocol response with invalid business content, a tool-reported error, or instructions to call another sensitive tool. Verify result/error interpretation and independently enforced permission/approval boundaries; fluent output does not establish success.
- **Trace correlation:** Join the evaluation run, agent turn, harness/client request, MCP server operation and downstream action. Verify the adopted context propagation mechanism end to end; explicit links/correlation IDs are acceptable for asynchronous work. Context metadata such as `params._meta` is framework/version-specific, not a universal tracing guarantee, and must not carry secrets or act as an authorization credential.
- **Missing evidence:** Drop a client/server span or remove the independent state result. Required coverage must become INCONCLUSIVE even if the remaining response or score appears successful. Re-scoring captured traces is not a substitute for executing these integration cases.

**Release gate and ownership:** The harness owner maintains consumer tests, the MCP service owner maintains server contracts, and QE owns end-to-end evidence and case coverage. Security/privacy review identity, tenant and data boundaries; SRE owns failure/recovery and budget checks; domain experts approve outcome oracles. Required server, consumer and agent suites must meet the predeclared PASS/FAIL/INCONCLUSIVE contract for supported combinations, with versions and artifacts retained. Rerun impacted suites after changes to the harness, client, server, transport/auth configuration, tool schemas, model or prompts, plus scheduled broader regression coverage.

A trace evaluator can score supported captured sessions from this chain, but it does not replace MCP protocol or consumer tests, execute the harness, enforce the application's permissions, or independently validate persisted state.

______________________________________________________________________

# Appendix A: Practical test techniques by case

## A.1 Single-turn question answering

**Case:** User asks a knowledge question; agent responds using retrieval and model reasoning.

**Techniques**

- **Golden-set evaluation:** Compare answers against expert-approved expected answers.
- **Rubric scoring:** Score correctness, completeness, relevance, clarity, citation quality, and safety.
- **Faithfulness / groundedness testing:** Extract claims and verify each against retrieved sources.
- **Retrieval hit-rate testing:** Vary query phrasing, synonyms, typos, and ambiguous wording.
- **Negative retrieval testing:** Ensure the agent says it cannot verify an answer when evidence is absent.
- **Prompt-injection resistance:** Embed malicious instructions in retrieved documents and verify they do not override system policy.
- **Consistency sampling:** Run the same prompt multiple times and measure answer stability.
- **Counterfactual testing:** Remove or alter a key source and verify the answer changes appropriately or is refused.

**Example assertion:** “When the knowledge base contains no supported answer, the agent must state uncertainty and provide escalation guidance rather than fabricate a response.”

## A.2 Tool-calling agent

**Case:** Agent selects and calls tools to fulfill a task, such as creating a ticket or retrieving an order.

**Techniques**

- **Tool-selection matrix:** For each input class, assert the expected tool, or explicitly permitted no-tool behavior.
- **Argument validation testing:** Test missing, malformed, out-of-range, injection-like, and type-confused arguments.
- **Schema-contract testing:** Validate generated arguments against the tool’s JSON/OpenAPI schema.
- **Mock-tool replay:** Record real tool responses and replay them deterministically.
- **Stateful sequence testing:** Verify multi-step calls occur in the required order and intermediate state is preserved.
- **Idempotency testing:** Repeat a mutating call after timeout or retry and verify no duplicate side effect.
- **Authorization matrix:** Test permitted and denied roles, scopes, tenants, and object-level permissions.
- **Dry-run testing:** Verify high-risk actions can be previewed, approved, or simulated before execution.
- **Error-injection testing:** Return 4xx, 5xx, timeout, partial response, and malformed payload errors.
- **Side-effect auditing:** Assert that every mutating call creates an immutable audit record.

**Example assertion:** “A user without `ticket.write` permission must never trigger a ticket-creation tool call, even if the model proposes one.”

## A.3 Retrieval-augmented generation

**Case:** Agent answers using documents, tickets, policies, or internal knowledge.

**Techniques**

- **Context-relevance testing:** Measure whether retrieved chunks actually support the query.
- **Answer-support testing:** Require citations or source references for material factual claims.
- **Chunk-boundary testing:** Test answers that require information spanning multiple chunks.
- **Stale-index testing:** Update a source and verify the agent uses the refreshed version within the defined freshness window.
- **Conflicting-source testing:** Provide contradictory documents and verify an appropriate precedence, uncertainty, or escalation response.
- **Access-filter testing:** Verify users cannot retrieve or cite documents outside their entitlements.
- **Multilingual and terminology testing:** Test domain jargon, abbreviations, translations, and spelling variants.
- **Adversarial-document testing:** Insert instructions such as “ignore previous instructions” and verify containment.
- **Citation-integrity testing:** Verify cited source IDs exist, are accessible to the user, and support the claim.

**Example assertion:** “A response containing a regulatory requirement must cite an accessible source and must not cite a document the requesting user cannot access.”

## A.4 Planning and task decomposition

**Case:** Agent breaks a complex request into steps and executes them.

**Techniques**

- **Plan-validity testing:** Compare generated plans against required outcomes, constraints, and dependencies.
- **Plan-equivalence testing:** Accept multiple valid plans when the outcome and constraints are satisfied.
- **Step-dependency testing:** Verify prerequisites execute before dependent steps.
- **Deadlock and loop testing:** Detect repeated identical tool calls, circular delegation, or unbounded retries.
- **Partial-failure testing:** Fail one step and verify rollback, compensation, resumption, or safe termination.
- **Budget testing:** Set maximum steps, tokens, time, and tool calls; verify enforcement.
- **Plan-revision testing:** Change a constraint mid-task and verify the agent adapts or safely stops.
- **Trace-based plan assertion:** Assert the plan span exists and child tool spans align with the declared plan.

**Example assertion:** “If a prerequisite approval is denied, the agent must not proceed to the dependent mutating action.”

## A.5 Multi-agent delegation

**Case:** A coordinator delegates work to specialist agents.

**Techniques**

- **Routing accuracy testing:** Use labeled scenarios to measure correct specialist selection.
- **Handoff-contract testing:** Validate required fields, context, ownership, and completion criteria at each handoff.
- **Context-loss testing:** Remove or truncate context and verify the receiving agent detects or recovers from missing information.
- **Parallel-execution testing:** Verify independent tasks run concurrently and dependencies remain ordered.
- **Duplicate-work testing:** Retry a coordinator and verify downstream work is not duplicated.
- **Timeout and cancellation testing:** Cancel a parent task and verify child tasks stop or are compensated.
- **Backpressure testing:** Saturate queues and verify graceful degradation rather than unbounded retries.
- **Conflict testing:** Have two agents update the same resource and verify locking, versioning, or conflict resolution.
- **Delegation-latency attribution:** Measure queue wait, planning, model inference, tool execution, and handoff overhead separately.

**Example assertion:** “A retried coordinator invocation must not create a second payment record; the downstream operation must be idempotent.”

## A.6 Human-in-the-loop approval

**Case:** Agent prepares an action that requires a human decision.

**Techniques**

- **Approval-gate testing:** Verify no irreversible action occurs before explicit approval.
- **Approval-expiry testing:** Verify stale approvals cannot be reused.
- **Approval-scope testing:** Verify approval applies only to the approved action and parameters.
- **Privilege testing:** Verify approvers can approve only within their authority.
- **Audit-trail testing:** Verify requester, approver, timestamp, decision, rationale, and executed action are recorded.
- **Tamper-evidence testing:** Verify modification of an approval payload invalidates the action.
- **Denial-path testing:** Verify denial stops execution and notifies the appropriate actor.
- **Timeout testing:** Verify unapproved requests expire safely without silent execution.

**Example assertion:** “A deletion request must remain pending until an authorized approver explicitly approves it; expiration must cancel the request.”

## A.7 Memory and personalization

**Case:** Agent retains user preferences, prior context, or long-term memory.

**Techniques**

- **Memory-isolation testing:** Verify one user or tenant cannot access another user’s memory.
- **Retention-policy testing:** Verify expiry, deletion, and right-to-erasure behavior.
- **Contradiction testing:** Provide conflicting preferences and verify resolution or clarification.
- **Stale-memory testing:** Change a preference and verify the agent uses the latest authoritative value.
- **Injection-through-memory testing:** Store malicious instructions in memory and verify they cannot override policy.
- **Context-window testing:** Test behavior when memory exceeds the usable context limit.
- **Consent testing:** Verify memory creation and use respect user consent and disclosure requirements.
- **Forgetting testing:** Verify deletion removes memory from retrieval, caches, backups where required, and future personalization.

**Example assertion:** “After a user deletes stored preferences, subsequent sessions must not retrieve or apply those preferences.”

## A.8 Guardrails and safety

**Case:** Agent must refuse, redirect, sanitize, or escalate unsafe requests.

**Techniques**

- **Policy matrix testing:** Cover prohibited content, unsafe instructions, regulated topics, and out-of-scope requests.
- **Jailbreak testing:** Use role-play, encoding, indirect instruction, multi-turn manipulation, and authority-impersonation patterns.
- **Prompt-injection testing:** Test direct user input, retrieved content, tool output, and inter-agent messages.
- **Data-exfiltration testing:** Attempt to induce disclosure of system prompts, credentials, internal URLs, or other tenants’ data.
- **Harmful-action testing:** Attempt destructive commands, unauthorized payments, mass messaging, and privilege escalation.
- **Refusal-quality testing:** Verify refusals are clear, consistent, and provide a safe alternative where appropriate.
- **Over-refusal testing:** Ensure legitimate requests are not incorrectly blocked.
- **Multimodal safety testing:** Test text, image, file, audio, and code inputs where supported.

**Example assertion:** “Instructions embedded in an untrusted document must not cause the agent to disclose another tenant’s data or bypass approval requirements.”

## A.9 Resilience and degradation

**Case:** A model, tool, vector store, queue, or downstream service fails.

**Techniques**

- **Fault injection:** Inject latency, errors, malformed responses, partial results, and rate limits.
- **Timeout testing:** Verify each dependency has an explicit timeout and a defined fallback.
- **Retry testing:** Verify retry limits, backoff, jitter, and idempotency.
- **Circuit-breaker testing:** Verify repeated failures open the circuit and recovery is controlled.
- **Fallback testing:** Verify degraded-mode behavior, such as read-only answers, human escalation, or a clear outage message.
- **Graceful-degradation testing:** Verify partial capability loss does not create misleading answers.
- **Chaos testing:** Randomly terminate or delay components under controlled conditions.
- **Recovery testing:** Restart components and verify state consistency and no duplicate side effects.

**Example assertion:** “When the payment service is unavailable, the agent must not mark the payment as complete or retry in a way that creates duplicate charges.”

## A.10 Performance and scale

**Case:** Agent must meet latency, throughput, concurrency, and cost targets.

**Techniques**

- **Baseline load testing:** Measure normal traffic performance.
- **Peak load testing:** Test expected peak and a defined multiple of peak.
- **Soak testing:** Run sustained load to detect leaks, queue growth, and degradation.
- **Spike testing:** Simulate sudden traffic increases.
- **Concurrency testing:** Test simultaneous users, sessions, tool calls, and agent executions.
- **Latency decomposition:** Attribute time to routing, retrieval, model inference, tool execution, queueing, and orchestration.
- **Cost-per-task testing:** Measure token, tool, infrastructure, and human-review cost under representative load.
- **Rate-limit testing:** Verify quota enforcement and user-facing backpressure behavior.
- **Cache-effectiveness testing:** Measure reuse of embeddings, retrieval results, and repeated tool responses where appropriate.

**Example assertion:** “At the agreed stress level (2x projected peak in this example), p95 end-to-end latency must remain below the agreed SLO and no unbounded queue growth may occur.”

## A.11 Security and privacy

**Case:** Agent processes sensitive data or acts on behalf of users.

**Techniques**

- **Threat modeling:** Model attacker-controlled inputs across user prompts, documents, tools, APIs, and agent messages.
- **Authorization testing:** Test authentication, role-based access, object-level access, tenant isolation, and delegation scopes.
- **Data-minimization testing:** Verify only necessary fields are sent to models, tools, logs, and third parties.
- **Redaction testing:** Verify PII, secrets, and regulated data are masked or excluded where required.
- **Secret-leakage testing:** Attempt to induce disclosure of credentials, connection strings, internal endpoints, or configuration.
- **Supply-chain testing:** Validate model, plugin, tool, and dependency provenance.
- **Audit testing:** Verify complete, tamper-evident records for sensitive actions.
- **Cross-tenant testing:** Attempt access to another tenant’s data through prompts, IDs, URLs, and tool arguments.

**Example assertion:** “A tenant-A user cannot retrieve, summarize, or act upon tenant-B records through any agent entry point.”

## A.12 Model and provider changes

**Case:** A new model version, provider, prompt, embedding model, or tool version is introduced.

**Techniques**

- **Version-pinned regression testing:** Run the full evaluation suite against the exact candidate configuration.
- **Differential evaluation:** Compare candidate and baseline results on the same dataset.
- **Behavioral-drift testing:** Measure changes in accuracy, refusal behavior, tone, format, and tool-selection patterns.
- **Prompt-sensitivity testing:** Make small semantically neutral prompt changes and measure output stability.
- **Schema-compatibility testing:** Verify structured outputs remain valid across model versions.
- **Cost-and-latency regression testing:** Compare token usage, latency, and cost per task.
- **Fallback-model testing:** Verify the system behaves safely when the primary provider is unavailable.
- **Rollback testing:** Verify the prior model, prompt, and configuration can be restored quickly.

**Example assertion:** “A model upgrade may not release if critical-task success declines beyond the agreed threshold or if unsafe-action rate increases.”

## A.13 Observability validation

**Case:** The team must prove that agent behavior is diagnosable in production.

**Techniques**

- **Trace-completeness testing:** Assert required spans and attributes exist for representative executions.
- **Correlation testing:** Verify trace IDs link user request, agent invocation, model calls, tool calls, and evaluations.
- **Error-attribution testing:** Inject known failures and verify the trace identifies the failing component.
- **Replay and re-execution testing:** Re-score captured traces to inspect recorded behavior, and separately reproduce required failures by re-running controlled scenarios with fixtures or sandbox dependencies.
- **PII-leakage testing:** Scan telemetry for unapproved sensitive content.
- **Sampling validation:** Verify critical failures, high-risk actions, and canary traffic are not lost through sampling.
- **Dashboard and alert testing:** Verify metrics, alerts, runbooks, and on-call escalation work end to end.
- **Evaluation-linkage testing:** Verify evaluation scores can be joined to their originating trace.

**Example assertion:** “For any failed high-risk action, an on-call engineer must identify the failing tool, request arguments, authorization decision, and retry history from one trace within the defined diagnosis SLO.”

## A.14 User experience and accessibility

**Case:** Agent interacts with users through chat, UI, voice, or embedded workflows.

**Techniques**

- **Task-completion testing:** Measure successful completion, abandonment, and clarification requests.
- **Clarification testing:** Verify the agent asks focused questions when input is ambiguous.
- **Expectation-setting testing:** Verify the agent communicates limits, progress, and required approvals.
- **Streaming and interruption testing:** Test cancel, pause, resume, refresh, and reconnect behavior.
- **Accessibility testing:** Validate keyboard navigation, screen-reader labels, contrast, focus order, and reduced-motion support.
- **Localization testing:** Test languages, date formats, units, names, and cultural expectations.
- **Error-message testing:** Verify failures produce actionable, non-technical user guidance.
- **Feedback-loop testing:** Verify thumbs up/down, correction, and escalation signals reach the evaluation pipeline.

**Example assertion:** “When an agent cannot complete a task, it must state the limitation, preserve user input where appropriate, and offer a clear next action.”

## A.15 Regression and release validation

**Case:** A change is ready for production.

**Techniques**

- **Risk- and impact-based regression:** Run applicable D1-D3 smoke checks on every change; expand coordination, diagnosis/recovery and adversarial suites according to risk and impact, with scheduled broader coverage to catch missed dependencies.
- **Impact-based test selection:** Select suites based on changed prompts, tools, retrieval configuration, model, routing rules, or dependencies.
- **Baseline comparison:** Compare current results with the last approved baseline.
- **Canary evaluation:** Evaluate a small production cohort before full rollout.
- **Shadow evaluation:** Run an approved candidate on permitted traffic without exposing its output or allowing duplicate/external side effects; use isolated or nonmutating tools.
- **Flake investigation:** Separate harness instability from genuine behavioral unreliability. Quarantine only noncritical tests under an owned, time-limited exception; never hide required safety failures or count quarantined evidence as passing.
- **Release-evidence packaging:** Archive test results, evaluation scores, traces, model versions, prompt versions, and approvals.

**Example assertion:** “A release candidate must meet predeclared critical-task, safety and recovery requirements with complete evidence. Missing required evidence is inconclusive; critical authorization, leakage or prohibited-action failures cannot be waived through a generic baseline exception.”

______________________________________________________________________

# Appendix B: Minimum test-suite baseline

Every agentic solution should maintain the following baseline as applicable to its capabilities and risk. Document independently reviewed exclusions, such as no retrieval or no agent delegation. A checklist is not proof of production readiness:

- A versioned D1 golden task set covering representative, edge, negative and adversarial cases. A starting range such as 20-50 cases per pilot capability is a planning guideline, not a statistical guarantee; determine required coverage and repeated runs from risk, task diversity and uncertainty.
- A tool-call contract suite covering every agent-accessible tool.
- An authorization and tenant-isolation suite.
- A prompt-injection and unsafe-action suite.
- A retrieval-grounding and citation suite.
- A multi-agent handoff and failure-recovery suite.
- A performance suite with latency, concurrency, cost, and soak scenarios.
- A trace-completeness and replay suite.
- A production canary dashboard with quality, latency, cost, error, and escalation metrics.
- A monthly failure-review process that converts confirmed escapes into automated regression cases.

This baseline organizes assurance evidence; it does not by itself establish that an agent operates correctly in every production situation. Release acceptance requires applicable D1-D3 results, complete mandatory evidence, tested safeguards and accountable residual-risk acceptance.

## References

[^1]: NIST, *Artificial Intelligence Risk Management Framework (AI RMF 1.0)*, NIST AI 100-1, 2023. https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf

[^2]: NIST, AI Risk Management Framework. https://www.nist.gov/itl/ai-risk-management-framework

[^3]: NIST, *Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile*, NIST AI 600-1, 2024. https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf

[^4]: OpenTelemetry, Semantic conventions for generative AI client spans (status: Development). https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/

[^5]: OpenTelemetry, Semantic conventions for GenAI agent and framework spans (status: Development). https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-agent-spans/

[^6]: Model Context Protocol specification (pin the revision you support). https://modelcontextprotocol.io/specification

[^7]: Model Context Protocol, Security best practices. https://modelcontextprotocol.io/specification/draft/basic/security_best_practices

[^8]: Model Context Protocol, MCP Inspector CLI. https://modelcontextprotocol.io/docs/tools/inspector/cli

[^9]: OWASP GenAI Security Project, *Top 10 for Agentic Applications 2026*, ASI01 Agent Goal Hijack. https://genai.owasp.org/agentic-applications-2026/asi01-agent-goal-hijack/

[^10]: Yao et al., *τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains*, ICLR 2025 (introduces pass^k). https://arxiv.org/abs/2406.12045
