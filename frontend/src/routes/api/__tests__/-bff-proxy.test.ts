import { describe, expect, it, vi } from 'vitest'
import { proxyJson } from '#/lib/api'

describe('proxyJson', () => {
  it('forwards method/body and returns upstream JSON', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    )
    vi.stubGlobal('fetch', mockFetch)

    const response = await proxyJson('http://example/api', {
      method: 'POST',
      body: { username: 'u', password: 'p' },
    })

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual({ ok: true })
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })
})
