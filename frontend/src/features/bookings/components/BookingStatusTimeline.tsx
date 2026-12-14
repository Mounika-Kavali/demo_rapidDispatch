import { CheckCircle, Circle } from 'lucide-react';
import { BookingStatusHistoryEntry, BookingStatus } from '../../../types';
import { formatStatusLabel, formatDate } from '../../../utils/format';

interface BookingStatusTimelineProps {
  history: BookingStatusHistoryEntry[];
  currentStatus: BookingStatus;
}

const STATUS_ORDER: BookingStatus[] = [
  'requested',
  'assigned',
  'en_route',
  'at_pickup',
  'to_hospital',
  'completed',
];

export function BookingStatusTimeline({ history, currentStatus }: BookingStatusTimelineProps) {
  const isCancelled = currentStatus === 'cancelled';

  if (isCancelled) {
    return (
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Status Timeline</h3>
        <div className="space-y-3">
          {history.map((entry) => (
            <div key={entry.id} className="flex items-start gap-3">
              <div className="mt-0.5">
                <CheckCircle className="h-4 w-4 text-gray-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">
                  {formatStatusLabel(entry.currentStatus)}
                </p>
                <p className="text-xs text-gray-500">{formatDate(entry.changedAt)}</p>
              </div>
            </div>
          ))}
          <div className="flex items-start gap-3">
            <div className="mt-0.5">
              <Circle className="h-4 w-4 text-red-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-red-600">Cancelled</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const completedStatuses = new Set(history.map((h) => h.currentStatus));

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Status Timeline</h3>
      <ol className="relative border-l border-gray-200 ml-2">
        {STATUS_ORDER.map((status) => {
          const historyEntry = history.find((h) => h.currentStatus === status);
          const isCompleted = completedStatuses.has(status);
          const isCurrent = status === currentStatus;

          return (
            <li key={status} className="mb-4 ml-6">
              <span
                className={`absolute -left-3 flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-white ${
                  isCompleted
                    ? 'bg-green-500'
                    : isCurrent
                    ? 'bg-blue-500'
                    : 'bg-gray-200'
                }`}
              >
                {isCompleted && <CheckCircle className="h-3 w-3 text-white" />}
              </span>
              <div className={`${isCompleted || isCurrent ? '' : 'opacity-40'}`}>
                <p
                  className={`text-sm font-medium ${
                    isCompleted ? 'text-green-700' : isCurrent ? 'text-blue-700' : 'text-gray-500'
                  }`}
                >
                  {formatStatusLabel(status)}
                </p>
                {historyEntry && (
                  <p className="text-xs text-gray-500">{formatDate(historyEntry.changedAt)}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
