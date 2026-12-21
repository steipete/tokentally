import {
  resolveLiteLlmMaxInputTokens,
  resolveLiteLlmMaxOutputTokens,
  resolveLiteLlmPricing,
} from "../src/node/litellm.js";

describe("tokentally/node litellm", () => {
  it("resolves pricing and output limit from catalog", () => {
    const catalog = {
      "openai/gpt-5.2": {
        input_cost_per_token: 1 / 1_000_000,
        output_cost_per_token: 2 / 1_000_000,
        cache_read_input_token_cost: 0.1 / 1_000_000,
        cache_creation_input_token_cost: 1.25 / 1_000_000,
        max_output_tokens: 1234,
      },
    };
    expect(resolveLiteLlmPricing(catalog, "openai/gpt-5.2")).toEqual({
      inputUsdPerToken: 1 / 1_000_000,
      outputUsdPerToken: 2 / 1_000_000,
      cachedInputUsdPerToken: 0.1 / 1_000_000,
      cacheCreationInputUsdPerToken: 1.25 / 1_000_000,
    });
    expect(resolveLiteLlmMaxOutputTokens(catalog, "openai/gpt-5.2")).toBe(1234);
  });

  it.each(["sample_spec", "openai/sample_spec"])("ignores LiteLLM metadata for %s", (id) => {
    const catalog = {
      sample_spec: {
        input_cost_per_token: 1,
        output_cost_per_token: 2,
        max_input_tokens: 3,
        max_tokens: 4,
      },
    };
    expect(resolveLiteLlmPricing(catalog, id)).toBeNull();
    expect(resolveLiteLlmMaxInputTokens(catalog, id)).toBeNull();
    expect(resolveLiteLlmMaxOutputTokens(catalog, id)).toBeNull();
  });

  it("keeps exact limits but falls back to valid unprefixed prices", () => {
    const catalog = {
      "openai/model": { input_cost_per_token: 0, output_cost_per_token: 0, max_tokens: "128" },
      model: { input_cost_per_token: 1, output_cost_per_token: 2, max_output_tokens: 64 },
    };
    expect(resolveLiteLlmMaxOutputTokens(catalog, "openai/model")).toBe(128);
    expect(resolveLiteLlmPricing(catalog, "openai/model")).toEqual({
      inputUsdPerToken: 1,
      outputUsdPerToken: 2,
    });
  });
});
