import apiClient from '../../../lib/axios';
import {
  Booking,
  BookingWithDetails,
  BookingFilters,
  PaginatedResponse,
  ApiResponse,
} from '../../../types';

export interface CreateBookingPayload {
  patientName: string;
  phone: string;
  pickupLatitude: number;
  pickupLongitude: number;
  destinationHospital: string;
  priority: 'critical' | 'urgent' | 'normal';
}

export interface UpdateStatusPayload {
  status: string;
}

export const bookingApi = {
  async getBookings(filters: BookingFilters): Promise<PaginatedResponse<Booking>> {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    const response = await apiClient.get<PaginatedResponse<Booking>>(
      `/bookings?${params.toString()}`,
    );
    return response.data;
  },

  async getBookingById(id: string): Promise<BookingWithDetails> {
    const response = await apiClient.get<ApiResponse<BookingWithDetails>>(`/bookings/${id}`);
    return response.data.data;
  },

  async createBooking(payload: CreateBookingPayload): Promise<Booking> {
    const response = await apiClient.post<ApiResponse<Booking>>('/bookings', payload);
    return response.data.data;
  },

  async assignAmbulance(bookingId: string): Promise<Booking> {
    const response = await apiClient.post<ApiResponse<Booking>>(
      `/bookings/${bookingId}/assign`,
    );
    return response.data.data;
  },

  async updateStatus(bookingId: string, payload: UpdateStatusPayload): Promise<Booking> {
    const response = await apiClient.patch<ApiResponse<Booking>>(
      `/bookings/${bookingId}/status`,
      payload,
    );
    return response.data.data;
  },
};
