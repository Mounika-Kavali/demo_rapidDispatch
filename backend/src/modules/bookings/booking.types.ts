export type BookingStatus =
  | 'requested'
  | 'assigned'
  | 'en_route'
  | 'at_pickup'
  | 'to_hospital'
  | 'completed'
  | 'cancelled';

export type BookingPriority = 'critical' | 'urgent' | 'normal';

export type AmbulanceType = 'BLS' | 'ALS';

// Valid forward transitions
const TRANSITION_MAP: Record<BookingStatus, BookingStatus[]> = {
  requested: ['assigned', 'cancelled'],
  assigned: ['en_route', 'cancelled'],
  en_route: ['at_pickup', 'cancelled'],
  at_pickup: ['to_hospital', 'cancelled'],
  to_hospital: ['completed'],
  completed: [],
  cancelled: [],
};

export function isValidTransition(from: BookingStatus, to: BookingStatus): boolean {
  return TRANSITION_MAP[from]?.includes(to) ?? false;
}

export function getTransitionError(from: BookingStatus, to: BookingStatus): string {
  if (from === 'completed') return 'Cannot transition from a completed booking';
  if (from === 'cancelled') return 'Cannot transition from a cancelled booking';
  if (to === 'cancelled' && from === 'to_hospital')
    return 'Cannot cancel a booking that is already en route to hospital';
  return `Invalid status transition from '${from}' to '${to}'`;
}
