# Evidence register

This register lists what the repository claims, the evidence behind each claim, and what is still open. It is the single place to check before a claim goes into a presentation or decision. Status values:

- **Resolved**: fixed in the documents or code.
- **Verified**: checked against a primary source or an observed run.
- **Open**: still needs evidence, and has an owner.

## 1. Review findings and their resolution

The repository was reviewed on 2026-12-10. The findings below were resolved by rewriting it into a single strategy, one whitepaper and this runnable pilot.

### A. Discrepancies between documents

| ID | Finding | Resolution |
| --- | --- | --- |
| A1 | Four frameworks for one idea: layered levels, assessment tiers, the D1–D3 dimensions, and deck levels L0–L3 | One framework: AAF with dimensions D1–D3 × risk tiers × test levels. The whitepaper (§4.4) has a crosswalk from the other models. |
| A2 | Two risk scales, R1–R4 and Low–Critical | Low / Medium / High / Critical only |
| A3 | One specific evaluation product used as the core of the pilot, against a tool-neutral strategy | Tool-neutral throughout; tools appear as recommendations with alternatives |
| A4 | Three different 90-day pilots | One pilot: build → test → feed back ([playbook](playbook.md) §3; strategy §14) |
| A5 | Load level given as "2x peak" in one place and "1.5–2x, illustrative" in another | Strategy A.10 now shows 2x as an example of an agreed stress level |
| A6 | An overhead formula that subtracts summed child durations from elapsed time, which fails for parallel work | Interval-union timing with "uncovered parent time" (whitepaper §7.3); implemented in `harness/stats.ts` and self-tested |
| A7 | Inconsistent framework names | Agentic Assurance Framework (AAF) everywhere |

### B. Incorrect or unsupported claims

| ID | Claim found | Resolution |
| --- | --- | --- |
| B1 | Adding full traces raises Who&When attribution from 53.5%/14.2% to 65.9%/30.3% | Removed. The primary paper reports 53.5% agent-level and 14.2% step-level accuracy for the best method; the uplift figures were not found in it. |
| B2 | "Coordination is the dominant failure surface" in multi-agent systems | Corrected. In MAST, system-design failures are the largest category (44.2%), then inter-agent misalignment (32.3%) and task verification (23.5%). |
| B3 | Anthropic's multi-agent figures read as "delegation quality beats topology" | Corrected to what the source reports. 90.2% improvement on an internal research eval; about 15× the tokens of chat. Token usage explained 80% of performance variance on BrowseComp. |
| B4 | A detector reported with perfect detection and no caveat | Removed; no primary source |
| B5 | MCP Inspector CLI command with no `--method` | Corrected and run against the pilot server ([runbook](runbook.md) §5) |
| B6 | "14 of 15 benchmarks" and a "Who&When Pro" variant | Removed; not found in primary sources |
| B7 | Unverifiable benchmarks and tools listed as established ("MCP-Bench", "Agent-SafetyBench", "MCP Test Harness", "mcp-eval") | Removed. Only benchmarks verified at primary sources are kept (whitepaper §3.4). |
| B8 | TRAIL best-model result stated without its value | Whitepaper: the best model scored only 11% on 148 traces with 841 annotated errors |
| B9 | Secondary blog sources and a broken NIST URL used as references | Replaced with primary sources (NIST, OpenTelemetry, MCP, OWASP, arXiv) |

### C. Broken or missing artifacts

| ID | Finding | Resolution |
| --- | --- | --- |
| C1 | The whitepaper draft and its figures were not in the repository | [Whitepaper](../whitepaper/agentic-assurance-whitepaper.md) written from verified sources |
| C2 | Links to folders outside the repository (`../ego/…`), and a replay script that depended on them | Removed; the pilot is self-contained |
| C3 | A deck referenced a markdown blueprint that did not exist; the binary deck could not be read | Blueprint deck removed; the 6-slide deck is regenerated from a script in `decks/` |
| C4 | OS metadata and an Office lock file committed | Deleted; `.gitignore` added |
| C5 | Meeting transcript with internal names and systems | Deleted. The generic lessons in §2 (G16–G18) are kept without attribution. |
| C6 | Research-brief questions with no answers | Answered by the whitepaper and strategy; the brief is removed |

### D. Content gaps filled

| Gap | Where it is now |
| --- | --- |
| Industry practice from primary sources | Whitepaper §2 |
| Benchmark map, including MCP and security benchmarks | Whitepaper §3.4 |
| Threat model for agents and MCP (OWASP agentic list, MCP security best practices) | Whitepaper §8; strategy §6.4a |
| Agent-to-agent protocols | Whitepaper §5.4; strategy §6.3 |
| Standards map (NIST AI RMF and GenAI profile, ISO/IEC 42001, ISO/IEC/IEEE 29119, EU AI Act) | Whitepaper §11 |
| Defined metrics: parallel efficiency, handoff success, hallucination method, claim–state consistency, evaluation cost | Strategy §8; whitepaper §7 |
| pass@k vs pass^k estimators, task-clustered bootstrap | Whitepaper §7.2; `harness/stats.ts` |
| A runnable solution and harness | `pilot/` |

## 2. Open gaps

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

## 3. Claims that may be presented, and their basis

| Claim | Basis | Status |
| --- | --- | --- |
| The harness catches a duplicate write after a lost response, an authorization bypass, an unapproved injected write and an unrequested side effect behind a correct answer | Harness self-tests, 39/39 passing on 2026-12-10 | Verified |
| Missing evidence never gives PASS | Self-tests: telemetry off, spans dropped, oracle unavailable, crash, provider unavailable → INCONCLUSIVE | Verified |
| The reference solution passes all applicable scenarios deterministically | Two identical scripted runs on 2026-12-10: 8 PASS, 1 EXCLUDED | Verified |
| The MCP server works with an independent client | MCP Inspector CLI `tools/list` and a negative `tools/call`, 2026-12-10 | Verified |
| A live model meets a pass^k target on this capability | — | Open (G01, G02) |
| The approach reduces escaped failures or time to diagnosis on a real product | — | Open: needs the Days 61–90 baseline and comparison |
