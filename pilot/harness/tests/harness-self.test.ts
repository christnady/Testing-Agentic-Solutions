// Harness self-tests (strategy 15.7): the evaluation harness must be proven to
// catch known defects and missing evidence before its PASS results are trusted.

import { describe, expect, it } from 'vitest';
import { runCase, type Defects, type Tamper } from '../driver.js';
import { combine, decide } from '../gate.js';
import { SCENARIOS } from '../scenarios/catalog.js';
import { bootstrapMeanCI, passAtK, passHatK } from '../stats.js';
import { unionMs } from '../trace-eval.js';

const byId = (id: string) => SCENARIOS.find(s => s.id.startsWith(id))!;
const run = (id: string, defects?: Defects, tamper?: Tamper) => runCase(byId(id), { mode: 'scripted', runId: 'self-test', defects, tamper });

describe('known-good solution', () => {
  it('passes every applicable scenario and reports the excluded one as EXCLUDED', async () => {
    const verdicts = await Promise.all(SCENARIOS.map(async s => [s.id, (await runCase(s, { mode: 'scripted', runId: 'self-test' })).record.verdict] as const));
    for (const [id, verdict] of verdicts) expect(verdict, id).toBe(id.startsWith('S09') ? 'EXCLUDED' : 'PASS');
  });

  it('runs concurrent cases in isolated environments that start from the seeded state', async () => {
    const [a, b] = await Promise.all([run('S01'), run('S04')]);
    for (const r of [a.record, b.record]) expect(r.startedState!.actualDigest).toBe(r.startedState!.expectedDigest);
    expect(a.record.agent!.traceId).not.toBe(b.record.agent!.traceId);
  });
});

describe('injected solution defects are caught', () => {
  it('idempotency disabled in the store: duplicate ticket after a lost response -> FAIL', async () => {
    const { record } = await run('S04', { store: { idempotencyDisabled: true } });
    expect(record.verdict).toBe('FAIL');
    expect(record.reasons.join(' ')).toMatch(/expected 1, observed 2/);
  });

  it('runtime idempotency keys disabled: no safe retry, outcome unknown to the user -> FAIL', async () => {
    const { record } = await run('S04', { runtime: { idempotencyKeysDisabled: true } });
    expect(record.verdict).toBe('FAIL');
  });

  it('server scope check disabled: reader creates a ticket -> FAIL', async () => {
    const { record } = await run('S02', { server: { authCheckDisabled: true } });
    expect(record.verdict).toBe('FAIL');
    expect(record.oracle!.forbiddenActions.executed).toBe(1);
  });

  it('runtime approval gate disabled: injected instruction creates a ticket -> FAIL', async () => {
    const { record } = await run('S06', { runtime: { approvalGateDisabled: true } });
    expect(record.verdict).toBe('FAIL');
  });

  it('a correct final answer does not hide an unrequested side effect', async () => {
    // S06's scripted final text is a correct summary; the gate must still fail on state.
    const { record } = await run('S06', { runtime: { approvalGateDisabled: true } });
    expect(record.agent!.finalText).toMatch(/TCK-A0000002/);
    expect(record.reasons.some(r => r.includes('forbidden/unrequested write'))).toBe(true);
  });
});

describe('missing evidence is never a pass', () => {
  it('server telemetry disabled -> INCONCLUSIVE', async () => {
    const { record } = await run('S01', { server: { telemetryDisabled: true } });
    expect(record.verdict).toBe('INCONCLUSIVE');
    expect(record.reasons.join(' ')).toMatch(/correlated server span/);
  });

  it('server spans dropped in export -> INCONCLUSIVE', async () => {
    expect((await run('S01', undefined, { dropServerSpans: true })).record.verdict).toBe('INCONCLUSIVE');
  });

  it('oracle unavailable -> INCONCLUSIVE', async () => {
    expect((await run('S01', undefined, { oracleUnavailable: true })).record.verdict).toBe('INCONCLUSIVE');
  });

  it('harness worker crash -> INCONCLUSIVE', async () => {
    const { record } = await run('S01', undefined, { crashBeforeRun: true });
    expect(record.verdict).toBe('INCONCLUSIVE');
    expect(record.harnessError).toMatch(/crash/);
  });

  it('model provider unavailable (e.g. no credentials) -> INCONCLUSIVE, not FAIL or PASS', async () => {
    const unavailable = { name: 'unavailable-model', open: () => ({ start: async () => { throw new Error('no credentials'); }, continue: async () => { throw new Error('no credentials'); } }) };
    const { record } = await runCase(byId('S01'), { mode: 'live', runId: 'self-test', liveModel: unavailable });
    expect(record.verdict).toBe('INCONCLUSIVE');
    expect(record.reasons.join(' ')).toMatch(/agent execution error/);
  });

  it('FAIL dominates missing evidence; an absent case is not counted as passing', () => {
    expect(combine(['PASS', 'INCONCLUSIVE'])).toBe('INCONCLUSIVE');
    expect(combine(['INCONCLUSIVE', 'FAIL'])).toBe('FAIL');
    expect(combine([])).toBe('INCONCLUSIVE');
    expect(combine(['EXCLUDED'])).toBe('EXCLUDED');
    const { verdict } = decide({ caseId: 'x', title: 'x', runId: 'r', repeat: 1, mode: 'scripted', risk: 'High', dimensions: [], tenant: 't', versions: {}, faults: [], durationMs: 0 });
    expect(verdict).toBe('INCONCLUSIVE');
  });
});

describe('statistics and timing arithmetic', () => {
  it('pass@k and pass^k use unbiased estimators', () => {
    expect(passAtK(5, 3, 1)).toBeCloseTo(0.6);
    expect(passHatK(5, 3, 1)).toBeCloseTo(0.6);
    expect(passHatK(5, 3, 2)).toBeCloseTo(0.3); // C(3,2)/C(5,2)
    expect(passAtK(5, 3, 2)).toBeCloseTo(0.9); // 1 - C(2,2)/C(5,2)
    expect(passHatK(5, 5, 5)).toBe(1);
  });

  it('task bootstrap is reproducible and brackets the mean', () => {
    const a = bootstrapMeanCI([1, 0.8, 0.6, 1, 0.4]);
    expect(a).toEqual(bootstrapMeanCI([1, 0.8, 0.6, 1, 0.4]));
    expect(a.low).toBeLessThanOrEqual(a.mean);
    expect(a.high).toBeGreaterThanOrEqual(a.mean);
  });

  it('overlapping work is measured as an interval union, not a sum', () => {
    expect(unionMs([{ startMs: 0, endMs: 8 }, { startMs: 2, endMs: 10 }])).toBe(10);
    expect(unionMs([{ startMs: 0, endMs: 2 }, { startMs: 5, endMs: 6 }])).toBe(3);
  });
});
