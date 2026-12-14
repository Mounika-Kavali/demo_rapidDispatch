import { Ambulance } from '../../db/schema/ambulances.schema';
import { findAllAmbulances } from './ambulance.repository';

interface AmbulanceFilters {
  status?: 'available' | 'busy';
  type?: 'BLS' | 'ALS';
}

export async function getAllAmbulances(filters: AmbulanceFilters): Promise<Ambulance[]> {
  return findAllAmbulances(filters);
}
