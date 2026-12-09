---
'@posthog/openclaw': minor
---

Require `openclaw >= 2026.6.6` to exclude versions affected by published security advisories, and import `onDiagnosticEvent` from `openclaw/plugin-sdk/diagnostic-runtime`, since newer OpenClaw releases no longer export the `openclaw/plugin-sdk` root.
