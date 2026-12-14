-- RapidDispatch initial migration

CREATE TYPE "ambulance_type" AS ENUM('BLS', 'ALS');
CREATE TYPE "ambulance_status" AS ENUM('available', 'busy');
CREATE TYPE "booking_priority" AS ENUM('critical', 'urgent', 'normal');
CREATE TYPE "booking_status" AS ENUM('requested', 'assigned', 'en_route', 'at_pickup', 'to_hospital', 'completed', 'cancelled');

CREATE TABLE IF NOT EXISTS "ambulances" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "vehicle_number" varchar(20) NOT NULL UNIQUE,
  "type" "ambulance_type" NOT NULL,
  "latitude" numeric(10, 7) NOT NULL,
  "longitude" numeric(10, 7) NOT NULL,
  "status" "ambulance_status" NOT NULL DEFAULT 'available',
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "bookings" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "patient_name" varchar(255) NOT NULL,
  "phone" varchar(20) NOT NULL,
  "pickup_latitude" numeric(10, 7) NOT NULL,
  "pickup_longitude" numeric(10, 7) NOT NULL,
  "destination_hospital" varchar(255) NOT NULL,
  "priority" "booking_priority" NOT NULL,
  "status" "booking_status" NOT NULL DEFAULT 'requested',
  "assigned_ambulance_id" uuid REFERENCES "ambulances"("id"),
  "created_at" timestamp NOT NULL DEFAULT now(),
  "updated_at" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "booking_status_history" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "booking_id" uuid NOT NULL REFERENCES "bookings"("id") ON DELETE CASCADE,
  "previous_status" "booking_status",
  "current_status" "booking_status" NOT NULL,
  "changed_at" timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "bookings_status_idx" ON "bookings" ("status");
CREATE INDEX IF NOT EXISTS "bookings_priority_idx" ON "bookings" ("priority");
CREATE INDEX IF NOT EXISTS "bookings_created_at_idx" ON "bookings" ("created_at");
CREATE INDEX IF NOT EXISTS "booking_status_history_booking_id_idx" ON "booking_status_history" ("booking_id");
CREATE INDEX IF NOT EXISTS "ambulances_status_idx" ON "ambulances" ("status");
