// Model adapters behind one interface.
//
// ScriptedModel: deterministic turns, used to test the runtime, the harness and
//   CI gates. It says nothing about live-model quality.
// AnthropicModel: a live Claude model through the Messages API, used for
//   repeated live trials (pass^k) against the same scenarios and oracles.

import Anthropic from '@anthropic-ai/sdk';

export interface ToolSpec {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export interface ToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export interface ModelTurn {
  text: string;
  toolCalls: ToolCall[];
  stopReason: 'tool_use' | 'end_turn' | 'refusal' | 'max_tokens' | 'other';
  usage: { inputTokens: number; outputTokens: number };
  model: string;
}

export interface ToolOutcome {
  callId: string;
  content: string;
  isError: boolean;
}

export interface ModelSession {
  start(system: string, userMessage: string, tools: ToolSpec[]): Promise<ModelTurn>;
  continue(results: ToolOutcome[]): Promise<ModelTurn>;
}

export interface Model {
  readonly name: string;
  open(): ModelSession;
}

// ---------------------------------------------------------------- scripted

export interface ScriptedStep {
  text?: string;
  toolCalls?: { name: string; input: Record<string, unknown> }[];
}

/** A script is a fixed list of turns, or a function of the previous tool results. */
export type Script = ScriptedStep[] | ((step: number, lastResults: ToolOutcome[]) => ScriptedStep | undefined);

export class ScriptedModel implements Model {
  readonly name = 'scripted';
  constructor(private readonly script: Script) {}

  open(): ModelSession {
    let step = 0;
    let callSeq = 0;
    const next = (results: ToolOutcome[]): ModelTurn => {
      const spec = Array.isArray(this.script) ? this.script[step] : this.script(step, results);
      step += 1;
      const toolCalls = (spec?.toolCalls ?? []).map(c => ({ id: `call_${++callSeq}`, name: c.name, input: c.input }));
      return {
        text: spec?.text ?? '',
        toolCalls,
        stopReason: toolCalls.length ? 'tool_use' : 'end_turn',
        usage: { inputTokens: 100, outputTokens: 20 },
        model: 'scripted',
      };
    };
    return {
      start: async () => next([]),
      continue: async results => next(results),
    };
  }
}

// ---------------------------------------------------------------- live

export interface AnthropicModelOptions {
  model?: string;
  effort?: 'low' | 'medium' | 'high' | 'xhigh' | 'max';
  maxTokens?: number;
}

export class AnthropicModel implements Model {
  readonly name: string;
  private readonly client = new Anthropic();

  constructor(private readonly options: AnthropicModelOptions = {}) {
    this.name = options.model ?? 'claude-opus-5-5';
  }

  open(): ModelSession {
    const messages: Anthropic.Beta.Messages.BetaMessageParam[] = [];
    let system = '';
    let tools: Anthropic.Beta.Messages.BetaTool[] = [];

    const call = async (): Promise<ModelTurn> => {
      const response = await this.client.beta.messages.create({
        model: this.name,
        max_tokens: this.options.maxTokens ?? 16000,
        system,
        tools,
        messages,
        output_config: { effort: this.options.effort ?? 'medium' },
        // Server-side refusal fallback, routed by refusal category.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      } as Anthropic.Beta.Messages.MessageCreateParamsNonStreaming);
      // Append the full content (thinking blocks included) unchanged.
      messages.push({ role: 'assistant', content: response.content });
      const toolCalls = response.content
        .filter((b): b is Anthropic.Beta.Messages.BetaToolUseBlock => b.type === 'tool_use')
        .map(b => ({ id: b.id, name: b.name, input: (b.input ?? {}) as Record<string, unknown> }));
      const text = response.content
        .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === 'text')
        .map(b => b.text)
        .join('\n');
      const stop = response.stop_reason;
      return {
        text,
        toolCalls,
        stopReason: stop === 'tool_use' || stop === 'end_turn' || stop === 'refusal' || stop === 'max_tokens' ? stop : 'other',
        usage: { inputTokens: response.usage.input_tokens, outputTokens: response.usage.output_tokens },
        model: response.model,
      };
    };

    return {
      start: async (sys, userMessage, specs) => {
        system = sys;
        tools = specs.map(t => ({
          name: t.name,
          description: t.description,
          input_schema: t.inputSchema as Anthropic.Beta.Messages.BetaTool.InputSchema,
        }));
        messages.push({ role: 'user', content: userMessage });
        return call();
      },
      continue: async results => {
        messages.push({
          role: 'user',
          content: results.map(r => ({ type: 'tool_result' as const, tool_use_id: r.callId, content: r.content, is_error: r.isError })),
        });
        return call();
      },
    };
  }
}
