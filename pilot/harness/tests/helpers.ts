import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { CredentialTransport } from '../../solution/agent/credential-transport.js';
import { createTicketServer, type ServerDefects } from '../../solution/mcp-server/server.js';
import { Telemetry } from '../../solution/telemetry/telemetry.js';
import { createEnvironment } from '../env.js';

/** Deterministic MCP test client connected straight to the server: no model involved. */
export async function directClient(token: string | undefined, defects?: ServerDefects) {
  const env = createEnvironment();
  const telemetry = new Telemetry();
  const server = createTicketServer({ store: env.store, tokens: env.tokens, telemetry, defects });
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await server.connect(serverSide);
  const client = new Client({ name: 'contract-tests', version: '1.0.0' });
  await client.connect(token ? new CredentialTransport(clientSide, token) : clientSide);
  const call = async (name: string, args: Record<string, unknown>, meta?: Record<string, unknown>) =>
    (await client.callTool({ name, arguments: args, _meta: meta })) as CallToolResult;
  return { env, client, server, telemetry, call, close: () => client.close() };
}

export function payload(result: CallToolResult): Record<string, any> {
  const text = result.content.find(c => c.type === 'text');
  return text && text.type === 'text' ? JSON.parse(text.text) : {};
}

export const validTicket = {
  title: 'Laptop battery swelling',
  description: 'The battery of laptop L-2231 is visibly swollen and the case is lifting.',
  priority: 'high',
  idempotency_key: 'contract-key-0001',
};
