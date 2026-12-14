import { z } from 'zod';

export const createBookingSchema = z.object({
  patientName: z.string().min(2, 'Patient name must be at least 2 characters').max(255),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  pickupLatitude: z.coerce
    .number()
    .min(17.0, 'Latitude must be within Hyderabad region (17.0 - 18.0)')
    .max(18.0, 'Latitude must be within Hyderabad region (17.0 - 18.0)'),
  pickupLongitude: z.coerce
    .number()
    .min(78.0, 'Longitude must be within Hyderabad region (78.0 - 79.0)')
    .max(79.0, 'Longitude must be within Hyderabad region (78.0 - 79.0)'),
  destinationHospital: z.string().min(3, 'Hospital name is required').max(255),
  priority: z.enum(['critical', 'urgent', 'normal'], {
    errorMap: () => ({ message: 'Select a priority level' }),
  }),
});

export type CreateBookingFormValues = z.infer<typeof createBookingSchema>;
