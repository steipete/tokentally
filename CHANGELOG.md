# Changelog

## Unreleased

- Update Oxfmt, Oxlint and Vite for development on Node.js 24 and later. Thanks @dependabot (#78).

## 0.2.2 (2026-12-22)

**Highlights:** Cost estimates could be too high or too low when providers reported cache reads in camelCase. TokenTally now prices those reads correctly and counts nested camelCase reasoning tokens.

- Core API: count camelCase provider cache reads and nested reasoning details like their snake_case equivalents
- Catalogs: reject blank LiteLLM cache overrides and missing or blank OpenRouter keys before I/O, preserve usable prices on blank-only refreshes and avoid empty model fallbacks
- Tooling: use TypeScript 7 directly for both type checking and declaration generation

## 0.2.1 (2026-12-21)

**Highlights:** Inferred token totals now count uncached input, cache reads, and cache writes exactly once. Catalog lookups skip blank OpenRouter model IDs and LiteLLM sample metadata.

- Core API: count explicit uncached input, cache reads, and cache writes once each when inferring totals, including payloads with only an uncached count
- Node helpers: skip blank OpenRouter model IDs and retry after a nonempty catalog contains no usable IDs
- Node helpers: exclude LiteLLM `sample_spec` metadata from model pricing and token limits
- Tooling: update pnpm 11, Node 24 types, TypeScript, Oxfmt, Oxlint, PostCSS, tsdown, and Vite with the two-day cooldown (#72, thanks @dependabot[bot])
- Tooling: refresh compatible Node 24 types, Vitest, Oxfmt, Oxlint, type-aware linting, PostCSS, tsdown, Vite, and transitive dependencies while retaining pnpm 11 and the 48-hour cooldown (thanks @dependabot[bot])
- Docs: describe the released 0.2.0 cache-accounting behavior without calling it upcoming

## 0.2.0 (2026-12-05)

**Highlights:** Breaking: ambiguous cache-bearing usage now throws; normalize provider payloads or supply uncached counts to prevent double billing. Preserve usable catalog pricing on malformed refreshes and fix a development-tool denial of service.

- Breaking: ambiguous manual cache-bearing usage now throws a `TypeError` (or rejects a tally) instead of returning an inflated estimate with a warning, even without pricing; migrate by normalizing the original provider payload or supplying `uncachedInputTokens`
- Core API: require explicit uncached counts for cache-bearing usage in types, estimates, and tallies by default, preventing ambiguous cached-token double billing; normalize original provider payloads with `normalizeTokenUsage()` (thanks @devYRPauli for the report)
- Node helpers: reject unusable LiteLLM catalog objects before caching so malformed refreshes preserve working pricing and remain retryable
- Tooling: update Vite to 8.3.3, pnpm 11 to 11.28.5, and all source-map-js paths to 1.2.2 to fix a development-tool denial of service, retaining the two-day dependency cooldown (thanks @dependabot[bot])
- Tooling: refresh the remaining compatible formatter and locked dependency updates while retaining Node 24 types, pnpm 11, and the 48-hour cooldown (thanks @dependabot[bot])
- Tooling: refresh compatible Vitest, formatter, lint, and transitive dependencies while retaining pnpm 11, Node 24 types, and the 48-hour cooldown (#67, thanks @dependabot[bot])
- Tooling: refresh Oxfmt, Oxlint, type-aware linting, tsdown, Vite, and compatible transitive dependencies while retaining pnpm 11, Node 24 types, and the 48-hour cooldown (#66, thanks @dependabot[bot])
- Tooling: refresh Vitest, tsdown, Oxfmt, Oxlint, PostCSS, and compatible transitive dependencies while retaining Node 24 types, pnpm 11, and the 48-hour cooldown (#64, thanks @dependabot[bot])
- Tooling: refresh compatible build, lint, test, and package-validation dependencies while retaining Node 24 types, pnpm 11, and the 48-hour release cooldown (#63, thanks @dependabot[bot])
- Tooling: update Node 24 types, Vitest and coverage, Oxfmt, Oxlint, PostCSS, tsdown, and Vite with their transitive dependencies (thanks @dependabot[bot])
- Tooling: refresh Node 24 types, Vitest and coverage, Oxfmt, Oxlint, Vite, PostCSS, package validation, pnpm 11, and transitive dependencies (thanks @dependabot[bot])

### Compatibility

- Keep `requireExplicitUncachedInputTokens` as a deprecated no-op alias: omitted, `true`, and `false` all enforce validation; deprecated warning types and result fields remain for source compatibility but warnings are no longer emitted
- Provider-normalized usage, explicit uncached counts, and cache-free usage retain their existing accounting

## 0.1.7 (2026-09-13)

**Highlights:** Keep catalog pricing available, fix model-key accounting, and refresh development tooling.

- Node helpers: retain fetched LiteLLM pricing when disk caching is unavailable and avoid conditional requests without a usable cached catalog
- Core API: handle model IDs such as `__proto__` and `constructor` safely in tallies and catalog maps, and ignore inherited lookup entries
- Node helpers: validate OpenRouter responses before caching, skip malformed rows, and start cache TTL after fetch completion
- CI: validate built package exports on Node 24 and 26, build once per job, and enforce a two-day dependency release cooldown
- Tooling: align Node type definitions with the supported Node 24 runtime floor
- CI: keep pnpm on the maintained 11.x release line so Dependabot can update dependencies without a blocked native-binary bootstrap download
- Tooling: refresh Node types, Oxfmt, Oxlint, Vite, and their transitive dependencies

## 0.1.6 (2026-09-07)

**Highlights:** Detect ambiguous cached-token accounting while preserving existing default totals.

- Core API: add opt-in `requireExplicitUncachedInputTokens` validation to estimates and tallies, and return one structured warning per ambiguous result by default without console logging (thanks @devYRPauli)
- Docs: explain inclusive OpenAI and additive Anthropic cache counts, explicit-count migration, and the planned future strict default whose major/minor version and timing remain undecided

## 0.1.5 - 2026-09-05

- Tooling: refresh the test and coverage runner, build and package validation tools, Node types, formatter, linter, Vite, PostCSS, pnpm, and transitive dependencies

## 0.1.4 (2026-08-09)

**Highlight:** cached tokens are now priced. If your workload uses prompt
caching, previous versions under-reported its cost — sometimes dramatically.

- Core API: price cache-read and cache-creation tokens from catalog rates. Cache tokens were previously counted but never billed, so a request with 100 input, 50 output and 520 cache tokens priced only 150 of them. Rates come from the LiteLLM and OpenRouter catalogs; when a provider publishes no cache rate, the ordinary input rate applies rather than treating billed tokens as free (thanks @devYRPauli)
- Docs: rewrite the README around installation, first use, and catalog pricing
- Tooling: refresh the formatter, linter, package validation, types, CSS, and Vite toolchain

## 0.1.3 (2026-08-01)

- Core API: count Anthropic cache reads and writes toward inferred token totals (thanks @devYRPauli)
- Tooling: update development dependencies and pnpm

## 0.1.2 (2026-07-01)

- Core API: normalize nested provider usage details such as cached input tokens and reasoning tokens (thanks @kiranmagic7)
- Node helpers: fix OpenRouter string pricing parsing while preserving numeric catalog compatibility (thanks @devYRPauli)
- Packaging: bundle ESM and declarations with the Rolldown-powered tsdown toolchain

## 0.1.1 (2025-12-23)

- Tooling: bump pnpm to 10.26.1
- Docs: expand releasing checklist
- Packaging: publish prebuilt dist on npm

## 0.1.0 (2025-12-19)

- Core API: normalize token usage across common provider payload shapes (`normalizeTokenUsage`)
- Core API: pricing helpers (`pricingFromUsdPerMillion`, `pricingFromUsdPerToken`, `resolvePricingFromMap`)
- Core API: cost estimation + aggregation (`estimateUsdCost`, `tallyCosts`)
- Node helpers: LiteLLM catalog loader with on-disk cache + pricing/limit resolvers (`tokentally/node`)
- Node helpers: OpenRouter catalog fetch + pricing map helpers (`tokentally/node`)
- Tooling: Biome formatting/lint, oxlint (type-aware) enforced warning-free, Vitest tests + coverage
- CI: GitHub Actions on Node 20/22 via pnpm
