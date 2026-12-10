// Attaches the caller's credential to every outgoing MCP message.
//
// Over Streamable HTTP this is the `Authorization: Bearer` header. For the
// in-process transport the credential travels as AuthInfo, which the server
// reads in exactly the same way (extra.authInfo).

import type { Transport, TransportSendOptions } from '@modelcontextprotocol/sdk/shared/transport.js';
import type { JSONRPCMessage } from '@modelcontextprotocol/sdk/types.js';

export class CredentialTransport implements Transport {
  onclose?: () => void;
  onerror?: (error: Error) => void;
  onmessage?: Transport['onmessage'];

  constructor(private readonly inner: Transport & { send(message: JSONRPCMessage, options?: TransportSendOptions & { authInfo?: unknown }): Promise<void> }, private readonly token: string) {}

  get sessionId() {
    return this.inner.sessionId;
  }

  async start(): Promise<void> {
    this.inner.onmessage = (message, extra) => this.onmessage?.(message, extra);
    this.inner.onclose = () => this.onclose?.();
    this.inner.onerror = error => this.onerror?.(error);
    await this.inner.start();
  }

  send(message: JSONRPCMessage, options?: TransportSendOptions): Promise<void> {
    return this.inner.send(message, { ...options, authInfo: { token: this.token, clientId: 'ticket-agent', scopes: [] } });
  }

  close(): Promise<void> {
    return this.inner.close();
  }
}
