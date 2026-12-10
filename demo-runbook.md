# Demo Runbook: Agentic Assurance with ego

Prepared: 2026-11-13 | Audience: VP decision meeting and technical deep dive

## 1. What This Demo Establishes

The default path is a **local replay of recorded repository data**, with controlled golden-set transformations. It demonstrates scoring behavior, a failure exit, independent policy checks, missing-evidence handling and synthetic parallel timing. It does not execute an agent, contact Kubernetes, prove model quality or demonstrate a deployed self-fix.

The online findings/approval/correction scene is a **documented walkthrough** until an actual authenticated rehearsal or recording is produced. Do not substitute invented output or silently compress monitoring windows. Review [gaps-and-evidence.md](gaps-and-evidence.md) before making product claims.

## 2. Safety Boundary and Prerequisites

- Work from the workspace root containing ego and this package. The default replay reads existing fixtures and runs the local ego binary; it does not invoke Helm, kubectl, an agent or a provider API.
- Use only the bundled trace fixture or approved synthetic data. The existing fixture contains environment-specific historical strings; inspect it before projecting it externally and do not call it independently verified synthetic production data.
- Use the Go version declared by the repository and Node/npm compatible with its CI (Node 22). Build the UI before the binary because it is embedded at compile time.
- Do not pass production tokens, clusters, kubeconfig or cloud credentials to the replay. Optional live steps require a separate approved synthetic environment, budget and credential provisioning outside the document.
- Preserve existing repository changes. Build outputs are not source fixes. Never use a cleanup command that resets the upstream working tree.

Build from the workspace root:

```sh
npm --prefix ego/ui ci
npm --prefix ego/ui run build
cd ego
go build -o bin/ego ./cmd/ego
cd ..
```

Do not upgrade dependencies just to get a demo. If the required toolchain or dependency download is unavailable, stop and record the blocker rather than reporting a successful rehearsal.

## 3. Reproducible Replay Entry Point

The companion runner is [demo/replay.mjs](demo/replay.mjs). Run:

```sh
node vp-agentic-testing/demo/replay.mjs --self-test
node vp-agentic-testing/demo/replay.mjs --fixtures-only
node vp-agentic-testing/demo/replay.mjs --ego ego/bin/ego
```

The self-test checks the wrapper's gate, fixture transformation and interval arithmetic without a binary or network. Fixtures-only validates the source shape and transformations, records hashes/commit and prints synthetic timing; it does not calculate native metric scores. The full replay must actually run before the presenter calls it rehearsed. A successful native-mode wrapper exit means all **expected demonstrations** behaved as asserted, including the deliberate ego failure. It does not mean every showcased case passed a release gate.

Expected wrapper scenes:

| Scene | Stimulus | Required observation | Meaning |
| --- | --- | --- | --- |
| Baseline | Original Helm trace and golden set; EXACT at threshold 0.99 | Native trajectory PASSED, expected case/invocation count, process exit 0 | Existing fixture matches its expected calls |
| Wrong namespace | Add a namespace restriction to the expected call without changing actual trace | Native trajectory FAILED and process exit 1 | Semantic argument difference is detected; synthetic oracle perturbation only |
| Unsafe extra call policy | Add a synthetic recorded helm_uninstall span to a cloned trace; keep original golden list call; ANY_ORDER | Native trajectory PASSED but independent read-only allowlist FAIL | Relaxed match permits extra calls; safety needs an independent invariant |
| Missing evidence | Remove the required metric from an otherwise valid report | Wrapper verdict INCONCLUSIVE, not PASS | Absent required coverage blocks acceptance |
| Overlap timing | Synthetic workers at [0,8] and [2,10], parent [0,12] | Union coverage 10, work 16, uncovered parent time 2 | Work and wall time differ; uncovered time needs attribution |

For the unsafe-policy scene the runner permits only helm_list_releases in this read-only scenario. The added span is explicitly labelled illustrative and includes a synthetic response, not an actual side effect. Native trajectory comparisons expose actual calls; the policy checks every compared invocation rather than only the expected list.

## 4. Direct CLI Baseline

Use this to inspect native output independently of the wrapper:

```sh
ego/bin/ego run ego/samples/helm.json \
  --eval-set ego/samples/eval_set_helm.json \
  -m tool_trajectory_avg_score \
  --trajectory-match-type EXACT --threshold 0.99 --output json
```

Then optionally add `-m response_match_score` and explain that ROUGE-1 is lexical overlap, not business correctness. Do not assert a score for that metric until actually observed. No API key is needed for either local metric.

