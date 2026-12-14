import { useState } from 'react';
import { useAmbulances } from '../hooks/useAmbulances';
import { AmbulanceCard } from './AmbulanceCard';
import { Loader } from '../../../components/common/Loader';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { EmptyState } from '../../../components/common/EmptyState';
import { Select } from '../../../components/common/Select';
import { AmbulanceFilters } from '../../../types';

export function AmbulanceList() {
  const [filters, setFilters] = useState<AmbulanceFilters>({});
  const { data, isLoading, error, refetch } = useAmbulances(filters);

  const updateFilter = (key: keyof AmbulanceFilters, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  const available = data?.filter((a) => a.status === 'available').length ?? 0;
  const busy = data?.filter((a) => a.status === 'busy').length ?? 0;

  return (
    <div>
      {/* Summary */}
      <div className="flex gap-4 mb-6">
        <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2">
          <p className="text-xs text-green-600">Available</p>
          <p className="text-2xl font-bold text-green-700">{available}</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2">
          <p className="text-xs text-red-600">Busy</p>
          <p className="text-2xl font-bold text-red-700">{busy}</p>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2">
          <p className="text-xs text-gray-600">Total</p>
          <p className="text-2xl font-bold text-gray-700">{data?.length ?? 0}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <div className="w-40">
          <Select
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'available', label: 'Available' },
              { value: 'busy', label: 'Busy' },
            ]}
            value={filters.status || ''}
            onChange={(e) => updateFilter('status', e.target.value)}
          />
        </div>
        <div className="w-40">
          <Select
            options={[
              { value: '', label: 'All Types' },
              { value: 'ALS', label: 'ALS' },
              { value: 'BLS', label: 'BLS' },
            ]}
            value={filters.type || ''}
            onChange={(e) => updateFilter('type', e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <Loader text="Loading ambulances..." />
      ) : error ? (
        <ErrorMessage message={error.message} retry={refetch} />
      ) : !data || data.length === 0 ? (
        <EmptyState title="No ambulances found" description="No vehicles match your filters" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.map((ambulance) => (
            <AmbulanceCard key={ambulance.id} ambulance={ambulance} />
          ))}
        </div>
      )}
    </div>
  );
}
