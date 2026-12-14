import {
  createBooking,
  findBookingById,
  findBookings,
  insertStatusHistory,
  assignAmbulanceTransaction,
  updateBookingStatusTransaction,
  BookingWithDetails,
} from './booking.repository';
import { CreateBookingInput, BookingFilters } from './booking.validation';
import { BookingStatus, isValidTransition, getTransitionError } from './booking.types';
import { AppError } from '../../middlewares/error.middleware';
import { queue } from '../../queue/memory.queue';

export async function createNewBooking(input: CreateBookingInput) {
  const booking = await createBooking({
    patientName: input.patientName,
    phone: input.phone,
    pickupLatitude: String(input.pickupLatitude),
    pickupLongitude: String(input.pickupLongitude),
    destinationHospital: input.destinationHospital,
    priority: input.priority,
    status: 'requested',
  });

  await insertStatusHistory(booking.id, null, 'requested');

  return booking;
}

export async function getBookings(filters: BookingFilters) {
  return findBookings(filters);
}

export async function getBookingById(id: string): Promise<BookingWithDetails> {
  const booking = await findBookingById(id);
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }
  return booking;
}

export async function assignAmbulance(bookingId: string) {
  const booking = await findBookingById(bookingId);

  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.status !== 'requested') {
    throw new AppError(
      'Ambulance can only be assigned to bookings in requested status',
      409,
    );
  }

  const result = await assignAmbulanceTransaction(
    bookingId,
    parseFloat(booking.pickupLatitude as unknown as string),
    parseFloat(booking.pickupLongitude as unknown as string),
    booking.priority,
  );

  if (!result) {
    throw new AppError('No ambulance available at this time', 409);
  }

  // Publish event after successful commit
  await queue.publish({
    type: 'BOOKING_ASSIGNED',
    bookingId: result.booking.id,
    patientName: result.booking.patientName,
    vehicleNumber: result.ambulance.vehicleNumber,
  });

  return result.booking;
}

export async function updateBookingStatus(bookingId: string, newStatus: BookingStatus) {
  const booking = await findBookingById(bookingId);

  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  const currentStatus = booking.status as BookingStatus;

  if (!isValidTransition(currentStatus, newStatus)) {
    throw new AppError(getTransitionError(currentStatus, newStatus), 409);
  }

  const updated = await updateBookingStatusTransaction(bookingId, newStatus, currentStatus);

  if (!updated) {
    throw new AppError('Failed to update booking status', 500);
  }

  // Publish completion event
  if (newStatus === 'completed') {
    await queue.publish({
      type: 'BOOKING_COMPLETED',
      bookingId: updated.id,
      patientName: updated.patientName,
    });
  }

  return updated;
}
