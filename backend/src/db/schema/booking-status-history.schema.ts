import { pgTable, uuid, timestamp } from 'drizzle-orm/pg-core';
import { bookings } from './bookings.schema';
import { bookingStatusEnum } from './bookings.schema';

export const bookingStatusHistory = pgTable('booking_status_history', {
  id: uuid('id').primaryKey().defaultRandom(),
  bookingId: uuid('booking_id')
    .notNull()
    .references(() => bookings.id, { onDelete: 'cascade' }),
  previousStatus: bookingStatusEnum('previous_status'),
  currentStatus: bookingStatusEnum('current_status').notNull(),
  changedAt: timestamp('changed_at').notNull().defaultNow(),
});

export type BookingStatusHistory = typeof bookingStatusHistory.$inferSelect;
export type NewBookingStatusHistory = typeof bookingStatusHistory.$inferInsert;
