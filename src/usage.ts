import { isRecord } from "./record.js";
import type { TokenUsageNormalized } from "./types.js";

function firstTokenCount(...values: unknown[]): number | null {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) return Math.floor(value);
  }
  return null;
}

/** Normalize common provider token counts. Return null if none are recognized. */
export function normalizeTokenUsage(raw: unknown): TokenUsageNormalized | null {
  if (!isRecord(raw)) return null;

  const details =
    raw.input_tokens_details ??
    raw.prompt_tokens_details ??
    raw.inputTokensDetails ??
    raw.promptTokensDetails;
  const inputDetails = isRecord(details) ? details : undefined;
  const outputDetails =
    raw.output_tokens_details ??
    raw.completion_tokens_details ??
    raw.outputTokensDetails ??
    raw.completionTokensDetails;

  const inputTokens = firstTokenCount(
    raw.inputTokens,
    raw.promptTokens,
    raw.input_tokens,
    raw.prompt_tokens,
    raw.prompt_tokens_total,
  );
  const outputTokens = firstTokenCount(
    raw.outputTokens,
    raw.completionTokens,
    raw.output_tokens,
    raw.completion_tokens,
  );
  // Anthropic excludes top-level cache reads and writes from input_tokens.
  const anthropicCacheRead = firstTokenCount(raw.cache_read_input_tokens, raw.cacheReadInputTokens);
  const cacheCreationInputTokens = firstTokenCount(
    raw.cacheCreationInputTokens,
    raw.cache_creation_input_tokens,
  );
  const cachedInputTokens = firstTokenCount(
    raw.cachedInputTokens,
    raw.cached_input_tokens,
    anthropicCacheRead,
    inputDetails?.cached_tokens,
    inputDetails?.cache_read_input_tokens,
    inputDetails?.cachedTokens,
    inputDetails?.cacheReadInputTokens,
  );
  const topLevelReasoningTokens = firstTokenCount(raw.reasoningTokens, raw.reasoning_tokens);
  const reasoningTokens =
    topLevelReasoningTokens ??
    (isRecord(outputDetails)
      ? firstTokenCount(outputDetails.reasoning_tokens, outputDetails.reasoningTokens)
      : null);
  const totalTokens = firstTokenCount(raw.totalTokens, raw.total_tokens);
  const explicitUncachedInputTokens = firstTokenCount(
    raw.uncachedInputTokens,
    raw.uncached_input_tokens,
  );

  if (
    [
      inputTokens,
      outputTokens,
      explicitUncachedInputTokens,
      cachedInputTokens,
      cacheCreationInputTokens,
      reasoningTokens,
      totalTokens,
    ].every((count) => count == null)
  ) {
    return null;
  }

  const normalizedInput = inputTokens ?? 0;
  const normalizedOutput = outputTokens ?? 0;
  const uncachedInputTokens =
    explicitUncachedInputTokens ??
    (anthropicCacheRead != null || cacheCreationInputTokens != null
      ? normalizedInput
      : cachedInputTokens != null
        ? Math.max(0, normalizedInput - cachedInputTokens)
        : null);
  // An incomplete cache breakdown must not shrink the reported input.
  const creation = cacheCreationInputTokens ?? 0;
  const inferredInput =
    explicitUncachedInputTokens != null
      ? Math.max(normalizedInput, explicitUncachedInputTokens + (cachedInputTokens ?? 0) + creation)
      : normalizedInput + (anthropicCacheRead ?? 0) + creation;
  const inferredTotal = inferredInput + normalizedOutput + (topLevelReasoningTokens ?? 0);

  const counts = {
    inputTokens: normalizedInput,
    outputTokens: normalizedOutput,
    ...(reasoningTokens != null ? { reasoningTokens } : {}),
    totalTokens: totalTokens ?? inferredTotal,
  };
  if (uncachedInputTokens == null) return counts;
  return {
    ...counts,
    uncachedInputTokens,
    ...(cachedInputTokens != null ? { cachedInputTokens } : {}),
    ...(cacheCreationInputTokens != null ? { cacheCreationInputTokens } : {}),
  };
}
