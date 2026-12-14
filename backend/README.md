# RapidDispatch — Backend

REST API for the RapidDispatch emergency ambulance dispatch system. Handles booking creation, ambulance assignment, status transitions, and simulated SMS notifications.

---

## Tech Stack

| Concern | Library |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Language | TypeScript 5 (strict) |
| Database | PostgreSQL 14+ |
| ORM | Drizzle ORM |
| Validation | Zod |
| Testing | Vitest |
| Dev runner | tsx (watch mode) |

---

## Features

### Bookings
- Create an emergency booking with patient name, phone, coordinates, hospital, and priority (`critical` / `urgent` / `normal`).
- List bookings with optional `status` and `priority` filters. Results are always sorted critical → urgent → normal, then newest first within the same priority.
- Get a single booking with its assigned ambulance details and full status history.
- Advance a booking through its status lifecycle or cancel it. Invalid transitions are rejected with HTTP 409.
- Every status change is recorded in `booking_status_history`.

### Ambulance assignment
- `POST /api/bookings/:id/assign` selects the nearest available ambulance using the Haversine formula.
- For `critical` priority bookings, an ALS ambulance is preferred. If no ALS is available, the nearest BLS is used.
- If no ambulance is available at all, the endpoint returns HTTP 409.
- Assignment uses a PostgreSQL transaction with `SELECT FOR UPDATE SKIP LOCKED` so two concurrent dispatchers cannot assign the same ambulance to two different bookings.

### Status transition rules

```
requested ──► assigned ──► en_route ──► at_pickup ──► to_hospital ──► completed
    │              │             │            │
    └──────────────┴─────────────┴────────────┘  (cancellation allowed)

Blocked: cancellation from to_hospital
Blocked: any transition from completed or cancelled
```

### Queue and notifications
- A `QueueService` interface decouples publishing from consuming.
- The default implementation is an in-memory queue (no external dependencies).
- A `NotificationConsumer` subscribes at startup and logs simulated SMS messages to stdout:
  - On assignment: `[SMS] Hello <patient>, your ambulance <vehicle> has been assigned. RapidDispatch.`
  - On completion: `[SMS] Hello <patient>, your ambulance trip has been completed. Thank you.`

### Consistent API response shape

Success:
```json
{ "success": true, "message": "...", "data": {} }
```

Paginated list:
```json
{ "success": true, "message": "...", "data": [], "pagination": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 } }
```

Error:
```json
{ "success": false, "message": "...", "errors": [] }
```

---

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── env.ts                  # Zod-validated environment variables; exits on bad config
│   │   └── database.ts             # Drizzle + pg Pool singleton
│   │
│   ├── db/
│   │   ├── schema/
│   │   │   ├── ambulances.schema.ts
│   │   │   ├── bookings.schema.ts
│   │   │   └── booking-status-history.schema.ts
│   │   ├── migrations/
│   │   │   └── 0000_initial.sql    # Full DDL: tables, enums, indexes
│   │   ├── migrate.ts              # Runs drizzle migrations
│   │   └── seed.ts                 # Idempotent seed — 12 Hyderabad ambulances
│   │
│   ├── modules/
│   │   ├── bookings/
│   │   │   ├── booking.routes.ts        # Route definitions only
│   │   │   ├── booking.controller.ts    # Parses request, calls service, sends response
│   │   │   ├── booking.service.ts       # All business logic lives here
│   │   │   ├── booking.repository.ts    # All database queries live here
│   │   │   ├── booking.validation.ts    # Zod schemas for each endpoint
│   │   │   └── booking.types.ts         # BookingStatus enum, TRANSITION_MAP, helpers
│   │   │
│   │   └── ambulances/
│   │       ├── ambulance.routes.ts
│   │       ├── ambulance.controller.ts
│   │       ├── ambulance.service.ts
│   │       └── ambulance.repository.ts
│   │
│   ├── queue/
│   │   ├── queue.interface.ts      # QueueService interface
│   │   ├── events.ts               # BookingAssignedEvent, BookingCompletedEvent
│   │   ├── memory.queue.ts         # InMemoryQueue — subscribe/publish
│   │   └── notification.consumer.ts # Subscribes to queue; logs SMS on events
│   │
│   ├── middlewares/
│   │   ├── error.middleware.ts         # Handles ZodError → 400, AppError → status, rest → 500
│   │   ├── not-found.middleware.ts     # 404 fallback
│   │   └── request-logger.middleware.ts # Logs method, url, status, duration
│   │
│   ├── utils/
│   │   ├── distance.ts     # haversineDistance(lat1, lon1, lat2, lon2) → km
│   │   ├── async-handler.ts # Wraps async route handlers; forwards errors to next()
│   │   └── api-response.ts  # sendSuccess / sendPaginated / sendError helpers
│   │
│   ├── __tests__/
│   │   ├── setup.ts
│   │   ├── booking-transitions.test.ts  # 17 transition tests
│   │   └── ambulance-assignment.test.ts # 9 assignment tests
│   │
│   ├── app.ts       # Express app setup (middleware, routes)
│   └── server.ts    # Starts HTTP server and notification consumer
│
├── drizzle.config.ts
├── vitest.config.ts
├── tsconfig.json
└── package.json
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check — returns `{ status: "ok" }` |
| `POST` | `/api/bookings` | Create a booking |
| `GET` | `/api/bookings` | List bookings (filterable, paginated) |
| `GET` | `/api/bookings/:id` | Get booking with ambulance + history |
| `POST` | `/api/bookings/:id/assign` | Assign nearest ambulance |
| `PATCH` | `/api/bookings/:id/status` | Advance or cancel booking |
| `GET` | `/api/ambulances` | List ambulances (filterable) |

