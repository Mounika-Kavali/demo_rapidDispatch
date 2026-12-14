export type BookingEventType = 'BOOKING_ASSIGNED' | 'BOOKING_COMPLETED';

export interface BookingAssignedEvent {
  type: 'BOOKING_ASSIGNED';
  bookingId: string;
  patientName: string;
  vehicleNumber: string;
}

export interface BookingCompletedEvent {
  type: 'BOOKING_COMPLETED';
  bookingId: string;
  patientName: string;
}

export type BookingEvent = BookingAssignedEvent | BookingCompletedEvent;
