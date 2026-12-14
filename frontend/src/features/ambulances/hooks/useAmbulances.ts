import { useQuery } from '@tanstack/react-query';
import { ambulanceApi } from '../services/ambulanceApi';
import { AmbulanceFilters } from '../../../types';

export function useAmbulances(filters: AmbulanceFilters = {}) {
  return useQuery({
    queryKey: ['ambulances', filters],
    queryFn: () => ambulanceApi.getAmbulances(filters),
    refetchInterval: 5000,
  });
}
