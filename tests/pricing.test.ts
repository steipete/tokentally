import {
  pricingFromUsdPerMillion,
  pricingFromUsdPerToken,
  resolvePricingFromMap,
} from "../src/pricing.js";

describe("pricing", () => {
  it("converts per-million to per-token", () => {
    const pricing = pricingFromUsdPerMillion({
      inputUsdPerMillion: 2,
      outputUsdPerMillion: 10,
      cachedInputUsdPerMillion: 0.2,
      cacheCreationInputUsdPerMillion: 2.5,
    });
    expect(pricing.inputUsdPerToken).toBe(2 / 1_000_000);
    expect(pricing.outputUsdPerToken).toBe(10 / 1_000_000);
    expect(pricing.cachedInputUsdPerToken).toBe(0.2 / 1_000_000);
    expect(pricing.cacheCreationInputUsdPerToken).toBe(2.5 / 1_000_000);
  });

  it.each([-1, NaN, Infinity])("rejects an invalid cache rate of %s", (rate) => {
    expect(() =>
      pricingFromUsdPerMillion({
        inputUsdPerMillion: 1,
        outputUsdPerMillion: 2,
        cachedInputUsdPerMillion: rate,
      }),
    ).toThrow("cachedInputUsdPerMillion");
    expect(() =>
      pricingFromUsdPerToken({
        inputUsdPerToken: 1,
        outputUsdPerToken: 2,
        cacheCreationInputUsdPerToken: rate,
      }),
    ).toThrow("cacheCreationInputUsdPerToken");
  });

  it("accepts per-token pricing", () => {
    const pricing = pricingFromUsdPerToken({ inputUsdPerToken: 0.001, outputUsdPerToken: 0.002 });
    expect(pricing).toEqual({ inputUsdPerToken: 0.001, outputUsdPerToken: 0.002 });
  });

  it("resolves pricing with provider prefix fallbacks", () => {
    const map = {
      "gpt-5.2": pricingFromUsdPerMillion({ inputUsdPerMillion: 1, outputUsdPerMillion: 2 }),
    };
    expect(resolvePricingFromMap(map, "openai/gpt-5.2")).toEqual(map["gpt-5.2"]);
    expect(resolvePricingFromMap(map, "gpt-5.2")).toEqual(map["gpt-5.2"]);
    expect(resolvePricingFromMap(map, "not-in-map")).toBeNull();
  });
});
