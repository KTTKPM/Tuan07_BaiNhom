export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8085'

export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, init)
  const raw = await response.text()
  const data = raw ? JSON.parse(raw) : null
  if (!response.ok) {
    const message = data?.message ?? `Request failed with status ${response.status}`
    throw new Error(message)
  }
  return data as T
}
