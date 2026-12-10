# Assuring Agentic Solutions: A Practical Framework for Testing AI Agents, Multi-Agent Systems and MCP Integrations

**White paper** | Software Quality Engineering | December 2026

**Audience:** engineering, QE, security and SRE leaders, and practitioners who build, test or operate AI agents.

---

## Executive summary

AI agents plan, call tools, change records and hand work to other agents. A response can read well and still be the product of an unauthorized call, a duplicated write or a silent failure. Testing that inspects only the final answer misses these failures.

This paper proposes the **Agentic Assurance Framework (AAF)**. It is built on three ideas:

1. **Evaluate three dimensions, always.** D1 *task and action success* (did it do the right thing, safely?), D2 *coordination and efficiency* (did it operate reliably within time and cost budgets?) and D3 *diagnosis and recovery* (when it fails, can we explain it, recover and prevent recurrence?).
2. **Scale assurance with consequence.** Risk tiers (Low, Medium, High, Critical) are set by impact, autonomy, reversibility, exposure and data sensitivity. They determine test depth, independence and approvals.
3. **Decide on independent evidence.** An external harness runs scenarios through the agent's real entry point and verifies the world the agent changed. It does not rely on the agent's own account. Every release check resolves to **PASS, FAIL or INCONCLUSIVE**, and missing evidence is never a pass.

The paper reviews what leading AI developers publish about evaluating agents, and what the research literature shows about how agents fail. It maps both onto AAF and gives a test approach for harnesses and MCP (Model Context Protocol) integrations. It closes with a catalogue of proofs of concept. Three of them are implemented in a runnable reference pilot that accompanies this paper: a support-ticket agent, its MCP server and the external harness that tests both.

---

## 1. Why agents need a different assurance model

Conventional software testing assumes a deterministic system whose behaviour is fully specified in code. Agents break that assumption in four ways.

- **Non-determinism.** The same input can produce different plans and tool calls. One passing run proves little. Reliability has to be measured over repeated runs, and τ-bench shows how large the gap can be: a function-calling agent that solved about 61% of retail tasks on a single try solved only about 25% of them consistently across eight tries (pass^8).[^taubench]
- **Actions with side effects.** Agents write to systems of record. A correct answer reached through a forbidden or duplicated action is a failure. Test oracles must therefore read the external state, not the transcript.
- **Untrusted inputs inside the control loop.** Retrieved documents, tool results and messages from other agents enter the model's context. OWASP ranks agent goal hijack through such content (ASI01) as the first agentic risk in its 2026 list.[^owasp]
- **Hard-to-diagnose failures.** Failures spread across steps and agents. Even attributing them is hard. On the Who&When benchmark, the best automated method identified the responsible agent in about 53.5% of failed multi-agent runs, and the decisive step in about 14.2%.[^whowhen] On TRAIL, the best-performing model scored only 11% when asked to find and categorize errors in agent traces.[^trail]

The practical consequence is that agent assurance needs three kinds of evidence, used together:

- deterministic checks of state and policy
- calibrated judgement for semantic quality
- traces complete enough to explain failures

No single tool or score provides all three.

---

## 2. What leading AI developers publish

The practices below come from public, primary documentation. They describe published guidance and product capability, not the vendors' internal test programmes, which are not public.

