import { afterEach, describe, expect, test, vi } from 'vitest'
import { PostHog } from 'posthog-node'

const originalTimezone = process.env.TZ

afterEach(() => {
    vi.useRealTimers()
    if (originalTimezone === undefined) {
        delete process.env.TZ
    } else {
        process.env.TZ = originalTimezone
    }
})

describe('posthog-node event timestamps', () => {
    test('serializes SDK-generated event and batch timestamps as UTC ISO strings', async () => {
        process.env.TZ = 'America/Los_Angeles'
        vi.useFakeTimers()
        vi.setSystemTime(new Date('2025-01-15T12:34:56.789-08:00'))

        const requests: Array<{ url: string; body?: unknown }> = []
        const client = new PostHog('phc_test', {
            host: 'https://example.com',
            captureAiCompression: 'none',
            flushAt: 1,
            fetch: async (url, options) => {
                requests.push({ url: String(url), body: options.body })
                return new Response('{"results":{}}', { status: 200 })
            },
        })

        client.captureAi({ distinctId: 'user-1', event: '$ai_generation', properties: {} })
        await client.shutdown()

        expect(requests).toHaveLength(1)
        expect(new URL(requests[0]!.url).pathname).toBe('/i/v1/ai/events')
        const payload = JSON.parse(String(requests[0]!.body))
        expect(payload.created_at).toBe('2025-01-15T20:34:56.789Z')
        expect(payload.batch[0].timestamp).toBe('2025-01-15T20:34:56.789Z')
    })
})
