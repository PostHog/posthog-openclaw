---
'@posthog/openclaw': minor
---

Require `openclaw >= 2026.6.6` to exclude versions affected by published security advisories, both as the peer dependency and as `openclaw.install.minHostVersion` so older hosts skip the plugin. Import `onDiagnosticEvent` from `openclaw/plugin-sdk/diagnostic-runtime`, since newer OpenClaw releases no longer export the `openclaw/plugin-sdk` root.
