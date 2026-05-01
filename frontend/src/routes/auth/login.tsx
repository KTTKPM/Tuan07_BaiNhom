import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { requestJson } from '#/lib/api-client'
import { writeSession } from '#/lib/session'

type LoginResponse = {
  accessToken: string
  user: { id: number | string; username: string }
}

export const Route = createFileRoute('/auth/login')({ component: LoginPage })

function LoginPage() {
  const navigate = useNavigate()
  const [payload, setPayload] = useState({ username: 'demo_user', password: '123456' })
  const [loading, setLoading] = useState(false)

  async function onSubmit() {
    setLoading(true)
    try {
      const data = await requestJson<LoginResponse>('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      writeSession({ accessToken: data.accessToken, username: data.user.username, userId: data.user.id })
      toast.success('Login success')
      navigate({ to: '/movies' })
    } catch (error) {
      toast.error('Login failed')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-wrap py-4">
      <Card className="island-shell mx-auto max-w-xl">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Step 2 workflow.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="login-username">Username</Label>
            <Input id="login-username" value={payload.username} onChange={(e) => setPayload({ ...payload, username: e.target.value })} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="login-password">Password</Label>
            <Input id="login-password" type="password" value={payload.password} onChange={(e) => setPayload({ ...payload, password: e.target.value })} />
          </div>
          <Button disabled={loading} onClick={onSubmit}>Login</Button>
        </CardContent>
      </Card>
    </main>
  )
}
