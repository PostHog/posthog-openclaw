---
'@posthog/openclaw': minor
---

Use posthog-node 6, which sends events through PostHog's v1 capture API. `$ai_generation`, `$ai_span` and `$ai_trace` events now go through `captureAi()` to `/i/v1/ai/events`. If `host` points at your own reverse proxy, it must forward `/i/v1/ai/events` and pass the `Authorization` header through. Forward only the PostHog project token in `Authorization`, and strip any other value, such as session tokens your app adds to its own requests. A session-derived distinct id over 200 UTF-8 bytes is now sent as its SHA-256 hash (`sha256:<hex>`), because capture v1 drops events with longer distinct ids.
