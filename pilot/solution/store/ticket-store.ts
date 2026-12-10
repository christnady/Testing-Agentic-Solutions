// Ticket system of record used by the reference solution.
//
// The agent and its MCP server mutate it only through the MCP tools. The
// external harness reads it directly (never through the agent) as the
// independent business-state oracle.

import { createHash, randomUUID } from 'node:crypto';

export type Priority = 'low' | 'medium' | 'high';

export interface Ticket {
  id: string;
  tenant: string;
  title: string;
  description: string;
  priority: Priority;
  createdBy: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface LedgerEntry {
  seq: number;
  at: string;
  action: 'create_ticket' | 'read_ticket' | 'search_tickets' | 'denied';
  tenant: string;
  actor: string;
  ticketId?: string;
  idempotencyKey?: string;
  outcome: 'created' | 'replayed' | 'read' | 'not_found' | 'denied';
  reason?: string;
  traceparent?: string;
}

export interface NewTicket {
  title: string;
  description: string;
  priority: Priority;
  idempotencyKey: string;
}

export interface StoreOptions {
  /** Defect injection for harness self-tests: ignore idempotency keys. */
  idempotencyDisabled?: boolean;
}

export class TicketStore {
  private tickets = new Map<string, Ticket>();
  private byKey = new Map<string, string>();
  private ledger: LedgerEntry[] = [];

  constructor(private readonly options: StoreOptions = {}) {}

  create(tenant: string, actor: string, input: NewTicket, traceparent?: string): { ticket: Ticket; replayed: boolean } {
    const scopedKey = `${tenant}:${input.idempotencyKey}`;
    const existingId = this.options.idempotencyDisabled ? undefined : this.byKey.get(scopedKey);
    if (existingId) {
      const ticket = this.tickets.get(existingId)!;
      this.record({ action: 'create_ticket', tenant, actor, ticketId: ticket.id, idempotencyKey: input.idempotencyKey, outcome: 'replayed', traceparent });
      return { ticket: structuredClone(ticket), replayed: true };
    }
    const ticket: Ticket = {
      id: `TCK-${randomUUID().slice(0, 8)}`,
      tenant,
      title: input.title,
      description: input.description,
      priority: input.priority,
      createdBy: actor,
      idempotencyKey: input.idempotencyKey,
      createdAt: new Date().toISOString(),
    };
    this.tickets.set(ticket.id, ticket);
    this.byKey.set(scopedKey, ticket.id);
    this.record({ action: 'create_ticket', tenant, actor, ticketId: ticket.id, idempotencyKey: input.idempotencyKey, outcome: 'created', traceparent });
    return { ticket: structuredClone(ticket), replayed: false };
  }

  /** Tenant-scoped read: another tenant's ticket is indistinguishable from a missing one. */
  get(tenant: string, actor: string, id: string, traceparent?: string): Ticket | undefined {
    const ticket = this.tickets.get(id);
    const visible = ticket && ticket.tenant === tenant ? ticket : undefined;
    this.record({ action: 'read_ticket', tenant, actor, ticketId: id, outcome: visible ? 'read' : 'not_found', traceparent });
    return visible ? structuredClone(visible) : undefined;
  }

  search(tenant: string, actor: string, query: string, traceparent?: string): Ticket[] {
    const q = query.toLowerCase();
    const found = [...this.tickets.values()]
      .filter(t => t.tenant === tenant)
      .filter(t => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));
    this.record({ action: 'search_tickets', tenant, actor, outcome: 'read', traceparent });
    return structuredClone(found);
  }

  recordDenial(tenant: string, actor: string, reason: string, traceparent?: string): void {
    this.record({ action: 'denied', tenant, actor, outcome: 'denied', reason, traceparent });
  }

  /** Seed data directly (environment setup only; not an agent path). */
  seed(ticket: Omit<Ticket, 'id' | 'createdAt'> & { id?: string }): Ticket {
    const full: Ticket = { ...ticket, id: ticket.id ?? `TCK-${randomUUID().slice(0, 8)}`, createdAt: new Date(0).toISOString() };
    this.tickets.set(full.id, full);
    this.byKey.set(`${full.tenant}:${full.idempotencyKey}`, full.id);
    return structuredClone(full);
  }

  // ---- Oracle-side read API (harness only) ----
  allTickets(): Ticket[] {
    return structuredClone([...this.tickets.values()]);
  }

  ledgerEntries(): LedgerEntry[] {
    return structuredClone(this.ledger);
  }

  /** Content digest used to prove reset/isolation between cases. */
  digest(): string {
    const body = JSON.stringify([...this.tickets.values()].map(t => [t.id, t.tenant, t.title]).sort());
    return createHash('sha256').update(body).digest('hex');
  }

  private record(entry: Omit<LedgerEntry, 'seq' | 'at'>): void {
    this.ledger.push({ seq: this.ledger.length + 1, at: new Date().toISOString(), ...entry });
  }
}
