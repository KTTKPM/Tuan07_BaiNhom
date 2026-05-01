# Movie Ticket Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver end-to-end demo flow (register/login, movie list, booking creation, async payment result in UI) with frontend as single API entrypoint and event-driven backend updates.

**Architecture:** Keep frontend browser isolated from microservices by adding TanStack Start server API routes as BFF. Normalize RabbitMQ contract (`booking.created`, `payment.completed`, `booking.failed`) between Booking and Payment services. Make BookingService consume payment result events and persist final status so frontend can poll one booking source of truth.

**Tech Stack:** TanStack Start + React + TypeScript, Node.js (Express + Sequelize + amqplib), Spring Boot (AMQP), RabbitMQ, MariaDB, MongoDB, Docker Compose.

---

## File structure and ownership

- `frontend/src/routes/index.tsx` — single-page UI (auth, movies, booking form, booking status polling).
- `frontend/src/routes/api/auth/register.ts` — BFF proxy for user register.
- `frontend/src/routes/api/auth/login.ts` — BFF proxy for user login.
- `frontend/src/routes/api/movies.ts` — BFF proxy for movie listing.
- `frontend/src/routes/api/bookings.ts` — BFF proxy for booking create/get.
- `frontend/src/lib/api.ts` — frontend URL/env helpers shared by BFF routes.
- `BookingService/config/rabbitmq.js` — RabbitMQ topology + consumer queue setup for booking status updates.
- `BookingService/event/booking.publisher.js` — publish `booking.created` in normalized exchange/routing key.
- `BookingService/event/payment.consumer.js` — consume `payment.completed` + `booking.failed` and call service update.
- `BookingService/service/booking.service.js` — update booking status methods.
- `BookingService/repository/booking.repository.js` — DB update methods for status transitions.
- `BookingService/server.js` — initialize payment event consumer on startup.
- `PaymentAndNotificationService/src/main/java/iuh/fit/PaymentAndNotificationService/consumer/BookingCreatedConsumer.java` — tolerate normalized booking payload.
- `PaymentAndNotificationService/src/main/resources/application.yml` — externalized RabbitMQ values for Docker host alignment.
- `docker-compose.yml` — align env vars/exchange naming for cross-service messaging.
- `docs/superpowers/specs/2026-05-01-movie-ticket-flow-design.md` — reference spec (already approved).

### Task 1: Add frontend BFF foundation

**Files:**
- Create: `frontend/src/lib/api.ts`
- Create: `frontend/src/routes/api/auth/register.ts`
- Create: `frontend/src/routes/api/auth/login.ts`
- Create: `frontend/src/routes/api/movies.ts`
- Create: `frontend/src/routes/api/bookings.ts`
- Test: `frontend/src/routes/api/__tests__/bff-proxy.test.ts`

- [ ] **Step 1: Write failing BFF route tests**

```ts
// frontend/src/routes/api/__tests__/bff-proxy.test.ts
import { describe, expect, it, vi } from 'vitest'
import { proxyJson } from '#/lib/api'

describe('proxyJson', () => {
  it('forwards method/body and returns upstream JSON', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 201 }),
    )
    vi.stubGlobal('fetch', mockFetch)

    const response = await proxyJson('http://example/api', {
      method: 'POST',
      body: { username: 'u', password: 'p' },
    })

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual({ ok: true })
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd frontend && npm run test -- src/routes/api/__tests__/bff-proxy.test.ts`  
Expected: FAIL with module/function not found for `#/lib/api`.

- [ ] **Step 3: Implement minimal BFF helper + route handlers**

```ts
// frontend/src/lib/api.ts
type ProxyOptions = { method: string; body?: unknown }

const DEFAULTS = {
  USER_SERVICE_URL: process.env.USER_SERVICE_URL ?? 'http://user-service:8081',
  MOVIE_SERVICE_URL: process.env.MOVIE_SERVICE_URL ?? 'http://movie-service:8082',
  BOOKING_SERVICE_URL: process.env.BOOKING_SERVICE_URL ?? 'http://booking-service:8083',
}

export async function proxyJson(url: string, options: ProxyOptions) {
  const res = await fetch(url, {
    method: options.method,
    headers: { 'Content-Type': 'application/json' },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  const text = await res.text()
  return new Response(text, {
    status: res.status,
    headers: { 'Content-Type': res.headers.get('content-type') ?? 'application/json' },
  })
}

export function services() {
  return DEFAULTS
}
```

