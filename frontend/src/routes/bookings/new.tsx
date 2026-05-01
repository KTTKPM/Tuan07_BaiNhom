import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { requestJson } from '#/lib/api-client'
import { readSession } from '#/lib/session'

export const Route = createFileRoute('/bookings/new')({
  validateSearch: (search: Record<string, unknown>) => ({ movieId: typeof search.movieId === 'string' ? search.movieId : '' }),
  component: NewBookingPage,
})

function NewBookingPage() {
  const navigate = useNavigate()
  const { movieId } = Route.useSearch()
  const session = readSession()
  const [payload, setPayload] = useState({
    userId: String(session?.userId ?? '1'),
    movieId: movieId ?? '',
    seats: 'A1,A2',
    totalPrice: '120000',
  })
  const [loading, setLoading] = useState(false)

  const seatArray = useMemo(() => payload.seats.split(',').map((item) => item.trim()).filter(Boolean), [payload.seats])

  async function onSubmit() {
    setLoading(true)
    try {
      await requestJson('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: payload.userId,
          movieId: payload.movieId,
          seats: seatArray,
          totalPrice: Number(payload.totalPrice),
        }),
      })
      toast.success('Booking created')
      navigate({ to: '/bookings' })
    } catch (error) {
      toast.error('Create booking failed')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-wrap py-4">
      <Card className="island-shell mx-auto max-w-2xl">
        <CardHeader>
          <CardTitle>Create Booking</CardTitle>
          <CardDescription>Step 4 workflow.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="User ID" id="booking-user" value={payload.userId} onChange={(value) => setPayload({ ...payload, userId: value })} />
            <Field label="Movie ID" id="booking-movie" value={payload.movieId} onChange={(value) => setPayload({ ...payload, movieId: value })} />
          </div>
          <Field label="Seats (comma separated)" id="booking-seats" value={payload.seats} onChange={(value) => setPayload({ ...payload, seats: value })} />
          <Field label="Total price" id="booking-price" value={payload.totalPrice} onChange={(value) => setPayload({ ...payload, totalPrice: value })} />
          <Button disabled={loading} onClick={onSubmit}>Submit Booking</Button>
        </CardContent>
      </Card>
    </main>
  )
}

function Field({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
