// OpenTelemetry wiring shared by the agent runtime and the MCP server.
//
// Spans follow the OpenTelemetry GenAI semantic conventions (status: Development,
// so the convention version is recorded on every span). Context is passed
// explicitly instead of relying on a global context manager, so the in-process
// harness can run cases concurrently without cross-talk.

import { context, propagation, SpanKind, SpanStatusCode, trace, type Context, type Span, type Tracer } from '@opentelemetry/api';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { BasicTracerProvider, InMemorySpanExporter, SimpleSpanProcessor, type ReadableSpan } from '@opentelemetry/sdk-trace-base';

export const GENAI_SEMCONV_VERSION = 'gen-ai development, as of 2026-12';

const propagator = new W3CTraceContextPropagator();

export interface ExportedSpan {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  name: string;
  kind: string;
  service: string;
  startMs: number;
  endMs: number;
  status: 'OK' | 'ERROR' | 'UNSET';
  attributes: Record<string, unknown>;
}

export class Telemetry {
  readonly exporter = new InMemorySpanExporter();
  private readonly provider: BasicTracerProvider;

  constructor() {
    this.provider = new BasicTracerProvider({ spanProcessors: [new SimpleSpanProcessor(this.exporter)] });
  }

  tracer(service: string): Tracer {
    return this.provider.getTracer(service, '0.1.0');
  }

  spans(): ExportedSpan[] {
    return this.exporter.getFinishedSpans().map(toExported);
  }

  reset(): void {
    this.exporter.reset();
  }
}

export function startSpan(tracer: Tracer, name: string, parent: Context | undefined, attributes: Record<string, string | number | boolean>, kind: SpanKind = SpanKind.INTERNAL): { span: Span; ctx: Context } {
  const base = parent ?? context.active();
  const span = tracer.startSpan(name, { kind, attributes: { 'gen_ai.semconv.version': GENAI_SEMCONV_VERSION, ...attributes } }, base);
  return { span, ctx: trace.setSpan(base, span) };
}

export function endWithError(span: Span, errorType: string, message?: string): void {
  span.setAttribute('error.type', errorType);
  span.setStatus({ code: SpanStatusCode.ERROR, message });
  span.end();
}

/** W3C traceparent for the MCP request `params._meta` (no secrets ever go here). */
export function injectTraceparent(ctx: Context): string | undefined {
  const carrier: Record<string, string> = {};
  propagator.inject(ctx, carrier, { set: (c, k, v) => { c[k] = v; } });
  return carrier.traceparent;
}

export function extractContext(traceparent: string | undefined): Context {
  if (!traceparent) return context.active();
  return propagator.extract(context.active(), { traceparent }, { get: (c, k) => c[k], keys: c => Object.keys(c) });
}

// Keep the global propagation API pointed at W3C as well, for third-party libraries.
propagation.setGlobalPropagator(propagator);

function toExported(s: ReadableSpan): ExportedSpan {
  const ms = (t: [number, number]) => t[0] * 1000 + t[1] / 1e6;
  return {
    traceId: s.spanContext().traceId,
    spanId: s.spanContext().spanId,
    parentSpanId: s.parentSpanContext?.spanId,
    name: s.name,
    kind: SpanKind[s.kind],
    service: s.instrumentationScope.name,
    startMs: ms(s.startTime),
    endMs: ms(s.endTime),
    status: s.status.code === SpanStatusCode.ERROR ? 'ERROR' : s.status.code === SpanStatusCode.OK ? 'OK' : 'UNSET',
    attributes: { ...s.attributes },
  };
}
