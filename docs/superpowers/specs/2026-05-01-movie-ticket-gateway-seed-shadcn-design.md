# Movie Ticket System Full Design (Dedicated API Gateway + Auto Seed + shadcn Redesign)

Date: 2026-05-01

## 1. Goal

Deliver complete demo flow from `_tasks/task.md` with strict event-driven behavior and single external API entrypoint:

1. User register/login
2. Browse movie list
3. Create booking
4. Payment processes asynchronously
5. Booking status updates to final state
6. Notification/payment outcome visible in logs and UI

Also include:
- automatic idempotent seed data for user + movie on service startup
- full frontend redesign using shadcn/ui
- dedicated API Gateway service (not frontend BFF)

## 2. Requirements and Constraints

### Functional
- User service supports register/login.
- Movie service supports list/create/edit.
- Booking service supports create/list and owns booking state transitions.
- Payment+Notification service consumes booking events and publishes result events.

### Architecture
- Browser must call only API Gateway.
- Backend payment lifecycle remains asynchronous via RabbitMQ.
- No direct synchronous HTTP chain between Booking and Payment for payment result.

### Demo readiness
- Services boot with default seed data only when storage empty.
- If data exists, no duplicate seed.
- Default demo account must be available.

## 3. Chosen Approach

Use a dedicated `ApiGatewayService` as single external backend entrypoint, keep event-driven backend contract, and redesign frontend with shadcn components.

This is preferred over frontend-BFF-only because:
- clearer architecture score (explicit gateway layer)
- easier route governance/logging
- frontend remains UI-focused

## 4. System Architecture

### 4.1 Services and ports
- Frontend UI: `frontend` (internal `3000`, not public in compose)
- API Gateway: `api-gateway` (public `8085`)
- UserService: `8081`
- MovieService: `8082`
- BookingService: `8083`
- PaymentAndNotificationService: `8084`
- RabbitMQ: `5672` (`15672` management)

### 4.2 External entrypoint
Only `api-gateway:8085` exposed for app APIs.

