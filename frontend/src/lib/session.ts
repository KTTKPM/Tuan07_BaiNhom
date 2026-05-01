const KEY = 'movie-app-auth'

export type Session = {
  accessToken: string
  username: string
  userId?: string | number
}

export function readSession(): Session | null {
  if (typeof window === 'undefined') {
    return null
  }
  if (typeof window.localStorage?.getItem !== 'function') {
    return null
  }
  const raw = window.localStorage.getItem(KEY)
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw) as Session
  } catch {
    return null
  }
}

export function writeSession(session: Session) {
  if (typeof window === 'undefined') {
    return
  }
  if (typeof window.localStorage?.setItem !== 'function') {
    return
  }
  window.localStorage.setItem(KEY, JSON.stringify(session))
}

export function clearSession() {
  if (typeof window === 'undefined') {
    return
  }
  if (typeof window.localStorage?.removeItem !== 'function') {
    return
  }
  window.localStorage.removeItem(KEY)
}
