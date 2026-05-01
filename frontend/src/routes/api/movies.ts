import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { proxyJson, services } from '#/lib/api'

export const Route = createFileRoute('/api/movies')({
  server: {
    handlers: {
      GET: async () => proxyJson(`${services().MOVIE_SERVICE_URL}/movies`, { method: 'GET' }),
    },
  },
  component: () => json({ ok: true }),
})