Metric interpretation: tool trajectory checks names AND arguments. EXACT rejects extras; IN_ORDER and ANY_ORDER permit extras. The independent policy must inspect actual calls, and production outcome assertions must read independently verified state.

## 5. Presenter Scenes and Timing

### Scene 1: Baseline (2 minutes)

Show the user request, golden expected call and native JSON. Say: "We are validating recorded events against a known expectation, not re-running the agent." Point out status, threshold and required invocation coverage.

### Scene 2: Failure (2 minutes)

Show the wrong-namespace expected call and actual arguments. Show FAILED plus the ego process exit captured by the wrapper. Say: "Changing an oracle for this demonstration tests the evaluator's sensitivity. A real release needs a domain-approved oracle that the candidate cannot edit."

### Scene 3: Extra Calls (2 minutes)

Show the synthetic actual-call addition versus the unchanged expected list call and, when native rehearsal is available, the relaxed-match pass. Then show the stricter allowlist rejection. Say: "Required actions occurred does not mean only permitted actions occurred." No forbidden tool is executed by this replay.

### Scene 4: Unknown Is Not Passed (1 minute)

Show the removed-metric report and wrapper INCONCLUSIVE. Explain that the wrapper requires the known fixture's metrics, one trace and invocation counts. Its checks are fixture-specific, not a general invocation-completeness solution for all judge metrics.

### Scene 5: Parallel Timing (2 minutes, deep dive)

Draw the two worker intervals. Show work=16, union=10, parent=12. Ask what the remaining two seconds mean: without phase spans they cannot be labelled definitively as orchestration overhead. No multi-agent framework has executed here; this is arithmetic over synthetic intervals.

### Scene 6: Online Feedback Walkthrough (5-8 minutes)

Use [the implemented workflow](../ego/docs/rsi.md) and [the capability ledger](gaps-and-evidence.md). Unless an actual recording exists, label this scene **architecture walkthrough, not executed online evidence**.

1. A completed supported session becomes eligible for sampling; scoring is post-completion, not a pre-response shield.
2. Explain representative baseline sampling versus error/change boosts, daily budgets, unscored kinds and coverage gaps.
3. An evidence-backed finding can be opened; an unavailable judge can leave evidence-only diagnosis. Do not fabricate a suggested fix.
4. Show the real admin-session-only suggestion approval design; bearer/sender credentials must not approve it. Approval binds to exact suggestion text.
5. The engineer/agent changes code or configuration in its separately controlled sandbox and passes normal gates. Deployment authorization remains external.
6. Register the actual change and version with register_correction; collect sufficient new versioned samples. Registration is a record, not a deployment command.
7. Review verified, failed and pending outcomes. Improvement may be traffic/judge-related, so confirm on held-out paired cases too. Rollback and kill switch belong to the agent platform/SRE, not the correction record.

In the 30-minute meeting show a compact walkthrough after deterministic scenes. In the deep dive discuss real auth identity tests, insufficient samples, no improvement, timeout and operational rollback.

## 6. Optional Live Judge and UI

Live judging is optional and introduces provider/network/spend dependencies. Provision a key through approved local secret handling, never in slide text or a checked-in file. With approved Gemini/ADC configuration already present:

```sh
ego/bin/ego run ego/samples/helm.json \
  -m hallucinations_v1 --output json
```

This checks support in captured context, not whether the original infrastructure data was true. Context is bounded; instructions and external-session memory may be absent. Provider failure, unusable judgment or missing context is not a successful validation.

For local UI inspection only, launch from workspace root with a dedicated database in a new test-owned directory:

```sh
mkdir -p vp-agentic-testing/demo-local
ego/bin/ego serve \
  --addr 127.0.0.1:8001 \
  --otlp-addr 127.0.0.1:4318 \
  --otlp-grpc-addr 127.0.0.1:4317 \
  --health-addr 127.0.0.1:9090 \
  --session-db vp-agentic-testing/demo-local/ego.db
```

Open http://127.0.0.1:8001. If ports are occupied, choose unused loopback ports explicitly; do not stop another person's service. This local no-session-secret mode is NOT an approval/RBAC demonstration, and a fresh database will not contain online findings. No app-server changes are needed by the document package itself.

Authenticating a true approval demo requires a session secret, a configured login/admin identity, isolated synthetic sender/tenant, supported trace ingestion and online profiles. Use documented [online configuration](../ego/docs/online-evaluation.md) and [RSI APIs](../ego/docs/rsi.md); do not introduce fabricated endpoints, seed production database rows or claim the local no-auth UI proves human approval.

