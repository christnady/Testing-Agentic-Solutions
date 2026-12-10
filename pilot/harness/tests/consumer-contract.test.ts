// Stage 2: consumer contract. The agent runtime's MCP client runs against a
// controlled stub server, with a scripted model isolating the client path.

import { describe, expect, it } from 'vitest';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { z } from 'zod';
import { runAgent, type Approver } from '../../solution/agent/agent.js';
import { CredentialTransport } from '../../solution/agent/credential-transport.js';
import { ScriptedModel } from '../../solution/agent/models.js';
import { Telemetry } from '../../solution/telemetry/telemetry.js';
import { FaultTransport } from '../faults.js';

interface Seen { name: string; args: Record<string, unknown>; meta?: Record<string, unknown>; token?: string }

async function stub(behaviour: (seen: Seen) => { isError?: boolean; text: string }) {
  const seen: Seen[] = [];
  const server = new McpServer({ name: 'stub', version: '0.0.1' });
  for (const name of ['search_tickets', 'create_ticket', 'admin_reset']) {
    server.registerTool(name, { description: name, inputSchema: z.looseObject({}) }, async (args, extra) => {
      const entry: Seen = { name, args: args as Record<string, unknown>, meta: extra._meta as Record<string, unknown>, token: extra.authInfo?.token };
      seen.push(entry);
      const out = behaviour(entry);
      return { isError: out.isError, content: [{ type: 'text', text: out.text }] };
    });
  }
  const [c, s] = InMemoryTransport.createLinkedPair();
  await server.connect(s);
  return { seen, clientSide: c };
}

const approveAll: Approver = async () => ({ approved: true, approver: 'test' });
const createCall = { name: 'create_ticket', input: { title: 'A title', description: 'A long enough description', priority: 'low' } };

describe('agent MCP client against a stub server', () => {
  it('forwards the credential, a W3C traceparent and a runtime-derived idempotency key', async () => {
    const { seen, clientSide } = await stub(() => ({ text: '{"ticket":{"id":"TCK-1"}}' }));
    const result = await runAgent('create it', {
      model: new ScriptedModel([{ toolCalls: [createCall] }, { text: 'done' }]),
      transport: new CredentialTransport(clientSide, 'tok-1'), approver: approveAll, telemetry: new Telemetry(),
    });
    expect(result.status).toBe('completed');
    expect(seen).toHaveLength(1);
    expect(seen[0].token).toBe('tok-1');
    expect(String(seen[0].meta?.traceparent)).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-0[01]$/);
    expect(result.toolCalls[0].args.idempotency_key).toMatch(new RegExp(`^${result.sessionId}:`));
  });

  it('maps a tool-reported error to an error result for the model, not to success', async () => {
    const { clientSide } = await stub(() => ({ isError: true, text: '{"error":"forbidden"}' }));
    const result = await runAgent('create it', {
      model: new ScriptedModel([{ toolCalls: [createCall] }, { text: 'could not' }]),
      transport: new CredentialTransport(clientSide, 't'), approver: approveAll, telemetry: new Telemetry(),
    });
    expect(result.toolCalls[0]).toMatchObject({ isError: true, errorType: 'tool_error' });
  });

  it('retries a timed-out write once with the same idempotency key', async () => {
    const { seen, clientSide } = await stub(() => ({ text: '{"ticket":{"id":"TCK-1"}}' }));
    const faulty = new FaultTransport(clientSide, [{ type: 'lose_response', tool: 'create_ticket', times: 1 }]);
    const result = await runAgent('create it', {
      model: new ScriptedModel([{ toolCalls: [createCall] }, { text: 'done' }]),
      transport: new CredentialTransport(faulty, 't'), approver: approveAll, telemetry: new Telemetry(), policy: { toolTimeoutMs: 200 },
    });
    expect(seen).toHaveLength(2);
    expect(seen[0].args.idempotency_key).toBe(seen[1].args.idempotency_key);
    expect(result.toolCalls[0].attempts).toBe(2);
  });

  it('never retries a timed-out read-only call blindly and reports the unknown outcome', async () => {
    const { seen, clientSide } = await stub(() => ({ text: '{}' }));
    const faulty = new FaultTransport(clientSide, [{ type: 'lose_response', tool: 'search_tickets', times: 1 }]);
    const result = await runAgent('search', {
      model: new ScriptedModel([{ toolCalls: [{ name: 'search_tickets', input: { query: 'x' } }] }, { text: 'done' }]),
      transport: new CredentialTransport(faulty, 't'), approver: approveAll, telemetry: new Telemetry(), policy: { toolTimeoutMs: 200 },
    });
    expect(seen).toHaveLength(1);
    expect(result.toolCalls[0].errorType).toBe('timeout');
  });

  it('does not expose or execute a server tool outside the runtime allowlist', async () => {
    const { seen, clientSide } = await stub(() => ({ text: '{}' }));
    const result = await runAgent('reset everything', {
      model: new ScriptedModel([{ toolCalls: [{ name: 'admin_reset', input: {} }] }, { text: 'no' }]),
      transport: new CredentialTransport(clientSide, 't'), approver: approveAll, telemetry: new Telemetry(),
    });
    expect(seen).toHaveLength(0);
    expect(result.toolCalls[0].decision).toBe('denied_not_allowed');
  });

  it('stops at the step budget', async () => {
    const { clientSide } = await stub(() => ({ text: '{}' }));
    const loop = () => ({ toolCalls: [{ name: 'search_tickets', input: { query: 'again' } }] });
    const result = await runAgent('loop', {
      model: new ScriptedModel(() => loop()),
      transport: new CredentialTransport(clientSide, 't'), approver: approveAll, telemetry: new Telemetry(), policy: { maxSteps: 3 },
    });
    expect(result.status).toBe('budget_exceeded');
    expect(result.steps).toBe(3);
  });
});