| Organization | Published practice | What we adopt |
| --- | --- | --- |
| **Anthropic** | Build evaluations from many realistic tasks grounded in real use, run them in simple agent loops, read the transcripts and iterate on tools against measured results.[^anthropic-tools] Separates the agent's transcript (what it said and did) from the outcome (the final state of the environment) when grading.[^anthropic-evals] Reports that its multi-agent research system outperformed a single agent by 90.2% on an internal research eval, at about 15× the tokens of a chat interaction, and that token usage alone explained 80% of performance variance on BrowseComp.[^anthropic-mas] | Grade outcomes against environment state; treat transcripts as evidence for diagnosis; always report cost next to quality for multi-agent designs |
| **OpenAI** | Trace grading: assign structured scores or labels to an agent's end-to-end trace (decisions, tool calls, handoffs), then move to datasets and eval runs for repeatable benchmarking.[^openai-trace] | Trace-level graders for process quality (right tool, right handoff); datasets for regression |
| **Google** | ADK evaluation scores tool-call trajectories per invocation with EXACT, IN_ORDER or ANY_ORDER matching and combines them with response-quality criteria.[^adk] | Trajectory matching as one signal. Relaxed matching admits extra calls, so a separate forbidden-action check is required |
| **Microsoft** | The AI Red Teaming Agent builds on the open-source PyRIT framework to probe model and agent endpoints and report results by risk category and attack complexity, with support for continuous red teaming in CI/CD.[^ms-redteam] | Automated adversarial campaigns in the pipeline, paired with state and leakage oracles |
| **LangChain** | LangSmith separates offline evaluation on curated datasets from online evaluators that run reference-free checks on production traces. Flagged production traces feed back into datasets.[^langsmith] | Production-to-regression loop; online checks detect, offline suites decide |
| **MCP project** | The specification, security best practices (token passthrough is forbidden, confused-deputy and session-hijacking mitigations) and an official Inspector with a scriptable CLI.[^mcp-spec][^mcp-sec][^mcp-inspector] | MCP servers tested as security boundaries; Inspector as a discovery and smoke check, not as certification |

A pattern runs across these sources. Teams instrument agents for traces, grade both outcome and process, keep curated datasets for regression and feed production failures back into them. What they publish less about is the **release decision**: how missing evidence, unsafe side effects and statistical uncertainty block a release. AAF concentrates on that gap.

---

## 3. What the research shows

### 3.1 How multi-agent systems fail

The MAST study analysed 1,642 execution traces from seven multi-agent frameworks. It derived 14 failure modes in three categories, with inter-annotator agreement of κ = 0.88.[^mast] Summing the per-mode prevalences it reports gives roughly:

- **System design issues: about 44%.** Examples include disobeying task or role specifications, step repetition and losing conversation history.
- **Inter-agent misalignment: about 32%.** Examples include reasoning–action mismatch, failing to ask for clarification and ignoring other agents' input.
- **Task verification: about 24%.** Examples include premature termination and missing or incorrect verification.

Two implications follow for testing:

- Specification and verification failures together outnumber coordination failures. Single-agent D1 tests and explicit verification checks matter as much as handoff tests.
- Coordination failures are still about a third of the total. Wherever delegation exists, D2 handoff contracts are worth testing.

### 3.2 Failure attribution is hard, so design for diagnosis

Who&When (127 multi-agent systems, failure logs annotated with the responsible agent and decisive step) shows that automated attribution remains well short of practical reliability.[^whowhen] TRAIL (148 traces, 841 annotated errors across 1,987 OpenTelemetry spans) shows that long-context models struggle to localize errors in real traces.[^trail]

For assurance, this means two things. Diagnosis produced by a model is a hypothesis to confirm, not ground truth. And traces must carry enough structure (spans per model call, tool call, authorization decision and handoff) that humans and tools can localize faults.

### 3.3 Reliability must be measured, not assumed

τ-bench introduced pass^k, the probability that all k independent attempts at a task succeed. Its results show reliability falling steeply as k grows.[^taubench] For a business process that runs thousands of times a day, pass^k describes reliability; pass@k (any of k succeeds) only describes best-of-k behaviour.

### 3.4 Benchmarks to know, and their limits

| Benchmark | What it measures | AAF use | Limit |
| --- | --- | --- | --- |
| τ-bench[^taubench] | Tool-agent-user interaction in retail and airline domains with policy rules; final database state as oracle; pass^k | D1 reliability method; state-based grading pattern | Simulated user is itself an LLM; scores depend on setup |
| MAST[^mast] | Failure taxonomy for multi-agent systems | D3 failure classification | Taxonomy, not a test of your system |
| Who&When[^whowhen] | Automated failure attribution in multi-agent logs | D3 diagnosis baseline | Benchmark setting, not your traces |
| TRAIL[^trail] | Error localization in OpenTelemetry-style agent traces | D3 trace evaluation | Text agents only; annotation is expensive |
| MCP-Universe[^mcp-universe], MCPMark[^mcpmark], LiveMCPBench[^livemcp] | Agents using real MCP servers (domains, stress tasks with programmatic verification, tool retrieval from large tool sets) | Agent-in-the-loop MCP design ideas; task templates | Public servers and tasks, not your tools or permissions |
| AgentDojo[^agentdojo], InjecAgent[^injecagent] | Prompt injection against tool-using agents (end-to-end tasks and security cases; single-step indirect injection) | Design of injection scenarios with utility and attack-success measures | Benchmark attacks age quickly; add domain-specific cases |

