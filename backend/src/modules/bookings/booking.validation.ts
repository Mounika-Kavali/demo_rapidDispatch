import { z } from 'zod';

export const createBookingSchema = z.object({
  patientName: z.string().min(2, 'Patient name must be at least 2 characters').max(255),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Phone must be a valid 10-digit Indian mobile number'),
  pickupLatitude: z
    .number()
    .min(17.0, 'Latitude must be within Hyderabad region')
    .max(18.0, 'Latitude must be within Hyderabad region'),
  pickupLongitude: z
    .number()
    .min(78.0, 'Longitude must be within Hyderabad region')
    .max(79.0, 'Longitude must be within Hyderabad region'),
  destinationHospital: z.string().min(3, 'Hospital name is required').max(255),
  priority: z.enum(['critical', 'urgent', 'normal']),
});

export const bookingFiltersSchema = z.object({
  status: z
    .enum(['requested', 'assigned', 'en_route', 'at_pickup', 'to_hospital', 'completed', 'cancelled'])
    .optional(),
  priority: z.enum(['critical', 'urgent', 'normal']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const updateStatusSchema = z.object({
  status: z.enum([
    'requested',
    'assigned',
    'en_route',
    'at_pickup',
    'to_hospital',
    'completed',
    'cancelled',
  ]),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type BookingFilters = z.infer<typeof bookingFiltersSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
