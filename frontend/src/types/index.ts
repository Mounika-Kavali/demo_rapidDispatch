export type AmbulanceType = 'BLS' | 'ALS';
export type AmbulanceStatus = 'available' | 'busy';

export type BookingPriority = 'critical' | 'urgent' | 'normal';
export type BookingStatus =
  | 'requested'
  | 'assigned'
  | 'en_route'
  | 'at_pickup'
  | 'to_hospital'
  | 'completed'
  | 'cancelled';

export interface Ambulance {
  id: string;
  vehicleNumber: string;
  type: AmbulanceType;
  latitude: string;
  longitude: string;
  status: AmbulanceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookingStatusHistoryEntry {
  id: string;
  previousStatus: BookingStatus | null;
  currentStatus: BookingStatus;
  changedAt: string;
}

export interface Booking {
  id: string;
  patientName: string;
  phone: string;
  pickupLatitude: string;
  pickupLongitude: string;
  destinationHospital: string;
  priority: BookingPriority;
  status: BookingStatus;
  assignedAmbulanceId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingWithDetails extends Booking {
  ambulance: Ambulance | null;
  statusHistory: BookingStatusHistoryEntry[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BookingFilters {
  status?: BookingStatus;
  priority?: BookingPriority;
  page?: number;
  limit?: number;
}

export interface AmbulanceFilters {
  status?: AmbulanceStatus;
  type?: AmbulanceType;
}
