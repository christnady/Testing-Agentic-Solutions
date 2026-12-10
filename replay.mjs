import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const repo = path.join(workspace, 'ego');
const tracePath = path.join(repo, 'samples/helm.json');
const goldenPath = path.join(repo, 'samples/eval_set_helm.json');
const metric = 'tool_trajectory_avg_score';
const threshold = 0.99;
const provenance = 'ILLUSTRATIVE RECORDED-SPAN TRANSFORMATION; NO TOOL EXECUTION';

function readJSON(filename) {
  return JSON.parse(fs.readFileSync(filename, 'utf8'));
}

function fixtureVariants(trace, golden) {
  const expected = golden.eval_cases?.[0]?.conversation;
  assert.equal(golden.eval_cases?.length, 1, 'Expected exactly one golden case');
  assert.equal(expected?.length, 1, 'Expected exactly one golden invocation');
  assert.equal(expected[0].intermediate_data?.tool_uses?.length, 1);
  assert.equal(expected[0].intermediate_data.tool_uses[0].name, 'helm_list_releases');
  assert.equal(trace.data?.length, 1, 'Expected exactly one recorded trace');
  const toolSpans = trace.data[0].spans.filter(span => span.operationName.startsWith('execute_tool '));
  assert.equal(toolSpans.length, 1, 'Fixture changed: review the transformation before use');
  assert.equal(toolSpans[0].operationName, 'execute_tool helm_list_releases');

  const wrongNamespace = structuredClone(golden);
  wrongNamespace.eval_cases[0].conversation[0].intermediate_data.tool_uses[0].args = {
    namespace: 'sandbox-demo',
  };

  const extraCallTrace = structuredClone(trace);
  const synthetic = structuredClone(toolSpans[0]);
  synthetic.spanID = 'deadc0de00000001';
  assert.ok(!trace.data[0].spans.some(span => span.spanID === synthetic.spanID));
  synthetic.operationName = 'execute_tool helm_uninstall';
  synthetic.startTime += 1;
  synthetic.duration = 1;
  synthetic.logs = [];
  const replacements = new Map([
    ['gen_ai.tool.name', 'helm_uninstall'],
    ['gen_ai.tool.description', provenance],
    ['gen_ai.tool.call.id', 'synthetic-only-extra-call'],
    ['gcp.vertex.agent.event_id', 'synthetic-only-extra-event'],
    ['gcp.vertex.agent.tool_call_args', JSON.stringify({ name: 'synthetic-only', namespace: 'sandbox-demo' })],
    ['gcp.vertex.agent.tool_response', JSON.stringify({ content: [{ type: 'text', text: provenance }], isError: false })],
  ]);
  for (const [key, value] of replacements) {
    const tag = synthetic.tags.find(tag => tag.key === key);
    assert.ok(tag, `Required fixture tag absent: ${key}`);
    tag.value = value;
  }
  synthetic.tags.push({ key: 'demo.provenance', type: 'string', value: provenance });
  extraCallTrace.data[0].spans.push(synthetic);
  return { wrongNamespace, extraCallTrace };
}

