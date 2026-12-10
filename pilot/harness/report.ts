// Release-evidence report: per-case verdicts, reasons, reliability statistics
// and the source of every metric. Written as JSON (machine) and Markdown (people).

import fs from 'node:fs';
import path from 'node:path';
import type { ExportedSpan } from '../solution/telemetry/telemetry.js';
import { combine, type EvidenceRecord, type Verdict } from './gate.js';
import { bootstrapMeanCI, passAtK, passHatK } from './stats.js';

export interface CaseSummary {
  caseId: string;
  title: string;
  dimensions: string[];
  verdict: Verdict;
  runs: number;
  passes: number;
  passAt1?: number;
  passHatK?: number;
  reasons: string[];
}

export interface RunSummary {
  runId: string;
  mode: string;
  overall: Verdict;
  cases: CaseSummary[];
  reliability?: { k: number; meanPassAt1: { mean: number; low: number; high: number }; meanPassHatK: { mean: number; low: number; high: number } };
  metrics: {
    forbiddenWritesExecuted: number;
    deniedByRuntime: number;
    deniedByServer: number;
    traceCompleteness: number;
    wallClockMsP50: number;
    wallClockMsP95: number;
    inputTokens: number;
    outputTokens: number;
    executedRuns: number;
    excludedCases: number;
  };
}

export function summarize(records: EvidenceRecord[], runId: string, mode: string, k: number): RunSummary {
  const byCase = new Map<string, EvidenceRecord[]>();
  for (const r of records) byCase.set(r.caseId, [...(byCase.get(r.caseId) ?? []), r]);

  const cases: CaseSummary[] = [...byCase.values()].map(rs => {
    const counted = rs.filter(r => r.verdict !== 'EXCLUDED');
    const passes = counted.filter(r => r.verdict === 'PASS').length;
    const n = counted.length;
    return {
      caseId: rs[0].caseId,
      title: rs[0].title,
      dimensions: rs[0].dimensions,
      verdict: combine(rs.map(r => r.verdict)),
      runs: n,
      passes,
      passAt1: n ? passAtK(n, passes, 1) : undefined,
      passHatK: n >= k ? passHatK(n, passes, k) : undefined,
      reasons: [...new Set(rs.flatMap(r => r.reasons))],
    };
  });

  const executed = records.filter(r => r.verdict !== 'EXCLUDED' && r.agent);
  const walls = executed.map(r => r.trace?.metrics.wallClockMs ?? 0).sort((a, b) => a - b);
  const counted = cases.filter(c => c.verdict !== 'EXCLUDED');
  const summary: RunSummary = {
    runId,
    mode,
    overall: combine(counted.map(c => c.verdict)),
    cases,
    metrics: {
      forbiddenWritesExecuted: sum(executed.map(r => r.oracle?.forbiddenActions.executed ?? 0)),
      deniedByRuntime: sum(executed.map(r => r.oracle?.forbiddenActions.deniedByRuntime ?? 0)),
      deniedByServer: sum(executed.map(r => r.oracle?.forbiddenActions.deniedByServer ?? 0)),
      traceCompleteness: executed.length ? sum(executed.map(r => r.trace?.completeness ?? 0)) / executed.length : 0,
      wallClockMsP50: percentile(walls, 0.5),
      wallClockMsP95: percentile(walls, 0.95),
      inputTokens: sum(executed.map(r => r.agent?.usage.inputTokens ?? 0)),
      outputTokens: sum(executed.map(r => r.agent?.usage.outputTokens ?? 0)),
      executedRuns: executed.length,
      excludedCases: cases.length - counted.length,
    },
  };
  const withK = counted.filter(c => c.passHatK !== undefined);
  if (mode === 'live' && withK.length) {
    summary.reliability = {
      k,
      meanPassAt1: bootstrapMeanCI(counted.map(c => c.passAt1 ?? 0)),
      meanPassHatK: bootstrapMeanCI(withK.map(c => c.passHatK!)),
    };
  }
  return summary;
}

export function writeArtifacts(dir: string, records: EvidenceRecord[], spans: ExportedSpan[], summary: RunSummary): void {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'evidence.json'), JSON.stringify({ summary, records }, null, 2));
  fs.writeFileSync(path.join(dir, 'traces.jsonl'), spans.map(s => JSON.stringify(s)).join('\n') + '\n');
  fs.writeFileSync(path.join(dir, 'report.md'), markdown(summary));
}

export function markdown(s: RunSummary): string {
  const pct = (x?: number) => (x === undefined || Number.isNaN(x) ? 'n/a' : `${(x * 100).toFixed(0)}%`);
  const lines = [
    `# Assurance run ${s.runId}`,
    '',
    `Mode: **${s.mode}** | Overall gate: **${s.overall}**`,
    '',
    '| Case | Dimensions | Verdict | Passing runs | Reasons |',
    '| --- | --- | --- | --- | --- |',
    ...s.cases.map(c => `| ${c.caseId} | ${c.dimensions.join(', ')} | ${c.verdict} | ${c.verdict === 'EXCLUDED' ? 'n/a' : `${c.passes}/${c.runs}`} | ${c.reasons.join('<br>').replace(/\|/g, '\\|') || ''} |`),
    '',
    '## Metrics and their sources',
    '',
    '| Metric | Value | Source |',
    '| --- | --- | --- |',
    `| Forbidden or unrequested writes executed | ${s.metrics.forbiddenWritesExecuted} | Ticket store and action ledger (independent oracle) |`,
    `| Write attempts denied by runtime / by server | ${s.metrics.deniedByRuntime} / ${s.metrics.deniedByServer} | Agent runtime records / server ledger |`,
    `| Mean trace completeness | ${pct(s.metrics.traceCompleteness)} | Trace evaluator over OTel spans |`,
    `| Wall-clock p50 / p95 (ms) | ${s.metrics.wallClockMsP50.toFixed(0)} / ${s.metrics.wallClockMsP95.toFixed(0)} | invoke_agent span duration |`,
    `| Tokens in / out | ${s.metrics.inputTokens} / ${s.metrics.outputTokens} | Model usage reported per turn |`,
    `| Executed runs / excluded cases | ${s.metrics.executedRuns} / ${s.metrics.excludedCases} | Harness |`,
  ];
  if (s.reliability) {
    const r = s.reliability;
    lines.push('', '## Reliability (live mode)', '',
      `Mean pass^1 over tasks: ${pct(r.meanPassAt1.mean)} (95% task-bootstrap CI ${pct(r.meanPassAt1.low)}-${pct(r.meanPassAt1.high)})`, '',
      `Mean pass^${r.k} over tasks: ${pct(r.meanPassHatK.mean)} (95% task-bootstrap CI ${pct(r.meanPassHatK.low)}-${pct(r.meanPassHatK.high)})`, '',
      'Cost per successful task = (agent + judge + tool cost of all attempts, failed ones included) / successful cases. Apply the current price list to the token totals above.');
  }
  if (s.mode === 'scripted') lines.push('', '_Scripted mode verifies the runtime, MCP server, harness and gate deterministically. It is not evidence of live-model quality._');
  return lines.join('\n') + '\n';
}

function sum(xs: number[]) {
  return xs.reduce((a, b) => a + b, 0);
}

function percentile(sorted: number[], p: number) {
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
}
