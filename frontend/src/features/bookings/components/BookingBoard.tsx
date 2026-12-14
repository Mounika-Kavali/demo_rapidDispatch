import { Booking, BookingFilters } from '../../../types';
import { BookingCard } from './BookingCard';
import { Loader } from '../../../components/common/Loader';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { EmptyState } from '../../../components/common/EmptyState';
import { Pagination } from '../../../components/common/Pagination';
import { useBookings } from '../hooks/useBookings';

interface BookingBoardProps {
  filters?: BookingFilters;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function BookingBoard({
  filters = {},
  emptyTitle = 'No bookings found',
  emptyDescription = 'No bookings match the current filters',
}: BookingBoardProps) {
  const { data, isLoading, error, refetch } = useBookings(filters);

  if (isLoading) return <Loader text="Loading bookings..." />;
  if (error) return <ErrorMessage message={error.message} retry={refetch} />;
  if (!data || data.data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {data.data.map((booking: Booking) => (
          <BookingCard key={booking.id} booking={booking} />
        ))}
      </div>
      {data.pagination && (
        <Pagination
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          onPageChange={() => {}}
        />
      )}
    </div>
  );
}
