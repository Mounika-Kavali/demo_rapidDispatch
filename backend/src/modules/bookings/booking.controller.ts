import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/async-handler';
import { sendSuccess, sendPaginated } from '../../utils/api-response';
import {
  createBookingSchema,
  bookingFiltersSchema,
  updateStatusSchema,
} from './booking.validation';
import {
  createNewBooking,
  getBookings,
  getBookingById,
  assignAmbulance,
  updateBookingStatus,
} from './booking.service';

export const createBooking = asyncHandler(async (req: Request, res: Response) => {
  const input = createBookingSchema.parse(req.body);
  const booking = await createNewBooking(input);
  sendSuccess(res, booking, 'Booking created successfully', 201);
});

export const listBookings = asyncHandler(async (req: Request, res: Response) => {
  const filters = bookingFiltersSchema.parse(req.query);
  const { data, total } = await getBookings(filters);
  sendPaginated(res, data, { page: filters.page, limit: filters.limit, total }, 'Bookings retrieved');
});

export const getBooking = asyncHandler(async (req: Request, res: Response) => {
  const booking = await getBookingById(req.params.id);
  sendSuccess(res, booking, 'Booking retrieved successfully');
});

export const assignAmbulanceToBooking = asyncHandler(async (req: Request, res: Response) => {
  const booking = await assignAmbulance(req.params.id);
  sendSuccess(res, booking, 'Ambulance assigned successfully');
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status } = updateStatusSchema.parse(req.body);
  const booking = await updateBookingStatus(req.params.id, status);
  sendSuccess(res, booking, 'Booking status updated successfully');
});
