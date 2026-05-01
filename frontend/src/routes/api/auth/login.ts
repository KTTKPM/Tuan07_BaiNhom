import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { proxyJson, services } from '#/lib/api'

export const Route = createFileRoute('/api/auth/login')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.json()
        return proxyJson(`${services().USER_SERVICE_URL}/api/users/login`, { method: 'POST', body })
      },
    },
  },
  component: () => json({ ok: true }),
})
