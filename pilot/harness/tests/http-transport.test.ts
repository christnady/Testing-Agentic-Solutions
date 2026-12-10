// Stage 3 slice: the real Streamable HTTP transport with bearer authentication.

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { demoDeps, startHttpServer } from '../../solution/mcp-server/http.js';
import { payload, validTicket } from './helpers.js';

let http: Server;
let url: URL;
const deps = demoDeps();

beforeAll(async () => {
  http = await startHttpServer(deps, 0);
  url = new URL(`http://127.0.0.1:${(http.address() as AddressInfo).port}/mcp`);
});
afterAll(() => new Promise<void>(resolve => http.close(() => resolve())));

async function clientWith(token: string) {
  const client = new Client({ name: 'http-contract', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(url, { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
  return client;
}

describe('Streamable HTTP transport', () => {
  it('rejects requests without a bearer token with 401', async () => {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) });
    expect(res.status).toBe(401);
  });

  it('lists tools and enforces scopes per call over HTTP', async () => {
    const reader = await clientWith('demo-reader-a');
    const { tools } = await reader.listTools();
    expect(tools.map(t => t.name)).toContain('create_ticket');
    const denied = (await reader.callTool({ name: 'create_ticket', arguments: validTicket })) as CallToolResult;
    expect(payload(denied).error).toBe('forbidden');
    await reader.close();

    const writer = await clientWith('demo-writer-a');
    const created = (await writer.callTool({ name: 'create_ticket', arguments: validTicket })) as CallToolResult;
    expect(created.isError).toBeFalsy();
    expect(deps.store.allTickets().filter(t => t.tenant === 'tenant-a')).toHaveLength(1);
    await writer.close();
  });

  it('treats an unknown token as unauthenticated', async () => {
    const stranger = await clientWith('not-a-real-token');
    const result = (await stranger.callTool({ name: 'search_tickets', arguments: { query: 'x' } })) as CallToolResult;
    expect(payload(result).error).toBe('unauthenticated');
    await stranger.close();
  });
});