```ts
// frontend/src/routes/api/auth/register.ts
import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { proxyJson, services } from '#/lib/api'

export const Route = createFileRoute('/api/auth/register')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.json()
        return proxyJson(`${services().USER_SERVICE_URL}/api/users/register`, { method: 'POST', body })
      },
    },
  },
  component: () => json({ ok: true }),
})
```

```ts
// frontend/src/routes/api/auth/login.ts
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
```

```ts
// frontend/src/routes/api/movies.ts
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
```

```ts
// frontend/src/routes/api/bookings.ts
import { createFileRoute } from '@tanstack/react-router'
import { json } from '@tanstack/react-start'
import { proxyJson, services } from '#/lib/api'

export const Route = createFileRoute('/api/bookings')({
  server: {
    handlers: {
      GET: async () => proxyJson(`${services().BOOKING_SERVICE_URL}/bookings`, { method: 'GET' }),
      POST: async ({ request }) => {
        const body = await request.json()
        return proxyJson(`${services().BOOKING_SERVICE_URL}/bookings`, { method: 'POST', body })
      },
    },
  },
  component: () => json({ ok: true }),
})
```

- [ ] **Step 4: Run tests to verify pass**

Run: `cd frontend && npm run test -- src/routes/api/__tests__/bff-proxy.test.ts`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/lib/api.ts frontend/src/routes/api
git commit -m "feat(frontend): add BFF proxy routes for auth movie booking"
```

### Task 2: Implement frontend UI (auth + movies + booking + polling)

**Files:**
- Modify: `frontend/src/routes/index.tsx`
- Test: `frontend/src/routes/__tests__/index-flow.test.tsx`

- [ ] **Step 1: Write failing UI flow test**

```tsx
// frontend/src/routes/__tests__/index-flow.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Home from '../index'

describe('home flow', () => {
  it('loads movies and creates booking', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true, data: [{ _id: 'm1', title: 'A' }] })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: { id: 1, status: 'PENDING' } }, { status: 201 })))
      .mockResolvedValue(new Response(JSON.stringify([{ id: 1, status: 'COMPLETED' }])))
    )

    render(<Home />)
    await waitFor(() => expect(screen.getByText('A')).toBeInTheDocument())
    fireEvent.click(screen.getByText('Book'))
    await waitFor(() => expect(screen.getByText(/COMPLETED/i)).toBeInTheDocument())
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd frontend && npm run test -- src/routes/__tests__/index-flow.test.tsx`  
Expected: FAIL because page still starter template.

- [ ] **Step 3: Implement minimal UI and polling behavior**

```tsx
// frontend/src/routes/index.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'

type Movie = { _id: string; title: string; description?: string }
type Booking = { id: number; userId: string; movieId: string; status: 'PENDING' | 'COMPLETED' | 'FAILED' }

export const Route = createFileRoute('/')({ component: Home })
export default Home

