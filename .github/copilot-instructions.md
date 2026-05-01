# Copilot instructions for this repository

## Build, test, and lint commands

This repo is a multi-service project; run commands inside each service directory.

| Service | Install | Run / Build | Test (full) | Test (single) | Lint |
| --- | --- | --- | --- | --- | --- |
| `frontend` (TanStack Start + Vite) | `npm install` | `npm run dev` / `npm run build` | `npm run test` | `npm run test -- src/path/to/file.test.tsx` | No lint script in `package.json` |
| `PaymentAndNotificationService` (Spring Boot, Gradle) | `.\gradlew.bat dependencies` (Windows) | `.\gradlew.bat bootRun` / `.\gradlew.bat build` | `.\gradlew.bat test` | `.\gradlew.bat test --tests "iuh.fit.PaymentAndNotificationService.PaymentAndNotificationServiceApplicationTests"` or `--tests "...contextLoads"` | No explicit Checkstyle/PMD/SpotBugs config; use Gradle defaults only |
| `UserService` (Node.js) | `npm install` | `npm run dev` / `npm run start` | `npm test` *(placeholder script that exits with error)* | Not available (no real test runner wired) | No lint script |
| `BookingService` (Node.js) | `npm install` | `node server.js` | `npm test` *(placeholder script that exits with error)* | Not available (no real test runner wired) | No lint script |
| `MovieService` (Node.js) | `npm install` | `npm run dev` | `npm test` *(placeholder script that exits with error)* | Not available (no real test runner wired) | No lint script |

## High-level architecture

This codebase implements an event-driven movie ticket system (`_tasks/task.md`) with service separation by domain:

1. `frontend`: React/TanStack Start UI with file-based routing.
2. `UserService`: authentication/user APIs (`/api/users/*`), MariaDB-backed.
3. `MovieService`: movie APIs (`/movies`), MongoDB-backed.
4. `BookingService`: booking APIs (`/bookings`), MariaDB-backed via Sequelize; creates bookings with initial `PENDING` status.
5. `PaymentAndNotificationService`: RabbitMQ consumer/producer flow for payment simulation and notification logging.

Expected asynchronous flow from project task docs: `User -> Booking -> Payment -> Notification` via broker events, without direct service-to-service API calls.

Data + messaging split:

- MariaDB: `UserService`, `BookingService`, and compose scaffold in `PaymentAndNotificationService`.
- MongoDB: `MovieService`.
- RabbitMQ: cross-service messaging backbone.

## Key conventions in this repository

- **Service-local layering in Node services**: controller -> service -> repository/model is used in `UserService` and `BookingService` (DTOs and error handlers are explicit in `UserService`).
- **Auth token convention (`UserService`)**: access token is returned in JSON, refresh token is persisted hashed in DB and sent as HTTP-only cookie (`mfos_refresh_token` by default, path `/api/users`).
- **Booking lifecycle convention**: booking creation persists first, then publishes an event; no synchronous payment processing inside `BookingService`.
- **Event naming and exchange setup are not globally unified yet**:  
  - `BookingService` publishes `BOOKING_CREATED` to direct exchange `booking_exchange`.  
  - `UserService` uses topic exchange `user_events` with env-driven routing keys.  
  - `PaymentAndNotificationService` uses exchange `movie.events.exchange` with routing keys like `booking.created`, `payment.completed`, `booking.failed`.  
  Align broker contracts explicitly when implementing cross-service integrations.
- **Frontend conventions**:
  - TanStack file-based routing (`src/routes`, generated `routeTree.gen` usage in `src/router.tsx`).
  - Path alias `#/` is configured via `package.json` imports.
  - shadcn/ui usage follows `frontend/.cursorrules`: add components with `pnpm dlx shadcn@latest add <component>`.

