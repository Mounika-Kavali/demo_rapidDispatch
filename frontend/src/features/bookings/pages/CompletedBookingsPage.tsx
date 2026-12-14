import { BookingBoard } from '../components/BookingBoard';

export function CompletedBookingsPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Completed Bookings</h2>
        <p className="text-sm text-gray-500">Completed and cancelled emergency bookings</p>
      </div>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Completed</h3>
        <BookingBoard
          filters={{ status: 'completed', limit: 50 }}
          emptyTitle="No completed bookings"
          emptyDescription="Completed bookings will appear here"
        />
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Cancelled</h3>
        <BookingBoard
          filters={{ status: 'cancelled', limit: 50 }}
          emptyTitle="No cancelled bookings"
          emptyDescription="Cancelled bookings will appear here"
        />
      </div>
    </div>
  );
}