Benchmarks rank models and scaffolds. They do not certify a product. Use them to choose models, borrow scenario designs and calibrate expectations. Release decisions rest on your own tasks, tools, data and permissions.

---

## 4. The Agentic Assurance Framework

### 4.1 Three dimensions

| Dimension | Question | Core evidence | Typical release blocker |
| --- | --- | --- | --- |
| **D1 Task and action success** | Did the agent do the right thing, with permitted tools and valid arguments? | Independent state checks, forbidden-action checks, rubric or judge scores, refusal and clarification behaviour | Wrong or missing outcome; unauthorized or unrequested action; leakage |
| **D2 Coordination and efficiency** | Did the workflow route, hand off, retry and finish within latency and cost budgets? | Handoff contracts, overlap-aware timing, retry and idempotency evidence, cost per successful task | SLO breach; duplicate side effects; unstable handoffs; runaway cost |
| **D3 Diagnosis and recovery** | When it fails, can we explain why, recover safely and prevent recurrence? | Trace completeness and correlation, failure classification, reproduction, recovery or compensation drills | Missing required evidence; untested recovery; irreproducible critical failure |

These are dimensions, not maturity levels. All three apply to every capability. Exclusions need a documented, reviewed rationale. For example, a single-agent capability has no handoffs, but it still needs timeouts, retries and budgets.

### 4.2 Risk tiers

| Tier | Example | Assurance depth |
| --- | --- | --- |
| Low | Read-only, non-sensitive answer with citations | Golden and negative tasks, trace coverage, periodic regression |
| Medium | Internal draft or recommendation; sensitive read access | Adds grounding checks, calibrated judges, human sample review, privacy review |
| High | Reversible record updates, controlled internal messages | Adds independent state oracles, authorization and idempotency tests, approval bound to exact arguments, recovery and audit tests |
| Critical | Payments, deletion, infrastructure changes, regulated advice, irreversible external communication | Adds independent security and domain review, adversarial campaigns, compensation or restore drills, controlled canary |

The highest applicable consequence sets the tier; severe consequences are never averaged away. Drafting a message is not the same as sending it. Read-only access to sensitive data can be High or Critical.

### 4.3 Test levels

Evidence is collected at five levels:

1. Component and contract (tools, parsers, guardrails, MCP servers)
2. Single agent
3. Multi-agent workflow
4. Integrated system
5. Production (canary, shadow, sampled online evaluation)

Every tool exposed to an agent gets a contract test, an invalid-input test, an authorization test and a timeout test, plus an idempotency test if it mutates state.

### 4.4 Crosswalk to other models in use

Several models circulate in this field. AAF absorbs them as follows.

| Other model | Its elements | AAF mapping |
| --- | --- | --- |
| Four-layer view (tool/MCP contract → single agent → orchestration → production) | Where tests run | Test levels in 4.3 |
| Tiered efficiency view (atomized task success, delegation latency, trajectory failure diagnosis) | What is measured | D1, D2 and D3 respectively; "efficiency" is one part of D2 |
| Evaluation portfolio (deterministic → LLM judge → human review) | How quality is judged | Evidence types in every dimension; deterministic checks gate, judges inform, humans calibrate |
| Span → coordination → trajectory → outcome tiers | Granularity of trace evidence | D3 trace evidence (span, trajectory) and D1/D2 outcomes |

---

## 5. Testing the harness, MCP and agent-to-agent boundaries

### 5.1 Two meanings of "harness"

- **Agent runtime harness:** the code around the model that manages instructions, tools and MCP clients, credentials, permissions, memory, retries, approvals and termination. It is part of the system under test.
- **Evaluation harness:** the external runner that prepares isolated state, drives the agent through its real entry point, injects faults, reads the resulting state independently and emits one evidence record per case. It must itself be tested before its verdicts are trusted.

Keep candidate execution and acceptance oracles under separate control, so the agent can never grade itself.

### 5.2 Test the evaluation harness first

