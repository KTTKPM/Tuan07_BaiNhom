# Movie Ticket Flow Design

## Problem

Need deliver task flow in `_tasks/task.md` with:
- Login/Register
- Movie list
- Create booking
- Async payment result and notification
- Event-driven style, no direct service-to-service HTTP calls
- Frontend calling one backend entrypoint

## Chosen approach

Option 1 selected: **Frontend BFF gateway + Booking status sync**.

## Architecture

### 1. Frontend (TanStack Start) as BFF gateway

Browser calls only frontend server routes:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/movies`
- `POST /api/bookings`
- `GET /api/bookings`

Frontend server routes proxy to existing backend services:
- UserService (`/api/users/register`, `/api/users/login`)
- MovieService (`/movies`)
- BookingService (`/bookings`)

### 2. BookingService owns booking lifecycle state

Booking creation behavior:
1. Persist booking with `PENDING`
2. Publish `booking.created` event

New behavior:
- Consume `payment.completed` and `booking.failed`
- Update booking status in DB to `COMPLETED` or `FAILED`
- Expose updated status through existing `GET /bookings`

### 3. PaymentAndNotificationService keeps async processing

- Consume `booking.created`
- Random success/fail
- Publish:
  - `payment.completed`
  - `booking.failed`
- Log notification on payment success

## Event contract and broker alignment

Unify contract between BookingService and PaymentAndNotificationService:
- Exchange: `movie.events.exchange` (topic)
- Routing keys:
  - `booking.created`
  - `payment.completed`
  - `booking.failed`

Event payloads:
- `booking.created`: `bookingId`, `userId`, `amount`, `status`
- `payment.completed`: `bookingId`, `userId`
- `booking.failed`: `bookingId`, `reason`

## Data flow

1. User login/register from UI -> frontend BFF -> UserService.
2. UI fetch movies -> frontend BFF -> MovieService.
3. UI creates booking -> frontend BFF -> BookingService.
4. BookingService stores `PENDING`, publishes `booking.created`.
5. PaymentAndNotificationService consumes and processes.
6. PaymentAndNotificationService publishes `payment.completed` or `booking.failed`.
7. BookingService consumer updates booking row status.
8. UI polls frontend `GET /api/bookings` until target booking not `PENDING`.

## Frontend UX scope (minimum pass + async status)

- Auth panel:
  - Register form
  - Login form
- Movie list panel:
  - Show all movies
  - Choose movie for booking
- Booking panel:
  - Enter seat list and total price
  - Submit booking
- Booking status panel:
  - Show created bookings
  - Poll and display `PENDING` -> `COMPLETED/FAILED`

## Error handling

- BFF forwards backend status codes and key error messages.
- UI shows action-level errors (auth/movie load/booking create/polling).
- Polling uses interval with max attempts and stop conditions.

## Testing strategy

1. BookingService:
   - Test payment-result consumer updates status for completed/failed.
2. Frontend:
   - Test BFF routes map and proxy correctly.
   - Test status polling stop condition when booking finalizes.
3. Regression:
   - Existing service startup/tests still pass.

## Scope boundaries

In scope:
- Minimum UI (auth + movie list + booking create)
- Async final status display by polling
- Broker contract alignment between Booking and Payment services

Out of scope:
- Full API gateway product
- Advanced auth/session refresh UX polish
- DLQ/retry/event history bonus items
