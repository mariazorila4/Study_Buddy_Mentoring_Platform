import { describe, it, expect, vi, afterEach } from 'vitest'
import { apiRequest } from '../client'

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('apiRequest', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('calls /api + path and returns the JSON body', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { status: 'ok' }))
    vi.stubGlobal('fetch', fetchMock)

    const body = await apiRequest('/health')

    expect(fetchMock).toHaveBeenCalledWith('/api/health', {})
    expect(body).toEqual({ status: 'ok' })
  })

  it('rejects with the status and the API error message on a 500 response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(500, { error: 'Eroare internă' })))

    await expect(apiRequest('/health')).rejects.toMatchObject({
      status: 500,
      message: 'Eroare internă',
    })
  })

  it('rejects with status 0 when the server does not respond', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(apiRequest('/health')).rejects.toMatchObject({ status: 0 })
  })
})
