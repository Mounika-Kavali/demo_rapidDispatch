import { pgTable, uuid, varchar, decimal, timestamp, pgEnum } from 'drizzle-orm/pg-core';

export const ambulanceTypeEnum = pgEnum('ambulance_type', ['BLS', 'ALS']);
export const ambulanceStatusEnum = pgEnum('ambulance_status', ['available', 'busy']);

export const ambulances = pgTable('ambulances', {
  id: uuid('id').primaryKey().defaultRandom(),
  vehicleNumber: varchar('vehicle_number', { length: 20 }).notNull().unique(),
  type: ambulanceTypeEnum('type').notNull(),
  latitude: decimal('latitude', { precision: 10, scale: 7 }).notNull(),
  longitude: decimal('longitude', { precision: 10, scale: 7 }).notNull(),
  status: ambulanceStatusEnum('status').notNull().default('available'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export type Ambulance = typeof ambulances.$inferSelect;
export type NewAmbulance = typeof ambulances.$inferInsert;
