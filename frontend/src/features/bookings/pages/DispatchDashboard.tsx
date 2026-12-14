import { useState } from 'react';
import { Plus, AlertTriangle, Truck, ClipboardList, CheckCircle } from 'lucide-react';
import { useBookings } from '../hooks/useBookings';
import { useAmbulances } from '../../ambulances/hooks/useAmbulances';
import { BookingBoard } from '../components/BookingBoard';
import { Button } from '../../../components/common/Button';
import { Modal } from '../../../components/common/Modal';
import { CreateBookingForm } from '../components/CreateBookingForm';
import { Card } from '../../../components/common/Card';

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-500">{label}</p>
        </div>
      </div>
    </Card>
  );
}

export function DispatchDashboard() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { data: bookingsData } = useBookings();
  const { data: ambulances } = useAmbulances();

  const activeBookings =
    bookingsData?.data.filter(
      (b) => !['completed', 'cancelled'].includes(b.status),
    ).length ?? 0;

  const criticalBookings =
    bookingsData?.data.filter(
      (b) => b.priority === 'critical' && !['completed', 'cancelled'].includes(b.status),
    ).length ?? 0;

  const availableAmbulances = ambulances?.filter((a) => a.status === 'available').length ?? 0;
  const busyAmbulances = ambulances?.filter((a) => a.status === 'busy').length ?? 0;

  return (
    <div className="p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Dispatch Dashboard</h2>
          <p className="text-sm text-gray-500">Monitor and manage emergency bookings</p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="h-4 w-4" />
          New Booking
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={ClipboardList}
          label="Active Bookings"
          value={activeBookings}
          color="bg-blue-600"
        />
        <StatCard
          icon={AlertTriangle}
          label="Critical"
          value={criticalBookings}
          color="bg-red-600"
        />
        <StatCard
          icon={Truck}
          label="Available Ambulances"
          value={availableAmbulances}
          color="bg-green-600"
        />
        <StatCard
          icon={CheckCircle}
          label="Busy Ambulances"
          value={busyAmbulances}
          color="bg-orange-500"
        />
      </div>

      {/* Active Bookings Board */}
      <div className="mb-4">
        <h3 className="text-base font-semibold text-gray-800 mb-4">Active Bookings</h3>
        <BookingBoard
          filters={{ limit: 50 }}
          emptyTitle="No active bookings"
          emptyDescription="Create a new booking to get started"
        />
      </div>

      {/* Create Booking Modal */}
      <Modal
        isOpen={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        title="Create Emergency Booking"
        size="md"
      >
        <CreateBookingForm
          onSuccess={() => setShowCreateForm(false)}
        />
      </Modal>
    </div>
  );
}
