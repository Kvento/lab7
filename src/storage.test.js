import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  STORAGE_KEY,
  loadServerUrl,
  normalizeServerUrl,
  saveServerUrl,
} from './storage.js'

describe('storage functions', () => {
  beforeEach(() => {
    const storage = {}

    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key) => storage[key] ?? null),

      setItem: vi.fn((key, value) => {
        storage[key] = value
      }),

      clear: vi.fn(() => {
        Object.keys(storage).forEach((key) => delete storage[key])
      }),
    })
  })

  it('removes spaces and trailing slash from server URL', () => {
    expect(
      normalizeServerUrl('  http://localhost:8000/  '),
    ).toBe('http://localhost:8000')
  })

  it('saves server URL to localStorage', () => {
    saveServerUrl('http://localhost:8000/')

    expect(localStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      'http://localhost:8000',
    )
  })

  it('loads server URL from localStorage', () => {
    localStorage.getItem.mockReturnValue(
      'http://localhost:8000',
    )

    expect(loadServerUrl()).toBe(
      'http://localhost:8000',
    )
  })

  it('returns empty string when server URL is not saved', () => {
    localStorage.getItem.mockReturnValue(null)

    expect(loadServerUrl()).toBe('')
  })
})
