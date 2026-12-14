import { useState } from 'react';
import { MapPin, Phone, User, Truck, Eye, ChevronRight, Ban } from 'lucide-react';
import { Booking, BookingStatus } from '../../../types';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Modal } from '../../../components/common/Modal';
import { BookingDetails } from './BookingDetails';
import { useAssignAmbulance } from '../hooks/useAssignAmbulance';
import { useUpdateBookingStatus } from '../hooks/useUpdateBookingStatus';
import { getPriorityColor, getStatusColor, formatDate } from '../../../utils/format';

interface BookingCardProps {
  booking: Booking;
}

const NEXT_STATUS: Partial<Record<BookingStatus, BookingStatus>> = {
  assigned: 'en_route',
  en_route: 'at_pickup',
  at_pickup: 'to_hospital',
  to_hospital: 'completed',
};

const NEXT_STATUS_LABEL: Partial<Record<BookingStatus, string>> = {
  assigned: 'Mark En Route',
  en_route: 'At Pickup',
  at_pickup: 'To Hospital',
  to_hospital: 'Complete',
};

function canCancel(status: BookingStatus): boolean {
  return ['requested', 'assigned', 'en_route', 'at_pickup'].includes(status);
}

export function BookingCard({ booking }: BookingCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const assign = useAssignAmbulance();
  const updateStatus = useUpdateBookingStatus();

  const handleAssign = async () => {
    try {
      await assign.mutateAsync(booking.id);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to assign ambulance');
    }
  };

  const handleNextStatus = async () => {
    const nextStatus = NEXT_STATUS[booking.status];
    if (!nextStatus) return;
    try {
      await updateStatus.mutateAsync({ bookingId: booking.id, payload: { status: nextStatus } });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await updateStatus.mutateAsync({
        bookingId: booking.id,
        payload: { status: 'cancelled' },
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to cancel booking');
    }
  };

  const isMutating = assign.isPending || updateStatus.isPending;
  const nextStatusLabel = NEXT_STATUS_LABEL[booking.status];
  const isTerminal = ['completed', 'cancelled'].includes(booking.status);

  return (
    <>
      <div
        className={`bg-white border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow ${
          booking.priority === 'critical' ? 'border-l-4 border-l-red-500 border-red-200' :
          booking.priority === 'urgent' ? 'border-l-4 border-l-orange-500 border-orange-200' :
          'border-gray-200'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <Badge className={getPriorityColor(booking.priority)}>
              {booking.priority.toUpperCase()}
            </Badge>
            <Badge className={getStatusColor(booking.status)}>
              {booking.status.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
          <span className="text-xs text-gray-400 font-mono">#{booking.id.slice(0, 8)}</span>
        </div>

        {/* Patient Info */}
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center gap-2">
            <User className="h-3.5 w-3.5 text-gray-400" />
            <span className="text-sm font-semibold text-gray-900">{booking.patientName}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 text-gray-400" />
            <span className="text-xs text-gray-600">{booking.phone}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-gray-400" />
            <span className="text-xs text-gray-600">
              {parseFloat(booking.pickupLatitude).toFixed(4)}, {parseFloat(booking.pickupLongitude).toFixed(4)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">🏥</span>
            <span className="text-xs text-gray-600 truncate">{booking.destinationHospital}</span>
          </div>
        </div>

        {/* Ambulance */}
        {booking.assignedAmbulanceId && (
          <div className="flex items-center gap-1.5 mb-3 text-xs text-blue-700 bg-blue-50 px-2 py-1 rounded-md">
            <Truck className="h-3.5 w-3.5" />
            <span>Ambulance assigned</span>
          </div>
        )}

        <div className="text-xs text-gray-400 mb-3">{formatDate(booking.createdAt)}</div>

        {/* Actions */}
        {!isTerminal && (
          <div className="flex flex-wrap gap-1.5">
            {booking.status === 'requested' && (
              <Button
                size="sm"
                onClick={handleAssign}
                loading={assign.isPending}
                disabled={isMutating}
              >
                <Truck className="h-3.5 w-3.5" />
                Assign
              </Button>
            )}

            {nextStatusLabel && (
              <Button
                size="sm"
                variant="secondary"
                onClick={handleNextStatus}
                loading={updateStatus.isPending}
                disabled={isMutating}
              >
                <ChevronRight className="h-3.5 w-3.5" />
                {nextStatusLabel}
              </Button>
            )}

            {canCancel(booking.status) && (
              <Button
                size="sm"
                variant="danger"
                onClick={handleCancel}
                disabled={isMutating}
              >
                <Ban className="h-3.5 w-3.5" />
                Cancel
              </Button>
            )}

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowDetails(true)}
            >
              <Eye className="h-3.5 w-3.5" />
              Details
            </Button>
          </div>
        )}

        {isTerminal && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowDetails(true)}
          >
            <Eye className="h-3.5 w-3.5" />
            View Details
          </Button>
        )}
      </div>

      <Modal
        isOpen={showDetails}
        onClose={() => setShowDetails(false)}
        title="Booking Details"
        size="lg"
      >
        <BookingDetails bookingId={booking.id} />
      </Modal>
    </>
  );
}