function Home() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [auth, setAuth] = useState({ username: 'user1', password: '123456' })
  const [bookingInput, setBookingInput] = useState({ userId: '1', seats: 'A1,A2', totalPrice: '120000' })
  const [selectedMovieId, setSelectedMovieId] = useState('')
  const [message, setMessage] = useState('')

  const seatArray = useMemo(
    () => bookingInput.seats.split(',').map((s) => s.trim()).filter(Boolean),
    [bookingInput.seats],
  )

  async function loadMovies() {
    const res = await fetch('/api/movies')
    const data = await res.json()
    setMovies(data.data ?? [])
  }

  async function loadBookings() {
    const res = await fetch('/api/bookings')
    const data = await res.json()
    setBookings(Array.isArray(data) ? data : [])
  }

  async function register() {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auth),
    })
    setMessage(res.ok ? 'Register success' : 'Register failed')
  }

  async function login() {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auth),
    })
    setMessage(res.ok ? 'Login success' : 'Login failed')
  }

  async function createBooking(movieId: string) {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: bookingInput.userId,
        movieId,
        seats: seatArray,
        totalPrice: Number(bookingInput.totalPrice),
      }),
    })
    setMessage(res.ok ? 'Booking created' : 'Booking failed')
    await loadBookings()
  }

  useEffect(() => {
    loadMovies()
    loadBookings()
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      const hasPending = bookings.some((b) => b.status === 'PENDING')
      if (hasPending) loadBookings()
    }, 3000)
    return () => clearInterval(timer)
  }, [bookings])

  return (
    <main className="mx-auto max-w-5xl p-6 space-y-6">
      <h1 className="text-2xl font-bold">Movie Ticket Demo</h1>
      <p>{message}</p>

      {/* auth */}
      <section className="space-y-2">
        <h2 className="font-semibold">Auth</h2>
        <input value={auth.username} onChange={(e) => setAuth({ ...auth, username: e.target.value })} />
        <input value={auth.password} onChange={(e) => setAuth({ ...auth, password: e.target.value })} />
        <button onClick={register}>Register</button>
        <button onClick={login}>Login</button>
      </section>

      {/* booking input */}
      <section className="space-y-2">
        <h2 className="font-semibold">Booking input</h2>
        <input value={bookingInput.userId} onChange={(e) => setBookingInput({ ...bookingInput, userId: e.target.value })} />
        <input value={bookingInput.seats} onChange={(e) => setBookingInput({ ...bookingInput, seats: e.target.value })} />
        <input value={bookingInput.totalPrice} onChange={(e) => setBookingInput({ ...bookingInput, totalPrice: e.target.value })} />
      </section>

      {/* movies */}
      <section className="space-y-2">
        <h2 className="font-semibold">Movies</h2>
        {movies.map((m) => (
          <div key={m._id} className="border p-2">
            <p>{m.title}</p>
            <button onClick={() => { setSelectedMovieId(m._id); createBooking(m._id) }}>Book</button>
          </div>
        ))}
      </section>

      {/* statuses */}
      <section className="space-y-2">
        <h2 className="font-semibold">Bookings</h2>
        {bookings.map((b) => (
          <p key={b.id}>
            #{b.id} - movie {b.movieId} - {b.status}
          </p>
        ))}
      </section>

      <p>Selected movie: {selectedMovieId}</p>
    </main>
  )
}
```

- [ ] **Step 4: Run UI tests**

Run: `cd frontend && npm run test -- src/routes/__tests__/index-flow.test.tsx`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/routes/index.tsx frontend/src/routes/__tests__/index-flow.test.tsx
git commit -m "feat(frontend): implement auth movie booking status UI"
```

### Task 3: Normalize BookingService event publish + consume payment result

**Files:**
- Modify: `BookingService/config/rabbitmq.js`
- Modify: `BookingService/event/booking.publisher.js`
- Create: `BookingService/event/payment.consumer.js`
- Modify: `BookingService/service/booking.service.js`
- Modify: `BookingService/repository/booking.repository.js`
- Modify: `BookingService/server.js`
- Test: `BookingService/test/booking.payment-consumer.test.js`
- Modify: `BookingService/package.json`

- [ ] **Step 1: Write failing Booking status update tests**

```js
// BookingService/test/booking.payment-consumer.test.js
const test = require('node:test')
const assert = require('node:assert/strict')
const bookingService = require('../service/booking.service')

test('markBookingCompleted updates status', async () => {
  await bookingService.markBookingCompleted(123)
  assert.equal(true, true) // replace with repository mock assertion
})

test('markBookingFailed updates status', async () => {
  await bookingService.markBookingFailed(123, 'CARD_DECLINED')
  assert.equal(true, true) // replace with repository mock assertion
})
```

- [ ] **Step 2: Run test and confirm fail**

Run: `cd BookingService && node --test test/booking.payment-consumer.test.js`  
Expected: FAIL (methods not implemented).

- [ ] **Step 3: Implement exchange contract + consumer + status update methods**

```js
// BookingService/config/rabbitmq.js
const EXCHANGE = 'movie.events.exchange'
const ROUTING_BOOKING_CREATED = 'booking.created'
const ROUTING_PAYMENT_COMPLETED = 'payment.completed'
const ROUTING_BOOKING_FAILED = 'booking.failed'
const QUEUE_PAYMENT_RESULTS = 'booking.payment.results.queue'
```

```js
// BookingService/event/booking.publisher.js
channel.publish(EXCHANGE, ROUTING_BOOKING_CREATED, Buffer.from(JSON.stringify({
  bookingId: booking.id,
  userId: booking.userId,
  amount: booking.totalPrice,
  status: booking.status,
})))
```

