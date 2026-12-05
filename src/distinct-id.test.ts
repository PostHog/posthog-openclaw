import { describe, expect, test } from 'vitest'
import type { DiagnosticMessageProcessedEvent, PluginHookLlmOutputEvent } from './openclaw-types.js'
import { buildAiGeneration, buildAiSpan, buildAiTrace } from './events.js'
import type { RunState } from './types.js'

const MAX_DISTINCT_ID_BYTES = 200
const longSessionKey = `telegram:${'é'.repeat(150)}`
const longSessionId = `${longSessionKey}:abc12345`
const bytes = (value: string) => Buffer.byteLength(value, 'utf8')

const runState: RunState = {
    traceId: 'trace-1',
    spanId: 'span-1',
    startTime: Date.now(),
    model: 'gpt-4o',
    provider: 'openai',
    input: [],
    sessionKey: longSessionKey,
    sessionId: longSessionId,
}
const output: PluginHookLlmOutputEvent = {
    runId: 'run-1',
    sessionId: 'sess-1',
    provider: 'openai',
    model: 'gpt-4o',
    assistantTexts: [],
}
const diagnostic = {
    type: 'message.processed',
    sessionKey: longSessionKey,
    outcome: 'success',
} as DiagnosticMessageProcessedEvent

describe('session-derived distinct ids', () => {
    test('an id over 200 UTF-8 bytes becomes a stable hash every event shares', () => {
        expect(bytes(longSessionId)).toBeGreaterThan(MAX_DISTINCT_ID_BYTES)

        const generation = buildAiGeneration(runState, output, false)
        const span = buildAiSpan(
            'trace-1',
            'span-1',
            { toolName: 'read', params: {} },
            { toolName: 'read', sessionKey: longSessionKey },
            false,
            longSessionId
        )
        const trace = buildAiTrace('trace-1', diagnostic, undefined, longSessionId)

        expect(bytes(generation.distinctId)).toBeLessThanOrEqual(MAX_DISTINCT_ID_BYTES)
        expect(span.distinctId).toBe(generation.distinctId)
        expect(trace.distinctId).toBe(generation.distinctId)
        expect(
            buildAiGeneration({ ...runState, sessionId: `${longSessionKey}:other123` }, output, false).distinctId
        ).not.toBe(generation.distinctId)
        expect(generation.properties.$ai_session_id).toBe(longSessionId)
    })

    test('an id of 200 UTF-8 bytes or fewer is sent unchanged', () => {
        const sessionId = 'telegram:123:abc12345'
        expect(buildAiGeneration({ ...runState, sessionId }, output, false).distinctId).toBe(sessionId)
    })
})