Frontend calls:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/movies`
- `POST /api/movies`
- `PUT /api/movies/:id`
- `GET /api/bookings`
- `POST /api/bookings`

### 4.3 Internal routing map
Gateway proxies to:
- UserService: `/api/users/register`, `/api/users/login`
- MovieService: `/movies`, `/movies/:id`
- BookingService: `/bookings`

Gateway responsibilities:
- normalize upstream errors to one JSON shape
- attach request-id per request
- timeout protection for upstream calls
- structured logs for demo traceability
- CORS only for frontend origin

## 5. Event Contract (Normalized)

Exchange: `movie.events.exchange` (topic)

Routing keys:
- `booking.created`
- `payment.completed`
- `booking.failed`
- `user.registered`

Payloads:
- `booking.created`: `{ bookingId, userId, amount, status }`
- `payment.completed`: `{ bookingId, userId }`
- `booking.failed`: `{ bookingId, reason }`
- `user.registered`: `{ userId, username, role, timestamp }`

## 6. End-to-End Data Flow

1. UI sends request to API Gateway.
2. Gateway forwards register/login to UserService.
3. Gateway forwards movies/list-create-edit to MovieService.
4. Gateway forwards booking create/list to BookingService.
5. BookingService stores booking with `PENDING` and publishes `booking.created`.
6. PaymentAndNotificationService consumes `booking.created`, processes random success/failure.
7. PaymentAndNotificationService publishes `payment.completed` or `booking.failed`.
8. BookingService consumes result event and updates booking to `COMPLETED` or `FAILED`.
9. UI polls `GET /api/bookings` via Gateway until final status.

## 7. Seed Data Design (Automatic + Idempotent)

### 7.1 User seed
- Startup hook runs in UserService.
- If users table has rows, skip seeding entirely.
- If empty, insert default users with bcrypt hashed passwords.

Default demo account:
- username: `demo_user`
- password: `123456`
- role: `USER`

Optional admin:
- username: `admin`
- password: `admin123`
- role: `ADMIN`

### 7.2 Movie seed
- Startup hook runs in MovieService after Mongo connection success.
- If collection count > 0, skip.
- If empty, insert 4-6 demo movies with realistic fields.

Example records:
- title, description, releaseDate, status (`AVAILABLE`/`COMING_SOON`)

### 7.3 Seed toggle
Use env var in both services:
- `ENABLE_STARTUP_SEED=true|false`
- default for local demo: `true`

## 8. Frontend Redesign with shadcn/ui

### 8.1 UI structure
Single page with clear sections:
- Header card (system health/context)
- Auth card (register/login actions)
- Booking input card (userId, seats, totalPrice)
- Movies catalog card/grid
- Booking status card/list

Desktop: 2-column layout.
Mobile: stacked layout.

### 8.2 Component set
Primary components:
- `Card`, `Button`, `Input`, `Label`, `Badge`, `Separator`, `Alert`
- `Skeleton` for loading states
- `Toast` (sonner) for action feedback
- optional `Tabs` for filtering movies

### 8.3 Interaction rules
- disable submit buttons while pending request
- show toast for register/login/booking success/failure
- status badge colors by state:
  - `PENDING` neutral
  - `COMPLETED` success
  - `FAILED` destructive
- show polling indicator only if any booking is pending

## 9. Error Handling Strategy

### Gateway-level
- Upstream timeout => `504` with structured message.
- Upstream unavailable => `502`.
- Validation errors passthrough with unified JSON shape.

Standard error payload:
```json
{
  "success": false,
  "message": "Human-readable error",
  "code": "UPSTREAM_TIMEOUT|UPSTREAM_ERROR|VALIDATION_ERROR",
  "requestId": "..."
}
```

### Frontend-level
- show user-friendly toast + inline fallback text
- keep last successful data visible when polling error occurs
- retry polling on transient fetch errors with capped attempts

## 10. Observability and Demo Evidence

- Each service logs event key and booking/user identifiers.
- Gateway logs request-id + route + upstream target + status.
- Demo script uses `_tasks/demo-checklist.http` through Gateway endpoints only.

Required visible checkpoints:
1. register call success + user event log
2. booking creation success + `booking.created` publish log
3. payment result log (`payment.completed` or `booking.failed`)
4. booking final status shown in UI

## 11. Testing Strategy

### Unit/integration
- Gateway route proxy tests (method/body/status forwarding).
- Movie seed test: empty collection seeds; non-empty skips.
- User seed test: empty table seeds hashed users; non-empty skips.
- Booking status transition test from consumed payment events.

### UI tests
- initial load renders seeded movies from API.
- create booking triggers pending then final status render.
- action failure paths show error feedback.

### Compose validation
- `docker compose config` clean
- full boot `docker compose up -d --build`
- manual flow verified using checklist file

## 12. Scope and Non-goals

In scope:
- dedicated API Gateway
- startup idempotent seed for user/movie
- full shadcn redesign
- normalized event contract and async booking status lifecycle

Out of scope (future):
- DLQ/retry policy hardening
- event history store/dashboard
- production auth hardening and RBAC admin screens

## 13. Implementation Impact Summary

New/updated major areas:
- new `ApiGatewayService` (Node/Express)
- frontend API base change to gateway endpoints
- MovieService add edit endpoint + seed bootstrap
- UserService refine demo seed defaults
- compose topology update (gateway public, frontend internal)
- docs/checklist update to gateway-first flow

## 14. Risk and Mitigation

- Risk: duplicate seed in race/startup order.
  - Mitigation: strict count check + unique indexes + insert guards.
- Risk: gateway becomes SPOF.
  - Mitigation: health endpoint + clear logs + simple stateless deployment.
- Risk: UI redesign regresses behavior.
  - Mitigation: preserve API contract and add interaction tests.

## 15. Acceptance Criteria

Accepted when all true:
1. User can login with `demo_user / 123456` after clean boot.
2. Movies appear without manual insert on clean DB.
3. Browser uses only gateway APIs on port `8085`.
4. Booking moves `PENDING -> COMPLETED/FAILED` asynchronously.
5. UI clearly shows final booking status.
6. End-to-end demo checklist passes.
