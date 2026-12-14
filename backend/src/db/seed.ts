import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { eq } from 'drizzle-orm';
import dotenv from 'dotenv';
import { ambulances } from './schema/ambulances.schema';

dotenv.config();

const seedAmbulances = [
  {
    vehicleNumber: 'TS09EA0001',
    type: 'ALS' as const,
    latitude: '17.4401',
    longitude: '78.3489',
    status: 'available' as const,
  },
  {
    vehicleNumber: 'TS09EA0002',
    type: 'BLS' as const,
    latitude: '17.4486',
    longitude: '78.3908',
    status: 'available' as const,
  },
  {
    vehicleNumber: 'TS09EA0003',
    type: 'ALS' as const,
    latitude: '17.4700',
    longitude: '78.3540',
    status: 'busy' as const,
  },
  {
    vehicleNumber: 'TS09EA0004',
    type: 'BLS' as const,
    latitude: '17.4942',
    longitude: '78.3996',
    status: 'available' as const,
  },
  {
    vehicleNumber: 'TS09EA0005',
    type: 'ALS' as const,
    latitude: '17.5062',
    longitude: '78.3570',
    status: 'available' as const,
  },
  {
    vehicleNumber: 'TS09EA0006',
    type: 'BLS' as const,
    latitude: '17.4344',
    longitude: '78.4487',
    status: 'busy' as const,
  },
  {
    vehicleNumber: 'TS09EA0007',
    type: 'ALS' as const,
    latitude: '17.4399',
    longitude: '78.4983',
    status: 'available' as const,
  },
  {
    vehicleNumber: 'TS09EA0008',
    type: 'BLS' as const,
    latitude: '17.3616',
    longitude: '78.5519',
    status: 'available' as const,
  },
  {
    vehicleNumber: 'TS09EA0009',
    type: 'BLS' as const,
    latitude: '17.4062',
    longitude: '78.5590',
    status: 'available' as const,
  },
  {
    vehicleNumber: 'TS09EA0010',
    type: 'ALS' as const,
    latitude: '17.3950',
    longitude: '78.4310',
    status: 'available' as const,
  },
  {
    vehicleNumber: 'TS09EA0011',
    type: 'BLS' as const,
    latitude: '17.4156',
    longitude: '78.4347',
    status: 'busy' as const,
  },
  {
    vehicleNumber: 'TS09EA0012',
    type: 'ALS' as const,
    latitude: '17.3760',
    longitude: '78.4740',
    status: 'available' as const,
  },
];

async function seed() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db = drizzle(pool);

  console.log('Seeding ambulances...');

  for (const ambulance of seedAmbulances) {
    const existing = await db
      .select()
      .from(ambulances)
      .where(eq(ambulances.vehicleNumber, ambulance.vehicleNumber));

    if (existing.length === 0) {
      await db.insert(ambulances).values(ambulance);
      console.log(`Inserted ambulance: ${ambulance.vehicleNumber}`);
    } else {
      console.log(`Ambulance already exists: ${ambulance.vehicleNumber}`);
    }
  }

  console.log('Seeding complete');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