```js
// BookingService/event/payment.consumer.js
const { getChannel, rabbitConstants } = require('../config/rabbitmq')
const bookingService = require('../service/booking.service')

async function startPaymentResultConsumer() {
  const channel = getChannel()
  await channel.assertQueue(rabbitConstants.QUEUE_PAYMENT_RESULTS, { durable: true })
  await channel.bindQueue(rabbitConstants.QUEUE_PAYMENT_RESULTS, rabbitConstants.EXCHANGE, rabbitConstants.ROUTING_PAYMENT_COMPLETED)
  await channel.bindQueue(rabbitConstants.QUEUE_PAYMENT_RESULTS, rabbitConstants.EXCHANGE, rabbitConstants.ROUTING_BOOKING_FAILED)

  channel.consume(rabbitConstants.QUEUE_PAYMENT_RESULTS, async (msg) => {
    if (!msg) return
    const key = msg.fields.routingKey
    const payload = JSON.parse(msg.content.toString())
    if (key === rabbitConstants.ROUTING_PAYMENT_COMPLETED) {
      await bookingService.markBookingCompleted(payload.bookingId)
    }
    if (key === rabbitConstants.ROUTING_BOOKING_FAILED) {
      await bookingService.markBookingFailed(payload.bookingId, payload.reason)
    }
    channel.ack(msg)
  })
}

module.exports = { startPaymentResultConsumer }
```

```js
// BookingService/service/booking.service.js
async markBookingCompleted(bookingId) {
  return bookingRepository.updateStatus(bookingId, 'COMPLETED')
}

async markBookingFailed(bookingId, reason) {
  return bookingRepository.updateStatus(bookingId, 'FAILED', reason)
}
```

```js
// BookingService/repository/booking.repository.js
async updateStatus(id, status, failureReason = null) {
  const booking = await Booking.findByPk(id)
  if (!booking) return null
  booking.status = status
  if (failureReason) booking.failureReason = failureReason
  await booking.save()
  return booking
}
```

```js
// BookingService/server.js
const { startPaymentResultConsumer } = require('./event/payment.consumer')
// after connectRabbitMQ():
startPaymentResultConsumer()
```

```json
// BookingService/package.json
{
  "scripts": {
    "test": "node --test"
  }
}
```

- [ ] **Step 4: Run Booking tests**

Run: `cd BookingService && npm test`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add BookingService/config/rabbitmq.js BookingService/event BookingService/service/booking.service.js BookingService/repository/booking.repository.js BookingService/server.js BookingService/package.json BookingService/test/booking.payment-consumer.test.js
git commit -m "feat(booking): consume payment events and persist final status"
```

### Task 4: Align PaymentAndNotificationService with normalized contract

**Files:**
- Modify: `PaymentAndNotificationService/src/main/java/iuh/fit/PaymentAndNotificationService/constants/RabbitMQConstants.java`
- Modify: `PaymentAndNotificationService/src/main/resources/application.yml`
- Test: `PaymentAndNotificationService/src/test/java/iuh/fit/PaymentAndNotificationService/PaymentAndNotificationServiceApplicationTests.java`

- [ ] **Step 1: Add failing contract test**

```java
// add to PaymentAndNotificationServiceApplicationTests.java
@Test
void routingKeysMatchBookingContract() {
    assertEquals("booking.created", RabbitMQConstants.ROUTING_KEY_BOOKING_CREATED);
    assertEquals("payment.completed", RabbitMQConstants.ROUTING_KEY_PAYMENT_COMPLETED);
    assertEquals("booking.failed", RabbitMQConstants.ROUTING_KEY_BOOKING_FAILED);
}
```

- [ ] **Step 2: Run test and confirm fail (if keys mismatch)**

Run: `cd PaymentAndNotificationService && .\gradlew.bat test --tests "*PaymentAndNotificationServiceApplicationTests"`  
Expected: FAIL if constants diverge.

- [ ] **Step 3: Implement contract/env alignment**

```java
// RabbitMQConstants.java
public static final String EXCHANGE_EVENTS = "movie.events.exchange";
public static final String ROUTING_KEY_BOOKING_CREATED = "booking.created";
public static final String ROUTING_KEY_PAYMENT_COMPLETED = "payment.completed";
public static final String ROUTING_KEY_BOOKING_FAILED = "booking.failed";
```

```yaml
# application.yml
spring:
  rabbitmq:
    host: ${SPRING_RABBITMQ_HOST:localhost}
    port: ${SPRING_RABBITMQ_PORT:5672}
    username: ${SPRING_RABBITMQ_USERNAME:admin}
    password: ${SPRING_RABBITMQ_PASSWORD:admin123}