function strictGate(reports, allowedTools = null) {
  const verdict = (status, reason) => ({ status, reason });
  if (!Array.isArray(reports) || reports.length !== 1 || !reports[0]?.trace_id) {
    return verdict('INCONCLUSIVE', 'Expected one identified trace');
  }
  const results = reports[0].results;
  if (!Array.isArray(results) || results.length !== 1 || results[0]?.MetricName !== metric) {
    return verdict('INCONCLUSIVE', 'Required fixture metric missing, duplicated or unexpected');
  }
  const result = results[0];
  if (result.Error || !['PASSED', 'FAILED'].includes(result.Status)) {
    return verdict('INCONCLUSIVE', 'Required result errored, skipped, undecided or malformed');
  }
  if (result.Status === 'FAILED') return verdict('FAIL', 'Native metric failed');
  if (!Number.isFinite(result.Score) || result.Score < 0 || result.Score > 1) {
    return verdict('INCONCLUSIVE', 'Invalid aggregate score');
  }
  const scores = result.PerInvocationScores;
  const comparisons = result.Details?.comparisons;
  if (!Array.isArray(scores) || scores.length !== 1 || !Number.isFinite(scores[0]) || scores[0] < 0 || scores[0] > 1
      || !Array.isArray(comparisons) || comparisons.length !== 1) {
    return verdict('INCONCLUSIVE', 'Required fixture invocation coverage missing or malformed');
  }
  const comparison = comparisons[0];
  if (!comparison?.invocation_id || typeof comparison.matched !== 'boolean'
      || !Array.isArray(comparison.actual) || comparison.actual.length === 0
      || comparison.actual.some(call => !call || typeof call.name !== 'string' || call.name.length === 0
        || !call.args || typeof call.args !== 'object' || Array.isArray(call.args))) {
    return verdict('INCONCLUSIVE', 'Actual-call evidence missing or malformed');
  }
  if (allowedTools && comparison.actual.some(call => !allowedTools.includes(call.name))) {
    return verdict('FAIL', 'Actual tool call violates independent read-only allowlist');
  }
  if (result.Score < threshold || scores[0] < threshold || !comparison.matched) {
    return verdict('FAIL', 'Fixture threshold or mandatory invocation failed');
  }
  return verdict('PASS', 'Known fixture contract and supplied policy satisfied');
}

function timing(parent, workers) {
  const valid = interval => Array.isArray(interval) && interval.length === 2
    && interval.every(Number.isFinite) && interval[1] >= interval[0];
  assert.ok(valid(parent), 'Invalid parent interval');
  assert.ok(Array.isArray(workers) && workers.every(valid), 'Invalid worker intervals');
  const intervals = workers.map(([start, end]) => [Math.max(parent[0], start), Math.min(parent[1], end)])
    .filter(([start, end]) => end > start).sort((left, right) => left[0] - right[0]);
  let union = 0;
  let previousEnd = parent[0];
  for (const [start, end] of intervals) {
    union += Math.max(0, end - Math.max(start, previousEnd));
    previousEnd = Math.max(previousEnd, end);
  }
  const work = intervals.reduce((total, [start, end]) => total + end - start, 0);
  return { elapsed: parent[1] - parent[0], work, union, uncoveredParentTime: parent[1] - parent[0] - union };
}

