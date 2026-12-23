# @posthog/openclaw

## 0.5.1

### Patch Changes

- bf6a748: Privacy mode now covers `$ai_error`. With `privacyMode: true`, `$ai_error` no longer holds the error text, which could repeat prompts and tool output. A failed generation sends the error's name, code and type when OpenClaw reports them, and `Error` otherwise. An aborted generation sends `Aborted`. A failed tool sends `ToolError` and a failed trace sends `Error`.

## 0.5.0

### Minor Changes

- 4059fca: Require `openclaw >= 2026.6.6` to exclude versions affected by published security advisories, both as the peer dependency and as `openclaw.install.minHostVersion` so older hosts skip the plugin. Import `onDiagnosticEvent` from `openclaw/plugin-sdk/diagnostic-runtime`, since newer OpenClaw releases no longer export the `openclaw/plugin-sdk` root.

## 0.4.0

### Minor Changes

- 0600a7a: Use posthog-node 6, which sends events through PostHog's v1 capture API. `$ai_generation`, `$ai_span` and `$ai_trace` events now go through `captureAi()` to `/i/v1/ai/events`. If `host` points at your own reverse proxy, it must forward `/i/v1/ai/events` and pass the `Authorization` header through. Forward only the PostHog project token in `Authorization`, and strip any other value, such as session tokens your app adds to its own requests. A session-derived distinct id over 200 UTF-8 bytes is now sent as its SHA-256 hash (`sha256:<hex>`), because capture v1 drops events with longer distinct ids.

## 0.3.0

### Minor Changes

- 3553f4c: Require Node.js >=22.22.0.

## 0.2.5

### Patch Changes

- 477b6fa: Fall back to the `POSTHOG_HOST` environment variable when `host` is not set in the plugin config, so self-hosted and EU-hosted users can configure the instance URL via the environment. Surrounding whitespace in a configured `host` (or `POSTHOG_HOST`) is trimmed.

## 0.2.4

### Patch Changes

- db10272: Fall back to the `POSTHOG_API_KEY` environment variable when `apiKey` is not set (or blank) in the plugin config, make `apiKey` optional in the config schema so the plugin loads cleanly without an inline key, and add a `schemaCacheKey` to avoid duplicate AJV schema registration on plugin reload.

## 0.2.3

### Patch Changes

- 21356df: Ship compiled JavaScript runtime output and OpenClaw runtime metadata in the published npm package.

## 0.2.2

### Patch Changes

- fa25083: Fix LLM event capture in short-lived CLI agent runs.

    The PostHog client was only constructed inside `api.registerService({ start() })`, which only runs in the long-running OpenClaw gateway process. CLI invocations such as `openclaw agent --agent main -m "..."` load the plugin in a fresh Node process that fires `llm_input` / `llm_output` / `after_tool_call` hooks and then exits — `start()` never runs there, so `client` stayed `null` and every capture silently short-circuited.

    The fix:

    - Lazily construct the PostHog client via a new `ensureClient()` helper. The gateway path still calls it from `registerService.start()`; CLI runs call it from inside each hook before capturing.
    - Move the `onDiagnosticEvent` subscription into `ensureClient()` so trace capture works in both contexts.
    - Install a single shared `process.once('beforeExit', ...)` listener (tracked via a module-level registry of active clients) that flushes pending events before short-lived CLI processes exit, without leaking listeners across plugin instances or tests.

    Verified end-to-end against `https://us.posthog.com`: `openclaw agent` runs now produce `$ai_generation` events with the full `$ai_*` property set (model, provider, trace id, input/output tokens, latency, cost, etc.).

    Note for users with non-bundled installs: because `llm_input` / `llm_output` are conversation hooks, OpenClaw's loader also requires `plugins.entries.posthog.hooks.allowConversationAccess: true` in `~/.openclaw/openclaw.json` for the hooks to register. The README should document this.

## 0.2.1

### Patch Changes

- 2a0a145: Fix memory leak in cleanupStaleRuns where traces, generationSpans, and traceTokens maps were never evicted for stale sessions

## 0.2.0

### Minor Changes

- 8573663: Add $ai_lib_version property to all AI events

## 0.1.0

### Minor Changes

- 40d2c18: Release 0.1.0 with openclaw.extensions field and plugin manifest for proper plugin installation via `openclaw plugins install @posthog/openclaw`
