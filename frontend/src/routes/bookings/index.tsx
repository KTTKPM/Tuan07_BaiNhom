import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { Badge } from '#/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { requestJson } from '#/lib/api-client'

type Booking = { id: number; userId: string; movieId: string; status: 'PENDING' | 'COMPLETED' | 'FAILED'; failureReason?: string }

export const Route = createFileRoute('/bookings/')({ component: BookingStatusPage })

function BookingStatusPage() {
  const [bookings, setBookings] = useState<Booking[]>([])

  async function loadBookings() {
    const data = await requestJson<Booking[]>('/api/bookings')
    setBookings(Array.isArray(data) ? data : [])
  }

  const hasPending = useMemo(() => bookings.some((item) => item.status === 'PENDING'), [bookings])

  useEffect(() => {
    loadBookings().catch(console.error)
  }, [])

  useEffect(() => {
    if (!hasPending) {
      return
    }
    const timer = setInterval(() => {
      loadBookings().catch(console.error)
    }, 3000)
    return () => clearInterval(timer)
  }, [hasPending])

  return (
    <main className="page-wrap py-4">
      <Card className="island-shell">
        <CardHeader>
          <CardTitle>Booking Status</CardTitle>
          <CardDescription>Step 5 workflow. Polling runs while pending bookings exist.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {bookings.map((item) => (
            <div key={item.id} className="feature-card rounded-lg border p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold">
                  Booking #{item.id} | movie {item.movieId} | user {item.userId}
                </p>
                <Badge variant={item.status === 'FAILED' ? 'destructive' : item.status === 'COMPLETED' ? 'default' : 'secondary'}>
                  {item.status}
                </Badge>
              </div>
              {item.failureReason && <p className="text-xs text-destructive">Reason: {item.failureReason}</p>}
            </div>
          ))}
          {bookings.length === 0 && <p className="text-sm text-muted-foreground">No booking found.</p>}
        </CardContent>
      </Card>
    </main>
  )
}
