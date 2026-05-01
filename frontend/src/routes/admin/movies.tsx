import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { requestJson } from '#/lib/api-client'

type Movie = { _id: string; title: string; description?: string; releaseDate?: string; status?: string }

export const Route = createFileRoute('/admin/movies')({ component: AdminMoviesPage })

function AdminMoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [editingId, setEditingId] = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', releaseDate: '', status: 'AVAILABLE' })

  async function loadMovies() {
    const data = await requestJson<{ data: Movie[] }>('/api/movies')
    setMovies(data.data ?? [])
  }

  useEffect(() => {
    loadMovies().catch(console.error)
  }, [])

  async function submitMovie() {
    setLoading(true)
    try {
      const path = editingId ? `/api/movies/${editingId}` : '/api/movies'
      const method = editingId ? 'PUT' : 'POST'
      await requestJson(path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      toast.success(editingId ? 'Movie updated' : 'Movie created')
      setEditingId('')
      setForm({ title: '', description: '', releaseDate: '', status: 'AVAILABLE' })
      await loadMovies()
    } catch (error) {
      toast.error('Save movie failed')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-wrap py-4">
      <Card className="island-shell">
        <CardHeader>
          <CardTitle>Admin Movie Management</CardTitle>
          <CardDescription>Step 6 workflow. Create and edit movie catalog.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <section className="flex flex-col gap-3">
            <Field label="Title" id="movie-title" value={form.title} onChange={(value) => setForm({ ...form, title: value })} />
            <Field label="Description" id="movie-description" value={form.description} onChange={(value) => setForm({ ...form, description: value })} />
            <Field label="Release Date (YYYY-MM-DD)" id="movie-date" value={form.releaseDate} onChange={(value) => setForm({ ...form, releaseDate: value })} />
            <Field label="Status" id="movie-status" value={form.status} onChange={(value) => setForm({ ...form, status: value })} />
            <Button disabled={loading} onClick={submitMovie}>{editingId ? 'Update movie' : 'Create movie'}</Button>
          </section>
          <section className="flex flex-col gap-3">
            {movies.map((movie) => (
              <div key={movie._id} className="feature-card rounded-lg border p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-semibold">{movie.title}</p>
                  <Badge variant={movie.status === 'COMING_SOON' ? 'secondary' : 'default'}>{movie.status ?? 'AVAILABLE'}</Badge>
                </div>
                <p className="mb-3 text-sm text-muted-foreground">{movie.description ?? 'No description'}</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingId(movie._id)
                    setForm({
                      title: movie.title,
                      description: movie.description ?? '',
                      releaseDate: movie.releaseDate?.slice(0, 10) ?? '',
                      status: movie.status ?? 'AVAILABLE',
                    })
                  }}
                >
                  Edit
                </Button>
              </div>
            ))}
          </section>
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
