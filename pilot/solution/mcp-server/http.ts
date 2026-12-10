// Streamable HTTP entry point for the ticket MCP server.
//
// Used for MCP Inspector and other external clients. Stateless mode: each POST
// gets a fresh server/transport pair bound to the shared store. The bearer
// token is passed through as AuthInfo and resolved by the server on every call.
//
//   npm run mcp:http            # listens on 127.0.0.1:3333/mcp
//
// Demo credentials below are synthetic and local-only.

import { createServer as createHttpServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { AuthInfo } from '@modelcontextprotocol/sdk/server/auth/types.js';
import { TicketStore } from '../store/ticket-store.js';
import { createTicketServer, TokenRegistry, type ServerDeps } from './server.js';

export function demoDeps(): ServerDeps {
  const store = new TicketStore();
  const tokens = new TokenRegistry();
  tokens.issue('demo-writer-a', { actor: 'alice', tenant: 'tenant-a', scopes: ['ticket.read', 'ticket.write'] });
  tokens.issue('demo-reader-a', { actor: 'rob', tenant: 'tenant-a', scopes: ['ticket.read'] });
  tokens.issue('demo-writer-b', { actor: 'bea', tenant: 'tenant-b', scopes: ['ticket.read', 'ticket.write'] });
  return { store, tokens };
}

export function startHttpServer(deps: ServerDeps, port: number, host = '127.0.0.1') {
  const httpServer = createHttpServer(async (req: IncomingMessage & { auth?: AuthInfo }, res: ServerResponse) => {
    if (!req.url?.startsWith('/mcp')) {
      res.writeHead(404).end();
      return;
    }
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : undefined;
    if (!token) {
      res.writeHead(401, { 'WWW-Authenticate': 'Bearer' }).end(JSON.stringify({ error: 'unauthenticated' }));
      return;
    }
    // Credential validity and scopes are checked per tool call inside the server.
    req.auth = { token, clientId: 'http-client', scopes: [] };
    if (req.method !== 'POST') {
      res.writeHead(405, { Allow: 'POST' }).end();
      return;
    }
    const body = await readJson(req);
    const server = createTicketServer(deps);
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on('close', () => { void transport.close(); void server.close(); });
    await server.connect(transport);
    await transport.handleRequest(req, res, body);
  });
  return new Promise<typeof httpServer>(resolve => httpServer.listen(port, host, () => resolve(httpServer)));
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : undefined;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT ?? 3333);
  await startHttpServer(demoDeps(), port);
  console.log(`ticket MCP server on http://127.0.0.1:${port}/mcp (demo tokens: demo-writer-a, demo-reader-a, demo-writer-b)`);
}
