import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'

export const Route = createFileRoute('/')({ component: WorkflowPage })
export default WorkflowPage

function WorkflowPage() {
  return (
    <main className="page-wrap py-4">
      <Card className="island-shell">
        <CardHeader>
          <CardTitle className="display-title text-4xl">Complete Booking Workflow</CardTitle>
          <CardDescription>End-to-end flow split by feature pages, not one dump page.</CardDescription>
          <div className="flex gap-2">
            <Badge variant="secondary">Gateway-first</Badge>
            <Badge variant="outline">Event-driven async payment</Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Step index="1" title="Register account" href="/auth/register" />
          <Step index="2" title="Login and save session" href="/auth/login" />
          <Step index="3" title="Browse movie catalog" href="/movies" />
          <Step index="4" title="Create booking request" href="/bookings/new" />
          <Step index="5" title="Track async status" href="/bookings" />
          <Step index="6" title="Admin manage movies" href="/admin/movies" />
        </CardContent>
      </Card>
    </main>
  )
}

function Step({ index, title, href }: { index: string; title: string; href: string }) {
  return (
    <div className="feature-card flex items-center justify-between rounded-lg border p-4">
      <p className="font-medium">
        {index}. {title}
      </p>
      <Button asChild size="sm">
        <Link to={href}>
          Open
          <ArrowRight data-icon="inline-end" />
        </Link>
      </Button>
    </div>
  )
}
