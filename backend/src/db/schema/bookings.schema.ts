import { pgTable, uuid, varchar, decimal, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { ambulances } from './ambulances.schema';

export const bookingPriorityEnum = pgEnum('booking_priority', ['critical', 'urgent', 'normal']);
export const bookingStatusEnum = pgEnum('booking_status', [
  'requested',
  'assigned',
  'en_route',
  'at_pickup',
  'to_hospital',
  'completed',
  'cancelled',
]);

export const bookings = pgTable('bookings', {
  id: uuid('id').primaryKey().defaultRandom(),
  patientName: varchar('patient_name', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }).notNull(),
  pickupLatitude: decimal('pickup_latitude', { precision: 10, scale: 7 }).notNull(),
  pickupLongitude: decimal('pickup_longitude', { precision: 10, scale: 7 }).notNull(),
  destinationHospital: varchar('destination_hospital', { length: 255 }).notNull(),
  priority: bookingPriorityEnum('priority').notNull(),
  status: bookingStatusEnum('status').notNull().default('requested'),
  assignedAmbulanceId: uuid('assigned_ambulance_id').references(() => ambulances.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
