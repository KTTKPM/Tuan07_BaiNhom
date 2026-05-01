import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { requestJson } from '#/lib/api-client'

export const Route = createFileRoute('/auth/register')({ component: RegisterPage })

function RegisterPage() {
  const navigate = useNavigate()
  const [payload, setPayload] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)

  async function onSubmit() {
    setLoading(true)
    try {
      await requestJson('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      toast.success('Register success. Go login.')
      navigate({ to: '/auth/login' })
    } catch (error) {
      toast.error('Register failed')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-wrap py-4">
      <Card className="island-shell mx-auto max-w-xl">
        <CardHeader>
          <CardTitle>Create Account</CardTitle>
          <CardDescription>Step 1 workflow.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="register-username">Username</Label>
            <Input id="register-username" value={payload.username} onChange={(e) => setPayload({ ...payload, username: e.target.value })} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="register-password">Password</Label>
            <Input
              id="register-password"
              type="password"
              value={payload.password}
              onChange={(e) => setPayload({ ...payload, password: e.target.value })}
            />
          </div>
          <Button disabled={loading} onClick={onSubmit}>Register</Button>
        </CardContent>
      </Card>
    </main>
  )
}
