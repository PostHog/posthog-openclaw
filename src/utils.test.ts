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

    test('leaves out a name or code that is not a plain token', () => {
        const message = { diagnostics: [{ error: { name: secret, message: secret, code: secret } }], errorCode: secret }

        expect(summarizeErrorForPrivacy(message)).toBe('Error')
    })

    test('falls back to a fixed label without structured fields', () => {
        expect(summarizeErrorForPrivacy({ stopReason: 'error', errorMessage: secret })).toBe('Error')
        expect(summarizeErrorForPrivacy(secret)).toBe('Error')
        expect(summarizeErrorForPrivacy(null)).toBe('Error')
    })
})
