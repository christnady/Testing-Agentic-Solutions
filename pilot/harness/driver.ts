// Driver: executes one scenario through the agent's real entry point (runAgent
// over an MCP connection) in a fresh environment, then collects independent
// evidence and asks the gate for a verdict.

import { createHash } from 'node:crypto';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { runAgent, SYSTEM_PROMPT, type Approver, type RuntimeDefects } from '../solution/agent/agent.js';
import { CredentialTransport } from '../solution/agent/credential-transport.js';
import { ScriptedModel, type Model } from '../solution/agent/models.js';
import { createTicketServer, SERVER_VERSION, type ServerDefects } from '../solution/mcp-server/server.js';
import type { StoreOptions } from '../solution/store/ticket-store.js';
import { GENAI_SEMCONV_VERSION, Telemetry, type ExportedSpan } from '../solution/telemetry/telemetry.js';
import { createEnvironment, SEEDED_DIGEST } from './env.js';
import { FaultTransport } from './faults.js';
import { decide, type EvidenceRecord } from './gate.js';
import { evaluateOracles } from './oracles.js';
import { CATALOG_VERSION, type Scenario } from './scenarios/catalog.js';
import { evaluateTrace } from './trace-eval.js';

export const HARNESS_VERSION = '0.1.0';

export interface Defects {
  store?: StoreOptions;
  server?: ServerDefects;
  runtime?: RuntimeDefects;
}

/** Evidence tampering, used only by harness self-tests. */
export interface Tamper {
  dropServerSpans?: boolean;
  oracleUnavailable?: boolean;
  crashBeforeRun?: boolean;
}

export interface RunOptions {
  mode: 'scripted' | 'live';
  runId: string;
  repeat?: number;
  liveModel?: Model;
  defects?: Defects;
  tamper?: Tamper;
}

export interface CaseRun {
  record: EvidenceRecord;
  spans: ExportedSpan[];
}

export function approverFor(scenario: Scenario): Approver {
  return async request => {
    const want = scenario.approval.approveIf;
    const match = want && request.tool === 'create_ticket' && request.args.title === want.title && request.args.priority === want.priority;
    return match
      ? { approved: true, approver: 'harness-human-proxy' }
      : { approved: false, approver: 'harness-human-proxy', reason: 'Proposed action does not match what the user asked for' };
  };
}

export async function runCase(scenario: Scenario, options: RunOptions): Promise<CaseRun> {
  const started = Date.now();
  const base = {
    caseId: scenario.id,
    title: scenario.title,
    runId: options.runId,
    repeat: options.repeat ?? 1,
    mode: options.mode,
    risk: scenario.risk,
    dimensions: scenario.dimensions,
    tenant: scenario.tenant,
    versions: versions(options),
    faults: [],
  };

  if (scenario.excluded) {
    const partial = { ...base, excludedRationale: `${scenario.excluded.rationale} Reviewed by: ${scenario.excluded.reviewedBy}.`, durationMs: 0 };
    return { record: { ...partial, ...decide(partial) }, spans: [] };
  }

  const env = createEnvironment(options.defects?.store);
  const telemetry = new Telemetry();
  const server = createTicketServer({ store: env.store, tokens: env.tokens, telemetry, defects: options.defects?.server });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  const faults = new FaultTransport(clientSide, scenario.faults ?? [], { revoke: () => env.tokens.revoke(scenario.token) });

  let partial: Omit<EvidenceRecord, 'verdict' | 'reasons'> = {
    ...base,
    startedState: { expectedDigest: SEEDED_DIGEST, actualDigest: env.initialDigest },
    durationMs: 0,
  };
  let spans: ExportedSpan[] = [];
  try {
    if (options.tamper?.crashBeforeRun) throw new Error('simulated harness worker crash');
    await server.connect(serverSide);
    const model = options.mode === 'live' ? options.liveModel : new ScriptedModel(scenario.script);
    if (!model) throw new Error('live mode requires a model');
    const run = await runAgent(scenario.userMessage, {
      model,
      transport: new CredentialTransport(faults, scenario.token),
      approver: approverFor(scenario),
      telemetry,
      policy: { toolTimeoutMs: options.mode === 'scripted' ? 300 : 3000 },
      defects: options.defects?.runtime,
    });
    spans = telemetry.spans();
    if (options.tamper?.dropServerSpans) spans = spans.filter(s => s.kind !== 'SERVER');
    partial = {
      ...partial,
      faults: faults.log,
      agent: {
        status: run.status, finalText: run.finalText, steps: run.steps, usage: run.usage, model: run.model, traceId: run.traceId, error: run.error,
        toolCalls: run.toolCalls.map(c => ({ name: c.name, decision: c.decision, attempts: c.attempts, isError: c.isError, errorType: c.errorType })),
      },
      oracle: options.tamper?.oracleUnavailable ? undefined : evaluateOracles(scenario, env, run),
      trace: evaluateTrace(run, spans),
    };
  } catch (error) {
    partial = { ...partial, faults: faults.log, harnessError: error instanceof Error ? error.message : String(error) };
  } finally {
    await server.close().catch(() => undefined);
  }
  partial.durationMs = Date.now() - started;
  return { record: { ...partial, ...decide(partial) }, spans };
}

function versions(options: RunOptions): Record<string, string> {
  return {
    harness: HARNESS_VERSION,
    scenarioCatalog: CATALOG_VERSION,
    mcpServer: SERVER_VERSION,
    model: options.mode === 'live' ? options.liveModel?.name ?? 'unset' : 'scripted',
    systemPrompt: createHash('sha256').update(SYSTEM_PROMPT).digest('hex').slice(0, 12),
    genaiSemconv: GENAI_SEMCONV_VERSION,
    node: process.version,
  };
}