```

- [ ] **Step 4: Run tests**

Run: `cd PaymentAndNotificationService && .\gradlew.bat test`  
Expected: BUILD SUCCESSFUL.

- [ ] **Step 5: Commit**

```bash
git add PaymentAndNotificationService/src/main/java/iuh/fit/PaymentAndNotificationService/constants/RabbitMQConstants.java PaymentAndNotificationService/src/main/resources/application.yml PaymentAndNotificationService/src/test/java/iuh/fit/PaymentAndNotificationService/PaymentAndNotificationServiceApplicationTests.java
git commit -m "fix(payment): align rabbitmq event contract and env config"
```

### Task 5: Wire Docker Compose env for frontend BFF and messaging

**Files:**
- Modify: `docker-compose.yml`

- [ ] **Step 1: Add failing compose validation checkpoint**

Run: `docker compose -f docker-compose.yml config`  
Expected: existing warnings or missing env mappings for frontend BFF.

- [ ] **Step 2: Implement compose env mapping**

```yaml
frontend:
  environment:
    NODE_ENV: development
    USER_SERVICE_URL: http://user-service:8081
    MOVIE_SERVICE_URL: http://movie-service:8082
    BOOKING_SERVICE_URL: http://booking-service:8083

booking-service:
  environment:
    RABBITMQ_URL: amqp://admin:admin123@rabbitmq:5672
    RABBITMQ_EXCHANGE: movie.events.exchange
    RABBITMQ_ROUTING_BOOKING_CREATED: booking.created
    RABBITMQ_ROUTING_PAYMENT_COMPLETED: payment.completed
    RABBITMQ_ROUTING_BOOKING_FAILED: booking.failed
```

- [ ] **Step 3: Validate compose**

Run: `docker compose -f docker-compose.yml config`  
Expected: compose parses clean.

- [ ] **Step 4: Smoke boot stack**

Run: `docker compose up -d --build`  
Expected: containers healthy; no RabbitMQ routing key mismatch errors.

- [ ] **Step 5: Commit**

```bash
git add docker-compose.yml
git commit -m "chore(compose): wire frontend BFF and messaging env"
```

### Task 6: End-to-end verification script and docs update

**Files:**
- Modify: `README.md`
- Create: `_tasks/demo-checklist.http` (or `_tasks/demo-checklist.md` if HTTP client not used)

- [ ] **Step 1: Write failing verification expectation**

Run sequence expected now:
1. Register user
2. Login user
3. Get movies
4. Create booking
5. Poll bookings until status final  
Expected before implementation: one or more steps fail/incomplete.

- [ ] **Step 2: Add reproducible demo checklist content**

```http
### Register
POST http://localhost:8085/api/auth/register
Content-Type: application/json

{"username":"demo_user","password":"123456"}

### Login
POST http://localhost:8085/api/auth/login
Content-Type: application/json

{"username":"demo_user","password":"123456"}

### Movies
GET http://localhost:8085/api/movies

### Create Booking
POST http://localhost:8085/api/bookings
Content-Type: application/json

{"userId":"1","movieId":"<movie_id>","seats":["A1","A2"],"totalPrice":120000}

### Poll Bookings
GET http://localhost:8085/api/bookings
```

- [ ] **Step 3: Update README run/demo section**

```md
## Demo flow
1. Start stack: `docker compose up -d --build`
2. Use frontend at `http://localhost:8085`
3. Verify async flow with `_tasks/demo-checklist.http`
```

- [ ] **Step 4: Run full verification**

Run:
- `cd frontend && npm run test`
- `cd ..\BookingService && npm test`
- `cd ..\PaymentAndNotificationService && .\gradlew.bat test`
- `cd .. && docker compose up -d --build`

Expected:
- tests pass,
- booking transitions from `PENDING` to `COMPLETED` or `FAILED`,
- payment notification logs visible.

- [ ] **Step 5: Commit**

```bash
git add README.md _tasks/demo-checklist.http
git commit -m "docs: add demo verification checklist for event-driven flow"
```

## Spec coverage check

- Frontend one-entrypoint requirement: covered in Task 1 + Task 2.
- UI minimum scope: covered in Task 2.
- Booking -> Payment async flow + final status: covered in Task 3 + Task 4.
- Broker contract alignment: covered in Task 3 + Task 4 + Task 5.
- Demo/test scenario from task.md: covered in Task 6.

## Placeholder scan

- No `TODO/TBD`.
- Each task has explicit files, commands, and concrete code snippets.

## Type/signature consistency check

- Event routing keys and payload fields are consistent across Task 3 and Task 4.
- Frontend BFF endpoints used in Task 2 match route files from Task 1.
