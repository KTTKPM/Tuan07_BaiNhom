type ProxyOptions = { method: string; body?: unknown }

const DEFAULTS = {
  USER_SERVICE_URL: process.env.USER_SERVICE_URL ?? 'http://user-service:8081',
  MOVIE_SERVICE_URL: process.env.MOVIE_SERVICE_URL ?? 'http://movie-service:8082',
  BOOKING_SERVICE_URL: process.env.BOOKING_SERVICE_URL ?? 'http://booking-service:8083',
}

export async function proxyJson(url: string, options: ProxyOptions) {
  const res = await fetch(url, {
    method: options.method,
    headers: { 'Content-Type': 'application/json' },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  const text = await res.text()
  return new Response(text, {
    status: res.status,
    headers: { 'Content-Type': res.headers.get('content-type') ?? 'application/json' },
  })
}

export function services() {
  return DEFAULTS
}