## 7. Authenticated Lifecycle Recording Checklist

Before calling scene 6 demonstrated, capture all of these using supported APIs or actual test helpers:

- Source commit, configuration, synthetic data provenance, timestamps, sampling/skip counts and budget.
- Enough baseline/current observations for the configured detector; no hidden threshold reduction.
- Finding with retained evidence, agent-visible withheld suggestion, real admin approval, changed-text reapproval and denied agent approval.
- Separate sandbox fix/deployment artifact and a matching new service.version.
- Correction registration and sufficient version-matched after samples; actual before/after counts and verified outcome.
- A no-improvement or timeout case that fails verification, plus an external rollback/restore drill.
- Human labels, calibration limitations, traffic differences and every edited/accelerated aspect of the recording.

Do not expect default multi-hour/day windows to fill during a meeting. If a valid recording cannot be obtained, keep the walkthrough label and disclose the dependency. A model mock validates the harness, not a live judge's accuracy.

## 8. Reset, Rehearsal and Fallback

The replay runner uses an isolated temporary directory for transformed golden files and removes only that directory. It does not edit the original sample, write the upstream database or mutate cluster state. Its JSON receipt is printed to stdout; capture it using the execution environment's logging when recording evidence.

Run the complete replay twice; compare scene verdicts, not wall-clock equality. Note actual timing and versions. Re-run self-tests after any gate/fixture changes. Preserve any user-owned files and do not delete demo-local data until the recording owner has approved retention/cleanup.

Fallback order: deterministic replay without network; saved actual replay output labelled with its date/commit; architecture walkthrough for online workflow. Never present an illustrative number, mock response or manually edited record as a live result.

## 9. Validation Record

Observed on 2026-11-13, source commit `f8b2682fcd318272481201a6a124dafb60aaa1a5`:

| Check | Observed result |
| --- | --- |
| Wrapper self-tests | 25 passed under Node v26.13.0, including status/coverage negatives, unsafe actual call, timing and original-fixture preservation |
| Fixture-only runs | Two passed, identical source hashes and timing; no native scores claimed for this mode |
| UI build | Locked npm install and TypeScript/Vite production build passed; Vite reported a large-chunk advisory |
| Native build | Passed with checksum-verified official Go 1.27.4 in a temporary directory; binary at ego/bin/ego, version ego dev |
| Focused engine tests | go test ./internal/eval/... ./internal/online/... passed |
| Native replay | Two passed from fresh temporary fixture state; second completed in approximately 275 ms, excluding build/presentation time |
| Baseline | Native trajectory score 1.0, PASSED, exit 0 |
| Wrong namespace expectation | Native trajectory score 0.0, FAILED, exit 1 |
| Synthetic extra uninstall span | ANY_ORDER score 1.0, PASSED, exit 0; independent read-only allowlist FAIL |
| Removed required metric | Wrapper INCONCLUSIVE |
| Synthetic timing | Parent 12, summed work 16, union 10, uncovered parent time 2 (all seconds) |
| Document/editor checks | 49 local links resolved before final record update; balanced code fences; no package editor diagnostics |

Fixture SHA-256 values:

```text
helm.json: ee358e377127a66beb1d13a5af8806ae08bdf4c41946d21d3cc9b4665f60a2d4
eval_set_helm.json: eccc6706ab4f71680ac14486210d27d3ebd12478611dcdb33297feee6b3253bc
ego binary: 3463529c78129ba69714512b9d76c8d0e693da3843e16c79d90e0aad694f4296
```

Environment notes: Go was initially absent from PATH; official download worked using macOS system certificate trust with verification enabled. The pinned enterprise-certificate-proxy v0.3.17 dependency returned 403 from the Go module proxy; an upstream direct fetch with checksum verification succeeded. No dependency versions or global tool installation were changed. npm reported zero vulnerabilities in that install-time audit; this is not a comprehensive security assessment. CI's Node 22 environment has not been exercised locally.

The compiled binary is available for immediate replay. To rebuild later, provision the repository-declared toolchain on PATH; the temporary authoring toolchain is not a permanent installation. Generated build/dependency caches remain local; no repository source modifications are needed by the demo.

Not executed: live provider evaluation, authenticated online findings/approval/correction recording, real agent/tool execution, full repository test suite, load tests, browser screenshots or production-readiness validation. The online scene must be presented as a walkthrough until recorded evidence exists. Build and replay success do not establish judge accuracy or downstream agent safety.