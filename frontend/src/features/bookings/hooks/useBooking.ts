import { useQuery } from '@tanstack/react-query';
import { bookingApi } from '../services/bookingApi';

export function useBooking(id: string | null) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingApi.getBookingById(id!),
    enabled: !!id,
    refetchInterval: 5000,
  });
}
