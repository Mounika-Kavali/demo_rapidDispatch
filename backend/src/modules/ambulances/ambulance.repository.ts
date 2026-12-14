import { eq, and } from 'drizzle-orm';
import { db } from '../../config/database';
import { ambulances, Ambulance } from '../../db/schema/ambulances.schema';

type AmbulanceStatus = 'available' | 'busy';
type AmbulanceType = 'BLS' | 'ALS';

interface AmbulanceFilters {
  status?: AmbulanceStatus;
  type?: AmbulanceType;
}

export async function findAllAmbulances(filters: AmbulanceFilters): Promise<Ambulance[]> {
  const conditions = [];

  if (filters.status) {
    conditions.push(eq(ambulances.status, filters.status));
  }
  if (filters.type) {
    conditions.push(eq(ambulances.type, filters.type));
  }

  if (conditions.length === 0) {
    return db.select().from(ambulances);
  }

  return db
    .select()
    .from(ambulances)
    .where(and(...conditions));
}

export async function findAmbulanceById(id: string): Promise<Ambulance | undefined> {
  const result = await db.select().from(ambulances).where(eq(ambulances.id, id));
  return result[0];
}

export async function updateAmbulanceStatus(
  id: string,
  status: AmbulanceStatus,
): Promise<Ambulance | undefined> {
  const result = await db
    .update(ambulances)
    .set({ status, updatedAt: new Date() })
    .where(eq(ambulances.id, id))
    .returning();
  return result[0];
}
