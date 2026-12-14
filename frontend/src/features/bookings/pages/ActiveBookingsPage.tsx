import { useState } from 'react';
import { Plus } from 'lucide-react';
import { BookingBoard } from '../components/BookingBoard';
import { Button } from '../../../components/common/Button';
import { Modal } from '../../../components/common/Modal';
import { CreateBookingForm } from '../components/CreateBookingForm';

export function ActiveBookingsPage() {
  const [showCreateForm, setShowCreateForm] = useState(false);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Active Bookings</h2>
          <p className="text-sm text-gray-500">All active emergency bookings</p>
        </div>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="h-4 w-4" />
          New Booking
        </Button>
      </div>

      <BookingBoard
        filters={{ limit: 50 }}
        emptyTitle="No active bookings"
        emptyDescription="All bookings have been completed or cancelled"
      />

      <Modal
        isOpen={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        title="Create Emergency Booking"
        size="md"
      >
        <CreateBookingForm onSuccess={() => setShowCreateForm(false)} />
      </Modal>
    </div>
  );
}
