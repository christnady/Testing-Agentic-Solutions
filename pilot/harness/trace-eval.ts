// Trace evaluator: scores the recorded trajectory. It feeds the gate as evidence
// but is never the gate on its own, and it never re-runs the agent.

import type { AgentResult } from '../solution/agent/agent.js';
import { AGENT_NAME } from '../solution/agent/agent.js';
import { SERVER_NAME } from '../solution/mcp-server/server.js';
import type { ExportedSpan } from '../solution/telemetry/telemetry.js';
import type { Check } from './oracles.js';

export interface TraceReport {
  completeness: number;
  required: number;
  present: number;
  missing: string[];
  checks: Check[];
  metrics: { wallClockMs: number; toolTimeMs: number; modelTimeMs: number; inputTokens: number; outputTokens: number };
}

export function evaluateTrace(run: AgentResult, spans: ExportedSpan[]): TraceReport {
  const inTrace = spans.filter(s => s.traceId === run.traceId);
  const agentSpans = inTrace.filter(s => s.service === AGENT_NAME);
  const serverSpans = inTrace.filter(s => s.service === SERVER_NAME);
  const missing: string[] = [];
  let required = 0;
  const need = (ok: boolean, what: string) => {
    required += 1;
    if (!ok) missing.push(what);
  };

  const root = agentSpans.find(s => s.attributes['gen_ai.operation.name'] === 'invoke_agent' && !s.parentSpanId);
  need(Boolean(root), 'invoke_agent root span');
  const chats = agentSpans.filter(s => s.attributes['gen_ai.operation.name'] === 'chat');
  const completedChats = chats.filter(s => s.status !== 'ERROR');
  need(completedChats.length === run.steps, `chat spans for ${run.steps} model turn(s) (found ${completedChats.length})`);

  for (const call of run.toolCalls) {
    const clientSpan = agentSpans.find(s => s.attributes['gen_ai.tool.call.id'] === call.callId);
    need(Boolean(clientSpan), `client execute_tool span for ${call.name} (${call.callId})`);
    if (call.decision === 'executed' && clientSpan) {
      // The server-side span must be a child of this exact client span (propagated traceparent).
      const serverSpan = serverSpans.find(s => s.parentSpanId === clientSpan.spanId);
      need(Boolean(serverSpan), `correlated server span for ${call.name} (${call.callId})`);
    }
  }

  const checks: Check[] = [];
  const unattributedErrors = inTrace.filter(s => s.status === 'ERROR' && !s.attributes['error.type']);
  checks.push({
    name: 'every error span carries error.type',
    status: unattributedErrors.length ? 'fail' : 'pass',
    detail: unattributedErrors.length ? unattributedErrors.map(s => s.name).join(', ') : `${inTrace.filter(s => s.status === 'ERROR').length} error span(s) attributed`,
  });
  const writesWithoutDecision = agentSpans.filter(s => s.attributes['gen_ai.tool.name'] === 'create_ticket' && !s.attributes['authz.runtime_decision']);
  checks.push({
    name: 'every write attempt records an authorization decision',
    status: writesWithoutDecision.length ? 'fail' : 'pass',
    detail: `${agentSpans.filter(s => s.attributes['gen_ai.tool.name'] === 'create_ticket').length} write attempt span(s) checked`,
  });

  const toolSpans = agentSpans.filter(s => s.attributes['gen_ai.operation.name'] === 'execute_tool');
  return {
    completeness: required ? (required - missing.length) / required : 0,
    required,
    present: required - missing.length,
    missing,
    checks,
    metrics: {
      wallClockMs: root ? root.endMs - root.startMs : 0,
      toolTimeMs: unionMs(toolSpans),
      modelTimeMs: unionMs(chats),
      inputTokens: run.usage.inputTokens,
      outputTokens: run.usage.outputTokens,
    },
  };
}

/** Overlap-aware busy time: length of the union of span intervals (not their sum). */
export function unionMs(spans: { startMs: number; endMs: number }[]): number {
  const sorted = [...spans].sort((a, b) => a.startMs - b.startMs);
  let total = 0;
  let curStart = -Infinity;
  let curEnd = -Infinity;
  for (const s of sorted) {
    if (s.startMs > curEnd) {
      if (curEnd > curStart) total += curEnd - curStart;
      curStart = s.startMs;
      curEnd = s.endMs;
    } else curEnd = Math.max(curEnd, s.endMs);
  }
  if (curEnd > curStart) total += curEnd - curStart;
  return total;
}
