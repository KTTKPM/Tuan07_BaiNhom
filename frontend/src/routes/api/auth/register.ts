import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { proxyJson, services } from '#/lib/api'

export const Route = createFileRoute('/api/auth/register')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.json()
        return proxyJson(`${services().USER_SERVICE_URL}/api/users/register`, { method: 'POST', body })
      },
    },
  },
  component: () => json({ ok: true }),
})
