# RapidDispatch

Emergency ambulance dispatch management system for Hyderabad. Built for the RED.Health SDE-1 Full Stack Developer take-home assignment.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture](#architecture)
4. [Folder Structure](#folder-structure)
5. [Database Schema](#database-schema)
6. [ER Diagram](#er-diagram)
7. [API Documentation](#api-documentation)
8. [Booking Status Transitions](#booking-status-transitions)
9. [Ambulance Assignment Algorithm](#ambulance-assignment-algorithm)
10. [Concurrency Protection](#concurrency-protection)
11. [Queue Architecture](#queue-architecture)
12. [Environment Setup](#environment-setup)
13. [Docker Compose](#docker-compose)
14. [Database Migrations](#database-migrations)
15. [Running Locally](#running-locally)
16. [Running Tests](#running-tests)
17. [Sample API Requests](#sample-api-requests)
18. [Limitations and Future Improvements](#limitations-and-future-improvements)

---

## Project Overview

RapidDispatch is a real-time emergency ambulance dispatch dashboard for Hyderabad. Dispatchers can:

- Create emergency bookings with patient details and priority level (critical, urgent, normal)
- Assign the nearest available ambulance automatically
- Track bookings through their full status lifecycle
- View simulated SMS notifications in backend logs
- Monitor ambulance fleet availability in real time

The dashboard polls every 5 seconds so multiple dispatchers see live updates without full page reloads.

---

## Technology Stack

### Backend
- **Node.js** with **Express.js**
- **TypeScript** (strict mode)
- **PostgreSQL** database
- **Drizzle ORM** for type-safe queries
- **Zod** for request validation
- **UUID** for primary keys

### Frontend
- **React 18** with **Vite**
- **TypeScript** (strict mode)
- **Tailwind CSS**
- **React Router DOM** for navigation
- **TanStack Query** for server state and polling
- **React Hook Form** + **Zod** for form validation
- **Axios** for HTTP
- **Lucide React** for icons

### Infrastructure
- **Docker** + **Docker Compose**
- **PostgreSQL** (official Docker image)

### Testing
- **Vitest** for unit tests

---

## Architecture

The project is a monorepo with two independent applications.

**Backend** follows a layered architecture:
- `routes` → `controller` → `service` → `repository` → database
- Controllers parse requests and delegate to services
- Services contain all business logic
- Repositories contain all database queries
- No business logic leaks into controllers or repositories

**Frontend** follows feature-based architecture:
- `pages` compose feature components
- `hooks` encapsulate TanStack Query logic
- `services` contain API calls only
- `schemas` contain form validation rules
- `components/common` contains reusable UI primitives

---

## Folder Structure

```
rapiddispatch/
├── backend/
│   ├── src/
│   │   ├── config/           # env.ts, database.ts
│   │   ├── db/
│   │   │   ├── schema/       # Drizzle table definitions
│   │   │   ├── migrations/   # SQL migration files
│   │   │   ├── migrate.ts    # Migration runner
│   │   │   └── seed.ts       # Idempotent seed script
│   │   ├── modules/
│   │   │   ├── bookings/     # routes, controller, service, repository
│   │   │   └── ambulances/   # routes, controller, service, repository
│   │   ├── queue/            # queue interface, in-memory impl, notification consumer
│   │   ├── middlewares/      # error, not-found, request-logger
│   │   ├── utils/            # haversine distance, async-handler, api-response
│   │   ├── __tests__/        # unit tests
│   │   ├── app.ts
│   │   └── server.ts
│   ├── drizzle.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/              # App, router, providers
│   │   ├── components/
│   │   │   ├── common/       # Button, Input, Select, Modal, Badge, Card, etc.
│   │   │   └── layout/       # DashboardLayout, Header, Sidebar
│   │   ├── features/
│   │   │   ├── bookings/     # components, hooks, services, schemas, pages
│   │   │   └── ambulances/   # components, hooks, services, pages
│   │   ├── lib/              # axios config, queryClient
│   │   ├── types/            # shared TypeScript types
│   │   ├── utils/            # formatters
│   │   └── styles/           # Tailwind CSS entry
│   └── package.json
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Database Schema

### ambulances

| Column         | Type            | Notes                   |
|----------------|-----------------|-------------------------|
| id             | uuid (PK)       | gen_random_uuid()       |
| vehicle_number | varchar(20)     | unique                  |
| type           | enum(BLS, ALS)  |                         |
| latitude       | numeric(10,7)   |                         |
| longitude      | numeric(10,7)   |                         |
| status         | enum(available, busy) | default: available |
| created_at     | timestamp       |                         |
| updated_at     | timestamp       |                         |

### bookings

| Column                | Type                          | Notes            |
|-----------------------|-------------------------------|------------------|
| id                    | uuid (PK)                     |                  |
| patient_name          | varchar(255)                  |                  |
| phone                 | varchar(20)                   |                  |
| pickup_latitude       | numeric(10,7)                 |                  |
| pickup_longitude      | numeric(10,7)                 |                  |
| destination_hospital  | varchar(255)                  |                  |
| priority              | enum(critical, urgent, normal)|                  |
| status                | enum(requested…cancelled)     | default: requested |
| assigned_ambulance_id | uuid (FK → ambulances)        | nullable         |
| created_at            | timestamp                     |                  |
| updated_at            | timestamp                     |                  |

### booking_status_history

| Column          | Type           | Notes             |
|-----------------|----------------|-------------------|
| id              | uuid (PK)      |                   |
| booking_id      | uuid (FK)      | CASCADE DELETE    |
| previous_status | enum (nullable)|                   |
| current_status  | enum           |                   |
| changed_at      | timestamp      |                   |

---

## ER Diagram

```mermaid
erDiagram
    AMBULANCES {
        uuid id PK
        varchar vehicle_number UK
        enum type
        numeric latitude
        numeric longitude
        enum status
        timestamp created_at
        timestamp updated_at
    }

    BOOKINGS {
        uuid id PK
        varchar patient_name
        varchar phone
        numeric pickup_latitude
        numeric pickup_longitude
        varchar destination_hospital
        enum priority
        enum status
        uuid assigned_ambulance_id FK
        timestamp created_at
        timestamp updated_at
    }

    BOOKING_STATUS_HISTORY {
        uuid id PK
        uuid booking_id FK
        enum previous_status
        enum current_status
        timestamp changed_at
    }

    AMBULANCES ||--o{ BOOKINGS : "assigned to"
    BOOKINGS ||--o{ BOOKING_STATUS_HISTORY : "has history"
```

---

## API Documentation

### POST /api/bookings

Create a new emergency booking.

**Request body:**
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

**Response 201:**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": { "id": "...", "status": "requested", ... }
}
```

**Validation errors 400:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "phone", "message": "Enter a valid 10-digit Indian mobile number" }]
}
```

---

### GET /api/bookings

List bookings with optional filters.

**Query params:** `status`, `priority`, `page`, `limit`

**Response 200:**
```json
{
  "success": true,
  "message": "Bookings retrieved",
  "data": [...],
  "pagination": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 }
}
```

Default sort: critical → urgent → normal, then newest first within the same priority.

---

### GET /api/bookings/:id

Get booking with assigned ambulance details and full status history.

**Response 404** when booking does not exist.

---

### POST /api/bookings/:id/assign

Assign the nearest available ambulance.

- For critical priority: prefers ALS, falls back to BLS if no ALS is available.
- Returns **409** if no ambulance is available.
- Returns **409** if booking is not in `requested` status.
- Uses PostgreSQL transactions with `SELECT FOR UPDATE SKIP LOCKED`.

---

### PATCH /api/bookings/:id/status

Advance or cancel the booking status.

**Request body:**
```json
{ "status": "en_route" }
```

Returns **409** for invalid transitions.

---

### GET /api/ambulances

List ambulances.

**Query params:** `status`, `type`

---

## Booking Status Transitions

```
requested ──► assigned ──► en_route ──► at_pickup ──► to_hospital ──► completed
    │              │             │            │
    └──────────────┴─────────────┴────────────┘
                   cancellation allowed from these statuses

BLOCKED: cancellation from to_hospital
BLOCKED: any transition from completed or cancelled
```

---

## Ambulance Assignment Algorithm

When `POST /api/bookings/:id/assign` is called:

1. Lock the booking row (`SELECT FOR UPDATE`) to prevent concurrent assignment.
2. Query available ambulances:
   - If priority is `critical`: first try `WHERE status = 'available' AND type = 'ALS'`
   - If no ALS available (or non-critical): query all `WHERE status = 'available'`
   - Both queries use `FOR UPDATE SKIP LOCKED` to skip rows locked by concurrent requests.
3. Calculate straight-line distance from booking pickup to each ambulance using the Haversine formula.
4. Select the ambulance with the minimum distance.
5. In the same transaction:
   - Set ambulance status → `busy`
   - Set booking status → `assigned`, set `assigned_ambulance_id`
   - Insert status history record
6. Commit. Publish `BOOKING_ASSIGNED` event.

---

## Concurrency Protection

Two dispatchers may try to assign ambulances simultaneously. RapidDispatch prevents double-booking at the database level:

- `SELECT FOR UPDATE SKIP LOCKED` acquires row-level locks on available ambulances.
- If dispatcher A locks ambulance X, dispatcher B's query skips X and picks the next nearest.
- The booking row is also locked (`SELECT FOR UPDATE`) so two dispatchers cannot assign to the same booking simultaneously.
- All updates happen in a single PostgreSQL transaction with automatic rollback on failure.
- Application-level checks (booking must be `requested`) provide an early exit before locking, but the database transaction is the authoritative guarantee.

---

## Queue Architecture

### Why in-memory queue?

The in-memory queue requires no external dependencies and is easy to reason about. For this assignment it is sufficient because:
- Notifications are simulated (console logs) and not critical
- The application is single-process

**Limitation:** The in-memory queue is NOT durable. If the Node.js process exits, any queued but unprocessed events are lost.

### Interface

```typescript
interface QueueService {
  publish(event: BookingEvent): Promise<void>;
}
```

### How to replace with AWS SQS

1. `npm install @aws-sdk/client-sqs`
2. Create `SqsQueueService` implementing `QueueService`:
   ```typescript
   import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
   
   class SqsQueueService implements QueueService {
     private client = new SQSClient({ region: process.env.AWS_REGION });
     async publish(event: BookingEvent): Promise<void> {
       await this.client.send(new SendMessageCommand({
         QueueUrl: process.env.SQS_QUEUE_URL,
         MessageBody: JSON.stringify(event),
       }));
     }
   }
   ```
3. Replace `queue` import in `booking.service.ts` with `SqsQueueService`.
4. Run a separate consumer process polling SQS with `ReceiveMessageCommand`.

### Production improvement: Transactional Outbox

Insert events into a `outbox_events` table in the same DB transaction as the booking update. A background job polls the table and publishes to SQS, then deletes processed records. This eliminates the possibility of a committed booking with no event published (process crash between commit and queue publish).

---

## Environment Setup

Copy `.env.example` to `.env` in the backend:

```bash
cp .env.example backend/.env
```

Required variables:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://rapiddispatch:rapiddispatch@localhost:5432/rapiddispatch
```

---

## Docker Compose

Start the entire application (PostgreSQL + backend + frontend):

```bash
docker-compose up --build
```

The backend automatically runs migrations and seeds the database on startup.

Services:
- **PostgreSQL**: `localhost:5432`
- **Backend API**: `http://localhost:3000`
- **Frontend**: `http://localhost:5173`

Stop:
```bash
docker-compose down
```

Destroy volumes (reset database):
```bash
docker-compose down -v
```

---

## Database Migrations

The migration SQL is in `backend/src/db/migrations/0000_initial.sql`.

Run migrations manually (requires PostgreSQL running):

```bash
cd backend
npm run db:migrate
```

---

## Running Locally

**Prerequisites:** Node.js 18+, PostgreSQL 14+

1. Install all dependencies from the monorepo root:
   ```bash
   npm install
   ```

2. Create `backend/.env` (copy from `.env.example` and update `DATABASE_URL`).

3. Run migrations and seed:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. Start backend (port 3000):
   ```bash
   npm run dev:backend
   ```

5. Start frontend (port 5173):
   ```bash
   npm run dev:frontend
   ```

6. Open `http://localhost:5173`

---

## Running Tests

```bash
npm run test:backend
```

Or from the backend directory:

```bash
cd backend
npx vitest run
```

**Test coverage:**

| Test | Description |
|------|-------------|
| Booking transitions | All valid forward transitions |
| Booking transitions | Invalid skips (requested → completed) |
| Booking transitions | Cancellation rules |
| Ambulance assignment | Nearest available selected |
| Ambulance assignment | ALS preferred for critical |
| Ambulance assignment | BLS fallback when no ALS |
| Ambulance assignment | 409 when no ambulance available |
| Ambulance assignment | Busy ambulances excluded |
| Concurrency protection | Double-assignment prevention logic |

---

## Sample API Requests

### Create a critical booking

```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "patientName": "Priya Sharma",
    "phone": "9876543210",
    "pickupLatitude": 17.44,
    "pickupLongitude": 78.39,
    "destinationHospital": "Apollo Hospital Jubilee Hills",
    "priority": "critical"
  }'
```

### Assign the nearest ambulance

```bash
curl -X POST http://localhost:3000/api/bookings/{BOOKING_ID}/assign
```

### Advance status to en_route

```bash
curl -X PATCH http://localhost:3000/api/bookings/{BOOKING_ID}/status \
  -H "Content-Type: application/json" \
  -d '{ "status": "en_route" }'
```

### List active bookings

```bash
curl "http://localhost:3000/api/bookings?page=1&limit=20"
```

### List available ambulances

```bash
curl "http://localhost:3000/api/ambulances?status=available"
```

---

## Limitations and Future Improvements

### Current limitations

- **In-memory queue:** Events are lost if the process crashes between booking commit and queue publish. The transactional outbox pattern would fix this.
- **No authentication:** Any user can create or modify bookings. A JWT-based dispatcher login should be added.
- **Coordinates only:** Pickup location is lat/lon only. Integration with Google Maps Geocoding would allow address entry.
- **No real-time push:** The frontend polls every 5 seconds. WebSockets (Socket.IO) would give instant updates.
- **Single region:** No multi-region support. Ambulances and bookings are global, not partitioned by dispatch zone.

### Future improvements

1. Add dispatcher authentication with JWT
2. Replace polling with WebSocket push (Socket.IO or SSE)
3. Add Google Maps / OpenStreetMap integration for visual pickup selection
4. Implement transactional outbox for reliable event publishing
5. Replace in-memory queue with AWS SQS
6. Add ambulance GPS tracking (periodic location updates)
7. Add Redis for distributed locking in multi-process deployments
8. Add OpenTelemetry tracing
9. Add an admin panel for managing ambulance fleet
10. Add end-to-end tests with Playwright
