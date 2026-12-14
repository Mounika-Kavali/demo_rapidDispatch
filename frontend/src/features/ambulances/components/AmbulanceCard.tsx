import { MapPin, Truck } from 'lucide-react';
import { Ambulance } from '../../../types';
import { Badge } from '../../../components/common/Badge';
import { getStatusColor } from '../../../utils/format';

interface AmbulanceCardProps {
  ambulance: Ambulance;
}

export function AmbulanceCard({ ambulance }: AmbulanceCardProps) {
  return (
    <div
      className={`bg-white border rounded-xl p-4 shadow-sm ${
        ambulance.status === 'available' ? 'border-green-200' : 'border-red-200'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className={`p-2 rounded-lg ${
              ambulance.status === 'available' ? 'bg-green-100' : 'bg-red-100'
            }`}
          >
            <Truck
              className={`h-4 w-4 ${
                ambulance.status === 'available' ? 'text-green-600' : 'text-red-600'
              }`}
            />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">{ambulance.vehicleNumber}</p>
            <p className="text-xs text-gray-500">{ambulance.type}</p>
          </div>
        </div>
        <Badge className={getStatusColor(ambulance.status)}>
          {ambulance.status.toUpperCase()}
        </Badge>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-gray-500">
        <MapPin className="h-3.5 w-3.5" />
        <span>
          {parseFloat(ambulance.latitude).toFixed(4)}, {parseFloat(ambulance.longitude).toFixed(4)}
        </span>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <span
          className={`inline-block w-2 h-2 rounded-full ${
            ambulance.type === 'ALS' ? 'bg-purple-500' : 'bg-blue-500'
          }`}
        />
        <span className="text-xs text-gray-500">
          {ambulance.type === 'ALS' ? 'Advanced Life Support' : 'Basic Life Support'}
        </span>
      </div>
    </div>
  );
}
