import { MapPin, Phone, User, Building2, Truck } from 'lucide-react';
import { useBooking } from '../hooks/useBooking';
import { Badge } from '../../../components/common/Badge';
import { Loader } from '../../../components/common/Loader';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { BookingStatusTimeline } from './BookingStatusTimeline';
import { getPriorityColor, getStatusColor, formatDate } from '../../../utils/format';

interface BookingDetailsProps {
  bookingId: string;
}

export function BookingDetails({ bookingId }: BookingDetailsProps) {
  const { data: booking, isLoading, error, refetch } = useBooking(bookingId);

  if (isLoading) return <Loader text="Loading booking details..." />;
  if (error) return <ErrorMessage message={error.message} retry={refetch} />;
  if (!booking) return null;

  return (
    <div className="space-y-6">
      {/* Patient Info */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Patient</p>
              <p className="text-sm font-medium text-gray-900">{booking.patientName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Phone</p>
              <p className="text-sm font-medium text-gray-900">{booking.phone}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Pickup Location</p>
              <p className="text-sm font-medium text-gray-900">
                {parseFloat(booking.pickupLatitude).toFixed(4)},{' '}
                {parseFloat(booking.pickupLongitude).toFixed(4)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-gray-400" />
            <div>
              <p className="text-xs text-gray-500">Destination Hospital</p>
              <p className="text-sm font-medium text-gray-900">{booking.destinationHospital}</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-xs text-gray-500 mb-1">Priority</p>
            <Badge className={getPriorityColor(booking.priority)}>
              {booking.priority.toUpperCase()}
            </Badge>
          </div>

          <div>
            <p className="text-xs text-gray-500 mb-1">Status</p>
            <Badge className={getStatusColor(booking.status)}>
              {booking.status.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>

          <div>
            <p className="text-xs text-gray-500">Created</p>
            <p className="text-sm text-gray-700">{formatDate(booking.createdAt)}</p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Booking ID</p>
            <p className="text-xs font-mono text-gray-600">{booking.id}</p>
          </div>
        </div>
      </div>

      {/* Ambulance Info */}
      {booking.ambulance && (
        <div className="p-3 bg-blue-50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Truck className="h-4 w-4 text-blue-600" />
            <p className="text-sm font-semibold text-blue-800">Assigned Ambulance</p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-500">Vehicle: </span>
              <span className="font-medium">{booking.ambulance.vehicleNumber}</span>
            </div>
            <div>
              <span className="text-gray-500">Type: </span>
              <span className="font-medium">{booking.ambulance.type}</span>
            </div>
            <div>
              <span className="text-gray-500">Location: </span>
              <span className="font-medium">
                {parseFloat(booking.ambulance.latitude).toFixed(4)},{' '}
                {parseFloat(booking.ambulance.longitude).toFixed(4)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Status Timeline */}
      <BookingStatusTimeline
        history={booking.statusHistory}
        currentStatus={booking.status}
      />
    </div>
  );
}
