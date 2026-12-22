import { describe, expect, test } from 'vitest'
import { summarizeErrorForPrivacy } from './utils.js'

describe('summarizeErrorForPrivacy', () => {
    const secret = 'cat .env: API_KEY=hunter2'

    test('keeps the error name and code from the last diagnostic', () => {
        const message = {
            stopReason: 'error',
            errorMessage: secret,
            diagnostics: [
                { type: 'input_transformations', timestamp: 1, details: { note: secret } },
                {
                    type: 'provider_transport_failure',
                    timestamp: 2,
                    error: { name: 'APIConnectionError', message: secret, stack: secret, code: 'ECONNRESET' },
                    details: { note: secret },
                },
            ],
        }

        expect(summarizeErrorForPrivacy(message)).toBe('APIConnectionError ECONNRESET')
    })

    test('keeps a numeric code and the message error code', () => {
        const message = { diagnostics: [{ error: { message: secret, code: 429 } }], errorCode: 'rate_limit_exceeded' }

        expect(summarizeErrorForPrivacy(message)).toBe('Error 429 rate_limit_exceeded')
    })

    test('keeps the error code and type of a provider HTTP failure', () => {
        const message = {
            stopReason: 'error',
            errorMessage: `529: ${secret}`,
            errorCode: '529',
            errorType: 'overloaded_error',
            errorBody: secret,
        }

        expect(summarizeErrorForPrivacy(message)).toBe('Error 529 overloaded_error')
    })

    test('ignores the placeholder name of a diagnostic built from a string', () => {
        const message = {
            stopReason: 'error',
            errorMessage: secret,
            errorCode: 'ECONNRESET',
            diagnostics: [
                {
                    type: 'provider_transport_failure',
                    timestamp: 1,
                    error: { name: 'ThrownValue', message: secret },
                    details: { eventsEmitted: false, phase: 'before_message_stream_start' },
                },
            ],
        }

        expect(summarizeErrorForPrivacy(message)).toBe('Error ECONNRESET')
    })

    test('skips the diagnostic of a transport failure that fell back to another transport', () => {
        const message = {
            stopReason: 'error',
            errorMessage: secret,
            errorCode: 'rate_limit_exceeded',
            diagnostics: [
                {
                    type: 'provider_transport_failure',
                    timestamp: 1,
                    error: { name: 'TypeError', message: secret, code: 'ECONNREFUSED' },
                    details: { configuredTransport: 'auto', fallbackTransport: 'sse' },
                },
            ],
        }

        expect(summarizeErrorForPrivacy(message)).toBe('Error rate_limit_exceeded')
    })

    test('labels an aborted message as aborted', () => {
        const message = { stopReason: 'aborted', errorMessage: secret, errorCode: 'ABORT_ERR', errorType: secret }

        expect(summarizeErrorForPrivacy(message)).toBe('Aborted')
    })

    test('leaves out a name or code that is not a plain token', () => {
        const message = {
            diagnostics: [{ error: { name: secret, message: secret, code: secret } }],
            errorCode: secret,
            errorType: secret,
        }

        expect(summarizeErrorForPrivacy(message)).toBe('Error')
    })

    test('falls back to a fixed label without structured fields', () => {
        expect(summarizeErrorForPrivacy({ stopReason: 'error', errorMessage: secret })).toBe('Error')
        expect(summarizeErrorForPrivacy(secret)).toBe('Error')
        expect(summarizeErrorForPrivacy(null)).toBe('Error')
    })
})
