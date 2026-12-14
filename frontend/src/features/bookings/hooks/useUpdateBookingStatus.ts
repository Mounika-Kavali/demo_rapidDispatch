import { useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingApi, UpdateStatusPayload } from '../services/bookingApi';

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingId, payload }: { bookingId: string; payload: UpdateStatusPayload }) =>
      bookingApi.updateStatus(bookingId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking'] });
      queryClient.invalidateQueries({ queryKey: ['ambulances'] });
    },
  });
}