### Query parameters

**GET /api/bookings**
| Param | Type | Example |
|-------|------|---------|
| `status` | enum | `requested`, `assigned`, `en_route`, `at_pickup`, `to_hospital`, `completed`, `cancelled` |
| `priority` | enum | `critical`, `urgent`, `normal` |
| `page` | number | `1` |
| `limit` | number | `20` (max 100) |

**GET /api/ambulances**
| Param | Type | Example |
|-------|------|---------|
| `status` | enum | `available`, `busy` |
| `type` | enum | `ALS`, `BLS` |

### Request body — POST /api/bookings

```json
{
  "patientName": "Ravi Kumar",
  "phone": "9876543210",
  "pickupLatitude": 17.4401,
  "pickupLongitude": 78.3489,
  "destinationHospital": "Apollo Hospital Jubilee Hills",
  "priority": "critical"
}
```

Validation rules:
- `patientName` — 2–255 characters
- `phone` — 10-digit Indian mobile number starting with 6–9
- `pickupLatitude` — 17.0 to 18.0 (Hyderabad region)
- `pickupLongitude` — 78.0 to 79.0 (Hyderabad region)
- `destinationHospital` — 3–255 characters
- `priority` — `critical` | `urgent` | `normal`

### Request body — PATCH /api/bookings/:id/status

```json
{ "status": "en_route" }
```

---

## Local Setup

### Prerequisites

- Node.js 18 or later
- PostgreSQL 14 or later (running locally or via Docker)

### 1. Install dependencies

Run from the **monorepo root** (packages are hoisted):

```bash
# from RapidDispatch/
npm install
```

### 2. Create the environment file

```bash
cp ../.env.example .env
```

Edit `backend/.env`:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://rapiddispatch:rapiddispatch@localhost:5432/rapiddispatch
```

If your PostgreSQL uses different credentials, update `DATABASE_URL` accordingly.

### 3. Create the database

```sql
CREATE DATABASE rapiddispatch;
CREATE USER rapiddispatch WITH PASSWORD 'rapiddispatch';
GRANT ALL PRIVILEGES ON DATABASE rapiddispatch TO rapiddispatch;
```

Or spin up PostgreSQL with Docker:

```bash
docker run -d \
  --name rapiddispatch-postgres \
  -e POSTGRES_DB=rapiddispatch \
  -e POSTGRES_USER=rapiddispatch \
  -e POSTGRES_PASSWORD=rapiddispatch \
  -p 5432:5432 \
  postgres:16-alpine
```

### 4. Run migrations

```bash
# from backend/
npx tsx src/db/migrate.ts
```

This applies `src/db/migrations/0000_initial.sql` — creates all tables, enums, and indexes.

### 5. Seed ambulances

```bash
# from backend/
npx tsx src/db/seed.ts
```

Inserts 12 fictional ambulances across Hyderabad (Gachibowli, Madhapur, Kondapur, Kukatpally, Miyapur, Ameerpet, Secunderabad, LB Nagar, Uppal, Mehdipatnam). The script is idempotent — running it twice does not create duplicates.

### 6. Start the development server

```bash
# from backend/
npm run dev
```

Server starts on `http://localhost:3000`. The notification consumer also starts and logs SMS events to stdout.

Alternatively from the root:

```bash
npm run dev:backend
```

---

## Available Scripts

