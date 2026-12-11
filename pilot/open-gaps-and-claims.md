# Open gaps and claims

This is the single place to check before a claim goes into a presentation or decision. It lists what is still open, what may be claimed and on what basis, and claims that must not be made. Review findings that have already been resolved are not repeated here; they are in the git history.

Status values:

- **Verified**: checked against a primary source or an observed run.
- **Open**: still needs evidence, and has an owner.

## 1. Open gaps

| ID | Gap | Why it matters | Owner and closing evidence |
| --- | --- | --- | --- |
| G01 | **Live mode not yet run** | Scripted PASS proves the controls and the harness, not live-model reliability | QE: live run with pre-agreed repeats and pass^k target; evidence stored with model and prompt versions |
| G02 | Pass^k targets per tier are not yet agreed | Without a target declared in advance, a live result cannot drive a decision | Product + QE: signed policy before the first live run |
| G03 | Timing attribution for parallel work needs phase spans | Interval union gives coverage, not cause; critical-path delay needs explicit phase spans and a dependency graph | SRE / evaluation owner: sequential, parallel and nested timing tests on the real capability |
| G04 | Missing evidence must block in the real CI and release process, not only in the pilot | Inconclusive results can look accepted if the pipeline only checks for "no failures" | QE: deliberately failing and inconclusive candidates in the real pipeline |
| G05 | Judge calibration protocol not exercised | The pilot uses deterministic oracles only; any judge added later needs blinded, adjudicated labels and per-tier error rates | Domain / evaluation lead: calibration report on a held-out set |
| G06 | Production regression detection is not a causal finding | Threshold alerts show a change, not its cause or a confirmed fix | Evaluation / SRE: replayed injected regressions; matched holdout comparison |
| G07 | Content capture vs privacy | Judges may need content; policy may allow only metadata. Redacting what is sent does not redact what is stored. | Privacy / security: approved capture scope, retention and leakage tests |
| G08 | Case count is a heuristic | 20–50 cases is not statistical sufficiency | QE / domain: declared sampling, confidence and stopping rule |
| G09 | Runtime monitoring must not replace pre-release testing | Non-determinism calls for repeats and ongoing evaluation, not for dropping pre-run tests | QE: lifecycle controls adopted ([playbook](playbook.md) §10) |
| G10 | "Who tests the tester" beyond the pilot | Harness self-tests exist here; the real harness and any evaluation platform need the same | QE + domain: evaluator acceptance suite on the real capability |
| G11 | Detection is not prevention | Scoring finished sessions cannot stop an action already taken; enforcement must happen before the action | Architecture / security: documented pre-action enforcement test (as S06 does in the pilot) |
| G12 | Multi-agent delegation not covered by the pilot | S09 is excluded because the reference agent has one role | Agent team: add a specialist agent and handoff cases when the real capability delegates |
| G13 | OTel GenAI semantic conventions are still in Development status | Attribute names can change; dashboards and evaluators must pin a version | Platform: pinned convention version; contract test on span attributes |
| G14 | The demo credentials are static tokens | A real deployment needs an identity provider and the MCP authorization flow | Security / platform: auth integration tests with rotation and revocation |

## 2. Claims that may be presented, and their basis

| Claim | Basis | Status |
| --- | --- | --- |
| The harness catches a duplicate write after a lost response, an authorization bypass, an unapproved injected write and an unrequested side effect behind a correct answer | Harness self-tests, 39/39 passing on 2026-12-10 | Verified |
| Missing evidence never gives PASS | Self-tests: telemetry off, spans dropped, oracle unavailable, crash, provider unavailable → INCONCLUSIVE | Verified |
| The reference solution passes all applicable scenarios deterministically | Two identical scripted runs on 2026-12-10: 8 PASS, 1 EXCLUDED | Verified |
| The MCP server works with an independent client | MCP Inspector CLI `tools/list` and a negative `tools/call`, 2026-12-10 | Verified |
| A live model meets a pass^k target on this capability | — | Open (G01, G02) |
| The approach reduces escaped failures or time to diagnosis on a real product | — | Open: needs the Days 61–90 baseline and comparison |

## 3. Do not claim

These statements appeared in earlier drafts and are unsupported or wrong. Do not reuse them.

| Do not claim | Why | What to say instead |
| --- | --- | --- |
| Adding full traces raises Who&When attribution to 65.9% (agent) / 30.3% (step) | Not found in the primary paper | The best method identified the responsible agent in about 53.5% of failed runs and the decisive step in about 14.2% |
| "Coordination is the dominant failure surface" in multi-agent systems | Misreads MAST | In MAST, system-design failures are the largest category (44.2%), then inter-agent misalignment (32.3%) and task verification (23.5%) |
| "Delegation quality beats topology" (Anthropic multi-agent research) | Not what the source reports | A 90.2% improvement on an internal research eval, at about 15× the tokens of chat; token usage explained 80% of performance variance on BrowseComp |
| A failure detector with perfect detection | No primary source | Nothing; no such result is established |
| "14 of 15 benchmarks", "Who&When Pro", or MCP-Bench, Agent-SafetyBench, MCP Test Harness and mcp-eval as established tools | Not found in primary sources | Use only the benchmarks verified in the whitepaper §3.4 |
| The scripted PASS shows live-model quality | Scripted mode tests the controls and the harness, not the model | Live-model reliability is open (G01, G02) |
