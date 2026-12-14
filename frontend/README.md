# RapidDispatch — Frontend

React dashboard for the RapidDispatch emergency ambulance dispatch system. Dispatchers use it to create bookings, assign ambulances, track live status, and monitor fleet availability.

---

## Tech Stack

| Concern | Library |
|---|---|
| Framework | React 18 |
| Language | TypeScript 5 (strict) |
| Build tool | Vite 5 |
| Styling | Tailwind CSS 3 |
| Routing | React Router DOM 6 |
| Server state | TanStack Query v5 |
| Forms | React Hook Form + Zod |
| HTTP | Axios |
| Icons | Lucide React |

---

## Features

### Dispatch Dashboard (`/`)
- Summary cards: active bookings, critical count, available ambulances, busy ambulances. All numbers update live via polling.
- Booking board showing all active bookings sorted critical → urgent → normal.
- **New Booking** button opens a modal form.

### Active Bookings (`/bookings`)
- Full list of non-terminal bookings (everything except `completed` and `cancelled`).
- Same card-based layout as the dashboard with all actions available.

### Ambulances (`/ambulances`)
- Fleet overview with per-ambulance cards showing vehicle number, type (ALS/BLS), status, and coordinates.
- Filter by status (`available` / `busy`) and type (`ALS` / `BLS`).
- Summary row: available count, busy count, total.

### Completed Bookings (`/completed`)
- Separate sections for `completed` and `cancelled` bookings.
- Read-only view — only the Details action is available.

### Booking card actions
Each booking card shows the actions permitted for its current status:

| Status | Available actions |
|--------|-------------------|
| `requested` | Assign Ambulance, Cancel, Details |
| `assigned` | Mark En Route, Cancel, Details |
| `en_route` | At Pickup, Cancel, Details |
| `at_pickup` | To Hospital, Cancel, Details |
| `to_hospital` | Complete, Details |
| `completed` / `cancelled` | Details |

Actions that are not valid for the current status are not rendered. Each action shows a loading spinner while the API call is in flight and disables all buttons on the same card to prevent double-clicks.

### Create Booking form
Modal form with field-level validation:
- Patient name (2–255 chars)
- Phone (10-digit Indian mobile, starts with 6–9)
- Pickup latitude (17.0 – 18.0)
- Pickup longitude (78.0 – 79.0)
- Destination hospital (3–255 chars)
- Priority (critical / urgent / normal)

Validation runs on submit and on blur using Zod via `@hookform/resolvers`. Errors appear directly under the relevant field.

### Booking Details modal
Opens from the Details button on any card. Shows:
- Patient name, phone, coordinates, destination hospital
- Priority and status badges
- Assigned ambulance info (vehicle number, type, location) — shown only when assigned
- Visual status timeline with timestamps for each completed step

### Live polling
All queries refetch automatically every 5 seconds so multiple browser tabs or multiple dispatchers see real-time updates without manually refreshing.

### Header
- RapidDispatch logo and "Hyderabad Dispatch Center" label.
- Live clock (updates every second).
- Connection indicator that pings `/health` every 15 seconds and shows green (Connected) or red (Disconnected).

---

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── App.tsx          # Root component; wraps router in providers
│   │   ├── router.tsx       # createBrowserRouter — all 4 routes
│   │   └── providers.tsx    # QueryClientProvider wrapper
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx      # variant (primary/secondary/danger/ghost/outline), size, loading state
│   │   │   ├── Input.tsx       # label, error, all native input props
│   │   │   ├── Select.tsx      # label, error, options array, placeholder
│   │   │   ├── Modal.tsx       # isOpen/onClose/title/size; traps scroll
│   │   │   ├── Badge.tsx       # small coloured pill; className-driven colour
│   │   │   ├── Card.tsx        # white bordered container with optional onClick
│   │   │   ├── Loader.tsx      # centred spinner with optional text
│   │   │   ├── EmptyState.tsx  # centred icon + message + optional action
│   │   │   ├── ErrorMessage.tsx # centred error + optional retry button
│   │   │   └── Pagination.tsx  # prev/next + page number buttons
│   │   │
│   │   └── layout/
│   │       ├── DashboardLayout.tsx  # Header + Sidebar + <Outlet />
│   │       ├── Header.tsx           # Logo, clock, connection indicator
│   │       └── Sidebar.tsx          # NavLink list; active state highlighted
│   │
│   ├── features/
│   │   ├── bookings/
│   │   │   ├── components/
│   │   │   │   ├── BookingBoard.tsx          # Grid of BookingCards; handles loading/error/empty
│   │   │   │   ├── BookingCard.tsx           # Single booking; all inline actions
│   │   │   │   ├── CreateBookingForm.tsx     # React Hook Form + Zod form
│   │   │   │   ├── BookingDetails.tsx        # Detail view used inside modal
│   │   │   │   └── BookingStatusTimeline.tsx # Visual step-by-step timeline
│   │   │   │
│   │   │   ├── hooks/
│   │   │   │   ├── useBookings.ts            # GET /api/bookings (polls every 5s)
│   │   │   │   ├── useBooking.ts             # GET /api/bookings/:id (polls every 5s)
│   │   │   │   ├── useCreateBooking.ts       # POST /api/bookings; invalidates list on success
│   │   │   │   ├── useAssignAmbulance.ts     # POST /api/bookings/:id/assign
│   │   │   │   └── useUpdateBookingStatus.ts # PATCH /api/bookings/:id/status
│   │   │   │
│   │   │   ├── services/
│   │   │   │   └── bookingApi.ts    # All axios calls for bookings; no logic
│   │   │   │
│   │   │   ├── schemas/
│   │   │   │   └── booking.schema.ts  # Zod schema for the create form
│   │   │   │
│   │   │   └── pages/
│   │   │       ├── DispatchDashboard.tsx    # /
│   │   │       ├── ActiveBookingsPage.tsx   # /bookings
│   │   │       └── CompletedBookingsPage.tsx # /completed
│   │   │
│   │   └── ambulances/
│   │       ├── components/
│   │       │   ├── AmbulanceCard.tsx   # Single vehicle; green border = available, red = busy
│   │       │   └── AmbulanceList.tsx   # Filter bar + grid; summary counts
│   │       │
│   │       ├── hooks/
│   │       │   └── useAmbulances.ts    # GET /api/ambulances (polls every 5s)
│   │       │
│   │       ├── services/
│   │       │   └── ambulanceApi.ts     # axios calls for ambulances
│   │       │
│   │       └── pages/
│   │           └── AmbulancesPage.tsx  # /ambulances
│   │
│   ├── lib/
│   │   ├── axios.ts         # Axios instance; baseURL = /api; response error unwrapper
│   │   └── queryClient.ts   # QueryClient; staleTime 10s, 2 retries
│   │
│   ├── types/
│   │   └── index.ts         # All shared interfaces: Booking, Ambulance, ApiResponse, etc.
│   │
│   ├── utils/
│   │   └── format.ts        # formatDate, formatTime, getStatusColor, getPriorityColor, formatStatusLabel
│   │
│   ├── styles/
│   │   └── index.css        # Tailwind directives
│   │
│   └── main.tsx             # ReactDOM.createRoot entry point
│
├── index.html
├── vite.config.ts     # Dev proxy: /api → http://localhost:3000
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── package.json
```

---

## Pages and Routes

| Path | Component | Description |
|------|-----------|-------------|
| `/` | `DispatchDashboard` | Stats + active booking board |
| `/bookings` | `ActiveBookingsPage` | Full active booking list |
| `/ambulances` | `AmbulancesPage` | Fleet cards with filters |
| `/completed` | `CompletedBookingsPage` | Completed and cancelled bookings |

---

## Local Setup

### Prerequisites

- Node.js 18 or later
- The backend must be running on `http://localhost:3000`