| Script | What it does |
|--------|-------------|
| `npm run dev` | Start with tsx watch (auto-restarts on file changes) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run the compiled `dist/server.js` |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:seed` | Seed ambulance data |
| `npm run db:generate` | Regenerate Drizzle migration files from schema |
| `npm run test` | Run all tests once |
| `npm run test:watch` | Run tests in watch mode |

---

## Running Tests

```bash
npm run test
```

Output:

```
✓ src/__tests__/booking-transitions.test.ts  (17 tests)
✓ src/__tests__/ambulance-assignment.test.ts  (9 tests)

Test Files  2 passed (2)
     Tests  26 passed (26)
```

**What is tested:**

*Booking transitions (17 tests)*
- All valid forward steps: `requested → assigned → en_route → at_pickup → to_hospital → completed`
- Invalid skips: `requested → completed`, `assigned → at_pickup`
- Transitions blocked from terminal states: `completed`, `cancelled`
- Cancellation allowed from: `requested`, `assigned`, `en_route`, `at_pickup`
- Cancellation blocked from `to_hospital`
- Error message content for each blocked case

*Ambulance assignment (9 tests)*
- Nearest available ambulance is selected (Haversine distance)
- ALS preferred for `critical` priority
- BLS fallback when no ALS is available
- Returns empty candidates when no ambulance is available
- Busy ambulances are excluded
- Concurrency guard: booking not in `requested` state cannot be assigned

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | — | Full PostgreSQL connection string |
| `PORT` | No | `3000` | HTTP port |
| `NODE_ENV` | No | `development` | `development` / `production` / `test` |

The app validates all variables on startup using Zod and exits with a clear error message if any required variable is missing.

---

## Database Schema

```
ambulances
  id              uuid PK
  vehicle_number  varchar(20) UNIQUE
  type            enum(BLS, ALS)
  latitude        numeric(10,7)
  longitude       numeric(10,7)
  status          enum(available, busy)  DEFAULT available
  created_at      timestamp
  updated_at      timestamp

bookings
  id                    uuid PK
  patient_name          varchar(255)
  phone                 varchar(20)
  pickup_latitude       numeric(10,7)
  pickup_longitude      numeric(10,7)
  destination_hospital  varchar(255)
  priority              enum(critical, urgent, normal)
  status                enum(requested, assigned, en_route, at_pickup, to_hospital, completed, cancelled)
  assigned_ambulance_id uuid FK → ambulances.id  NULLABLE
  created_at            timestamp
  updated_at            timestamp

booking_status_history
  id               uuid PK
  booking_id       uuid FK → bookings.id  CASCADE DELETE
  previous_status  enum  NULLABLE  (null for the initial 'requested' record)
  current_status   enum
  changed_at       timestamp
```

Indexes: `bookings(status)`, `bookings(priority)`, `bookings(created_at)`, `booking_status_history(booking_id)`, `ambulances(status)`.

---

## Concurrency Safety

Two dispatchers calling `POST /api/bookings/:id/assign` at the same moment cannot assign the same ambulance to two different bookings. The assignment flow uses a single PostgreSQL transaction:

1. `SELECT … FROM bookings WHERE id = $1 AND status = 'requested' FOR UPDATE` — locks the booking row.
2. `SELECT … FROM ambulances WHERE status = 'available' FOR UPDATE SKIP LOCKED` — locks candidate ambulances and skips any rows already locked by a concurrent transaction.
3. Haversine selection runs on the locked set.
4. Both the ambulance (`status = 'busy'`) and booking (`status = 'assigned'`, `assigned_ambulance_id`) are updated in the same transaction.
5. Rollback happens automatically on any failure.

---

## Replacing the In-Memory Queue with AWS SQS

The `QueueService` interface (`src/queue/queue.interface.ts`) is the only contract the booking service depends on.

To swap in SQS:

```bash
npm install @aws-sdk/client-sqs
```

```typescript
// src/queue/sqs.queue.ts
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import { QueueService } from './queue.interface';
import { BookingEvent } from './events';

export class SqsQueueService implements QueueService {
  private client = new SQSClient({ region: process.env.AWS_REGION });

  async publish(event: BookingEvent): Promise<void> {
    await this.client.send(new SendMessageCommand({
      QueueUrl: process.env.SQS_QUEUE_URL,
      MessageBody: JSON.stringify(event),
    }));
  }
}
```

Then replace the `queue` import in `booking.service.ts` with an instance of `SqsQueueService`. Run a separate consumer process that polls SQS with `ReceiveMessageCommand` and calls the same notification handler.

**Note on durability:** The in-memory queue loses any unpublished events if the process stops between a database commit and the `queue.publish()` call. A transactional outbox (writing events to a DB table inside the booking transaction, then polling and publishing from a background job) eliminates this gap in production.
