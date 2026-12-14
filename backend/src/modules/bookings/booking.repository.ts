import { eq, and, desc, sql, count } from 'drizzle-orm';
import { db, pool } from '../../config/database';
import { bookings, Booking, NewBooking } from '../../db/schema/bookings.schema';
import { bookingStatusHistory } from '../../db/schema/booking-status-history.schema';
import { ambulances, Ambulance } from '../../db/schema/ambulances.schema';
import { BookingStatus, BookingPriority } from './booking.types';

interface BookingFilters {
  status?: BookingStatus;
  priority?: BookingPriority;
  page: number;
  limit: number;
}

interface BookingWithDetails extends Booking {
  ambulance?: Ambulance | null;
  statusHistory: Array<{
    id: string;
    previousStatus: BookingStatus | null;
    currentStatus: BookingStatus;
    changedAt: Date;
  }>;
}

export type { BookingWithDetails };

export async function createBooking(data: NewBooking): Promise<Booking> {
  const result = await db.insert(bookings).values(data).returning();
  return result[0];
}

export async function findBookingById(id: string): Promise<BookingWithDetails | null> {
  const booking = await db.select().from(bookings).where(eq(bookings.id, id));

  if (!booking[0]) return null;

  const ambulance = booking[0].assignedAmbulanceId
    ? await db
        .select()
        .from(ambulances)
        .where(eq(ambulances.id, booking[0].assignedAmbulanceId))
        .then((r) => r[0] || null)
    : null;

  const history = await db
    .select()
    .from(bookingStatusHistory)
    .where(eq(bookingStatusHistory.bookingId, id))
    .orderBy(bookingStatusHistory.changedAt);

  return {
    ...booking[0],
    ambulance,
    statusHistory: history.map((h) => ({
      id: h.id,
      previousStatus: h.previousStatus as BookingStatus | null,
      currentStatus: h.currentStatus as BookingStatus,
      changedAt: h.changedAt,
    })),
  };
}

export async function findBookings(
  filters: BookingFilters,
): Promise<{ data: Booking[]; total: number }> {
  const conditions = [];

  if (filters.status) {
    conditions.push(eq(bookings.status, filters.status));
  }
  if (filters.priority) {
    conditions.push(eq(bookings.priority, filters.priority));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const priorityOrder = sql`CASE
    WHEN ${bookings.priority} = 'critical' THEN 1
    WHEN ${bookings.priority} = 'urgent' THEN 2
    WHEN ${bookings.priority} = 'normal' THEN 3
    ELSE 4
  END`;

  const offset = (filters.page - 1) * filters.limit;

  const [data, totalResult] = await Promise.all([
    db
      .select()
      .from(bookings)
      .where(whereClause)
      .orderBy(priorityOrder, desc(bookings.createdAt))
      .limit(filters.limit)
      .offset(offset),
    db
      .select({ count: count() })
      .from(bookings)
      .where(whereClause),
  ]);

  return { data, total: Number(totalResult[0].count) };
}

export async function insertStatusHistory(
  bookingId: string,
  previousStatus: BookingStatus | null,
  currentStatus: BookingStatus,
): Promise<void> {
  await db.insert(bookingStatusHistory).values({
    bookingId,
    previousStatus,
    currentStatus,
    changedAt: new Date(),
  });
}

/**
 * Assigns the nearest available ambulance to a booking using a PostgreSQL transaction
 * with SELECT FOR UPDATE SKIP LOCKED to prevent double-booking under concurrent requests.
 */
export async function assignAmbulanceTransaction(
  bookingId: string,
  pickupLat: number,
  pickupLon: number,
  priority: BookingPriority,
): Promise<{ booking: Booking; ambulance: Ambulance } | null> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Lock the booking row first to prevent two dispatchers assigning simultaneously
    const bookingResult = await client.query<Booking & { status: string }>(
      `SELECT * FROM bookings WHERE id = $1 AND status = 'requested' FOR UPDATE`,
      [bookingId],
    );

    if (bookingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    // Get available ambulances with SKIP LOCKED to handle concurrency
    // For critical priority, prefer ALS; fall back to any available ambulance
    let ambulanceResult;

    if (priority === 'critical') {
      // First try ALS
      ambulanceResult = await client.query<Ambulance>(
        `SELECT * FROM ambulances WHERE status = 'available' AND type = 'ALS' FOR UPDATE SKIP LOCKED`,
      );

      // Fall back to any available if no ALS
      if (ambulanceResult.rows.length === 0) {
        ambulanceResult = await client.query<Ambulance>(
          `SELECT * FROM ambulances WHERE status = 'available' FOR UPDATE SKIP LOCKED`,
        );
      }
    } else {
      ambulanceResult = await client.query<Ambulance>(
        `SELECT * FROM ambulances WHERE status = 'available' FOR UPDATE SKIP LOCKED`,
      );
    }

    if (ambulanceResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    // Find nearest ambulance from the locked set
    const { haversineDistance } = await import('../../utils/distance');
    let nearest = ambulanceResult.rows[0];
    let minDist = haversineDistance(
      pickupLat,
      pickupLon,
      parseFloat(nearest.latitude as unknown as string),
      parseFloat(nearest.longitude as unknown as string),
    );

    for (const amb of ambulanceResult.rows.slice(1)) {
      const dist = haversineDistance(
        pickupLat,
        pickupLon,
        parseFloat(amb.latitude as unknown as string),
        parseFloat(amb.longitude as unknown as string),
      );
      if (dist < minDist) {
        minDist = dist;
        nearest = amb;
      }
    }

    // Update ambulance to busy
    const updatedAmbulance = await client.query<Ambulance>(
      `UPDATE ambulances SET status = 'busy', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [nearest.id],
    );

    // Update booking to assigned
    const updatedBooking = await client.query<Booking>(
      `UPDATE bookings SET status = 'assigned', assigned_ambulance_id = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [nearest.id, bookingId],
    );

    // Insert status history
    await client.query(
      `INSERT INTO booking_status_history (id, booking_id, previous_status, current_status, changed_at)
       VALUES (gen_random_uuid(), $1, 'requested', 'assigned', NOW())`,
      [bookingId],
    );

    await client.query('COMMIT');

    return {
      booking: updatedBooking.rows[0],
      ambulance: updatedAmbulance.rows[0],
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Updates booking status in a transaction, releasing ambulance when needed.
 */
export async function updateBookingStatusTransaction(
  bookingId: string,
  newStatus: BookingStatus,
  currentStatus: BookingStatus,
): Promise<Booking | null> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const bookingResult = await client.query<Booking & { assigned_ambulance_id: string | null }>(
      `SELECT * FROM bookings WHERE id = $1 FOR UPDATE`,
      [bookingId],
    );

    if (bookingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    const booking = bookingResult.rows[0];

    // Release ambulance when booking is completed or cancelled
    if (
      (newStatus === 'completed' || newStatus === 'cancelled') &&
      booking.assigned_ambulance_id
    ) {
      await client.query(
        `UPDATE ambulances SET status = 'available', updated_at = NOW() WHERE id = $1`,
        [booking.assigned_ambulance_id],
      );
    }

    const updatedBooking = await client.query<Booking>(
      `UPDATE bookings SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [newStatus, bookingId],
    );

    await client.query(
      `INSERT INTO booking_status_history (id, booking_id, previous_status, current_status, changed_at)
       VALUES (gen_random_uuid(), $1, $2, $3, NOW())`,
      [bookingId, currentStatus, newStatus],
    );

    await client.query('COMMIT');

    return updatedBooking.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
