import apiClient from '../../../lib/axios';
import { Ambulance, AmbulanceFilters, ApiResponse } from '../../../types';

export const ambulanceApi = {
  async getAmbulances(filters: AmbulanceFilters = {}): Promise<Ambulance[]> {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.type) params.append('type', filters.type);

    const response = await apiClient.get<ApiResponse<Ambulance[]>>(
      `/ambulances?${params.toString()}`,
    );
    return response.data.data;
  },
};
