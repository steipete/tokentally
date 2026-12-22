import { normalizeTokenUsage } from "../src/usage.js";

describe("normalizeTokenUsage", () => {
  it("returns null for non-objects", () => {
    expect(normalizeTokenUsage(null)).toBeNull();
    expect(normalizeTokenUsage(undefined)).toBeNull();
    expect(normalizeTokenUsage("x")).toBeNull();
    expect(normalizeTokenUsage(123)).toBeNull();
  });

  it.each([
    [{ uncachedInputTokens: 40 }, 40],
    [{ inputTokens: 200, uncachedInputTokens: 120, outputTokens: 30 }, 230],
    [{ inputTokens: 200, uncachedInputTokens: 120, cachedInputTokens: 20, outputTokens: 30 }, 230],
    [{ uncached_input_tokens: 40, output_tokens: 5 }, 45],
    [{ inputTokens: 120, uncachedInputTokens: 120, cachedInputTokens: 80, outputTokens: 30 }, 230],
    [{ inputTokens: 200, uncachedInputTokens: 120, cachedInputTokens: 80, outputTokens: 30 }, 230],
    [{ uncachedInputTokens: 0, cachedInputTokens: 8, cacheCreationInputTokens: 3 }, 11],
    [{ uncachedInputTokens: 0, cachedInputTokens: 8, totalTokens: 42 }, 42],
  ] as const)("counts explicit input components once for %j", (raw, totalTokens) => {
    expect(normalizeTokenUsage(raw)?.totalTokens).toBe(totalTokens);
  });

  it("preserves the explicit count when no provider input field exists", () => {
    expect(normalizeTokenUsage({ uncached_input_tokens: 40 })).toEqual({
      inputTokens: 0,
      outputTokens: 0,
      uncachedInputTokens: 40,
      totalTokens: 40,
    });
  });

  it("normalizes AI SDK style usage", () => {
    expect(normalizeTokenUsage({ promptTokens: 10, completionTokens: 3, totalTokens: 13 })).toEqual(
      { inputTokens: 10, outputTokens: 3, totalTokens: 13 },
    );
  });

  it("normalizes OpenAI responses usage", () => {
    expect(
      normalizeTokenUsage({
        input_tokens: 100,
        output_tokens: 20,
        reasoning_tokens: 5,
        total_tokens: 125,
      }),
    ).toEqual({ inputTokens: 100, outputTokens: 20, reasoningTokens: 5, totalTokens: 125 });
  });

  it("normalizes nested OpenAI usage details", () => {
    expect(
      normalizeTokenUsage({
        prompt_tokens: 100,
        completion_tokens: 20,
        total_tokens: 120,
        prompt_tokens_details: { cached_tokens: 40 },
        completion_tokens_details: { reasoning_tokens: 7 },
      }),
    ).toEqual({
      inputTokens: 100,
      outputTokens: 20,
      uncachedInputTokens: 60,
      cachedInputTokens: 40,
      reasoningTokens: 7,
      totalTokens: 120,
    });
  });

  it("normalizes nested Responses API usage details", () => {
    expect(
      normalizeTokenUsage({
        input_tokens: 150,
        output_tokens: 30,
        total_tokens: 180,
        input_tokens_details: { cached_tokens: 25 },
        output_tokens_details: { reasoning_tokens: 12 },
      }),
    ).toEqual({
      inputTokens: 150,
      outputTokens: 30,
      uncachedInputTokens: 125,
      cachedInputTokens: 25,
      reasoningTokens: 12,
      totalTokens: 180,
    });
  });

  it("accepts top-level cached input token aliases", () => {
    expect(normalizeTokenUsage({ inputTokens: 10, cached_input_tokens: 4 })).toEqual({
      inputTokens: 10,
      outputTokens: 0,
      uncachedInputTokens: 6,
      cachedInputTokens: 4,
      totalTokens: 10,
    });
  });

  it("does not double-count nested reasoning when inferring totals", () => {
    expect(
      normalizeTokenUsage({
        prompt_tokens: 100,
        completion_tokens: 25,
        completion_tokens_details: { reasoning_tokens: 8 },
      }),
    ).toEqual({
      inputTokens: 100,
      outputTokens: 25,
      reasoningTokens: 8,
      totalTokens: 125,
    });
  });

  it("fills missing totals", () => {
    expect(normalizeTokenUsage({ prompt_tokens: 7, completion_tokens: 2 })).toEqual({
      inputTokens: 7,
      outputTokens: 2,
      totalTokens: 9,
    });
  });

  it("treats missing input/output as 0 but keeps total when provided", () => {
    expect(normalizeTokenUsage({ total_tokens: 9 })).toEqual({
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 9,
    });
  });

  it("floors non-integer values", () => {
    expect(normalizeTokenUsage({ promptTokens: 1.9, completionTokens: 2.1 })).toEqual({
      inputTokens: 1,
      outputTokens: 2,
      totalTokens: 3,
    });
  });

  it("counts Anthropic top-level cache tokens toward the total", () => {
    // Anthropic's `input_tokens` is the uncached remainder, so the cache
    // fields add to the prompt size rather than being a subset of it.
    expect(
      normalizeTokenUsage({
        input_tokens: 100,
        output_tokens: 50,
        cache_creation_input_tokens: 20,
        cache_read_input_tokens: 500,
      }),
    ).toEqual({
      inputTokens: 100,
      outputTokens: 50,
      uncachedInputTokens: 100,
      cachedInputTokens: 500,
      cacheCreationInputTokens: 20,
      totalTokens: 670,
    });
  });

  it("keeps OpenAI nested cached tokens out of the total", () => {
    // OpenAI's cached_tokens is already included in prompt_tokens.
    expect(
      normalizeTokenUsage({
        prompt_tokens: 100,
        completion_tokens: 50,
        prompt_tokens_details: { cached_tokens: 80 },
      }),
    ).toEqual({
      inputTokens: 100,
      outputTokens: 50,
      uncachedInputTokens: 20,
      cachedInputTokens: 80,
      totalTokens: 150,
    });
  });

  it("prefers an explicit total over the inferred one", () => {
    expect(
      normalizeTokenUsage({
        input_tokens: 100,
        output_tokens: 50,
        cache_read_input_tokens: 500,
        total_tokens: 999,
      }),
    ).toEqual({
      inputTokens: 100,
      outputTokens: 50,
      uncachedInputTokens: 100,
      cachedInputTokens: 500,
      totalTokens: 999,
    });
  });
});

describe("camelCase provider details", () => {
  it.each([
    {
      promptTokens: 1000,
      completionTokens: 50,
      promptTokensDetails: { cachedTokens: 400 },
      completionTokensDetails: { reasoningTokens: 5 },
    },
    {
      inputTokens: 1000,
      outputTokens: 50,
      inputTokensDetails: { cachedTokens: 400 },
      outputTokensDetails: { reasoningTokens: 5 },
    },
  ])("counts nested inclusive cache and reasoning once", (raw) => {
    expect(normalizeTokenUsage(raw)).toEqual({
      inputTokens: 1000,
      outputTokens: 50,
      uncachedInputTokens: 600,
      cachedInputTokens: 400,
      reasoningTokens: 5,
      totalTokens: 1050,
    });
  });
  it("adds top-level Anthropic cache reads and writes", () => {
    expect(
      normalizeTokenUsage({
        inputTokens: 1000,
        outputTokens: 50,
        cacheReadInputTokens: 400,
        cacheCreationInputTokens: 10,
      }),
    ).toEqual({
      inputTokens: 1000,
      outputTokens: 50,
      uncachedInputTokens: 1000,
      cachedInputTokens: 400,
      cacheCreationInputTokens: 10,
      totalTokens: 1460,
    });
  });
});
