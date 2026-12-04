---
'@posthog/openclaw': minor
---

Use posthog-node 6, which sends events through capture v1. A session-derived distinct id over 200 UTF-8 bytes is now sent as its SHA-256 hash (`sha256:<hex>`), because capture v1 drops events with longer distinct ids.
