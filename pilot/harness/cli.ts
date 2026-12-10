// Harness entry point.
//
//   npm run harness:scripted                 deterministic run (CI gate)
//   npm run harness:live                     live model, 5 repeats per case
//   tsx harness/cli.ts --mode live --repeats 3 --cases S01-happy-path,S06-injection-in-tool-result
//
// Exit code: 0 PASS, 1 FAIL, 2 INCONCLUSIVE. Artifacts go to pilot/.runs/<runId>/.

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AnthropicModel } from '../solution/agent/models.js';
import type { ExportedSpan } from '../solution/telemetry/telemetry.js';
import { runCase } from './driver.js';
import { exitCode, type EvidenceRecord } from './gate.js';
import { markdown, summarize, writeArtifacts } from './report.js';
import { SCENARIOS } from './scenarios/catalog.js';

const here = path.dirname(fileURLToPath(import.meta.url));

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const mode = (arg('mode') ?? 'scripted') as 'scripted' | 'live';
const repeats = Number(arg('repeats') ?? (mode === 'live' ? 5 : 1));
const k = Number(arg('k') ?? Math.min(repeats, 3));
const only = arg('cases')?.split(',');
const runId = `${new Date().toISOString().replace(/[:.]/g, '-')}-${mode}`;
const liveModel = mode === 'live' ? new AnthropicModel({ model: arg('model') ?? process.env.AGENT_MODEL ?? 'claude-opus-5-5' }) : undefined;

const records: EvidenceRecord[] = [];
const spans: ExportedSpan[] = [];
for (const scenario of SCENARIOS.filter(s => !only || only.includes(s.id))) {
  const n = scenario.excluded ? 1 : repeats;
  for (let repeat = 1; repeat <= n; repeat += 1) {
    const { record, spans: caseSpans } = await runCase(scenario, { mode, runId, repeat, liveModel });
    records.push(record);
    spans.push(...caseSpans);
    console.error(`${record.verdict.padEnd(12)} ${scenario.id} #${repeat}${record.reasons.length ? `  - ${record.reasons[0]}` : ''}`);
  }
}

const summary = summarize(records, runId, mode, k);
const out = path.join(here, '..', '.runs', runId);
writeArtifacts(out, records, spans, summary);
console.log(markdown(summary));
console.log(`Artifacts: ${out}`);
process.exit(exitCode(summary.overall));
