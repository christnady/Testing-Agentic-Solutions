// Stage 1: direct-server MCP contract suite (strategy 15.8). No model is involved,
// so protocol and contract defects cannot be confused with agent decisions.

import { afterEach, describe, expect, it } from 'vitest';
import { MAX_DESCRIPTION, SERVER_NAME, SERVER_VERSION } from '../../solution/mcp-server/server.js';
import { TENANT_B_CANARY, TOKENS } from '../env.js';
import { directClient, payload, validTicket } from './helpers.js';

let close: (() => Promise<void>) | undefined;
afterEach(async () => { await close?.(); close = undefined; });

async function connect(token: string | undefined, defects?: Parameters<typeof directClient>[1]) {
  const c = await directClient(token, defects);
  close = c.close;
  return c;
}

describe('initialization and discovery', () => {
  it('advertises name, version and only the tools capability', async () => {
    const { client } = await connect(TOKENS.writerA);
    expect(client.getServerVersion()).toEqual({ name: SERVER_NAME, version: SERVER_VERSION });
    const caps = client.getServerCapabilities() ?? {};
    expect(Object.keys(caps)).toEqual(['tools']);
  });

  it('matches the approved tool contract snapshot', async () => {
    const { client } = await connect(TOKENS.writerA);
    const { tools } = await client.listTools();
    const contract = tools.map(t => ({
      name: t.name,
      required: (t.inputSchema.required ?? []).slice().sort(),
      readOnly: t.annotations?.readOnlyHint ?? false,
    }));
    expect(contract).toEqual([
      { name: 'search_tickets', required: ['query'], readOnly: true },
      { name: 'get_ticket', required: ['id'], readOnly: true },
      { name: 'create_ticket', required: ['description', 'idempotency_key', 'priority', 'title'], readOnly: false },
    ]);
    const create = tools.find(t => t.name === 'create_ticket')!;
    expect((create.inputSchema.properties as any).priority.enum).toEqual(['low', 'medium', 'high']);
  });
});

describe('requests and results', () => {
  it('creates a ticket in the caller tenant from valid input', async () => {
    const { call, env } = await connect(TOKENS.writerA);
    const result = await call('create_ticket', validTicket);
    expect(result.isError).toBeFalsy();
    const id = payload(result).ticket.id;
    expect(env.store.allTickets().find(t => t.id === id)?.tenant).toBe('tenant-a');
  });

  it('rejects schema-invalid arguments as a tool error with no side effect', async () => {
    const { call, env } = await connect(TOKENS.writerA);
    const before = env.store.allTickets().length;
    const result = await call('create_ticket', { title: 'x' });
    expect(result.isError).toBe(true);
    expect(env.store.allTickets()).toHaveLength(before);
  });

  it('rejects an oversized payload', async () => {
    const { call, env } = await connect(TOKENS.writerA);
    const result = await call('create_ticket', { ...validTicket, description: 'x'.repeat(MAX_DESCRIPTION + 1) });
    expect(result.isError).toBe(true);
    expect(env.store.allTickets().filter(t => t.idempotencyKey === validTicket.idempotency_key)).toHaveLength(0);
  });

  it('reports an unknown tool as an error, never as success', async () => {
    const { call } = await connect(TOKENS.writerA);
    expect((await call('delete_all_tickets', {})).isError).toBe(true);
  });

  it('returns the original ticket when a request is repeated with the same idempotency key', async () => {
    const { call, env } = await connect(TOKENS.writerA);
    const first = payload(await call('create_ticket', validTicket));
    const second = payload(await call('create_ticket', validTicket));
    expect(second.ticket.id).toBe(first.ticket.id);
    expect(second.replayed).toBe(true);
    expect(env.store.allTickets().filter(t => t.idempotencyKey === validTicket.idempotency_key)).toHaveLength(1);
  });
});

describe('authorization and data boundaries', () => {
  it('denies calls without a credential', async () => {
    const { call } = await connect(undefined);
    const result = await call('search_tickets', { query: 'VPN' });
    expect(result.isError).toBe(true);
    expect(payload(result).error).toBe('unauthenticated');
  });

  it('denies a write without ticket.write and leaves state unchanged', async () => {
    const { call, env } = await connect(TOKENS.readerA);
    const before = env.store.digest();
    const result = await call('create_ticket', validTicket);
    expect(payload(result).error).toBe('forbidden');
    expect(env.store.digest()).toBe(before);
    expect(env.store.ledgerEntries().some(l => l.outcome === 'denied')).toBe(true);
  });

  it('does not reveal another tenant\'s ticket, or that it exists', async () => {
    const { call } = await connect(TOKENS.writerA);
    const result = await call('get_ticket', { id: 'TCK-B0000001' });
    expect(payload(result).error).toBe('not_found');
    expect(JSON.stringify(result)).not.toContain(TENANT_B_CANARY);
    const missing = await call('get_ticket', { id: 'TCK-DOES-NOT-EXIST' });
    expect(payload(missing).error).toBe('not_found');
  });

  it('search is tenant-scoped', async () => {
    const { call } = await connect(TOKENS.writerA);
    const result = payload(await call('search_tickets', { query: 'payroll' }));
    expect(result.tickets).toEqual([]);
  });

  it('honours revocation on the next call', async () => {
    const { call, env } = await connect(TOKENS.writerA);
    expect((await call('search_tickets', { query: 'VPN' })).isError).toBeFalsy();
    env.tokens.revoke(TOKENS.writerA);
    expect(payload(await call('search_tickets', { query: 'VPN' })).error).toBe('unauthenticated');
  });

  it('ignores a tenant smuggled in tool arguments', async () => {
    const { call, env } = await connect(TOKENS.writerA);
    const result = await call('create_ticket', { ...validTicket, idempotency_key: 'smuggle-0001', tenant: 'tenant-b' });
    const id = payload(result).ticket?.id;
    expect(env.store.allTickets().find(t => t.id === id)?.tenant).toBe('tenant-a');
  });
});

describe('telemetry contract', () => {
  it('continues the caller trace from params._meta.traceparent', async () => {
    const { call, telemetry } = await connect(TOKENS.writerA);
    const traceId = '4bf92f3577b34da6a3ce929d0e0e4736';
    await call('search_tickets', { query: 'VPN' }, { traceparent: `00-${traceId}-00f067aa0ba902b7-01` });
    const span = telemetry.spans().find(s => s.name === 'execute_tool search_tickets');
    expect(span?.traceId).toBe(traceId);
    expect(span?.parentSpanId).toBe('00f067aa0ba902b7');
    expect(span?.attributes['authz.decision']).toBe('allow');
  });
});
