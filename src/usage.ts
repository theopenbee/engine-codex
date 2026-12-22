import type { TokenUsage } from "@theopenbee/engine-sdk";

type JsonObject = Record<string, unknown>;

export interface Counts {
  input: number;
  output: number;
  cached: number;
  cacheWrite: number;
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function numberOrZero(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function emptyCounts(): Counts {
  return { input: 0, output: 0, cached: 0, cacheWrite: 0 };
}

export function readCounts(value: unknown): Counts | undefined {
  if (!isObject(value)) return undefined;
  return {
    input: numberOrZero(value.input_tokens),
    output: numberOrZero(value.output_tokens),
    cached: numberOrZero(value.cached_input_tokens),
    cacheWrite: numberOrZero(value.cache_write_input_tokens),
  };
}

export function plusCounts(a: Counts, b: Counts): Counts {
  return { input: a.input + b.input, output: a.output + b.output, cached: a.cached + b.cached, cacheWrite: a.cacheWrite + b.cacheWrite };
}

export function minusCounts(a: Counts, b: Counts): Counts {
  return { input: a.input - b.input, output: a.output - b.output, cached: a.cached - b.cached, cacheWrite: a.cacheWrite - b.cacheWrite };
}

export function sameTotals(a: Counts, b: Counts): boolean {
  return a.input === b.input && a.output === b.output && a.cached === b.cached;
}

export function addCounts(target: TokenUsage, counts: Counts): void {
  target.input_tokens += counts.input - counts.cached - counts.cacheWrite;
  target.output_tokens += counts.output;
  target.cache_read_tokens += counts.cached;
  target.cache_creation_tokens += counts.cacheWrite;
}

export function nonNegative(usage: TokenUsage): TokenUsage {
  return {
    model: usage.model,
    input_tokens: Math.max(0, usage.input_tokens),
    output_tokens: Math.max(0, usage.output_tokens),
    cache_creation_tokens: Math.max(0, usage.cache_creation_tokens),
    cache_read_tokens: Math.max(0, usage.cache_read_tokens),
  };
}
