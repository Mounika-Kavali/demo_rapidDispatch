import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { env } from './env';
import * as ambulancesSchema from '../db/schema/ambulances.schema';
import * as bookingsSchema from '../db/schema/bookings.schema';
import * as bookingStatusHistorySchema from '../db/schema/booking-status-history.schema';

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const db = drizzle(pool, {
  schema: {
    ...ambulancesSchema,
    ...bookingsSchema,
    ...bookingStatusHistorySchema,
  },
});

export { pool };
