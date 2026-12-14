import { useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingApi } from '../services/bookingApi';

export function useAssignAmbulance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => bookingApi.assignAmbulance(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['ambulances'] });
      queryClient.invalidateQueries({ queryKey: ['booking'] });
    },
  });
}
