import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import { requestJson } from '#/lib/api-client'

type Movie = { _id: string; title: string; description?: string; status?: string }

export const Route = createFileRoute('/movies')({ component: MoviesPage })

function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const data = await requestJson<{ data: Movie[] }>('/api/movies')
        if (mounted) {
          setMovies(data.data ?? [])
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <main className="page-wrap py-4">
      <Card className="island-shell">
        <CardHeader>
          <CardTitle>Movie Catalog</CardTitle>
          <CardDescription>Step 3 workflow. Choose movie then go booking page.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {loading && (
            <>
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </>
          )}
          {!loading && movies.map((movie) => (
            <div key={movie._id} className="feature-card flex flex-col gap-2 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{movie.title}</p>
                <Badge variant={movie.status === 'COMING_SOON' ? 'secondary' : 'default'}>{movie.status ?? 'AVAILABLE'}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{movie.description ?? 'No description'}</p>
              <Button asChild size="sm">
                <Link to="/bookings/new" search={{ movieId: movie._id }}>Book This Movie</Link>
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  )
}
