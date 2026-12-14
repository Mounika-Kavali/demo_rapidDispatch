import { useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingApi, CreateBookingPayload } from '../services/bookingApi';

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateBookingPayload) => bookingApi.createBooking(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}