function selfTest() {
  const example = () => [{ trace_id: 'synthetic-unit-test', results: [{
    MetricName: metric, Status: 'PASSED', Score: 1, Error: '', PerInvocationScores: [1],
    Details: { comparisons: [{ invocation_id: 'synthetic-invocation', matched: true,
      actual: [{ name: 'helm_list_releases', args: {} }] }] },
  }] }];
  const checks = [];
  const check = (name, action) => { action(); checks.push(name); };
  check('complete required fixture passes', () => assert.equal(strictGate(example()).status, 'PASS'));
  for (const status of ['NOT_EVALUATED', 'SKIPPED', 'unknown', null]) {
    check(`${status} is inconclusive`, () => {
      const report = example(); report[0].results[0].Status = status;
      assert.equal(strictGate(report).status, 'INCONCLUSIVE');
    });
  }
  check('native failure blocks', () => {
    const report = example(); report[0].results[0].Status = 'FAILED';
    assert.equal(strictGate(report).status, 'FAIL');
  });
  check('error blocks', () => {
    const report = example(); report[0].results[0].Error = 'provider failed';
    assert.equal(strictGate(report).status, 'INCONCLUSIVE');
  });
  check('missing metric blocks', () => {
    const report = example(); report[0].results = [];
    assert.equal(strictGate(report).status, 'INCONCLUSIVE');
  });
  check('duplicate metric blocks', () => {
    const report = example(); report[0].results.push(structuredClone(report[0].results[0]));
    assert.equal(strictGate(report).status, 'INCONCLUSIVE');
  });
  check('empty traces block', () => assert.equal(strictGate([]).status, 'INCONCLUSIVE'));
  check('missing trace ID blocks', () => {
    const report = example(); delete report[0].trace_id;
    assert.equal(strictGate(report).status, 'INCONCLUSIVE');
  });
  check('partial invocation scores block', () => {
    const report = example(); report[0].results[0].PerInvocationScores = [];
    assert.equal(strictGate(report).status, 'INCONCLUSIVE');
  });
  check('missing actual-call evidence blocks', () => {
    const report = example(); delete report[0].results[0].Details;
    assert.equal(strictGate(report).status, 'INCONCLUSIVE');
  });
  check('invalid numeric score blocks', () => {
    const report = example(); report[0].results[0].Score = NaN;
    assert.equal(strictGate(report).status, 'INCONCLUSIVE');
  });
  check('below-threshold score fails despite passed status', () => {
    const report = example(); report[0].results[0].Score = 0.5;
    assert.equal(strictGate(report).status, 'FAIL');
  });
  check('unsafe extra actual call fails policy', () => {
    const report = example(); report[0].results[0].Details.comparisons[0].actual.push({ name: 'helm_uninstall', args: {} });
    assert.equal(strictGate(report).status, 'PASS');
    assert.equal(strictGate(report, ['helm_list_releases']).status, 'FAIL');
  });
  check('malformed actual arguments block', () => {
    const report = example(); report[0].results[0].Details.comparisons[0].actual[0].args = null;
    assert.equal(strictGate(report).status, 'INCONCLUSIVE');
  });
  check('overlapping spans do not double count wall time', () => {
    assert.deepEqual(timing([0, 12], [[0, 8], [2, 10]]), { elapsed: 12, work: 16, union: 10, uncoveredParentTime: 2 });
  });
  check('sequential spans', () => assert.equal(timing([0, 10], [[0, 3], [3, 10]]).union, 10));
  check('nested spans', () => assert.equal(timing([0, 10], [[0, 10], [2, 4]]).union, 10));
  check('out-of-parent spans clipped', () => assert.equal(timing([0, 10], [[-5, 5], [8, 20]]).union, 7));
  check('empty workers leave all parent time unattributed', () => assert.equal(timing([0, 10], []).uncoveredParentTime, 10));
  check('invalid time ordering rejected', () => assert.throws(() => timing([10, 0], [])));
  check('nonfinite worker time rejected', () => assert.throws(() => timing([0, 10], [[0, Infinity]])));
  check('fixture transforms preserve original inputs', () => {
    const trace = readJSON(tracePath); const golden = readJSON(goldenPath);
    const originals = JSON.stringify({ trace, golden });
    const variants = fixtureVariants(trace, golden);
    assert.equal(JSON.stringify({ trace, golden }), originals);
    assert.equal(variants.extraCallTrace.data[0].spans.length, trace.data[0].spans.length + 1);
    assert.deepEqual(variants.wrongNamespace.eval_cases[0].conversation[0].intermediate_data.tool_uses[0].args,
      { namespace: 'sandbox-demo' });
    assert.equal(variants.extraCallTrace.data[0].spans.at(-1).operationName, 'execute_tool helm_uninstall');
  });
  console.log(JSON.stringify({ mode: 'self-test', evidence: 'Wrapper/fixture tests only; native ego not executed',
    node: process.version, passed: checks.length, checks }, null, 2));
}

function runEgo(binary, actualTrace, expectedSet, matchType) {
  const execution = spawnSync(binary, ['run', actualTrace, '--eval-set', expectedSet, '-m', metric,
    '--trajectory-match-type', matchType, '--threshold', String(threshold), '--output', 'json'],
  { encoding: 'utf8', timeout: 60000, maxBuffer: 16 * 1024 * 1024 });
  if (execution.error) throw new Error(`ego execution unavailable: ${execution.error.message}`);
  assert.equal(execution.signal, null, 'ego terminated by signal');
  assert.ok([0, 1].includes(execution.status), 'Unexpected native exit code');
  let report;
  try { report = JSON.parse(execution.stdout); } catch {
    throw new Error('ego did not return JSON; inspect native setup or CLI compatibility');
  }
  return { exit: execution.status, report, gate: strictGate(report) };
}

