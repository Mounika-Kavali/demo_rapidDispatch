import { AmbulanceList } from '../components/AmbulanceList';

export function AmbulancesPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Ambulances</h2>
        <p className="text-sm text-gray-500">Fleet overview and availability</p>
      </div>
      <AmbulanceList />
    </div>
  );
}
