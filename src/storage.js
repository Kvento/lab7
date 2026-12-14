export const STORAGE_KEY = 'plant-care-server-url'

export function normalizeServerUrl(url) {
  return url.trim().replace(/\/$/, '')
}

export function saveServerUrl(url) {
  const normalized = normalizeServerUrl(url)
  localStorage.setItem(STORAGE_KEY, normalized)
  return normalized
}

export function loadServerUrl() {
  return localStorage.getItem(STORAGE_KEY) || ''
}
