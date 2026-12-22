---
'@posthog/openclaw': patch
---

Privacy mode now covers `$ai_error`. With `privacyMode: true`, `$ai_error` no longer holds the error text, which could repeat prompts and tool output. A failed generation sends the error's name, code and type when OpenClaw reports them, and `Error` otherwise. An aborted generation sends `Aborted`. A failed tool sends `ToolError` and a failed trace sends `Error`.
