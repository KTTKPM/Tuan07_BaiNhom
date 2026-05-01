import { Link, useRouterState } from '@tanstack/react-router'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { clearSession, readSession } from '#/lib/session'

const items = [
  { to: '/', label: 'Workflow' },
  { to: '/auth/login', label: 'Login' },
  { to: '/auth/register', label: 'Register' },
  { to: '/movies', label: 'Movies' },
  { to: '/bookings/new', label: 'Book Ticket' },
  { to: '/bookings', label: 'Booking Status' },
  { to: '/admin/movies', label: 'Admin Movies' },
] as const

export function AppNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const session = readSession()

  return (
    <header className="page-wrap py-6">
      <div className="island-shell flex flex-wrap items-center gap-3 rounded-2xl p-4">
        <p className="display-title text-2xl font-semibold">Movie Ticket System</p>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {items.map((item) => (
            <Link key={item.to} to={item.to} className={pathname === item.to ? 'nav-link is-active' : 'nav-link'}>
              {item.label}
            </Link>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Badge variant="secondary">{session ? `User: ${session.username}` : 'Guest'}</Badge>
          {session && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                clearSession()
                window.location.href = '/auth/login'
              }}
            >
              Logout
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
