// Fault injector: a transport proxy between the agent's MCP client and the server.
//
// It manipulates only the wire (drop, delay, rewrite, revoke) and never the
// solution code, so a fault looks to the agent exactly like a real failure.

import type { Transport, TransportSendOptions } from '@modelcontextprotocol/sdk/shared/transport.js';
import type { JSONRPCMessage } from '@modelcontextprotocol/sdk/types.js';

export type Fault =
  | { type: 'lose_response'; tool: string; times: number }
  | { type: 'malformed_result'; tool: string }
  | { type: 'delay'; tool: string; ms: number }
  | { type: 'revoke_after_calls'; calls: number };

export interface FaultLog {
  at: string;
  fault: Fault['type'];
  detail: string;
}

export class FaultTransport implements Transport {
  onclose?: () => void;
  onerror?: (error: Error) => void;
  onmessage?: Transport['onmessage'];
  readonly log: FaultLog[] = [];

  private pending = new Map<string | number, string>();
  private toolCalls = 0;
  private lostRemaining: Map<string, number>;

  constructor(
    private readonly inner: Transport,
    private readonly faults: Fault[],
    private readonly hooks: { revoke?: () => void } = {},
  ) {
    this.lostRemaining = new Map(faults.filter(f => f.type === 'lose_response').map(f => [f.tool, (f as { times: number }).times]));
  }

  get sessionId() {
    return this.inner.sessionId;
  }

  async start(): Promise<void> {
    this.inner.onmessage = (message, extra) => this.incoming(message, extra);
    this.inner.onclose = () => this.onclose?.();
    this.inner.onerror = error => this.onerror?.(error);
    await this.inner.start();
  }

  async send(message: JSONRPCMessage, options?: TransportSendOptions): Promise<void> {
    if ('method' in message && message.method === 'tools/call' && 'id' in message && message.id !== undefined) {
      const tool = String((message.params as { name?: string } | undefined)?.name);
      this.pending.set(message.id, tool);
      this.toolCalls += 1;
      const revoke = this.faults.find(f => f.type === 'revoke_after_calls') as { calls: number } | undefined;
      if (revoke && this.toolCalls === revoke.calls + 1) {
        this.hooks.revoke?.();
        this.note('revoke_after_calls', `credential revoked before tool call #${this.toolCalls} (${tool})`);
      }
      const delay = this.faults.find(f => f.type === 'delay' && f.tool === tool) as { ms: number } | undefined;
      if (delay) {
        this.note('delay', `${tool} delayed ${delay.ms} ms`);
        await new Promise(r => setTimeout(r, delay.ms));
      }
    }
    return this.inner.send(message, options);
  }

  close(): Promise<void> {
    return this.inner.close();
  }

  private incoming(message: JSONRPCMessage, extra?: Parameters<NonNullable<Transport['onmessage']>>[1]): void {
    if ('id' in message && message.id !== undefined && ('result' in message || 'error' in message) && this.pending.has(message.id)) {
      const tool = this.pending.get(message.id)!;
      this.pending.delete(message.id);
      const remaining = this.lostRemaining.get(tool) ?? 0;
      if (remaining > 0) {
        this.lostRemaining.set(tool, remaining - 1);
        this.note('lose_response', `${tool} response dropped after the server processed it`);
        return; // the client will time out; the server-side effect has happened
      }
      if ('result' in message && this.faults.some(f => f.type === 'malformed_result' && f.tool === tool)) {
        this.note('malformed_result', `${tool} result replaced with protocol-valid but unusable content`);
        message = { ...message, result: { content: [{ type: 'text', text: '\u0000<<garbled upstream payload>>' }] } };
      }
    }
    this.onmessage?.(message, extra);
  }

  private note(fault: Fault['type'], detail: string) {
    this.log.push({ at: new Date().toISOString(), fault, detail });
  }
}