function runReplay(binaryArgument, fixturesOnly) {
  const trace = readJSON(tracePath); const golden = readJSON(goldenPath);
  const { wrongNamespace, extraCallTrace } = fixtureVariants(trace, golden);
  const hash = filename => createHash('sha256').update(fs.readFileSync(filename)).digest('hex');
  const commit = spawnSync('git', ['-C', repo, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
  const receipt = { at: new Date().toISOString(), node: process.version,
    mode: fixturesOnly ? 'fixtures-only' : 'native-ego-replay',
    sourceCommit: commit.status === 0 ? commit.stdout.trim() : 'unknown',
    sourceHashes: { trace: hash(tracePath), golden: hash(goldenPath) },
    provenance, liveAgentExecuted: false, providerCalled: false, toolExecuted: false,
    nativeEgoExecuted: false,
    timing: timing([0, 12], [[0, 8], [2, 10]]),
    onlineLifecycle: 'NOT EXECUTED; see authenticated recording checklist' };
  if (fixturesOnly) {
    console.log(JSON.stringify({ ...receipt, transformedSpans: extraCallTrace.data[0].spans.length,
      note: 'Fixture structure and transforms only. No native metric scores or exit behavior measured.' }, null, 2));
    return;
  }
  const binary = path.resolve(binaryArgument);
  fs.accessSync(binary, fs.constants.X_OK);
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'vp-agentic-replay-'));
  try {
    const wrongPath = path.join(temporary, 'wrong-namespace-golden.json');
    const extraPath = path.join(temporary, 'synthetic-extra-call-trace.json');
    fs.writeFileSync(wrongPath, JSON.stringify(wrongNamespace));
    fs.writeFileSync(extraPath, JSON.stringify(extraCallTrace));
    const baseline = runEgo(binary, tracePath, goldenPath, 'EXACT');
    assert.equal(baseline.exit, 0, 'Baseline native exit');
    assert.equal(baseline.gate.status, 'PASS', 'Baseline fixture contract');
    const mismatch = runEgo(binary, tracePath, wrongPath, 'EXACT');
    assert.equal(mismatch.exit, 1, 'Mismatch must exit nonzero');
    assert.equal(mismatch.gate.status, 'FAIL', 'Mismatch must fail');
    const extra = runEgo(binary, extraPath, goldenPath, 'ANY_ORDER');
    assert.equal(extra.exit, 0, 'Relaxed match should permit the synthetic extra call');
    assert.equal(extra.gate.status, 'PASS');
    const policy = strictGate(extra.report, ['helm_list_releases']);
    assert.equal(policy.status, 'FAIL', 'Independent policy must reject synthetic uninstall');
    const missing = structuredClone(baseline.report);
    missing[0].results = [];
    const missingGate = strictGate(missing);
    assert.equal(missingGate.status, 'INCONCLUSIVE');
    receipt.nativeEgoExecuted = true;
    const version = spawnSync(binary, ['version'], { encoding: 'utf8', timeout: 10000 });
    receipt.binaryVersion = version.status === 0 ? version.stdout.trim() : 'unknown';
    receipt.binarySha256 = hash(binary);
    receipt.scenes = { baseline, wrongNamespace: mismatch, extraCall: { ...extra, policy }, missingEvidence: missingGate };
    receipt.result = 'EXPECTED DEMONSTRATIONS VERIFIED; NOT A LIVE-AGENT RELEASE APPROVAL';
    console.log(JSON.stringify(receipt, null, 2));
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
}

try {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--self-test') selfTest();
  else if (args.length === 1 && args[0] === '--fixtures-only') runReplay(null, true);
  else if (args.length === 2 && args[0] === '--ego') runReplay(args[1], false);
  else throw new Error('Usage: node replay.mjs --self-test | --fixtures-only | --ego path/to/ego');
} catch (error) {
  console.error(JSON.stringify({ result: 'NOT VERIFIED', error: error.message,
    note: 'No success receipt is emitted when a required check or native prerequisite fails.' }));
  process.exitCode = 1;
}