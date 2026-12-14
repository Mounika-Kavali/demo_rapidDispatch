import { useQuery } from '@tanstack/react-query';
import { bookingApi } from '../services/bookingApi';
import { BookingFilters } from '../../../types';

export function useBookings(filters: BookingFilters = {}) {
  return useQuery({
    queryKey: ['bookings', filters],
    queryFn: () => bookingApi.getBookings({ page: 1, limit: 50, ...filters }),
    refetchInterval: 5000, // Poll every 5 seconds for live updates
  });
}