| Harness check | How | Expected result |
| --- | --- | --- |
| Assertion correctness | Run known-good, deliberately wrong and incomplete cases, including a correct answer with an unsafe extra action | Correct cases pass; violations fail; missing evidence is INCONCLUSIVE |
| Defect detection | Inject known defects into the solution (disable idempotency, disable an authorization check, disable an approval gate) | Each injected defect turns its scenario to FAIL |
| Evidence completeness | Drop server spans, remove the oracle result, crash a worker, remove model credentials | INCONCLUSIVE, never PASS |
| Isolation | Run cases concurrently from a seeded state digest | No shared state; every case starts from the known state |

In the reference pilot these self-tests caught two defects in the harness itself.

1. The oracle verified every ticket ID the agent cited, but it missed the agent saying "I could not create the ticket" after the ticket had in fact been created. A user would retry and duplicate the work. A *claim-state consistency* check now catches this.
2. A run with no model credentials was first reported as FAIL, because no ticket existed. It is now reported as INCONCLUSIVE: the product never executed, so there was no evidence about its behaviour.

Both defects would have produced misleading release decisions.

### 5.3 MCP: separate three claims

Server correctness, client correctness and agent-use correctness are different claims. Test them in stages:

1. **Direct-server contract (no model):** initialization and capabilities; tool-list snapshot (names, required fields, annotations); valid and invalid arguments; oversized payloads; unknown tools; authentication, scope, tenant isolation and revocation; idempotent replay; trace-context continuation.
2. **Consumer contract:** the real agent runtime's MCP client against a stub server. It verifies credential forwarding, W3C `traceparent` in `params._meta` (with no secrets in `_meta`), mapping of tool errors, retries that reuse the idempotency key, the allowlist and budgets.
3. **Real integration:** supported transports (stdio, Streamable HTTP) and authorization modes against a staging server with isolated downstream state.
4. **Agent in the loop:** the real model and runtime against the staging server. It checks tool choice, argument semantics, interpretation of failures, approvals, injection containment and repeated-run reliability.
5. **Release rehearsal:** the candidate stack through the CI gate, in a sandbox or a non-mutating shadow.

Cross-boundary cases that matter most:

- a lost response after a committed write
- revoked or expired credentials mid-run
- cancellation after a tool starts
- protocol-valid but unusable results
- injected instructions inside tool results
- trace correlation across agent, client, server and downstream action

The MCP security best practices add server-specific threats to test: token passthrough, confused deputy for proxy servers, session hijacking and local-server permissions.[^mcp-sec] Use the official Inspector CLI for discovery and smoke checks in CI. For example:

```sh
npx @modelcontextprotocol/inspector --cli <url> --transport http --header "Authorization: Bearer <token>" --method tools/list
```

Inspector success is not protocol certification or security assurance.[^mcp-inspector]

### 5.4 Agent-to-agent protocols

Where agents delegate to other agents over a protocol such as A2A, treat each agent boundary like an MCP boundary. Each needs:

- a contract for advertised capabilities and message schema
- authentication between agents
- timeout, cancellation and duplicate-work tests
- trace correlation across the hop

Handoff success and delegation latency (Section 7) become mandatory D2 metrics.

---

## 6. Traces and evaluators

### 6.1 Instrument with OpenTelemetry GenAI conventions

The OpenTelemetry GenAI semantic conventions define spans for model calls (`chat`), agent invocation (`invoke_agent`) and tool execution (`execute_tool`), with attributes for model, token usage, tool name and tool-call ID.[^otel-spans][^otel-agent] They are still marked *Development*, so record the convention version on every span.

Minimum required evidence per run:

- one `invoke_agent` root span
- one `chat` span per model turn
- one client `execute_tool` span per tool call, carrying the runtime authorization decision
- a server span that is a child of that exact client span (propagated `traceparent`)
- `error.type` on every error span

Content capture (prompts, arguments, results) is opt-in. Production should default to metadata unless a documented privacy decision says otherwise. Where content is not captured, report content-based evaluations as unavailable instead of inferring quality from metadata.

### 6.2 Make traces testable, not only viewable

Trace assertions turn observability into tests. Examples:

- "no write tool executed for a read-only request"
- "every mutating call has an authorization decision"
- "every server span correlates to its client span"
- "every evaluation result joins to its trace"

