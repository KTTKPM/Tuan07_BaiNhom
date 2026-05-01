import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { proxyJson, services } from '#/lib/api'

export const Route = createFileRoute('/api/bookings')({
  server: {
    handlers: {
      GET: async () => proxyJson(`${services().BOOKING_SERVICE_URL}/bookings`, { method: 'GET' }),
      POST: async ({ request }) => {
        const body = await request.json()
        return proxyJson(`${services().BOOKING_SERVICE_URL}/bookings`, { method: 'POST', body })
      },
    },
  },
  component: () => json({ ok: true }),
})