### 1. Install dependencies

Run from the **monorepo root** (packages are hoisted into the root `node_modules`):

```bash
# from RapidDispatch/
npm install
```

### 2. Start the dev server

```bash
# from RapidDispatch/
npm run dev:frontend
```

Or from the frontend directory directly:

```bash
# from frontend/
npm run dev
```

The app starts at **http://localhost:5173**.

The Vite dev server proxies all `/api/*` requests to `http://localhost:3000`, so there are no CORS issues during development. This is configured in `vite.config.ts`.

### 3. Verify the connection

The header shows a green **Connected** indicator when the backend `/health` endpoint responds. If the backend is not running, the indicator turns red but the app still loads.

---

## Available Scripts

| Script | What it does |
|--------|-------------|
| `npm run dev` | Start Vite dev server with HMR on port 5173 |
| `npm run build` | Type-check then build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint across all `.ts` and `.tsx` files |

---

## State Management Approach

There is no global client-side state store. The app relies on two layers:

**Server state — TanStack Query**
Every piece of data that comes from the API lives in TanStack Query's cache. Mutations (`useCreateBooking`, `useAssignAmbulance`, `useUpdateBookingStatus`) call `queryClient.invalidateQueries` on success so the affected lists refetch immediately. All queries also refetch on a 5-second interval independent of user action.

**Local UI state — `useState`**
Only transient UI concerns use local state: whether a modal is open, which filter is selected. Nothing that needs to survive a component unmount goes into local state.

---

## Form Validation

The Create Booking form uses React Hook Form with a Zod resolver (`@hookform/resolvers/zod`). Validation rules mirror the backend:

```
patientName       min 2 chars, max 255
phone             /^[6-9]\d{9}$/  (10-digit Indian mobile)
pickupLatitude    17.0 – 18.0
pickupLongitude   78.0 – 79.0
destinationHospital  min 3 chars, max 255
priority          "critical" | "urgent" | "normal"
```

Errors appear inline below each field on submit and clear as the user corrects them. The Submit button shows a spinner while the API call is in flight and re-enables once the response arrives.

---

## Colour Conventions

The UI uses colour consistently to communicate state at a glance:

| Meaning | Colour |
|---------|--------|
| Critical priority | Red (`text-red-700 bg-red-100`, left border `border-l-red-500`) |
| Urgent priority | Orange (`text-orange-700 bg-orange-100`) |
| Normal priority | Blue (`text-blue-700 bg-blue-100`) |
| Available ambulance | Green (`border-green-200`, green icon background) |
| Busy ambulance | Red (`border-red-200`, red icon background) |
| Assigned status | Purple |
| En Route status | Indigo |
| At Pickup status | Cyan |
| To Hospital status | Orange |
| Completed status | Green |
| Cancelled status | Gray |

---

## API Integration

All backend calls go through `src/lib/axios.ts`, which sets `baseURL = /api` and unwraps error messages from the response body. Each feature's `services/` file contains the raw axios calls. Hooks wrap the services in TanStack Query and are the only thing components import.

Components never call axios directly.

```
Component
  └─► Hook (useBookings, useAssignAmbulance, …)
        └─► Service (bookingApi, ambulanceApi)
              └─► Axios instance
                    └─► Backend /api/*
```

---

## Production Build

```bash
npm run build
```

Vite outputs a static bundle to `dist/`. The Docker setup copies this into an nginx container that also proxies `/api` to the backend.

Type errors block the build — `tsc` runs before Vite bundles, so the build will fail if any TypeScript errors exist.