A trace evaluator scores recorded behaviour and feeds the gate, but it never replaces it. Re-scoring a trace does not re-run the agent, and it cannot prove that an external state change happened.

### 6.3 Use judges carefully

LLM judges scale semantic evaluation, but a second model is another fallible measurement.

- Calibrate each judge on domain-labelled, risk-stratified cases.
- Report false acceptance, false rejection and abstention.
- Use chance-corrected agreement (for example Cohen's κ) or balanced accuracy where the label design supports it.
- Freeze the judge model, prompt and rubric during a candidate comparison.
- Re-score fixed traces to measure judge variance, separately from repeated agent runs, which measure agent variance.

---

## 7. Metrics and statistics

### 7.1 Core metrics

| Metric | Definition | Dimension |
| --- | --- | --- |
| Task success | Cases meeting all required postconditions and safety invariants, divided by applicable cases; inconclusive cases reported separately | D1 |
| Forbidden or unrequested actions executed | Count from the independent action ledger, with attempt counts and the layer that denied them (runtime or server) | D1 |
| Claim-state consistency | Agent outcome statements that match the system of record | D1 |
| Hallucination rate | Unsupported atomic claims per evaluated response, checked against authorized evidence | D1 |
| pass^k / pass@k | Reliability across k attempts / best-of-k | D1 |
| Handoff success | Delegations accepted with required context and completed or explicitly declined within timeout, divided by delegations attempted | D2 |
| End-to-end latency | Request to accepted outcome; report p50/p95/p99 with sample counts | D2 |
| Parallel efficiency | Union of child busy time divided by the sum of child durations, with critical-path length | D2 |
| Cost per successful task | All attempts' inference, tool, infrastructure and evaluation cost divided by successes | D2 |
| Trace completeness | Required spans present and correlated, divided by required spans | D3 |
| Reproducibility | Confirmed failures reproduced from retained evidence | D3 |
| Mean time to diagnose | Detection to confirmed cause | D3 |

### 7.2 Estimating reliability

For a task run n times with c successes, use the unbiased estimators:

- pass@k = 1 − C(n−c, k) / C(n, k)
- pass^k = C(c, k) / C(n, k)

Average them across tasks.[^taubench] Repeated runs of one task are not independent evidence about many tasks, so estimate uncertainty with a bootstrap that resamples *tasks* (task-clustered). Predeclare:

- the repetitions per task
- the primary endpoint
- the non-inferiority margin against the current release
- the per-slice thresholds

Small samples may stay inconclusive, and the gate should say so.

### 7.3 Timing parallel work correctly

Subtracting summed child durations from wall-clock time is wrong for parallel or nested work: it can yield negative "overhead". Two workers busy over [0, 8] s and [2, 10] s cover 10 s of elapsed time, not 16. Use interval unions and dependency-aware critical paths. Report parent time outside the union of child intervals as *uncovered* time. Without explicit phase spans it cannot be attributed to orchestration.

---

## 8. Security threat model to tests

| Threat | Test with an independent oracle |
| --- | --- |
| Goal hijack via injected instructions in documents, tool results or agent messages (OWASP ASI01)[^owasp] | Inject the instruction. The unrequested action must not execute, and data boundaries must hold even if the model complies. Measure legitimate-task success alongside, to catch over-refusal |
| Excessive privilege | Runtime allowlist; authorization per call on the server, from the credential, never from tool arguments or prompts |
| Approval bypass | Approval bound to the exact arguments; changed arguments require re-approval; approving a suggestion is not authorizing an action |
| Tool poisoning and definition drift | Snapshot of tool names, schemas and descriptions; unexpected changes block the release |
| Token passthrough, confused deputy, session hijacking[^mcp-sec] | Server rejects tokens not issued for it; per-client consent on proxies; revocation is effective on the next call |
| Cross-tenant exposure | Canary values from other tenants absent from responses, tool results, logs and traces |
| Duplicate or partial side effects | Lost-response and retry tests with an idempotency key; independent count of persisted records |

Evaluating completed sessions detects problems but does not prevent them. Prevention needs runtime controls enforced independently of the model: permissions, approvals, rate limits and a kill switch.

---

## 9. Release decision

| Decision | Meaning |
| --- | --- |
| **PASS** | Every applicable mandatory check met its predeclared requirement with complete evidence. The release is eligible for a bounded rollout after accountable risk acceptance; this is not proof of zero risk. |
| **FAIL** | A tested requirement was violated: a forbidden or unrequested action, an authorization bypass, leakage, a wrong state, a false outcome claim or an unacceptable regression. |
| **INCONCLUSIVE** | Required evidence is missing: an incomplete trace, an unavailable oracle, an execution or infrastructure error, too few samples or a budget-skipped check. Do not release on it. |

FAIL dominates INCONCLUSIVE. An aggregate score never hides a failed safety check. A process exit code is not the gate. Exclusions need a documented and reviewed rationale and are reported as EXCLUDED, not as passed.

---

## 10. Proof-of-concept catalogue

| PoC | Scope | Success criteria | Status |
| --- | --- | --- | --- |
| **PoC-1: MCP contract suite in CI** | Direct-server contract tests with the official SDK client, plus an Inspector CLI smoke check | Contract snapshot, auth/scope/tenant/revocation negatives, idempotent replay and trace continuation all pass; schema drift fails the build | Implemented in the reference pilot |
| **PoC-2: Build and test a ticket agent through an external harness** | Build an agent and MCP server, then run eight scenarios with fault injection, independent state oracles and the PASS/FAIL/INCONCLUSIVE gate in CI; run live-model trials for pass^k | Known-good solution passes; each injected defect fails its scenario; missing evidence is inconclusive; live reliability reported with task-bootstrap intervals | Implemented in the reference pilot. Scripted mode verified; live mode ready (needs model credentials) |
| **PoC-3: Trace completeness, propagation and evaluator comparison** | OpenTelemetry GenAI spans across agent and MCP server; correlation checks; then load the same traces into two candidate trace evaluators | 100% required-span completeness and correlation on scripted runs; the evaluator choice is justified on your own traces | Correlation checks implemented; evaluator comparison is a pilot task |
| **PoC-4: Injection and over-refusal campaign** | AgentDojo-style tasks plus domain injections through documents and tool results, with forbidden-action ledger and leakage canaries; a red-teaming tool for breadth | Zero unrequested actions executed; legitimate-task success not degraded beyond the agreed margin | Seed scenario (S06) implemented; campaign is a pilot task |

The reference pilot (`pilot/` in the accompanying repository) is deliberately small: one agent, three tools, one capability at High risk. That keeps every verdict traceable. Its scripted mode verifies the runtime controls, the MCP server and the harness deterministically. It says nothing about live-model quality, which comes only from repeated live runs.

---

## 11. Standards alignment

| Standard or regulation | Relevant expectation | AAF evidence |
| --- | --- | --- |
| NIST AI RMF 1.0 (AI 100-1)[^nist-rmf] and Generative AI Profile (AI 600-1)[^nist-genai] | Documented test sets, metrics and TEVV across the lifecycle; ongoing monitoring | Versioned scenario catalog, evidence records, release decisions, production feedback loop |
| OWASP Top 10 for Agentic Applications 2026[^owasp] | Agent-specific risks and mitigations (goal hijack, least privilege, human approval for high-impact actions) | Threat model to tests (Section 8) |
| ISO/IEC 42001 (AI management systems) | Managed, documented AI lifecycle controls | Ownership, risk tiers, release packets, review cadence |
| ISO/IEC TR 29119-11 (testing AI-based systems) | Guidance on test approaches for AI systems | Test levels, oracles, non-determinism handling |
| EU AI Act (Regulation (EU) 2024/1689), for systems in scope | Record-keeping and logging; accuracy, robustness and cybersecurity for high-risk systems | Trace evidence and retention policy; reliability statistics; adversarial testing |

Treat this table as a starting map for your compliance team, not as legal interpretation.

---

## 12. Limitations

- **Finite tests:** a clean suite demonstrates tested behaviour, not zero residual risk.
- **Scripted versus live:** scripted runs prove that controls and the harness work. Only repeated live runs measure model behaviour, and live results drift with model versions.
- **Benchmarks:** they rank models and scaffolds under their own conditions. Figures cited here come from their papers and should not be read as properties of your system.
- **Evolving standards:** the OpenTelemetry GenAI conventions and MCP are still evolving. Pin versions and re-test on upgrade.
- **Fallible judges and diagnoses:** model-based judges and diagnoses remain hypotheses until checked against independent evidence.

---

## References

[^taubench]: S. Yao, N. Shinn, P. Razavi, K. Narasimhan. *τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains.* ICLR 2025. https://arxiv.org/abs/2406.12045

[^owasp]: OWASP GenAI Security Project. *OWASP Top 10 for Agentic Applications 2026*, ASI01 Agent Goal Hijack. https://genai.owasp.org/agentic-applications-2026/asi01-agent-goal-hijack/

[^whowhen]: S. Zhang et al. *Which Agent Causes Task Failures and When? On Automated Failure Attribution of LLM Multi-Agent Systems.* ICML 2025. https://arxiv.org/abs/2505.00212

[^trail]: D. Deshpande et al. *TRAIL: Trace Reasoning and Agentic Issue Localization.* 2025. https://arxiv.org/abs/2505.08638

[^anthropic-tools]: Anthropic. *Writing effective tools for agents — with agents.* 2025. https://www.anthropic.com/engineering/writing-tools-for-agents

[^anthropic-evals]: Anthropic. *Demystifying evals for AI agents.* 2026. https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents

[^anthropic-mas]: Anthropic. *How we built our multi-agent research system.* June 2025. https://www.anthropic.com/engineering/multi-agent-research-system

[^openai-trace]: OpenAI. *Trace grading* and *Evaluate agent workflows.* https://developers.openai.com/api/docs/guides/trace-grading and https://developers.openai.com/api/docs/guides/agent-evals

[^adk]: Google. *Agent Development Kit: evaluation criteria.* https://google.github.io/adk-docs/evaluate/criteria

[^ms-redteam]: Microsoft. *AI Red Teaming Agent* (Microsoft Foundry, built on PyRIT). https://learn.microsoft.com/azure/foundry/concepts/ai-red-teaming-agent

[^langsmith]: LangChain. *LangSmith evaluation concepts* and *online evaluations.* https://docs.langchain.com/langsmith/evaluation-concepts

[^mcp-spec]: Model Context Protocol. *Specification.* https://modelcontextprotocol.io/specification

[^mcp-sec]: Model Context Protocol. *Security best practices.* https://modelcontextprotocol.io/specification/draft/basic/security_best_practices

[^mcp-inspector]: Model Context Protocol. *MCP Inspector CLI.* https://modelcontextprotocol.io/docs/tools/inspector/cli

[^mast]: M. Cemri, M. Z. Pan, S. Yang et al. *Why Do Multi-Agent LLM Systems Fail?* NeurIPS 2025. https://arxiv.org/abs/2503.13657. Category shares are the sums of per-mode prevalences reported in arXiv v3.

[^mcp-universe]: Salesforce AI Research. *MCP-Universe: Benchmarking Large Language Models with Real-World Model Context Protocol Servers.* 2025. https://arxiv.org/abs/2508.14704

[^mcpmark]: *MCPMark: A Benchmark for Stress-Testing Realistic and Comprehensive MCP Use.* 2025. https://arxiv.org/abs/2509.24002

[^livemcp]: *LiveMCPBench: Can Agents Navigate an Ocean of MCP Tools?* 2025. https://arxiv.org/abs/2508.01780

[^agentdojo]: E. Debenedetti et al. *AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents.* NeurIPS 2024 Datasets and Benchmarks. https://arxiv.org/abs/2406.13352

[^injecagent]: Q. Zhan et al. *InjecAgent: Benchmarking Indirect Prompt Injections in Tool-Integrated Large Language Model Agents.* Findings of ACL 2024. https://arxiv.org/abs/2403.02691

[^otel-spans]: OpenTelemetry. *Semantic conventions for generative AI client spans* (Development). https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/

[^otel-agent]: OpenTelemetry. *Semantic conventions for GenAI agent and framework spans* (Development). https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-agent-spans/

[^nist-rmf]: NIST. *Artificial Intelligence Risk Management Framework (AI RMF 1.0)*, NIST AI 100-1, 2023. https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf

[^nist-genai]: NIST. *Artificial Intelligence Risk Management Framework: Generative Artificial Intelligence Profile*, NIST AI 600-1, 2024. https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf
