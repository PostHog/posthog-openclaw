---
'@posthog/openclaw': patch
---

Privacy mode now covers `$ai_error`. With `privacyMode: true`, a failed generation or trace sends `Error` and a failed tool sends `ToolError` instead of the error text, which could hold the tool's full output.
